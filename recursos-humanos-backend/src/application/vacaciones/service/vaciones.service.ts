import { Inject, Injectable } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { DatosLaboralesRepository } from '../../ficha-personal/repositories/datos-laborales.repository'
import { CasService } from '../../ficha-personal/services/cas.service'
import { PermisoRepository } from '../../solicitud-salida/repository/permiso.repository'
import { SaldoRepository } from '../../solicitud-salida/repository/saldo.repository'
import { BaseService } from '../../../common/base/base-service'
import {
  CALCULAR_VACACIONES,
  USUARIO_SISTEMA,
  ValidacionBisiesto,
} from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'
import { CalculoSistema } from '../../solicitud-salida/dto/registroGasto.dto'
import { Saldos } from '../../solicitud-salida/entities/saldo.entity'
import { PersonaRepository } from 'src/core/usuario/repository/persona.repository'
import { EstadoRespuesta } from '../dto/enumVacaciones'

@Injectable()
export class VacacionesService extends BaseService {
  constructor(
    private casService: CasService,
    @Inject(SaldoRepository)
    private saldoRepository: SaldoRepository,
    private permisoRepository: PermisoRepository,
    private datosLaboralesRepository: DatosLaboralesRepository,
    private personaRepository: PersonaRepository
  ) {
    super()
  }

  @Cron(CALCULAR_VACACIONES, {
    name: 'calcularVacaciones',
    timeZone: 'America/La_Paz',
  })
  async calcularAutomaticmente() {
    this.logger.info(
      `🚀 [CRON][${DateService.obtenerFechaHoraYYYYMMDDHHmm()}] Iniciando cálculo automático de vacaciones...`
    )
    const mes = DateService.obtenerMesActual()
    const dia = DateService.obtenerDiaActual()
    const gestion = DateService.obtenerGestionActual()
    const esAnioBisiesto = DateService.esAnioBisiesto(gestion)

    let usuariosFechaCumplimiento =
      await this.datosLaboralesRepository.obtenerUsuariosConFechaCumplimiento(
        mes,
        dia
      )

    if (
      dia === ValidacionBisiesto.dia &&
      mes === ValidacionBisiesto.mes &&
      !esAnioBisiesto
    ) {
      const usuariosAnioBisiesto =
        await this.datosLaboralesRepository.obtenerUsuariosConFechaCumplimiento(
          mes,
          dia + 1
        )
      usuariosFechaCumplimiento = [
        ...usuariosFechaCumplimiento,
        ...usuariosAnioBisiesto,
      ]
    }

    const idUsuarioCumplimiento = usuariosFechaCumplimiento.map(
      (item) => item.fichaPersonal.id
    )

    const resultados: string[] = []
    for (const idFichaPersonal of idUsuarioCumplimiento) {
      const resultado = await this.registrarNuevoSaldoVacaciones(
        idFichaPersonal
      )
      resultados.push(resultado.mensaje)
    }

    let mensaje = ''

    if (resultados.length === 1) {
      mensaje = `Se registró ${resultados.length} saldo de vacación.`
    } else if (resultados.length > 1) {
      mensaje = `Se registraron ${resultados.length} saldos de vacaciones.`
    } else {
      mensaje = `No se registraron nuevos saldos de vacaciones.`
    }

    this.logger.info(
      `🚀 [CRON][${DateService.obtenerFechaHoraYYYYMMDDHHmm()}] ${mensaje}`
    )

    return
  }

  async calcularManualmente(
    fecha: string,
    idUsuario: string,
    idUsuarioAuditoria: string
  ) {
    this.logger.info(
      `[${DateService.obtenerFechaHoraYYYYMMDDHHmm()}]: Iniciando cálculo manual de vacaciones...`
    )
    const mes = DateService.obtenerMes(fecha)
    const dia = DateService.obtenerDiaDeFecha(fecha)
    const gestion = DateService.obtenerGestion(fecha)
    const esAnioBisiesto = DateService.esAnioBisiesto(gestion)

    const permiso = await this.permisoRepository.buscarPorSigla('V')
    if (!permiso)
      return {
        estado: EstadoRespuesta.NO_ENCONTRADO,
        mensaje: 'No se encontró el tipo de permiso.',
      }

    await this.actualizarSaldosVencidos(idUsuario, permiso.id)
    let usuariosFechaCumplimiento =
      await this.datosLaboralesRepository.obtenerUsuariosConFechaCumplimiento(
        mes,
        dia,
        idUsuario
      )

    const persona = await this.personaRepository.buscarPersonaPorId(idUsuario)

    const nombreCompleto = [
      persona?.nombres,
      persona?.primerApellido,
      persona?.segundoApellido,
    ]
      .filter(Boolean)
      .map((nombre: any) =>
        nombre
          .toLowerCase()
          .split(' ')
          .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
          .join(' ')
      )
      .join(' ')

    if (usuariosFechaCumplimiento.length <= 0) {
      if (
        dia === ValidacionBisiesto.dia &&
        mes === ValidacionBisiesto.mes &&
        !esAnioBisiesto
      ) {
        usuariosFechaCumplimiento =
          await this.datosLaboralesRepository.obtenerUsuariosConFechaCumplimiento(
            mes,
            dia + 1,
            idUsuario
          )
      } else {
        return {
          estado: EstadoRespuesta.NO_ENCONTRADO,
          mensaje: `Con la fecha seleccionada no se identificó ningún cumplimiento de gestión del funcionario ${nombreCompleto}`,
        }
      }
    }

    if (usuariosFechaCumplimiento.length < 1) {
      return {
        estado: EstadoRespuesta.NO_ENCONTRADO,
        mensaje: `Con la fecha seleccionada no se identificó ningún cumplimiento de gestión del funcionario ${nombreCompleto}`,
      }
    }

    const idUsuarioCumplimiento = usuariosFechaCumplimiento[0].fichaPersonal.id

    const resultado = await this.registrarNuevoSaldoVacaciones(
      idUsuarioCumplimiento,
      idUsuarioAuditoria
    )

    const { estado } = resultado

    if (estado === EstadoRespuesta.ALERTA)
      return {
        estado,
        mensaje: `El sistema identificó que ya se tiene el cálculo de vacaciones correspondiente a la fecha seleccionada`,
      }

    if (estado === EstadoRespuesta.EXITO)
      return {
        estado,
        mensaje: `\n El funcionario ${nombreCompleto} tiene un nuevo saldo de vacaciones`,
      }

    return resultado
  }

  async registrarNuevoSaldoVacaciones(
    idFichaPersonal: string,
    idUsuarioAuditoria?: string
  ): Promise<{
    estado: EstadoRespuesta
    mensaje: string
  }> {
    const resultado = await this.casService.obtenerCasParaCalculoVacaciones(
      idFichaPersonal
    )

    const permiso = await this.permisoRepository.buscarPorSigla('V')
    if (!permiso)
      return {
        estado: EstadoRespuesta.NO_ENCONTRADO,
        mensaje: 'No se encontró el tipo de permiso.',
      }

    const totalDias: number = 15 + resultado
    const gestionAnterior = DateService.obtenerAnteriorGestion()
    const saldos =
      await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
        idFichaPersonal,
        permiso.id,
        [gestionAnterior]
      )

    if (saldos.length > 0)
      return {
        estado: EstadoRespuesta.ALERTA,
        mensaje: `\n El usuario (id: ${idFichaPersonal}) ya tiene saldo de vacaciones para la gestión ${gestionAnterior}`,
      }

    const calculo = new CalculoSistema()
    calculo.fechaCalculo = DateService.obtenerFechaActualYYYYMMDD()
    calculo.diasGestion = 15
    calculo.diasCas = resultado
    calculo.totalDias = 15 + resultado
    calculo.observacion = EstadoRespuesta.CALCULO_AUTOMATICO
    calculo.automatico = true
    calculo.diasGasto = 0

    const saldoNuevo = new Saldos()
    saldoNuevo.totalDias = totalDias
    saldoNuevo.totalHoras = 0
    saldoNuevo.totalMinutos = 0
    saldoNuevo.diasSaldo = totalDias
    saldoNuevo.horasSaldo = 0
    saldoNuevo.minutosSaldo = 0
    saldoNuevo.gestion = gestionAnterior
    saldoNuevo.idUsuario = idFichaPersonal
    saldoNuevo.idPermiso = permiso.id
    saldoNuevo.arrayCalculoSistema = [calculo]
    saldoNuevo.cas = resultado

    await this.saldoRepository.crear(
      saldoNuevo,
      idUsuarioAuditoria ?? USUARIO_SISTEMA
    )

    await this.actualizarSaldosVencidos(idFichaPersonal, permiso.id)

    return {
      estado: EstadoRespuesta.EXITO,
      mensaje: `\n El usuario (id: ${idFichaPersonal}) tiene nuevo saldo ${saldoNuevo.totalDias}d ${saldoNuevo.totalHoras}h ${saldoNuevo.totalMinutos}m de vacaciones`,
    }
  }

  async actualizarSaldosVencidos(idFichaPersonal: string, idPermiso: string) {
    const gestionNoValida = DateService.calcularGestionInvalido(3)
    const gestionVencida =
      await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
        idFichaPersonal,
        idPermiso,
        [gestionNoValida]
      )

    if (gestionVencida.length > 0) {
      const salgoGestionVencida = await this.saldoRepository.obtenerPorId(
        gestionVencida[0].id
      )

      if (salgoGestionVencida && salgoGestionVencida.diasSaldo > 0) {
        const calculo = new CalculoSistema()
        calculo.fechaCalculo = DateService.obtenerFechaActualYYYYMMDD()
        calculo.diasGestion = (salgoGestionVencida?.diasSaldo || 0) * -1
        calculo.diasCas = 0
        calculo.totalDias = (salgoGestionVencida?.diasSaldo || 0) * -1
        calculo.observacion =
          'Reducción por cumplimiento de tercer año sin solicitar vacación'
        calculo.automatico = false
        calculo.diasGasto = 0

        Object.assign(salgoGestionVencida, {
          totalDias: 0,
          diasSaldo: 0,
          horasSaldo: 0,
          totalHoras: 0,
          minutosSaldo: 0,
          totalMinutos: 0,
        })

        salgoGestionVencida.arrayCalculoSistema = [
          ...(salgoGestionVencida.arrayCalculoSistema || []),
          calculo,
        ]

        await this.saldoRepository.actualizarSaldo(
          salgoGestionVencida.id,
          salgoGestionVencida
        )
      }
    }

    return
  }
}
