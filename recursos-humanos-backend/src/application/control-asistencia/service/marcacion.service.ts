import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { MarcacionDto, CrearMarcacionDto } from '../dto/marcacion.dto'
import { EntityManager } from 'typeorm'
import { Cron } from '@nestjs/schedule'
import { BaseService } from '../../..//common/base/base-service'
import { MarcacionRepository } from '../repository/marcacion.repository'
import { BiometricoService } from '../../biometrico/services/biometrico.service'
import { PaginacionQueryDto } from '../../..//common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { AsistenciaService } from '../../control-asistencia/service/asistencia.service'
import { RegistroService } from '../../control-asistencia/service/registros.service'
import { BiometricoAgeticService } from '../../../core/external-services/biometrico/biometrico.service'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
  OBTENER_ASISTENCIA,
  OBTENER_ASISTENCIA_ZKTECO,
  TipoSincronizacion,
  EstadosSincronizacion,
  FECHA_INICIO_COMPARACION_HASH_MARCACION,
  ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO,
  TiposBiometricos,
  EstadosConexionBiometricos,
} from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'
import { CreateRegistroDto } from '../dto/registro.dto'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { SincronizacionRepository } from '../repository/sincronizacion.repository'
import { HashService } from '../../../common/lib/hash.service'
import { CadenaService } from '../../../common/lib/cadena.service'
import { ZKTecoService } from '../../../core/external-services/zkteco/zkteco.service'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { EncriptacionService } from '../../../common/lib/encriptacion.service'
import {
  marcacionZKTecoEstructurada,
  MarcacionZKTecoRegistradaDto,
  MarcacionOrigenZKTecoDto,
} from '../dto/zkteco.dto'
import { MarcacionAgeticDto } from '../dto/marcacion-agetic.dto'

@Injectable()
export class MarcacionService extends BaseService {
  constructor(
    @Inject(MarcacionRepository)
    private marcacionRepository: MarcacionRepository,
    @Inject(SincronizacionRepository)
    private sincronizacionRepository: SincronizacionRepository,
    @Inject(BiometricoService)
    private biometricoService: BiometricoService,
    @Inject(BiometricoAgeticService)
    private biometricoAgeticExternalService: BiometricoAgeticService,
    @Inject(AsistenciaService)
    private asistenciaService: AsistenciaService,
    @Inject(RegistroService)
    private registroService: RegistroService,
    private usuarioService: UsuarioService,
    private zkTecoService: ZKTecoService
  ) {
    super()
  }

  async obtenerFechaInicioFin(transaction?: EntityManager) {
    let fechaInicio = DateService.obtenerFechaActualYYYYMMDD()
    const fechaFin = DateService.obtenerFechaActualConMinutosAniadidos(1)
    const ultimaMarcacion =
      await this.marcacionRepository.obtenerUltimaMarcacion(transaction)
    if (ultimaMarcacion) {
      fechaInicio = `${ultimaMarcacion.fecha} ${ultimaMarcacion.hora}`
    }
    return { fechaInicio, fechaFin }
  }

  async actualizarSincronizacion(idUsuario: string, estado: string) {
    const sincronizacion = await this.sincronizacionRepository.buscarPorTipo(
      TipoSincronizacion.MARCACIONES
    )
    if (!sincronizacion) {
      await this.sincronizacionRepository.crear(
        TipoSincronizacion.MARCACIONES,
        idUsuario
      )
    } else {
      if (
        estado === EstadosSincronizacion.EJECUCION &&
        sincronizacion.estado === EstadosSincronizacion.EJECUCION
      ) {
        this.logger.warn(
          'Existe un proceso de sincronización de marcaciones en ejecución'
        )
      }
      await this.sincronizacionRepository.actualizar(
        sincronizacion.id,
        estado,
        idUsuario
      )
    }
  }

  /**
   * @description Metodo que realiza 3 operaciones dada una fecha:
   * 1. Creacion de fichas de asistencia
   * 2. Recuperacion de marcaciones
   * 3. Actualizacion de fichas de asistencia
   * @param fecha
   * @returns
   */
  async actualizarMarcacionesAsistencias(
    fecha: string,
    idsUsuarios?: string[],
    esPeticion?: boolean
  ) {
    let marcaciones = { mensaje: '' }
    const op = async (transaction: EntityManager) => {
      console.time('agetic-tiempo-generacion-ficha-asistencia')
      await this.asistenciaService.generarFichaAsistenciaPorFecha(
        fecha,
        transaction,
        idsUsuarios,
        esPeticion
      )
      console.timeEnd('agetic-tiempo-generacion-ficha-asistencia')

      console.time('agetic-obtener-marcaciones-nuevas')
      marcaciones = await this.obtenerMarcacionesPorFechas(
        fecha,
        fecha,
        transaction,
        idsUsuarios
      )
      console.timeEnd('agetic-obtener-marcaciones-nuevas')

      console.time('agetic-actualizar-asistencias')
      await this.asistenciaService.actualizarDatosAsistenciaPorFecha(
        fecha,
        transaction,
        idsUsuarios
      )
      console.timeEnd('agetic-actualizar-asistencias')
    }
    await this.marcacionRepository.runTransaction(op)
    return {
      marcaciones,
      mensaje: marcaciones.mensaje,
    }
  }

  validarFechas(fecha: string) {
    const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
    if (DateService.fechaMayorA(fecha, fechaActual)) {
      throw new PreconditionFailedException(
        Messages.ERROR_GENERAR_FICHA_ASISTENCIA
      )
    }
  }

  @Cron(OBTENER_ASISTENCIA)
  async obtenerAsistencias(
    fechaYYYYMMDD?: string,
    idUsuario?: string,
    idsUsuarios?: string[],
    esPeticion?: boolean
  ) {
    this.logger.info({
      origen: 'CRON',
      programacion: OBTENER_ASISTENCIA,
      servicio: 'marcacion.service',
      metodo: 'obtenerAsistencias',
      fechaHora: DateService.obtenerFechaHoraYYYYMMDDHHmm(),
    })
    const fecha = fechaYYYYMMDD ?? DateService.obtenerFechaActualYYYYMMDD()
    const usuarioAuditoria = idUsuario ?? USUARIO_SISTEMA
    this.validarFechas(fecha)
    try {
      await this.actualizarSincronizacion(
        usuarioAuditoria,
        EstadosSincronizacion.EJECUCION
      )
      const marcaciones = await this.actualizarMarcacionesAsistencias(
        fecha,
        idsUsuarios,
        esPeticion
      )
      await this.actualizarSincronizacion(
        usuarioAuditoria,
        EstadosSincronizacion.FINALIZADO
      )
      return marcaciones
    } catch (error) {
      await this.actualizarSincronizacion(
        usuarioAuditoria,
        EstadosSincronizacion.FINALIZADO
      )
      this.logger.error(error)
      throw new PreconditionFailedException(error)
    }
  }

  @Cron(OBTENER_ASISTENCIA_ZKTECO)
  async obtenerAsistenciasZKtecos() {
    this.logger.info({
      origen: 'CRON',
      programacion: OBTENER_ASISTENCIA_ZKTECO,
      servicio: 'marcacion.service',
      metodo: 'obtenerAsistenciasZKtecos',
      fechaHora: DateService.obtenerFechaHoraYYYYMMDDHHmm(),
      estaHabilitadaRecuperacionMarcaciones:
        ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO,
    })
    if (ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO) {
      const op = async (transaction: EntityManager) => {
        const fechaActual = DateService.obtenerFechaActualYYYYMMDD()

        await this.asistenciaService.generarFichaAsistenciaPorFecha(
          fechaActual,
          transaction
        )

        const biometricos =
          await this.biometricoService.obtenerBiometricosPorEstadoYTipo(
            Status.ACTIVE,
            TiposBiometricos.ZKTECO
          )

        if (biometricos.length > 0) {
          console.time('zkteco-tiempo-recuperacion-marcaciones')
          const marcaciones: MarcacionOrigenZKTecoDto[] =
            await this.obtenerMarcacionesZKTecoPorFecha(fechaActual)
          console.timeEnd('zkteco-tiempo-recuperacion-marcaciones')
          await this.registrarMarcacionesZKTecoPorFecha(
            marcaciones,
            fechaActual,
            transaction
          )
        } else {
          this.logger.warn(
            '[ZKTeco] No se encontraron lectores biométricos registrados o activos.'
          )
        }
      }
      await this.marcacionRepository.runTransaction(op)
    } else {
      this.logger.info(
        '[ZKTeco] La recuperación de marcaciones de asistencia no está habilitada.'
      )
    }
  }

  async obtenerMarcacionesZKTecoPorFecha(fecha: string) {
    const biometricosZKTecoActivos =
      await this.biometricoService.obtenerBiometricosPorEstadoYTipo(
        Status.ACTIVE,
        TiposBiometricos.ZKTECO
      )

    if (biometricosZKTecoActivos.length > 0) {
      const usuariosActivos =
        await this.usuarioService.obtenerUsuariosPorEstado(Status.ACTIVE)

      const marcacionesEstructuradas: marcacionZKTecoEstructurada[] = []
      const idUsuariosActivos = usuariosActivos.map(
        (usuarioActivo) => usuarioActivo.id
      )

      for (const biometricoZKTecoActivo of biometricosZKTecoActivos) {
        const { id, url, puerto, contrasenia } = biometricoZKTecoActivo
        const { datos: marcaciones } =
          await this.zkTecoService.obtenerAsistencias({
            ip: url,
            puerto: puerto,
            password: Number(EncriptacionService.desencriptarText(contrasenia)),
            idUsuarios: idUsuariosActivos,
            fecha: fecha,
          })

        if (marcaciones && marcaciones.length > 0) {
          for (const marcacion of marcaciones) {
            const { fecha, hora } =
              DateService.obtenerFechaHoraDeCadenaDDMMYYYYHHmmss(marcacion.time)
            marcacionesEstructuradas.push({
              idUsuarioMarcacion: marcacion.user_id,
              idBiometrico: id,
              fecha: fecha,
              hora: hora,
              concatenacion: marcacion.user_id + id + fecha + hora,
            })
          }
        } else {
          this.logger.info(
            `[ZKTeco] ${url} Sin registro de nuevas marcaciones de asistencia.`
          )
        }
      }
      return marcacionesEstructuradas
    } else {
      this.logger.info(
        '[ZKTeco] No se encontraron lectores biométricos activos o registrados.'
      )
      return []
    }
  }

  async registrarMarcacionesZKTecoPorFecha(
    marcacionesZKTeco: MarcacionOrigenZKTecoDto[],
    fecha: string,
    transaction: EntityManager
  ) {
    const biometricosZKTeco =
      await this.biometricoService.obtenerBiometricosPorEstadoYTipo(
        Status.ACTIVE,
        TiposBiometricos.ZKTECO
      )

    const idsBiometricosZKTecos = biometricosZKTeco.map(
      (biometricoZKTeco) => biometricoZKTeco.id
    )

    if (idsBiometricosZKTecos.length > 0) {
      const marcacionesRegistradas =
        await this.marcacionRepository.obtenerMarcacionesPorBiometricoYFecha(
          idsBiometricosZKTecos,
          fecha
        )

      const marcacionesNoRegistradas = this.obtenerNuevasMarcacionesZKTeco(
        marcacionesZKTeco,
        marcacionesRegistradas
      )

      const marcaciones: CrearMarcacionDto[] = []
      const idUsuariosMarcaciones: string[] = []
      for (const marcacionNoRegistrada of marcacionesNoRegistradas) {
        const { idUsuarioMarcacion, idBiometrico, hora, fecha } =
          marcacionNoRegistrada

        const marcacion = new CrearMarcacionDto()
        marcacion.idUsuarioMarcacion = idUsuarioMarcacion
        marcacion.idBiometrico = idBiometrico
        marcacion.hora = hora
        marcacion.fecha = fecha
        marcacion.usuarioCreacion = USUARIO_SISTEMA
        marcacion.estado = Status.ACTIVE
        marcacion.transaccion = Transaccion.CREAR
        marcacion.hash = await HashService.obtenerHash(
          CadenaService.concatenarCadenasParaHash([
            idUsuarioMarcacion,
            hora,
            fecha,
          ])
        )
        marcaciones.push(marcacion)
        idUsuariosMarcaciones.push(idUsuarioMarcacion)
      }

      this.logger.info(
        `[ZKTeco] Se obtuvieron ${marcaciones.length} nuevas marcaciones de asistencia.`
      )

      if (marcacionesNoRegistradas.length > 0) {
        console.time('zkteco-tiempo-registro-marcaciones')
        await this.marcacionRepository.crearMarcaciones(
          marcaciones,
          transaction
        )
        await this.crearRegistros(
          { fechaInicio: fecha, fechaFin: fecha },
          idUsuariosMarcaciones,
          transaction
        )
        console.timeEnd('zkteco-tiempo-registro-marcaciones')
      }
    }
  }

  obtenerNuevasMarcacionesZKTeco(
    marcacionesZKTeco: MarcacionOrigenZKTecoDto[],
    marcacionesZKTecoRegistradas: MarcacionZKTecoRegistradaDto[]
  ) {
    if (marcacionesZKTecoRegistradas.length === 0) {
      return marcacionesZKTeco
    }

    const marcaciones = new Set(
      marcacionesZKTecoRegistradas.map((marcacionZKTecoRegistrada) => {
        return marcacionZKTecoRegistrada.marcacion_concatenacion
      })
    )

    return marcacionesZKTeco.filter((marcacionZKTecoEstructurada) => {
      return !marcaciones.has(marcacionZKTecoEstructurada.concatenacion)
    })
  }

  async obtenerMarcacionesPorFechas(
    pfechaInicio?: string,
    pfechaFin?: string,
    transaction?: EntityManager,
    filtroIdsUsuarios?: string[]
  ) {
    const nuevasMarcacionesGlobal: CrearMarcacionDto[] = []
    let totalMarcacionesBiometricos = 0

    let fechaInicio = pfechaInicio
    let fechaFin = pfechaFin

    if (!fechaInicio || !fechaFin) {
      const intervalo = await this.obtenerFechaInicioFin(transaction)
      fechaInicio = intervalo.fechaInicio
      fechaFin = intervalo.fechaFin
    }

    const biometricos =
      await this.biometricoService.obtenerBiometricosPorEstadoYTipo(
        Status.ACTIVE,
        TiposBiometricos.AGETIC
      )

    const usuarioActivos = await this.usuarioService.obtenerUsuariosPorEstado(
      Status.ACTIVE
    )
    const idsUsuarioActivos = usuarioActivos.map((u) => u.id)

    if (biometricos && biometricos.length > 0) {
      const idsBiometricos = biometricos.map((biometrico) => biometrico.id)

      const marcacionesRegistradas =
        await this.marcacionRepository.obtenerMarcacionesPorBiometricoYFecha(
          idsBiometricos,
          fechaInicio
        )

      for await (const biometrico of biometricos) {
        const online =
          await this.biometricoService.verificarConexionABiometrico(biometrico)

        if (EstadosConexionBiometricos.OFF_LINE === online) {
          continue
        }

        const nuevasMarcaciones: CrearMarcacionDto[] = []
        const idsUsuarioMarcaciones: string[] = []
        const { url: ip, puerto } = biometrico

        const marcaciones =
          await this.biometricoAgeticExternalService.obtenerMarcacionesPorFechas(
            ip,
            puerto,
            fechaInicio,
            fechaFin
          )

        if (!marcaciones.finalizado) {
          this.logger.error(`[AGETIC ${ip}] ${marcaciones.mensaje}`)
          continue
        }

        let marcacionesRecuperadas = marcaciones.datos

        if (filtroIdsUsuarios?.length) {
          marcacionesRecuperadas = marcacionesRecuperadas.filter(
            (marcacionRecuperada: MarcacionAgeticDto) =>
              filtroIdsUsuarios.includes(
                String(marcacionRecuperada.personal_id)
              )
          )
        } else {
          marcacionesRecuperadas = marcacionesRecuperadas.filter((m) =>
            idsUsuarioActivos.includes(String(m.personal_id))
          )
        }

        const marcacionesNuevas: MarcacionAgeticDto[] =
          marcacionesRecuperadas.filter(
            (marcacionNueva: MarcacionAgeticDto) => {
              return !marcacionesRegistradas.some(
                (marcacionRegistrada) =>
                  marcacionRegistrada.marcacion_id_usuario_marcacion ===
                    String(marcacionNueva.personal_id) &&
                  marcacionRegistrada.marcacion_hora === marcacionNueva.hora &&
                  marcacionRegistrada.marcacion_fecha === marcacionNueva.fecha
              )
            }
          )

        for (const marcacionNueva of marcacionesNuevas) {
          const marcacionDto = new CrearMarcacionDto()
          marcacionDto.idUsuarioMarcacion = String(marcacionNueva.personal_id)
          marcacionDto.idBiometrico = biometrico.id
          marcacionDto.hora = marcacionNueva.hora
          marcacionDto.fecha = marcacionNueva.fecha
          marcacionDto.usuarioCreacion = USUARIO_SISTEMA
          marcacionDto.estado = Status.ACTIVE
          marcacionDto.transaccion = Transaccion.CREAR
          marcacionDto.hash = await HashService.obtenerHash(
            CadenaService.concatenarCadenasParaHash([
              marcacionDto.idUsuarioMarcacion,
              marcacionDto.hora,
              marcacionDto.fecha,
            ])
          )
          nuevasMarcaciones.push(marcacionDto)
          idsUsuarioMarcaciones.push(marcacionDto.idUsuarioMarcacion)
        }

        if (nuevasMarcaciones.length) {
          await this.marcacionRepository.crearMarcaciones(
            nuevasMarcaciones,
            transaction
          )
          await this.crearRegistros(
            { fechaInicio, fechaFin },
            idsUsuarioMarcaciones,
            transaction
          )
          totalMarcacionesBiometricos += nuevasMarcaciones.length
          nuevasMarcacionesGlobal.push(...nuevasMarcaciones)
          this.logger.info(
            `[${biometrico.url} ${biometrico.nombre}] Se obtuvieron ${nuevasMarcaciones.length} nuevas marcaciones.`
          )
        }
      }

      return {
        marcaciones: nuevasMarcacionesGlobal,
        mensaje: Messages.SUCCESS_GET_MARCACIONES.replace(
          '%s',
          String(totalMarcacionesBiometricos)
        ),
      }
    } else {
      this.logger.info(
        '[AGETIC] No hay lectores biométricos activos o registrados.'
      )
      return {
        marcaciones: nuevasMarcacionesGlobal,
        mensaje: Messages.SUCCESS_GET_MARCACIONES.replace(
          '%s',
          String(totalMarcacionesBiometricos)
        ),
      }
    }
  }

  buscarRegistroMarcacion(
    idUsuarioMarcacion: string,
    fecha: string,
    hora: string,
    marcaciones: MarcacionDto[]
  ): boolean {
    for (const marcacion of marcaciones) {
      if (
        idUsuarioMarcacion === marcacion.idUsuarioMarcacion &&
        fecha === marcacion.fecha &&
        hora === marcacion.hora
      )
        return true
    }
    return false
  }

  async crearRegistros(
    fechas: { fechaInicio: string; fechaFin: string },
    idUsuarioMarcaciones: string[],
    transaction?: EntityManager
  ) {
    const { fechaInicio, fechaFin } = fechas
    try {
      const usuarios = [...new Set(idUsuarioMarcaciones)]
      for await (const idUsuarioMarcacion of usuarios) {
        const asistencias =
          await this.asistenciaService.obtenerAsistenciasPorRangoFechas(
            fechaInicio,
            fechaFin,
            idUsuarioMarcacion,
            transaction
          )
        for await (const asistencia of asistencias) {
          const marcaciones =
            await this.marcacionRepository.obtenerMarcacionesDeUsuarioPorFechas(
              asistencia.fecha,
              asistencia.fecha,
              idUsuarioMarcacion,
              transaction
            )
          for await (const marcacion of marcaciones) {
            const registro =
              await this.registroService.obtenerPorMarcacionAsistencia(
                marcacion.id,
                transaction
              )
            if (!registro) {
              const registro = new CreateRegistroDto()
              registro.idMarcacion = marcacion.id
              registro.idAsistencia = asistencia.id
              await this.registroService.crear(
                registro,
                USUARIO_SISTEMA,
                transaction
              )
            }
          }
        }
      }
    } catch (error) {
      throw new Error(error?.message ?? error)
    }
  }

  async crear(marcacionDto: CrearMarcacionDto, usuarioAuditoria: string) {
    try {
      return await this.marcacionRepository.crear(
        marcacionDto,
        usuarioAuditoria
      )
    } catch (error) {
      throw new Error(error?.message ?? error)
    }
  }

  async obtenerMarcacionesPorAsistencia(
    idAsistencia: string,
    rol: string,
    idUsuario: string
  ) {
    if (rol === RolEnum.USUARIO) {
      const marcaciones =
        await this.marcacionRepository.obtenerMarcacionesPorAsistencia(
          idAsistencia,
          idUsuario
        )
      return await this.verificarMarcaciones(marcaciones)
    }

    const marcaciones = await this.marcacionRepository.listarPorIdAsistencia(
      idAsistencia
    )
    return await this.verificarMarcaciones(marcaciones)
  }

  async verificarMarcaciones(marcaciones: any[]) {
    const marcacionesVerificadas: any[] = []
    for (const marcacion of marcaciones) {
      const { idUsuarioMarcacion, fecha, hora, hash, biometrico } = marcacion
      const esAnteriorFechaComparacion = DateService.fechaMayorA(
        FECHA_INICIO_COMPARACION_HASH_MARCACION,
        fecha
      )

      const cadena = CadenaService.concatenarCadenasParaHash([
        idUsuarioMarcacion,
        hora,
        fecha,
      ])

      let esConstante = true

      if (!esAnteriorFechaComparacion) {
        esConstante = await HashService.compararHash(cadena, hash)
      }

      marcacionesVerificadas.push({
        hora,
        biometrico,
        esConstante: esConstante,
        registro: marcacion.registro,
      })
    }
    return marcacionesVerificadas
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    try {
      return await this.marcacionRepository.listar(paginacionQueryDto)
    } catch (error) {
      throw new Error(error?.message ?? error)
    }
  }

  async listarPorGrupo(grupo: string) {
    try {
      return await this.marcacionRepository.listarPorGrupo(grupo)
    } catch (error) {
      throw new Error(error?.message ?? error)
    }
  }
}
