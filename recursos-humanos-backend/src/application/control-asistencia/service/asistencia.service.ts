import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  forwardRef,
} from '@nestjs/common'
import {
  CreateAsistenciaDto,
  ModificarHoarioDeAsistenciaDto,
  SolicitudesSalida,
} from '../dto/asistencia.dto'
import { BaseService } from '../../../common/base/base-service'
import { AsistenciaRepository } from '../repository/asistencia.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { FiltroAsistenciaDto } from '../dto/asistencia.dto'
import {
  USUARIO_SISTEMA,
  AusenciaAsistenciaType,
  HorarioPorDefecto,
  TipoCorte,
  TiposAsignacionPuesto,
  Status,
  EstadoSolicitudSalida,
  TipoPermisosNombreCompleto,
  TiposPermisosObservacion,
  Transaccion,
  ENTRADA_OBSERVACION_MAXIMA,
  FECHA_INICIO_COMPARACION_HASH_MARCACION,
  TOLERANCIA_SOLICITUD,
  TOLERANCIA_SALIDA_SOLICITUD,
} from '../../../common/constants'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Asistencia } from '../entity/asistencia.entity'
import { FeriadosRepository } from '../repository/feriados.repository'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { AsignacionHorariosService } from './asignacion-horarios.service'
import { SolicitudSalidaService } from '../../solicitud-salida/service/solicitud-salida.service'
import { DateService } from '../../../common/lib/date.service'
import { FechaCorteService } from './fecha-corte.service'
import { DetalleCompensacionService } from '../../solicitud-salida/service/detalle-compensacion.service'
import { Feriados } from '../entity/feriados.entity'
import { EntityManager } from 'typeorm'
import { CrearAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { Periodo } from '../entity/periodo.entity'
import { Registro } from '../entity/registro.entity'
import {
  AsistenciaProcesada,
  DetalleRespuesta,
  DetalleSolicitud,
  DetalleSolicitudesDeSalidaSigla,
  ObservacionAsistencia,
  PeriodoEntradaSalida,
  justificacion,
  registroObservacionReporte,
} from '../dto/data.dto'
import { DetalleCompensacion } from '../../../application/solicitud-salida/entities/detalle-compensacion.entity'
import { ActualizarDetalleCompensacionDto } from '../../../application/solicitud-salida/dto/detalle-compensacion.dto'
import { MiAsistenciaResumenObservacionesService } from '../lib/mi-asistencia-resumen-observaciones.service'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { SolicitudSalida } from '../../../application/solicitud-salida/entities/solicitud-salida.entity'
import { AsignacionPuestoService } from '../../../application/estructura-organizacional/service/asignacion-puesto.service'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UnidadOrganizacionalService } from '../../../application/estructura-organizacional/service/unidad-organizacional.service'
import { DetalleSolicitudSalida } from '../../../application/solicitud-salida/entities/detalle-solicitud-salida.entity'
import { DetalleSolicitudSalidaService } from '../../../application/solicitud-salida/service/detalle-solicitud-salida.service'
import { RegistroService } from '../../control-asistencia/service/registros.service'
import { HorarioService } from './horario.service'
import { CadenaService } from 'src/common/lib/cadena.service'
import { HashService } from 'src/common/lib/hash.service'
import {
  NoMarcoSalidaPermisoType,
  AusenciaType,
  NoMarcoEntradaPermisoType,
  OmisionType,
  NoMarcoSalidaType,
  InasistenciaType,
  AtrasoMinutosFuncion,
  FeriadoFuncion,
  LlamadaAtencionType,
} from './observaciones.type'
import { MarcacionRepository } from '../repository/marcacion.repository'
import { AsignacionPuestoRepository } from 'src/application/estructura-organizacional/repository/asignacion-puesto.repository'

@Injectable()
export class AsistenciaService extends BaseService {
  constructor(
    @Inject(AsistenciaRepository)
    private asistenciaRepository: AsistenciaRepository,
    @Inject(forwardRef(() => SolicitudSalidaService))
    private solicitudSalidaService: SolicitudSalidaService,
    private feriadoRepository: FeriadosRepository,
    @Inject(forwardRef(() => AsignacionHorariosService))
    private asignacionHorarioService: AsignacionHorariosService,
    private fechaCorteService: FechaCorteService,
    private detalleSolicitudSalidaService: DetalleSolicitudSalidaService,
    private detalleCompensacionService: DetalleCompensacionService,
    private miAsistenciaResumenObservacionesService: MiAsistenciaResumenObservacionesService,
    private usuarioService: UsuarioService,
    private asignacionPuestoService: AsignacionPuestoService,
    private unidadOrganizacionalService: UnidadOrganizacionalService,
    private registroService: RegistroService,
    private horarioService: HorarioService,
    private marcacionRepository: MarcacionRepository,
    private asignacionPuestoRepository: AsignacionPuestoRepository
  ) {
    super()
  }

  async crear(asistenciaDto: CreateAsistenciaDto, usuarioAuditoria: string) {
    try {
      return await this.asistenciaRepository.crear(
        asistenciaDto,
        usuarioAuditoria
      )
    } catch (error) {
      this.logger.error(error)
      throw new Error(error)
    }
  }

  async obtenerUsuarioPorIdAsistencia(
    idAsistencia: string,
    transaction?: EntityManager
  ) {
    return await this.asistenciaRepository.obtenerUsuarioPorIdAsistencia(
      idAsistencia,
      transaction
    )
  }

  async obtenerFechaInicioFin() {
    const fechaInicio = DateService.obtenerFechaActualYYYYMMDD()
    const fechaFin = DateService.obtenerFechaActualConMinutosAniadidos(1)
    return { fechaInicio, fechaFin }
  }

  obtenerFeriado(feriados: Feriados[], fecha: string, idDepartamento: string) {
    return feriados.find((feriado) => {
      if (
        feriado.dia === DateService.obtenerFechaDia(fecha) &&
        feriado.mes === DateService.obtenerFechaMes(fecha) &&
        feriado.anio === DateService.obtenerFechaAnio(fecha) &&
        (String(feriado.idDepartamento) === idDepartamento ||
          feriado.idDepartamento === null)
      ) {
        return feriado
      }
    })
  }

  obtenerSolicitudes(
    todasSolicitudesDeSalida: SolicitudSalida[],
    idUsuario: string,
    fecha: string
  ) {
    return todasSolicitudesDeSalida.filter((solicitud) => {
      const usuariosSolicitud = solicitud.usuarioSolicitudSalida.filter(
        (usuarioSolicitud) => {
          return usuarioSolicitud.idUsuario === idUsuario
        }
      )
      const fechasAsistencia = DateService.obtenerFecha(fecha)
      const fechaInicio = DateService.obtenerFecha(solicitud.fechaInicio)
      const fechaFin = DateService.obtenerFecha(solicitud.fechaFin)
      if (
        DateService.fechaMayorOIgualA(fechasAsistencia, fechaInicio) &&
        DateService.fechaMayorOIgualA(fechaFin, fechasAsistencia) &&
        usuariosSolicitud.length > 0
      ) {
        return solicitud
      }
    })
  }

  async obtenerSolicitudesRangoFechas(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    return await this.solicitudSalidaService.obtenerSolicitudesRangoFechas(
      idUsuario,
      fechaInicio,
      fechaFin
    )
  }

  obtenerDetallesSolicitud(
    todasSolicitudesDeSalida: DetalleSolicitudSalida[],
    idUsuario: string,
    fecha: string
  ) {
    return todasSolicitudesDeSalida.filter((detalle) => {
      const usuariosSolicitud =
        detalle.solicitudSalida.usuarioSolicitudSalida.filter(
          (usuarioSolicitud) => usuarioSolicitud.idUsuario === idUsuario
        )
      if (
        usuariosSolicitud.length > 0 &&
        String(detalle.fechaSolicitudSalida) === fecha
      ) {
        return detalle
      }
    })
  }

  obtenerCompensaciones(
    todosDetallesCompensaciones: DetalleCompensacion[],
    idUsuario: string,
    fecha: string
  ) {
    return todosDetallesCompensaciones.filter((detalle) => {
      const usuariosSolicitud =
        detalle.solicitudSalida.usuarioSolicitudSalida.filter(
          (usuarioSolicitud) => usuarioSolicitud.idUsuario === idUsuario
        )
      if (
        usuariosSolicitud.length > 0 &&
        String(detalle.fechaCompensacion) === fecha
      ) {
        return detalle
      }
    })
  }

  async actualizarDetalleAsistencia(
    asistencias: Array<Asistencia>,
    transaction?: EntityManager
  ) {
    try {
      const gestion = DateService.obtenerGestionActual()
      const gestionAnterior = gestion - 1

      const [todosFeriados, todosFeriadosAnioAnterior] = await Promise.all([
        this.feriadoRepository.obtenerFeriadoPorAnio(gestion, transaction),
        this.feriadoRepository.obtenerFeriadoPorAnio(
          gestionAnterior,
          transaction
        ),
      ])

      const todosFeriadosCombinados = [
        ...todosFeriados,
        ...todosFeriadosAnioAnterior,
      ]

      const idsAsistencia: string[] = []
      const idsUsuarios: string[] = []
      const fechas: string[] = []
      const diccionario = {}
      const diccionarioID = {}

      for (const asistencia of asistencias) {
        if (!diccionarioID[asistencia.id]) {
          diccionarioID[asistencia.id] = asistencia.id
          idsAsistencia.push(asistencia.id)
        }
        if (!diccionario[asistencia.idUsuario]) {
          diccionario[asistencia.idUsuario] = asistencia.idUsuario
          idsUsuarios.push(String(asistencia.idUsuario))
        }
        if (!diccionario[asistencia.fecha]) {
          diccionario[asistencia.fecha] = asistencia.fecha
          fechas.push(String(asistencia.fecha))
        }
      }

      const todasSolicitudesDeSalida: SolicitudSalida[] = []
      const diccionarioIdSolicitud = {}

      for (const fecha of fechas) {
        const solicitudes =
          await this.solicitudSalidaService.obtenerSolicitudSalidaPorFecha(
            idsUsuarios,
            fecha,
            transaction
          )
        solicitudes.forEach((solicitud) => {
          if (!diccionarioIdSolicitud[solicitud.id]) {
            diccionarioIdSolicitud[solicitud.id] = solicitud.id
            todasSolicitudesDeSalida.push(solicitud)
          }
        })
      }

      const todosDetallesSolicitudes =
        await this.detalleSolicitudSalidaService.obtenerDetalleSolicitudEnFecha(
          idsUsuarios,
          fechas,
          transaction
        )

      const todosDetallesCompensaciones =
        await this.detalleCompensacionService.obtenerCompensacionEnFecha(
          idsUsuarios,
          fechas,
          transaction
        )

      const asistenciasActualizadas: Asistencia[] = []

      for await (const asistencia of asistencias) {
        const existeFeriado = this.obtenerFeriado(
          todosFeriadosCombinados,
          asistencia.fecha,
          asistencia.usuario.idDepartamento
        )

        const solicitudesDeSalida = this.obtenerSolicitudes(
          todasSolicitudesDeSalida,
          String(asistencia.idUsuario),
          asistencia.fecha
        )

        const detallesSolicitudes = this.obtenerDetallesSolicitud(
          todosDetallesSolicitudes,
          String(asistencia.idUsuario),
          asistencia.fecha
        )

        const detallesCompensaciones = this.obtenerCompensaciones(
          todosDetallesCompensaciones,
          String(asistencia.idUsuario),
          asistencia.fecha
        )

        const asistenciaActualizada = await this.procesarAsistencia(
          asistencia,
          existeFeriado ?? null,
          [],
          solicitudesDeSalida,
          detallesSolicitudes,
          detallesCompensaciones,
          transaction
        )
        if (asistenciaActualizada) {
          asistenciasActualizadas.push(asistenciaActualizada)
        }
      }
      await this.asistenciaRepository.actualizarMultiplesAsistencias(
        asistenciasActualizadas,
        transaction
      )
    } catch (error) {
      throw new Error(`${'Error al actualizar detalle de asistencia'} ${error}`)
    }
  }

  async generarFicha(fecha: string, transaction?: EntityManager) {
    try {
      await this.generarFichaAsistenciaPorFecha(fecha, transaction)
    } catch (error) {
      this.logger.error(
        `Error en la generación de ficha de asistencia: ${error}`
      )
      throw new Error('Error en la generación de ficha de asistencia')
    }
  }

  async inactivarHorariosNoVigentes(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager
  ) {
    const asignacionesConHorarioNoVigentes =
      await this.asignacionHorarioService.obtenerUsuariosConHorarioNoVigente(
        fechaActualYYYYMMDD,
        transaction
      )

    for (const asignacion of asignacionesConHorarioNoVigentes) {
      asignacion.estado = Status.INACTIVE
      asignacion.usuarioModificacion = USUARIO_SISTEMA
      await this.asignacionHorarioService.guardarActualizarAsignacion(
        asignacion,
        transaction
      )
    }
  }

  async asignarHorarioPorDefecto(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    await this.inactivarHorariosNoVigentes(fechaActualYYYYMMDD, transaction)
    const usuariosSinPuesto =
      await this.asignacionHorarioService.obtenerUsuariosSinHorarioAsignado(
        fechaActualYYYYMMDD,
        transaction,
        idsUsuarios
      )
    if (usuariosSinPuesto.cantidadUsuariosFaltantes > 0) {
      const horarioPrincipal =
        await this.asignacionHorarioService.obtenerHorarioPrincipal(transaction)
      if (!horarioPrincipal) return
      const horarioPorDefecto: CrearAsignacionHorarioDto = {
        lunes: HorarioPorDefecto.lunes,
        martes: HorarioPorDefecto.lunes,
        miercoles: HorarioPorDefecto.miercoles,
        jueves: HorarioPorDefecto.jueves,
        viernes: HorarioPorDefecto.viernes,
        sabado: HorarioPorDefecto.sabado,
        domingo: HorarioPorDefecto.domingo,
        horarioid: horarioPrincipal.id,
        prioritario: 0,
      }
      await this.asignacionHorarioService.guardarAsignacionHorario(
        usuariosSinPuesto.usuariosFaltantes,
        horarioPorDefecto,
        USUARIO_SISTEMA,
        transaction
      )
    }
    return
  }

  async generarFichaAsistenciaPorFecha(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager,
    filtroUsuarios?: string[],
    esPeticion?: boolean
  ) {
    const fechaCorteItem =
      await this.fechaCorteService.obtenerFechaCorteSinReporte(
        fechaActualYYYYMMDD,
        TiposAsignacionPuesto.ITEM,
        transaction
      )

    const fechaCorteConsultoria =
      await this.fechaCorteService.obtenerFechaCorteSinReporte(
        fechaActualYYYYMMDD,
        TiposAsignacionPuesto.CONSULTORIA,
        transaction
      )
    if (!fechaCorteItem || !fechaCorteConsultoria) {
      throw new PreconditionFailedException(Messages.FECHA_CORTE_NO_EN_CURSO)
    }

    if (DateService.esIgualMayorFechaActual(fechaActualYYYYMMDD))
      await this.asignarHorarioPorDefecto(
        fechaActualYYYYMMDD,
        transaction,
        filtroUsuarios
      )

    const usuariosAsignacionesHorarioPorFecha =
      await this.asignacionHorarioService.obtenerAsignacionDeUsuario(
        fechaActualYYYYMMDD,
        transaction,
        filtroUsuarios
      )

    const idUsuariosAsignacionesHorario =
      usuariosAsignacionesHorarioPorFecha.map(
        (asignacionHorarioPorFecha) => asignacionHorarioPorFecha.id
      )

    let fichaAsistencias: any[] = []
    if (idUsuariosAsignacionesHorario.length > 0) {
      fichaAsistencias =
        await this.asistenciaRepository.buscarFichaAsistenciaPorIdsUsuariosYFecha(
          idUsuariosAsignacionesHorario,
          fechaActualYYYYMMDD,
          transaction
        )
    }

    const fichaAsistenciasDiccionario = this.crearDiccionario(
      fichaAsistencias,
      'usuario_id'
    )

    const usuariosHorarioAsignado: boolean[] = []

    for await (const usuarioAsignacionHorarioPorFecha of usuariosAsignacionesHorarioPorFecha) {
      const { id: idUsuario } = usuarioAsignacionHorarioPorFecha

      const puestoItem =
        await this.asignacionPuestoRepository.obtenerPuestoItemPorUsuario(
          idUsuario
        )

      let fechaCorteUsuario
      if (puestoItem) fechaCorteUsuario = fechaCorteItem
      else fechaCorteUsuario = fechaCorteConsultoria

      const idHorarioAsignado =
        usuarioAsignacionHorarioPorFecha.asignacionesHorarios[0].horario.id

      const fichaAsistencia = fichaAsistenciasDiccionario[idUsuario]

      if (!fichaAsistencia) {
        const asistencia: CreateAsistenciaDto = new CreateAsistenciaDto()
        asistencia.fecha = fechaActualYYYYMMDD
        asistencia.idHorario = idHorarioAsignado
        asistencia.idUsuario = idUsuario
        asistencia.idFechaCorte = fechaCorteUsuario.id

        await this.asistenciaRepository.crear(asistencia, USUARIO_SISTEMA)
        this.logger.info(
          `Se creó la ficha de asistencia del día ${DateService.formatearFechaDDMMYYYY(
            fechaActualYYYYMMDD
          )} (idUsuario: ${idUsuario}).`
        )
      } else {
        const { asistencia_id: idAsistencia, horario_id: idHorario } =
          fichaAsistencia

        if (idHorario !== idHorarioAsignado) {
          const asistencia: CreateAsistenciaDto = new CreateAsistenciaDto()
          asistencia.fecha = fechaActualYYYYMMDD
          asistencia.idHorario = idHorarioAsignado
          asistencia.idUsuario = idUsuario
          await this.asistenciaRepository.actualizarDatosAsistencia(
            idAsistencia,
            {
              horario: {
                id: idHorario,
              },
            },
            transaction
          )
        }
      }
      usuariosHorarioAsignado.push(true)
    }

    if (esPeticion) {
      const usuariosSinFichaDeAsistenciaEnFecha =
        await this.usuarioService.ObtenerUsuariosSinFinchaDeAsistenciaEnUnaDeterminadaFecha(
          DateService.formatearFechaYYYYMMDD(fechaActualYYYYMMDD),
          transaction,
          filtroUsuarios
        )

      const fichasDeAssitencias: Partial<Asistencia>[] = []
      const horarioPrincipal =
        await this.asignacionHorarioService.obtenerHorarioPrincipal(transaction)

      if (!horarioPrincipal) {
        throw new BadRequestException('No existe el horario por defecto.')
      }

      for await (const usuariosSinFicha of usuariosSinFichaDeAsistenciaEnFecha) {
        const usuarioAsignacionHorario =
          usuariosAsignacionesHorarioPorFecha.find(
            (usuario) => usuario.id === usuariosSinFicha.id
          )

        if (!usuarioAsignacionHorario) {
          let tieneHorarioPorDefecto =
            await this.asignacionHorarioService.usuarioTieneRelacionConHorarioPorDefecto(
              usuariosSinFicha.id,
              transaction
            )
          if (!tieneHorarioPorDefecto) {
            tieneHorarioPorDefecto =
              await this.asignacionHorarioService.crearAsignacionPorDefectoDefecto(
                usuariosSinFicha.id,
                Status.INACTIVE,
                transaction
              )
          }

          if (!tieneHorarioPorDefecto) {
            continue
          }

          const puestoItem =
            await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorIdUsuario(
              usuariosSinFicha.id
            )

          let fechaCorteUsuario
          if (puestoItem) fechaCorteUsuario = fechaCorteItem
          else fechaCorteUsuario = fechaCorteConsultoria

          fichasDeAssitencias.push({
            idUsuario: Number(usuariosSinFicha.id),
            idHorario: tieneHorarioPorDefecto.idHorarios,
            fecha: fechaActualYYYYMMDD,
            estado: Status.ACTIVE,
            transaccion: Transaccion.CREAR,
            usuarioCreacion: USUARIO_SISTEMA,
            fechaCreacion: new Date(),
            idFechaCorte: fechaCorteUsuario.id,
          })
        }
      }

      if (fichasDeAssitencias.length > 0) {
        await this.asistenciaRepository.crearFichaMasivo(
          fichasDeAssitencias,
          transaction
        )
      }
    }
    return usuariosHorarioAsignado.length === 0
  }

  crearDiccionario(array: any[], clave: string) {
    const diccionario = {}
    for (const elemento of array) {
      if (elemento[clave] === undefined) {
        throw new Error(
          `La clave '${clave}' no existe en el array de elementos.`
        )
      }
      diccionario[elemento[clave]] = elemento
    }
    return diccionario
  }

  async obtenerAsistenciasPorFecha(
    idUsuario: string | null,
    fecha: string,
    transaction: EntityManager
  ) {
    return await this.asistenciaRepository.buscarFichasDeAsistenciasIguales(
      idUsuario,
      fecha,
      transaction
    )
  }

  async actualizarDatosAsistencia(fecha?: string) {
    try {
      const fechaActualYYYYMMDD = !fecha
        ? DateService.obtenerFechaActualYYYYMMDD()
        : fecha
      const op = async (transaction: EntityManager) => {
        await this.actualizarDatosAsistenciaPorFecha(
          fechaActualYYYYMMDD,
          transaction
        )
      }
      await this.asistenciaRepository.runTransaction(op)
    } catch (error) {
      throw new Error('Ocurrió un error al generar la ficha de asistencia')
    }
  }

  async actualizarDatosAsistenciaPorFecha(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    try {
      const fecha =
        fechaActualYYYYMMDD ?? DateService.obtenerFechaActualYYYYMMDD()

      const asistencias =
        await this.asistenciaRepository.obtenerAsistenciasPorFechas(
          fecha,
          fecha,
          transaction,
          idsUsuarios
        )
      await this.actualizarDetalleAsistencia(asistencias, transaction)
    } catch (error) {
      this.logger.error(`Error al actualizar asistencias: ${error}`)
    }
  }

  async obtenerAsistenciasPorRangoFechas(
    fechaInicio: string,
    fechaFin: string,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    try {
      return await this.asistenciaRepository.obtenerAsistenciasPorRangoFechas(
        fechaInicio,
        fechaFin,
        idUsuario,
        transaction
      )
    } catch (error) {
      throw new Error(error?.message ?? error)
    }
  }

  concatenarFechaYHora(fecha: string, hora: string) {
    if (!hora) return null
    return HorarioHoraService.horaCadenaHHMMAFormatoHoraHHMMSS(fecha, hora)
  }

  calcularPeriodoCompensacion(
    compensacion: ObservacionAsistencia,
    periodo: Periodo
  ) {
    try {
      const Data: PeriodoEntradaSalida = {
        entradaMarcacion: null,
        salidaMarcacion: null,
        entradaObservacion: [],
        salidaObservacion: [],
        minutosDeAtrazo: 0,
      }
      const observacion: ObservacionAsistencia = {
        cite: compensacion.cite,
        horaInicio: compensacion.horaInicio,
        horaFin: compensacion.horaFin,
        horaOmision: compensacion.horaOmision,
        observacion: compensacion.observacion,
        tipo: compensacion.tipo,
        sigla: compensacion.sigla,
        justificacion: null,
        idCompensacion: compensacion.idCompensacion,
        minutosTolerancia: '',
      }
      observacion.minutosTolerancia = periodo.minutosTolerancia
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.entradaMinima,
          periodo.horaEntrada,
          compensacion.horaInicio
        ) ||
        (HorarioHoraService.HoraEsMenorIgual(
          compensacion.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            compensacion.horaFin,
            periodo.horaSalida
          )) ||
        (HorarioHoraService.HoraEsMenorIgual(
          compensacion.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            compensacion.horaFin,
            periodo.entradaMaxima
          ))
      ) {
        periodo.horaEntrada = compensacion.horaInicio
        observacion.observacion = `${compensacion.observacion} ${compensacion.sigla}: ${compensacion.horaInicio}-${compensacion.horaFin}`
        Data.entradaObservacion.push(observacion)
      }
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.salidaMinima,
          periodo.horaSalida,
          compensacion.horaFin
        ) ||
        (HorarioHoraService.HoraEsMenorIgual(
          compensacion.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            compensacion.horaFin,
            periodo.horaSalida
          )) ||
        HorarioHoraService.HoraEstaEntreRango(
          periodo.horaSalida,
          periodo.salidaMaxima,
          compensacion.horaFin
        )
      ) {
        periodo.horaSalida = compensacion.horaFin
        periodo.salidaMinima = compensacion.horaFin
        observacion.observacion = `${compensacion.observacion} ${compensacion.sigla}: ${compensacion.horaInicio}-${compensacion.horaFin}`
        Data.salidaObservacion.push(observacion)
      }
      return Data
    } catch (error) {
      throw new Error(`Error al procesar solicitudes por periodo ${error}`)
    }
  }

  calcularMarcadoSolicitud(solicitud: ObservacionAsistencia, periodo: Periodo) {
    try {
      const Data: PeriodoEntradaSalida = {
        entradaMarcacion: null,
        salidaMarcacion: null,
        entradaObservacion: [],
        salidaObservacion: [],
        minutosDeAtrazo: 0,
      }
      const observacion: ObservacionAsistencia = {
        cite: solicitud.cite,
        horaInicio: solicitud.horaInicio,
        horaFin: solicitud.horaFin,
        horaOmision: solicitud.horaOmision,
        observacion: ``,
        tipo: solicitud.tipo,
        sigla: solicitud.sigla,
        justificacion: solicitud.justificacion,
        minutosTolerancia: '',
        solicitudEnMedioDeEntradaYSalida: false,
        horaInicioMaxima: solicitud.horaInicioMaxima,
      }
      let esMarcadoEntrada = false
      let esMarcadoSalida = false
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.entradaMinima,
          periodo.horaEntrada,
          solicitud.horaInicio
        ) ||
        (HorarioHoraService.HoraEsMenorIgual(
          solicitud.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            solicitud.horaFin,
            periodo.horaSalida
          )) ||
        (HorarioHoraService.HoraEsMenorIgual(
          solicitud.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            solicitud.horaFin,
            periodo.entradaMaxima
          ))
      ) {
        esMarcadoEntrada = true
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.entradaObservacion.push(observacion)
      }
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.salidaMinima,
          periodo.horaSalida,
          solicitud.horaFin
        ) ||
        (HorarioHoraService.HoraEsMenorIgual(
          solicitud.horaInicio,
          periodo.horaEntrada
        ) &&
          HorarioHoraService.HoraEsMayorIgual(
            solicitud.horaFin,
            periodo.horaSalida
          )) ||
        HorarioHoraService.HoraEstaEntreRango(
          periodo.horaSalida,
          periodo.salidaMaxima,
          solicitud.horaFin
        ) ||
        (HorarioHoraService.HoraEsMayorIgual(
          solicitud.horaFin,
          periodo.salidaMaxima
        ) &&
          HorarioHoraService.HoraEstaEntreRango(
            periodo.horaEntrada,
            periodo.horaSalida,
            solicitud.horaInicio
          ))
      ) {
        esMarcadoSalida = true
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.salidaObservacion.push(observacion)
      }
      if (
        HorarioHoraService.HoraEsMenorIgual(
          solicitud.horaInicio,
          periodo.horaEntrada
        ) &&
        (HorarioHoraService.HoraEstaEntreRango(
          periodo.entradaMinima,
          periodo.horaEntrada,
          solicitud.horaInicio
        ) ||
          HorarioHoraService.HoraEstaEntreRango(
            periodo.salidaMinima,
            periodo.horaSalida,
            solicitud.horaFin
          )) &&
        !esMarcadoEntrada
      ) {
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.entradaObservacion.push(observacion)
      }
      if (
        (HorarioHoraService.HoraEsMayorIgual(
          solicitud.horaFin,
          periodo.salidaMaxima
        ) ||
          HorarioHoraService.HoraEsMayorIgual(
            solicitud.horaFin,
            periodo.horaSalida
          )) &&
        (HorarioHoraService.HoraEstaEntreRango(
          periodo.entradaMinima,
          periodo.horaEntrada,
          solicitud.horaInicio
        ) ||
          HorarioHoraService.HoraEstaEntreRango(
            periodo.salidaMinima,
            periodo.horaSalida,
            solicitud.horaFin
          )) &&
        !esMarcadoSalida
      ) {
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.salidaObservacion.push(observacion)
      }
      const diferenciaDeHorasEntreInicioSolicitudYInicioPeriodo =
        HorarioHoraService.convertirNumeroAPositivo(
          HorarioHoraService.diferenciaDeMinutosEntreHorasHHMM(
            solicitud.horaInicio,
            periodo.horaEntrada
          )
        ) +
        HorarioHoraService.convertirNumeroAPositivo(
          HorarioHoraService.diferenciaDeMinutosEntreHorasHHMM(
            solicitud.horaFin,
            periodo.horaEntrada
          )
        )

      const diferenciaDeHorasEntreInicioSolicitudYSalidaPeriodo =
        HorarioHoraService.convertirNumeroAPositivo(
          HorarioHoraService.diferenciaDeMinutosEntreHorasHHMM(
            solicitud.horaInicio,
            periodo.salidaMinima
          )
        ) +
        HorarioHoraService.convertirNumeroAPositivo(
          HorarioHoraService.diferenciaDeMinutosEntreHorasHHMM(
            solicitud.horaFin,
            periodo.salidaMinima
          )
        )
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.horaEntrada,
          periodo.salidaMaxima,
          solicitud.horaInicio
        ) &&
        HorarioHoraService.HoraEsMayor(
          solicitud.horaInicio,
          periodo.horaEntrada
        ) &&
        diferenciaDeHorasEntreInicioSolicitudYInicioPeriodo <
        diferenciaDeHorasEntreInicioSolicitudYSalidaPeriodo &&
        !esMarcadoEntrada
      ) {
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.entradaObservacion.push({
          ...observacion,
          solicitudEnMedioDeEntradaYSalida: true,
        })
      }
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.horaEntrada,
          periodo.salidaMaxima,
          solicitud.horaInicio
        ) &&
        HorarioHoraService.HoraEsMenor(
          solicitud.horaFin,
          periodo.salidaMinima
        ) &&
        diferenciaDeHorasEntreInicioSolicitudYSalidaPeriodo <=
        diferenciaDeHorasEntreInicioSolicitudYInicioPeriodo &&
        !esMarcadoSalida
      ) {
        observacion.observacion = `${solicitud.observacion} ${solicitud.sigla}: ${solicitud.horaInicio}-${solicitud.horaFin}`
        Data.salidaObservacion.push({
          ...observacion,
          solicitudEnMedioDeEntradaYSalida: true,
        })
      }
      return Data
    } catch (error) {
      throw new Error(`Error al procesar solicitudes por periodo ${error}`)
    }
  }

  sacarMarcacionesPorPeriodoDeSolicitud(
    periodo: Periodo,
    marcaciones: Registro[],
    solicitudesSobrePuestas: boolean,
    entradaObservacion?: ObservacionAsistencia,
    salidaObservacion?: ObservacionAsistencia,
    sonSolicitudesContinuas?: boolean
  ) {
    try {
      const horaFinPeriodo = periodo.horaSalida
      const arrayMarcacionesEntradaPeriodo: {
        marcado: string
        omision: boolean
      }[] = []
      const arrayMarcacionesSalidaPeriodo: {
        marcado: string
        omision: boolean
      }[] = []
      const arrayEntradas: { marcado: string; omision: boolean }[] = []
      const arraySalidas: { marcado: string; omision: boolean }[] = []
      const arrayDeMarcacionesValidasEntrada: string[] = []
      const arrayDeMarcacionesValidasSalida: string[] = []
      let minutosDeAtraso = 0
      const MarcacionOficialSolicitud: PeriodoEntradaSalida = {
        entradaMarcacion: null,
        salidaMarcacion: null,
        entradaObservacion: [],
        salidaObservacion: [],
        minutosDeAtrazo: 0,
      }
      if (!entradaObservacion && !salidaObservacion) {
        return MarcacionOficialSolicitud
      }
      marcaciones.map((marcacion) => {
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.entradaMinima,
            periodo.entradaMaxima,
            marcacion.marcacion.hora
          )
        ) {
          arrayMarcacionesEntradaPeriodo.push({
            marcado: marcacion.marcacion.hora,
            omision: false,
          })
        }
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.salidaMinima,
            periodo.salidaMaxima,
            marcacion.marcacion.hora
          )
        ) {
          arrayMarcacionesSalidaPeriodo.push({
            marcado: marcacion.marcacion.hora,
            omision: false,
          })
        }
        if (entradaObservacion) {
          if (entradaObservacion.solicitudEnMedioDeEntradaYSalida) {
            const horaInicioMaxima =
              entradaObservacion.horaInicioMaxima && !solicitudesSobrePuestas
                ? entradaObservacion.horaInicioMaxima
                : entradaObservacion.horaFin
            if (
              HorarioHoraService.HoraEsMayor(
                marcacion.marcacion.hora,
                entradaObservacion.horaInicio
              ) &&
              HorarioHoraService.HoraEsMenor(
                marcacion.marcacion.hora,
                horaInicioMaxima
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
            const entradaObservacionMinima = solicitudesSobrePuestas
              ? HorarioHoraService.sumarMinutosAUnaHora(
                entradaObservacion.horaFin,
                ENTRADA_OBSERVACION_MAXIMA
              )
              : periodo.salidaMinima
            if (
              HorarioHoraService.HoraEstaEntreRango(
                horaInicioMaxima,
                entradaObservacionMinima,
                marcacion.marcacion.hora
              )
            ) {
              arrayEntradas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          } else {
            const entradaObservacionMinima = solicitudesSobrePuestas
              ? HorarioHoraService.sumarMinutosAUnaHora(
                entradaObservacion.horaFin,
                ENTRADA_OBSERVACION_MAXIMA
              )
              : periodo.horaSalida
            if (
              HorarioHoraService.HoraEstaEntreRango(
                entradaObservacion.horaFin,
                entradaObservacionMinima,
                marcacion.marcacion.hora
              ) ||
              HorarioHoraService.HoraEstaEntreRango(
                entradaObservacion.horaInicio,
                entradaObservacion.horaFin,
                marcacion.marcacion.hora
              )
            ) {
              arrayEntradas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          }
        }
        if (salidaObservacion) {
          if (salidaObservacion.solicitudEnMedioDeEntradaYSalida) {
            if (
              (salidaObservacion.horaInicioMaxima &&
                HorarioHoraService.HoraEsMayor(
                  marcacion.marcacion.hora,
                  salidaObservacion.horaInicioMaxima
                ) &&
                HorarioHoraService.HoraEsMenor(
                  marcacion.marcacion.hora,
                  salidaObservacion.horaFin
                )) ||
              HorarioHoraService.HoraEstaEntreRango(
                salidaObservacion.horaFin,
                periodo.salidaMinima,
                marcacion.marcacion.hora
              )
            ) {
              arrayEntradas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }

            if (
              salidaObservacion.horaInicioMaxima &&
              HorarioHoraService.HoraEsMayorIgual(
                marcacion.marcacion.hora,
                salidaObservacion.horaInicio
              ) &&
              HorarioHoraService.HoraEsMenorIgual(
                marcacion.marcacion.hora,
                salidaObservacion.horaInicioMaxima
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          } else {
            if (
              HorarioHoraService.HoraEstaEntreRango(
                salidaObservacion.horaInicio,
                periodo.salidaMaxima,
                marcacion.marcacion.hora
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
              if (sonSolicitudesContinuas) {
                arrayEntradas.push({
                  marcado: marcacion.marcacion.hora,
                  omision: false,
                })
              }
            }
          }
        }
      })
      if (
        entradaObservacion &&
        !entradaObservacion.solicitudEnMedioDeEntradaYSalida
      ) {
        if (arrayEntradas.length === 0) {
          if (
            arrayMarcacionesEntradaPeriodo.length === 0 &&
            arrayMarcacionesSalidaPeriodo.length === 0
          ) {
            MarcacionOficialSolicitud.entradaObservacion.push(AusenciaType)
          }
        } else {
          entradaObservacion.marcacionFin = arrayEntradas[0].marcado
          arrayDeMarcacionesValidasEntrada.push(arrayEntradas[0].marcado)
          minutosDeAtraso =
            minutosDeAtraso +
            this.calcularMinutosDeAtrazo(
              arrayEntradas[0].marcado,
              periodo,
              entradaObservacion
            )
          if (minutosDeAtraso && minutosDeAtraso > 0) {
            entradaObservacion.atraso = minutosDeAtraso
          }
        }
      }
      if (
        salidaObservacion &&
        !salidaObservacion.solicitudEnMedioDeEntradaYSalida
      ) {
        if (arraySalidas.length === 0) {
          if (salidaObservacion.horaFin !== horaFinPeriodo) {
            MarcacionOficialSolicitud.salidaObservacion.push(NoMarcoSalidaType)
          }

          marcaciones.map((marcacion) => {
            const tolerancia = HorarioHoraService.restarMinutos(
              salidaObservacion.horaInicio,
              TOLERANCIA_SOLICITUD
            )
            if (
              HorarioHoraService.HoraEstaEntreRango(
                tolerancia,
                salidaObservacion.horaInicio,
                marcacion.marcacion.hora
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          })
          if (arraySalidas.length > 0) {
            if (salidaObservacion.horaFin !== horaFinPeriodo) {
              MarcacionOficialSolicitud.salidaObservacion.push(AusenciaType)
            }
            salidaObservacion.marcacionInicio =
              arraySalidas[arraySalidas.length - 1].marcado
            arrayDeMarcacionesValidasSalida.push(
              arraySalidas[arraySalidas.length - 1].marcado
            )
          } else {
            if (
              !sonSolicitudesContinuas &&
              salidaObservacion &&
              salidaObservacion.marcacionInicio !== null
            ) {
              MarcacionOficialSolicitud.salidaObservacion.push(AusenciaType)
            }
          }
        } else {
          salidaObservacion.marcacionInicio =
            arraySalidas[arraySalidas.length - 1].marcado
          arrayDeMarcacionesValidasSalida.push(
            arraySalidas[arraySalidas.length - 1].marcado
          )
        }
      }

      if (
        entradaObservacion &&
        entradaObservacion.solicitudEnMedioDeEntradaYSalida &&
        !salidaObservacion
      ) {
        if (arraySalidas.length === 0) {
          marcaciones.map((marcacion) => {
            if (
              HorarioHoraService.HoraEstaEntreRango(
                periodo.horaEntrada,
                entradaObservacion.horaInicio,
                marcacion.marcacion.hora
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          })
          if (arraySalidas.length > 0) {
            // TODO: Validar si marcó solicitud de salida antes de tiempo
            let validarMarcacionEntrada = false
            marcaciones.map((marcacion) => {
              const tolerancia = HorarioHoraService.restarMinutos(
                entradaObservacion.horaInicio,
                TOLERANCIA_SALIDA_SOLICITUD
              )
              if (
                HorarioHoraService.HoraEstaEntreRango(
                  tolerancia,
                  entradaObservacion.horaInicio,
                  marcacion.marcacion.hora
                )
              ) {
                validarMarcacionEntrada = true
              }
            })

            if (validarMarcacionEntrada) {
              const ultimaMarcacionSalida =
                arraySalidas[arraySalidas.length - 1].marcado

              if (
                HorarioHoraService.HoraEstaEntreRango(
                  entradaObservacion.horaInicio,
                  entradaObservacion.horaFin,
                  ultimaMarcacionSalida
                )
              ) {
                entradaObservacion.marcacionInicio = ultimaMarcacionSalida
              }

              MarcacionOficialSolicitud.entradaObservacion.push(AusenciaType)
            } else {
              MarcacionOficialSolicitud.entradaObservacion.push(
                LlamadaAtencionType
              )
            }
          }
        } else {
          entradaObservacion.marcacionInicio =
            arraySalidas[arraySalidas.length - 1].marcado
          arrayDeMarcacionesValidasEntrada.push(
            arraySalidas[arraySalidas.length - 1].marcado
          )
        }
        if (arrayEntradas.length === 0) {
          MarcacionOficialSolicitud.entradaObservacion.push(
            NoMarcoEntradaPermisoType
          )
          if (arrayMarcacionesSalidaPeriodo.length === 0) {
            MarcacionOficialSolicitud.entradaObservacion.push(AusenciaType)
          }
        } else {
          minutosDeAtraso =
            minutosDeAtraso +
            this.calcularMinutosDeAtrazo(
              arrayEntradas[0].marcado,
              periodo,
              entradaObservacion
            )
          if (minutosDeAtraso && minutosDeAtraso > 0) {
            entradaObservacion.atraso = minutosDeAtraso
          }
          entradaObservacion.marcacionFin = arrayEntradas[0].marcado
          arrayDeMarcacionesValidasEntrada.push(arrayEntradas[0].marcado)
        }
      }
      if (
        salidaObservacion &&
        salidaObservacion.solicitudEnMedioDeEntradaYSalida &&
        !entradaObservacion
      ) {
        if (arraySalidas.length === 0) {
          MarcacionOficialSolicitud.salidaObservacion.push(
            NoMarcoSalidaPermisoType
          )
          const entradaMaxima = solicitudesSobrePuestas
            ? HorarioHoraService.subtraerHorasAUnaHora(
              salidaObservacion.horaInicio,
              1
            )
            : periodo.entradaMaxima
          marcaciones.map((marcacion) => {
            if (
              HorarioHoraService.HoraEstaEntreRango(
                entradaMaxima,
                salidaObservacion.horaInicio,
                marcacion.marcacion.hora
              )
            ) {
              arraySalidas.push({
                marcado: marcacion.marcacion.hora,
                omision: false,
              })
            }
          })
          if (arraySalidas.length > 0) {
            MarcacionOficialSolicitud.salidaObservacion.push(AusenciaType)
            salidaObservacion.marcacionInicio =
              arraySalidas[arraySalidas.length - 1].marcado
            arrayDeMarcacionesValidasSalida.push(
              arraySalidas[arraySalidas.length - 1].marcado
            )
          }
        } else {
          if (!sonSolicitudesContinuas) {
            salidaObservacion.marcacionInicio =
              arraySalidas[arraySalidas.length - 1].marcado
            arrayDeMarcacionesValidasSalida.push(
              arraySalidas[arraySalidas.length - 1].marcado
            )
          } else {
            salidaObservacion.marcacionFin =
              arraySalidas[arraySalidas.length - 1].marcado
            arrayDeMarcacionesValidasSalida.push(
              arraySalidas[arraySalidas.length - 1].marcado
            )
          }
        }
        if (arrayEntradas.length === 0) {
          if (arrayMarcacionesSalidaPeriodo.length === 0) {
            MarcacionOficialSolicitud.salidaObservacion.push(AusenciaType)
          }
        } else {
          this.logger.info(entradaObservacion)
          let horaEntradaSolicitud = arrayEntradas[0].marcado
          if (!sonSolicitudesContinuas && !salidaObservacion.marcacionFin) {
            salidaObservacion.marcacionFin = arrayEntradas[0].marcado
          } else {
            horaEntradaSolicitud =
              arraySalidas.length > 0
                ? arraySalidas[arraySalidas.length - 1].marcado
                : horaEntradaSolicitud
          }
          salidaObservacion.marcacionFin = horaEntradaSolicitud
          arrayEntradas.push({
            marcado: horaEntradaSolicitud,
            omision: false,
          })
          minutosDeAtraso =
            minutosDeAtraso +
            this.calcularMinutosDeAtrazo(
              horaEntradaSolicitud,
              periodo,
              salidaObservacion
            )
          if (minutosDeAtraso && minutosDeAtraso > 0) {
            salidaObservacion.atraso = minutosDeAtraso
          }
        }
      }

      MarcacionOficialSolicitud.entradaMarcacion = null
      MarcacionOficialSolicitud.salidaMarcacion = null
      MarcacionOficialSolicitud.minutosDeAtrazo = minutosDeAtraso
        ? minutosDeAtraso
        : 0

      return MarcacionOficialSolicitud
    } catch (error) {
      throw new Error(`Error al procesar marcaciones por periodo ${error}`)
    }
  }

  sacarMarcacionesPorPeriodo(
    periodo: Periodo,
    marcaciones: Registro[],
    omisiones: string[],
    fecha: string,
    tieneObservacionEntrada?: boolean,
    tieneObservacionSalida?: boolean,
    esSolicitudContinuaEntrada?: boolean
  ) {
    try {
      let TieneInacistencia = false
      const arrayEntradas: { marcado: string; omision: boolean }[] = []
      const arraySalidas: { marcado: string; omision: boolean }[] = []
      marcaciones.map((marcacion) => {
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.entradaMinima,
            periodo.entradaMaxima,
            marcacion.marcacion.hora
          )
        ) {
          arrayEntradas.push({
            marcado: marcacion.marcacion.hora,
            omision: false,
          })
        }
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.horaSalida,
            periodo.salidaMaxima,
            marcacion.marcacion.hora
          )
        ) {
          arraySalidas.push({
            marcado: marcacion.marcacion.hora,
            omision: false,
          })
        }
      })

      omisiones.map((omision) => {
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.entradaMinima,
            periodo.entradaMaxima,
            omision
          )
        ) {
          arrayEntradas.push({
            marcado: omision,
            omision: true,
          })
        }
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.salidaMinima,
            periodo.salidaMaxima,
            omision
          )
        ) {
          arraySalidas.push({
            marcado: omision,
            omision: true,
          })
        }
      })
      if (omisiones.length > 0) {
        arrayEntradas.sort((entradaA, entradaB) => {
          const horaMarcadoA =
            entradaA.marcado?.split(':').slice(0, 2).join(':') ?? ''
          const horaMarcadoB =
            entradaB.marcado?.split(':').slice(0, 2).join(':') ?? ''

          return horaMarcadoA.localeCompare(horaMarcadoB)
        })
        arraySalidas.sort((salidaA, salidaB) => {
          const horaMarcadoA = salidaA.marcado.split(':').slice(0, 2).join(':')
          const horaMarcadoB = salidaB.marcado.split(':').slice(0, 2).join(':')
          return horaMarcadoA.localeCompare(horaMarcadoB)
        })
      }

      const arrayEntradaObservacion: ObservacionAsistencia[] = []
      const arraySalidaObservacion: ObservacionAsistencia[] = []

      if (arrayEntradas.length === 0 && !tieneObservacionEntrada) {
        const horasDeDiferencia = HorarioHoraService.diferenciaEntreHoras(
          periodo.entradaMaxima,
          periodo.salidaMinima
        )
        const newEntradaMAxima = HorarioHoraService.sumarMinutosAUnaHora(
          periodo.entradaMaxima,
          horasDeDiferencia / 2
        )
        marcaciones.map((marcacion) => {
          if (
            HorarioHoraService.HoraEstaEntreRango(
              periodo.entradaMaxima,
              newEntradaMAxima,
              marcacion.marcacion.hora
            )
          ) {
            arrayEntradas.push({
              marcado: marcacion.marcacion.hora,
              omision: false,
            })
          }
        })
        if (arrayEntradas.length > 0 && !esSolicitudContinuaEntrada) {
          TieneInacistencia = true
          arrayEntradaObservacion.push(InasistenciaType)
        }
      }
      if (arraySalidas.length === 0 && !tieneObservacionSalida) {
        const horasDeDiferencia = HorarioHoraService.diferenciaEntreHoras(
          periodo.entradaMaxima,
          periodo.salidaMinima
        )
        const newEntradaMAxima = HorarioHoraService.sumarMinutosAUnaHora(
          periodo.entradaMaxima,
          horasDeDiferencia / 2
        )
        marcaciones.map((marcacion) => {
          if (
            HorarioHoraService.HoraEsMayor(
              marcacion.marcacion.hora,
              newEntradaMAxima
            ) &&
            HorarioHoraService.HoraEsMenor(
              marcacion.marcacion.hora,
              periodo.horaSalida
            )
          ) {
            arraySalidas.push({
              marcado: marcacion.marcacion.hora,
              omision: false,
            })
          }
        })
        if (arraySalidas.length > 0) {
          arraySalidaObservacion.push(AusenciaType)
        }
      }
      const minutosDeAtraso =
        arrayEntradas.length > 0 &&
          !tieneObservacionEntrada &&
          !TieneInacistencia
          ? this.calcularMinutosDeAtrazo(
            arrayEntradas[0].marcado,
            periodo,
            undefined
          )
          : 0

      if (minutosDeAtraso && minutosDeAtraso > 0) {
        arrayEntradaObservacion.push(AtrasoMinutosFuncion(minutosDeAtraso))
      }
      const { pasoEntradaPeriodo, pasoSalidaPeriodo } = this.pasoLaHoraPeriodo(
        fecha,
        periodo.entradaMaxima,
        periodo.salidaMaxima
      )
      if (
        arrayEntradas.length === 0 &&
        !tieneObservacionEntrada &&
        arraySalidas.length === 0 &&
        !tieneObservacionSalida &&
        pasoEntradaPeriodo &&
        pasoSalidaPeriodo
      ) {
        if (arrayEntradas.length === 0 && !tieneObservacionEntrada) {
          arrayEntradaObservacion.push(AusenciaType)
        }

        if (arraySalidas.length === 0 && !tieneObservacionSalida) {
          arraySalidaObservacion.push(AusenciaType)
        }
      } else {
        if (
          arrayEntradas.length === 0 &&
          !tieneObservacionEntrada &&
          pasoEntradaPeriodo
        ) {
          arrayEntradaObservacion.push(OmisionType)
        }

        if (
          arraySalidas.length === 0 &&
          !tieneObservacionSalida &&
          pasoSalidaPeriodo
        ) {
          arraySalidaObservacion.push(OmisionType)
        }
      }

      const MarcacionOficial: PeriodoEntradaSalida = {
        entradaMarcacion:
          arrayEntradas.length > 0 &&
            !tieneObservacionEntrada &&
            !esSolicitudContinuaEntrada
            ? `${arrayEntradas[0].omision ? 'OM: ' : ''}${arrayEntradas[0].marcado
            }`
            : null,
        salidaMarcacion: (() => {
          if (arraySalidas.length === 0 || tieneObservacionSalida) return null

          const ultimaSalida = arraySalidas[arraySalidas.length - 1]
          if (!ultimaSalida) return null

          const prefijo = ultimaSalida.omision ? 'OM: ' : ''
          const marcado =
            HorarioHoraService.HoraEstaEntreRango(
              periodo.salidaMinima,
              periodo.salidaMaxima,
              arraySalidas[arraySalidas.length - 1].marcado
            ) && ultimaSalida.marcado
              ? ultimaSalida.marcado
              : null

          return marcado ? `${prefijo}${marcado}` : null
        })(),
        entradaObservacion: arrayEntradaObservacion,
        salidaObservacion: arraySalidaObservacion,
        minutosDeAtrazo: minutosDeAtraso ? minutosDeAtraso : 0,
      }
      return MarcacionOficial
    } catch (error) {
      throw new Error(`Error al procesar marcaciones por periodo ${error}`)
    }
  }

  pasoLaHoraPeriodo(
    fecha: string,
    entradaMaxima: string,
    salidaMaxima: string
  ) {
    const fechaActual = DateService.obtenerFecha(
      DateService.obtenerFechaActualYYYYMMDD()
    )
    const fechaAsistencia = DateService.obtenerFecha(fecha)
    let pasoEntradaPeriodo = true
    let pasoSalidaPeriodo = true
    if (DateService.fechaMayorOIgualA(fechaAsistencia, fechaActual)) {
      const horaActual = DateService.obtenerHoraActual()
      pasoEntradaPeriodo = DateService.horaMinutosEsMayorQue(
        horaActual,
        entradaMaxima
      )
      pasoSalidaPeriodo = DateService.horaMinutosEsMayorQue(
        horaActual,
        salidaMaxima
      )
    }
    return {
      pasoEntradaPeriodo,
      pasoSalidaPeriodo,
    }
  }

  calcularMinutosDeAtrazo(
    marcacion: string,
    periodo: Periodo,
    entradaObservacion?: ObservacionAsistencia
  ) {
    if (entradaObservacion) {
      let minutosAtrasoData = 0
      if (entradaObservacion.horaOmision === '-') {
        const minutosDeAtraso = HorarioHoraService.diferenciaEntreHoras(
          entradaObservacion.horaFin,
          marcacion
        )
        minutosAtrasoData =
          minutosAtrasoData + (minutosDeAtraso > 0 ? minutosDeAtraso : 0)
      }
      if (entradaObservacion.idCompensacion) {
        if (
          HorarioHoraService.HoraEstaEntreRango(
            periodo.horaEntrada,
            periodo.entradaMaxima,
            marcacion
          )
        ) {
          const horaConTolerancia = HorarioHoraService.agregarMinutosAHHmm(
            periodo.horaEntrada,
            Number(periodo.minutosTolerancia)
          )
          minutosAtrasoData = HorarioHoraService.diferenciaEntreHoras(
            horaConTolerancia,
            marcacion
          )
        }
      }
      return minutosAtrasoData > 0 ? minutosAtrasoData : 0
    } else {
      if (
        HorarioHoraService.HoraEstaEntreRango(
          periodo.horaEntrada,
          periodo.entradaMaxima,
          marcacion
        )
      ) {
        const horaConTolerancia = HorarioHoraService.agregarMinutosAHHmm(
          periodo.horaEntrada,
          Number(periodo.minutosTolerancia)
        )
        const minutosDeAtraso = HorarioHoraService.diferenciaEntreHoras(
          horaConTolerancia,
          marcacion
        )
        return minutosDeAtraso > 0 ? minutosDeAtraso : 0
      }
      return 0
    }
  }

  calcularSalidaMaxima(
    horaInicio: string | undefined,
    horaFin: string | undefined
  ) {
    if (horaInicio && horaFin) {
      const horasDeDiferencia = HorarioHoraService.diferenciaEntreHoras(
        horaInicio,
        horaFin
      )

      const horaMaxima = HorarioHoraService.sumarMinutosAUnaHora(
        horaInicio,
        horasDeDiferencia / 2
      )
      return horaMaxima
    }
    return horaInicio
  }

  procesarPorPeriodo(
    periodo: Periodo,
    detallesSolicitud: DetalleSolicitudesDeSalidaSigla[],
    arrayRegistrosMarcacion: Registro[],
    feriados: Feriados | null,
    detallesCompensaciones: DetalleCompensacion[],
    fechaAsistencia: string,
    solicitudesSobrePuestas: boolean
  ) {
    const arrayOmisiones: string[] = []
    const DatosPeriodo: PeriodoEntradaSalida = {
      entradaMarcacion: null,
      salidaMarcacion: null,
      entradaObservacion: [],
      salidaObservacion: [],
      minutosDeAtrazo: 0,
    }
    if (feriados) {
      DatosPeriodo.entradaMarcacion = AusenciaAsistenciaType.FERIADO
      DatosPeriodo.salidaMarcacion = AusenciaAsistenciaType.FERIADO
      DatosPeriodo.entradaObservacion = [FeriadoFuncion(feriados.nombre)]
      DatosPeriodo.salidaObservacion = DatosPeriodo.entradaObservacion
      return DatosPeriodo
    }
    for (const compensacion of detallesCompensaciones) {
      const respuestaCompensacion = this.calcularPeriodoCompensacion(
        {
          cite: compensacion.solicitudSalida.cite,
          horaInicio: compensacion.horaInicio,
          horaFin: compensacion.horaFin,
          horaOmision: '-',
          observacion: AusenciaAsistenciaType.COMPENSACION,
          tipo: AusenciaAsistenciaType.COMPENSACION,
          sigla: compensacion.solicitudSalida.permiso.sigla,
          justificacion: null,
          idCompensacion: compensacion.id,
        },
        periodo
      )
      DatosPeriodo.entradaObservacion.push(
        ...respuestaCompensacion.entradaObservacion
      )
      DatosPeriodo.salidaObservacion.push(
        ...respuestaCompensacion.salidaObservacion
      )
    }

    let TieneObservacionesEntrada = false
    let TieneobsevacionesSalida = false
    const marcacionesEntrada: string[] = []
    const marcacionesSalida: string[] = []
    let sonSolicitudesContinuas = false
    let DataEntrada: ObservacionAsistencia | null = null

    let esSolicitudesSalida = false
    let esSolicitudContinuaEntrada = false

    if (detallesSolicitud.length > 0) {
      const solicitudesFiltradas: DetalleSolicitudesDeSalidaSigla[] = []

      if (detallesSolicitud.length === 1) {
        solicitudesFiltradas.push(detallesSolicitud[0])
      } else {
        const solicitudesOrdenadas = detallesSolicitud.sort(
          (
            detalleMenor: DetalleSolicitudesDeSalidaSigla,
            detalleMayor: DetalleSolicitudesDeSalidaSigla
          ) => {
            const horaInicioA =
              detalleMenor.detalleSolicitudSalida?.horaInicio ?? ''
            const horaInicioB =
              detalleMayor.detalleSolicitudSalida?.horaInicio ?? ''

            return horaInicioA.localeCompare(horaInicioB)
          }
        )

        for (let i = 0; i < solicitudesOrdenadas.length; i++) {
          const actual = solicitudesOrdenadas[i]
          const siguiente = solicitudesOrdenadas[i + 1]
          const horaFinActual = actual?.detalleSolicitudSalida?.horaFin
          const horaInicioSiguiente =
            siguiente?.detalleSolicitudSalida?.horaInicio

          const horaFinSiguiente = siguiente?.detalleSolicitudSalida?.horaFin

          const horaInicioActual = actual?.detalleSolicitudSalida?.horaInicio

          if (horaFinSiguiente === periodo.horaSalida) {
            esSolicitudesSalida = true
          }

          if (horaInicioActual === periodo.horaEntrada) {
            esSolicitudContinuaEntrada = true
          }
          if (
            horaFinActual &&
            horaInicioSiguiente &&
            DateService.esHoraMayorOIgual(horaFinActual, horaInicioSiguiente)
          ) {
            sonSolicitudesContinuas = true
            DataEntrada = {
              cite: solicitudesOrdenadas[i].cite,
              tipo: solicitudesOrdenadas[i].tipoSolicitud,
              horaFin:
                solicitudesOrdenadas[i].detalleSolicitudSalida?.horaFin ?? '',
              horaInicio:
                solicitudesOrdenadas[i].detalleSolicitudSalida?.horaInicio ??
                '',
              horaOmision: '-',
              justificacion: solicitudesOrdenadas[i].justificacion,
              observacion: `${solicitudesOrdenadas[i].horaOmison
                ? 'Solicitud'
                : `Permiso ${solicitudesOrdenadas[i].sigla} ${solicitudesOrdenadas[i].detalleSolicitudSalida
                  ?.horaInicio ?? ''
                }-${solicitudesOrdenadas[i].detalleSolicitudSalida?.horaFin ??
                ''
                }`
                }`,
              sigla: solicitudesOrdenadas[i].sigla,
            }
            continue
          }

          solicitudesFiltradas.push(actual)
        }
      }

      for (const detalle of solicitudesFiltradas) {
        const response = this.calcularMarcadoSolicitud(
          {
            cite: detalle.cite,
            tipo: detalle.tipoSolicitud,
            sigla: detalle.sigla,
            horaInicio: detalle.detalleSolicitudSalida?.horaInicio ?? '',
            horaFin: detalle.detalleSolicitudSalida?.horaFin ?? '',
            horaOmision: detalle.horaOmison ? detalle.horaOmison : '-',
            observacion: `${detalle.horaOmison ? 'Solicitud' : 'Permiso'}`,
            justificacion: detalle.justificacion,
            horaInicioMaxima: this.calcularSalidaMaxima(
              detalle.detalleSolicitudSalida?.horaInicio,
              detalle.detalleSolicitudSalida?.horaFin
            ),
          },
          periodo
        )
        if (response.entradaObservacion.length > 0) {
          DatosPeriodo.entradaObservacion.push(response.entradaObservacion[0])
          if (detalle.horaOmison) {
            arrayOmisiones.push(detalle.horaOmison)
            continue
          }
          if (
            !response.entradaObservacion[0].solicitudEnMedioDeEntradaYSalida
          ) {
            TieneObservacionesEntrada = true
          }
        }

        if (response.salidaObservacion.length > 0) {
          DatosPeriodo.salidaObservacion.push(response.salidaObservacion[0])

          if (detalle.horaOmison) {
            arrayOmisiones.push(detalle.horaOmison)
            continue
          }
          if (!response.salidaObservacion[0].solicitudEnMedioDeEntradaYSalida) {
            TieneobsevacionesSalida = true
          }
        }

        if (
          response.salidaObservacion.length > 0 &&
          !response.salidaObservacion[0].solicitudEnMedioDeEntradaYSalida &&
          response.entradaObservacion.length > 0 &&
          !response.entradaObservacion[0].solicitudEnMedioDeEntradaYSalida
        ) {
          continue
        }

        if (
          response.entradaObservacion.length > 0 ||
          response.salidaObservacion.length > 0
        ) {
          const ObservacionesDeMarcacionesPorSolicitud =
            this.sacarMarcacionesPorPeriodoDeSolicitud(
              periodo,
              arrayRegistrosMarcacion,
              solicitudesSobrePuestas,
              response.entradaObservacion.length > 0
                ? response.entradaObservacion[0]
                : undefined,
              response.salidaObservacion.length > 0
                ? response.salidaObservacion[0]
                : undefined,
              sonSolicitudesContinuas
            )

          if (ObservacionesDeMarcacionesPorSolicitud.entradaMarcacion) {
            marcacionesEntrada.push(
              ...ObservacionesDeMarcacionesPorSolicitud.entradaMarcacion.split(
                ','
              )
            )
          }
          if (ObservacionesDeMarcacionesPorSolicitud.salidaMarcacion) {
            marcacionesSalida.push(
              ...ObservacionesDeMarcacionesPorSolicitud.salidaMarcacion.split(
                ','
              )
            )
          }

          DatosPeriodo.entradaObservacion.push(
            ...ObservacionesDeMarcacionesPorSolicitud.entradaObservacion
          )
          DatosPeriodo.salidaObservacion.push(
            ...ObservacionesDeMarcacionesPorSolicitud.salidaObservacion
          )
          DatosPeriodo.minutosDeAtrazo =
            DatosPeriodo.minutosDeAtrazo +
            ObservacionesDeMarcacionesPorSolicitud.minutosDeAtrazo
        }
      }
    }

    const marcacionOficial = this.sacarMarcacionesPorPeriodo(
      periodo,
      arrayRegistrosMarcacion,
      arrayOmisiones,
      fechaAsistencia,
      TieneObservacionesEntrada,
      TieneobsevacionesSalida,
      esSolicitudContinuaEntrada
    )
    if (marcacionOficial.entradaMarcacion) {
      marcacionesEntrada.push(marcacionOficial.entradaMarcacion)
    }
    if (marcacionOficial.salidaMarcacion) {
      marcacionesSalida.push(marcacionOficial.salidaMarcacion)
    }
    DatosPeriodo.entradaMarcacion =
      marcacionesEntrada.length > 0 ? marcacionesEntrada.join() : null
    DatosPeriodo.salidaMarcacion =
      marcacionesSalida.length > 0 ? marcacionesSalida.join() : null

    if (sonSolicitudesContinuas && DataEntrada) {
      let observacionesSalida = DatosPeriodo.salidaObservacion
      observacionesSalida = observacionesSalida.filter(
        (item) => item.observacion !== 'No marco Salida Permiso'
      )

      let observacionesEntrada = marcacionOficial.entradaObservacion
      observacionesEntrada = observacionesEntrada.filter(
        (item) => item.observacion !== 'OMISION'
      )

      observacionesEntrada = observacionesEntrada.filter(
        (item) => item.observacion !== 'AUSENCIA'
      )

      if (esSolicitudesSalida && arrayRegistrosMarcacion.length > 0) {
        const horaMayor = arrayRegistrosMarcacion.reduce((mayor, actual) => {
          return actual.marcacion.hora > mayor ? actual.marcacion.hora : mayor
        }, arrayRegistrosMarcacion[0].marcacion.hora)
        DataEntrada.marcacionInicio = horaMayor
      }

      DatosPeriodo.entradaObservacion.push(DataEntrada)
      DatosPeriodo.entradaObservacion.push(...observacionesEntrada)
      DatosPeriodo.salidaObservacion = observacionesSalida

      DatosPeriodo.salidaObservacion[0]
    } else {
      DatosPeriodo.entradaObservacion.push(
        ...marcacionOficial.entradaObservacion
      )
    }

    DatosPeriodo.salidaObservacion.push(...marcacionOficial.salidaObservacion)
    DatosPeriodo.minutosDeAtrazo =
      DatosPeriodo.minutosDeAtrazo + marcacionOficial.minutosDeAtrazo

    return DatosPeriodo
  }

  async procesarAsistenciaPorPeriodo(
    asistencia: Asistencia,
    feriados: Feriados | null,
    solicitudesDeSalida: SolicitudSalida[],
    detallesSolicitudes: DetalleSolicitudSalida[],
    detallesCompensaciones: DetalleCompensacion[]
  ) {
    try {
      const DataArray: PeriodoEntradaSalida[] = []
      const arrayDetalleSolicitudesDeSalida: DetalleSolicitudesDeSalidaSigla[] =
        []
      detallesSolicitudes.map((detalle) => {
        const marcadoHomision = detalle.solicitudSalida.horaMarcadoOmision
          ? detalle.solicitudSalida.horaMarcadoOmision
          : null
        const justificacion: justificacion | null = detalle.solicitudSalida
          .justificacion
          ? {
            idJustificacion: detalle.solicitudSalida.justificacion.id,
            nombre: detalle.solicitudSalida.justificacion.nombre,
            esDescontableRefrigerio:
              detalle.solicitudSalida.justificacion.esDescontableRefrigerio,
            sigla: detalle.solicitudSalida.justificacion.sigla,
          }
          : null
        if (
          DateService.sonFechasSimilares(
            DateService.formatearFechaYYYYMMDD(detalle.fechaSolicitudSalida),
            DateService.formatearFechaYYYYMMDD(asistencia.fecha)
          )
        ) {
          arrayDetalleSolicitudesDeSalida.push({
            detalleSolicitudSalida: detalle,
            sigla: detalle.solicitudSalida.permiso.sigla,
            horaOmison: marcadoHomision,
            idSolicitud: detalle.solicitudSalida.id,
            cite: detalle.solicitudSalida.cite,
            tipoSolicitud: detalle.solicitudSalida.permiso.nombre,
            justificacion: justificacion,
            metadata: detalle.solicitudSalida.metadata,
          })
        }
      })

      const solicitudesSobrePuestas =
        this.solicitudesSobrePuestas(solicitudesDeSalida)

      const nuevoSolicitud = solicitudesDeSalida.map((solicitud) => {
        const fechaInicio = DateService.formatearFechaDDMMYYYY(
          solicitud.fechaInicio
        )
        const fechaFin = DateService.formatearFechaDDMMYYYY(solicitud.fechaFin)
        let horaInicio = solicitud.horaInicio
        let horaFin = solicitud.horaFin
        if (solicitud.horasDinamicas) {
          const fechaInicioDinamica = solicitud.arrayHorasDinamicas?.find(
            (solicitud) =>
              DateService.sonFechasSimilares(
                DateService.formatearFechaYYYYMMDD(solicitud.fecha),
                DateService.formatearFechaYYYYMMDD(asistencia.fecha)
              )
          )
          if (fechaInicioDinamica) {
            horaInicio = fechaInicioDinamica.horaInicio
            horaFin = fechaInicioDinamica.horaFin
          }
        }

        const marcadoHomision = solicitud.horaMarcadoOmision
          ? solicitud.horaMarcadoOmision
          : null
        const justificacion: justificacion | null = solicitud.justificacion
          ? {
            idJustificacion: solicitud.justificacion.id,
            nombre: solicitud.justificacion.nombre,
            esDescontableRefrigerio:
              solicitud.justificacion.esDescontableRefrigerio,
            sigla: solicitud.justificacion.sigla,
          }
          : null

        return {
          detalleSolicitudSalida:
            solicitud?.detallesSolicitudSalida?.length > 0
              ? solicitud?.detallesSolicitudSalida[0]
              : null,
          sigla: solicitud.permiso.sigla,
          horaOmison: marcadoHomision,
          idSolicitud: solicitud.id,
          cite: solicitud.cite,
          tipoSolicitud: solicitud.permiso.nombre,
          justificacion: justificacion,
          metadata: solicitud.metadata,
          motivo: solicitud.motivo,
          fechaInicio: fechaInicio,
          fechaFin: fechaFin,
          horaInicio: horaInicio,
          horaFin: horaFin,
          estado: solicitud.estado,
        }
      })
      for (const periodo of asistencia.horario.periodos) {
        const response = this.procesarPorPeriodo(
          periodo,
          arrayDetalleSolicitudesDeSalida,
          asistencia.registro,
          feriados,
          detallesCompensaciones,
          asistencia.fecha,
          solicitudesSobrePuestas
        )

        if (response) {
          const observacionesPrimerPeriodo = response.entradaObservacion || []
          const tieneHoraInicio =
            observacionesPrimerPeriodo.length > 0 &&
            observacionesPrimerPeriodo.some(
              (item) => item.horaInicio === periodo.horaEntrada
            )

          const Data: PeriodoEntradaSalida = {
            entradaMarcacion:
              response.entradaMarcacion || tieneHoraInicio
                ? response.entradaMarcacion
                : AusenciaAsistenciaType.NO_MARCO,
            salidaMarcacion: response.salidaMarcacion
              ? response.salidaMarcacion
              : AusenciaAsistenciaType.NO_MARCO,
            entradaObservacion: response.entradaObservacion,
            salidaObservacion: response.salidaObservacion,
            minutosDeAtrazo: response.minutosDeAtrazo,
          }
          DataArray.push(Data)
        }
      }
      const AsistenciaProcesadaArray: AsistenciaProcesada = {
        periodoEntradaSalida: DataArray,
        solicitudesSalida: nuevoSolicitud,
      }
      return AsistenciaProcesadaArray
    } catch (error) {
      throw new Error(
        `Error al procesar asistencia ${asistencia.id} - por periodos ${error}`
      )
    }
  }

  observacionTieneAusuencia(observacion: string) {
    let contadorAusencia = 0
    if (
      observacion.includes(AusenciaAsistenciaType.AUSENCIA) ||
      observacion.includes('NO Marcó Entrada') ||
      observacion.toLocaleUpperCase().includes(AusenciaAsistenciaType.FERIADO)
    ) {
      contadorAusencia = contadorAusencia + 1
    }

    return contadorAusencia
  }

  calcularHorasTrabajadas(periodos: PeriodoEntradaSalida[]) {
    let totalHorasTrabajadas = 0
    const grupoObservaciones = [
      periodos[0].entradaObservacion ?? [],
      periodos[0].salidaObservacion ?? [],
      periodos[1]?.entradaObservacion ?? [],
      periodos[1]?.salidaObservacion ?? [],
    ]
    let tieneAusencia = false
    let tieneEntraPeriodo = false
    let tieneSalidaPeriodo = false
    let contadorAusencias = 0
    const observacionAgrupadas = this.agruparObservaciones(grupoObservaciones)

    if (observacionAgrupadas.length > 0) {
      let horasDescuento = 0
      let horasSolicitudValidas = 0
      for (const solicitudResumen of observacionAgrupadas) {
        contadorAusencias =
          contadorAusencias +
          this.observacionTieneAusuencia(solicitudResumen.observacionPeriodo1) +
          this.observacionTieneAusuencia(solicitudResumen.observacionPeriodo2) +
          this.observacionTieneAusuencia(solicitudResumen.observacionPeriodo3) +
          this.observacionTieneAusuencia(solicitudResumen.observacionPeriodo4)

        if (contadorAusencias >= 2) {
          tieneAusencia = true
          break
        }

        if (!solicitudResumen.justificacion) {
          if (
            solicitudResumen.horaFin &&
            HorarioHoraService.esHoraValida(solicitudResumen.horaFin) &&
            solicitudResumen.horaInicio &&
            HorarioHoraService.esHoraValida(solicitudResumen.horaInicio)
          ) {
            horasDescuento =
              horasDescuento +
              HorarioHoraService.diferenciaEntreHorasHHMM(
                solicitudResumen.horaInicio,
                solicitudResumen.horaFin
              )
          }
        } else {
          if (
            solicitudResumen.observacionPeriodo1 !== '' ||
            solicitudResumen.observacionPeriodo3 !== ''
          ) {
            tieneEntraPeriodo = true
          }
          if (
            solicitudResumen.observacionPeriodo2 !== '' ||
            solicitudResumen.observacionPeriodo4 !== ''
          ) {
            tieneSalidaPeriodo = true
          }
          if (
            solicitudResumen.horaFin &&
            HorarioHoraService.esHoraValida(solicitudResumen.horaFin) &&
            solicitudResumen.horaInicio &&
            HorarioHoraService.esHoraValida(solicitudResumen.horaInicio)
          ) {
            horasSolicitudValidas =
              horasSolicitudValidas +
              HorarioHoraService.diferenciaEntreHorasHHMM(
                solicitudResumen.horaInicio,

                solicitudResumen.horaFin
              )
          }
        }
      }

      if (horasDescuento >= 4) {
        totalHorasTrabajadas = 8 - horasDescuento
        tieneAusencia = true
        return totalHorasTrabajadas
      }

      totalHorasTrabajadas = totalHorasTrabajadas - horasSolicitudValidas
    }
    for (const periodo of periodos) {
      const horasPeriodo = HorarioHoraService.diferenciaEntreHorasHHMM(
        periodo.entradaMarcacion || '08:30',
        periodo.salidaMarcacion || '16:30'
      )
      if (
        (((periodo.entradaMarcacion !== AusenciaAsistenciaType.NO_MARCO ||
          periodo.entradaMarcacion !== null) &&
          periodo.entradaMarcacion !== AusenciaAsistenciaType.FERIADO) ||
          tieneEntraPeriodo) &&
        (((periodo.salidaMarcacion !== AusenciaAsistenciaType.NO_MARCO ||
          periodo.salidaMarcacion !== null) &&
          periodo.salidaMarcacion !== AusenciaAsistenciaType.FERIADO) ||
          tieneSalidaPeriodo)
      ) {
        totalHorasTrabajadas = totalHorasTrabajadas + horasPeriodo
      }
    }

    return tieneAusencia ? 0 : totalHorasTrabajadas
  }

  calcularHorasCompensadas(
    minutosTolerancia: number,
    horaMarcacionInicio: string,
    horaMarcacionFin: string
  ) {
    const horaInicio = HorarioHoraService.restarMinutos(
      horaMarcacionInicio,
      minutosTolerancia
    )
    const diferenciaTiempo = HorarioHoraService.diferenciaEntreHoras(
      horaInicio,
      horaMarcacionFin
    )

    if (!isNaN(diferenciaTiempo)) {
      const horas = Math.round((diferenciaTiempo / 60) * 10) / 10
      return horas > 0 ? horas : 0
    }

    return 0
  }

  async actualizarCompensacionEntradaPeriodo(
    periodoEntradaSalida: PeriodoEntradaSalida,
    transaction?: EntityManager
  ) {
    const compensacion: ActualizarDetalleCompensacionDto = {
      marcacionFin: '',
      marcacionInicio: '',
      minutosDeAtraso: 0,
      horasCompensadas: 0,
    }
    let idCompensacion: string | undefined = undefined
    periodoEntradaSalida.entradaObservacion.map((observacion) => {
      if (observacion.idCompensacion) {
        idCompensacion = observacion.idCompensacion
        compensacion.marcacionFin = observacion.horaFin
        compensacion.marcacionInicio =
          periodoEntradaSalida.entradaMarcacion ?? ''
      }
      if (periodoEntradaSalida.minutosDeAtrazo) {
        compensacion.minutosDeAtraso = periodoEntradaSalida.minutosDeAtrazo
      }
      if (compensacion.marcacionInicio && compensacion.marcacionFin) {
        compensacion.horasCompensadas = this.calcularHorasCompensadas(
          observacion.minutosTolerancia ? +observacion.minutosTolerancia : 0,
          compensacion.marcacionInicio,
          compensacion.marcacionFin
        )
      }
    })
    if (idCompensacion) {
      await this.detalleCompensacionService.actualizarDetallesCompensacion(
        idCompensacion,
        compensacion,
        transaction
      )
    }
  }

  async actualizarCompensacionSalidaPeriodo(
    periodoEntradaSalida: PeriodoEntradaSalida,
    transaction?: EntityManager
  ) {
    const compensacion: ActualizarDetalleCompensacionDto = {
      marcacionFin: '',
      marcacionInicio: '',
      minutosDeAtraso: 0,
      horasCompensadas: 0,
    }
    let idCompensacion: string | undefined = undefined
    periodoEntradaSalida.salidaObservacion.map((observacion) => {
      if (observacion.idCompensacion) {
        idCompensacion = observacion.idCompensacion
        compensacion.marcacionFin = periodoEntradaSalida.salidaMarcacion ?? ''
        compensacion.marcacionInicio = observacion.horaInicio
      }
      if (periodoEntradaSalida.minutosDeAtrazo) {
        compensacion.minutosDeAtraso = periodoEntradaSalida.minutosDeAtrazo
      }
      if (compensacion.marcacionInicio && compensacion.marcacionFin) {
        compensacion.horasCompensadas = this.calcularHorasCompensadas(
          observacion.minutosTolerancia ? +observacion.minutosTolerancia : 0,
          compensacion.marcacionInicio,
          compensacion.marcacionFin
        )
      }
    })
    if (idCompensacion) {
      await this.detalleCompensacionService.actualizarDetallesCompensacion(
        idCompensacion,
        compensacion,
        transaction
      )
    }
  }

  async actualizarCompensaciones(
    asistenciaProcesada: AsistenciaProcesada,
    transaction?: EntityManager
  ) {
    for (const periodo of asistenciaProcesada.periodoEntradaSalida) {
      await this.actualizarCompensacionEntradaPeriodo(periodo, transaction)
      await this.actualizarCompensacionSalidaPeriodo(periodo, transaction)
    }
  }

  solicitudesSobrePuestas(solicitudSalidas: SolicitudSalida[]) {
    for (let indice = 0; indice < solicitudSalidas.length; indice++) {
      if (solicitudSalidas[indice + 1]) {
        if (
          solicitudSalidas[indice].horaFin ===
          solicitudSalidas[indice + 1].horaInicio ||
          solicitudSalidas[indice].horaInicio ===
          solicitudSalidas[indice + 1].horaFin
        ) {
          return true
        }
      }
    }
    return false
  }

  async procesarAsistencia(
    asistencia: Asistencia,
    existeFeriado: Feriados | null,
    sanciones: any[],
    solicitudesDeSalida: SolicitudSalida[],
    detallesSolicitudes: DetalleSolicitudSalida[],
    detallesCompensaciones: DetalleCompensacion[],
    transaction?: EntityManager
  ) {
    try {
      let totalHorasTrabajadas = 0
      const idUsuario = asistencia.idUsuario.toString()
      const idAsistencia = asistencia.id
      const horario = asistencia.horario
      if (!horario) {
        throw new PreconditionFailedException(
          `No se encontro el horario para el usuario ${idUsuario}`
        )
      }
      const respuesta = await this.procesarAsistenciaPorPeriodo(
        asistencia,
        existeFeriado,
        solicitudesDeSalida,
        detallesSolicitudes,
        detallesCompensaciones
      )

      if (asistencia.horario.esRefrigerio) {
        totalHorasTrabajadas = this.calcularHorasTrabajadas(
          respuesta.periodoEntradaSalida
        )
      }

      const asistenciaActualizada: Asistencia = new Asistencia({
        id: idAsistencia,
        entradaPrimerPeriodo: respuesta.periodoEntradaSalida[0]
          ? respuesta.periodoEntradaSalida[0].entradaMarcacion
          : null,
        entradaSegundoPeriodo: respuesta.periodoEntradaSalida[1]
          ? respuesta.periodoEntradaSalida[1].entradaMarcacion
          : null,
        salidaPrimerPeriodo: respuesta.periodoEntradaSalida[0]
          ? respuesta.periodoEntradaSalida[0].salidaMarcacion
          : null,
        salidaSegundoPeriodo: respuesta.periodoEntradaSalida[1]
          ? respuesta.periodoEntradaSalida[1].salidaMarcacion
          : null,
        observacionEntradaPrimerPeriodo:
          respuesta.periodoEntradaSalida[0].entradaObservacion.length > 0
            ? respuesta.periodoEntradaSalida[0].entradaObservacion
              .map((obs) => obs.observacion)
              .join(',')
            : null,
        observacionSalidaPrimerPeriodo:
          respuesta.periodoEntradaSalida[0].salidaObservacion.length > 0
            ? respuesta.periodoEntradaSalida[0].salidaObservacion
              .map((obs) => obs.observacion)
              .join(',')
            : null,
        observacionEntradaSegundoPeriodo:
          respuesta.periodoEntradaSalida[1]?.entradaObservacion.length > 0
            ? respuesta.periodoEntradaSalida[1].entradaObservacion
              .map((obs) => obs.observacion)
              .join(',')
            : null,
        observacionSalidaSegundoPeriodo:
          respuesta.periodoEntradaSalida[1]?.salidaObservacion.length > 0
            ? respuesta.periodoEntradaSalida[1].salidaObservacion
              .map((obs) => obs.observacion)
              .join(',')
            : null,
        arrayObservacionEntradaPrimerPeriodo: respuesta.periodoEntradaSalida[0]
          .entradaObservacion
          ? respuesta.periodoEntradaSalida[0].entradaObservacion
          : [],
        arrayObservacionSalidaPrimerPeriodo: respuesta.periodoEntradaSalida[0]
          .salidaObservacion
          ? respuesta.periodoEntradaSalida[0].salidaObservacion
          : [],
        arrayObservacionEntradaSegundoPeriodo: respuesta.periodoEntradaSalida[1]
          ? respuesta.periodoEntradaSalida[1].entradaObservacion
          : [],
        arrayObservacionSalidaSegundoPeriodo: respuesta.periodoEntradaSalida[1]
          ? respuesta.periodoEntradaSalida[1].salidaObservacion
          : [],
        minutosDeAtrasoPrimerPeriodo: respuesta.periodoEntradaSalida[0]
          ? respuesta.periodoEntradaSalida[0].minutosDeAtrazo
          : 0,
        minutosDeAtrasoSegundoPeriodo: respuesta.periodoEntradaSalida[1]
          ? respuesta.periodoEntradaSalida[1].minutosDeAtrazo
          : 0,
        minutosSalidaTempranaPrimerPeriodo: 0,
        minutosSalidaTempranaSegundoPeriodo: 0,
        mereceRefrigerio: asistencia.horario.esRefrigerio
          ? totalHorasTrabajadas >= asistencia.horario.horasTrabajo
          : false,
        solicitudesSalida:
          respuesta.solicitudesSalida.length > 0
            ? respuesta.solicitudesSalida.map((solicitud) => {
              return {
                id: solicitud.idSolicitud,
                tipoSolicitud: solicitud.tipoSolicitud,
                cite: solicitud.cite,
                horaInicio: solicitud?.horaInicio ?? '',
                horaFin: solicitud?.horaFin ?? '',
                horaOmision: solicitud.horaOmison,
                motivo: solicitud.motivo,
                fechaInicio: solicitud.fechaInicio,
                fechaFin: solicitud.fechaFin,
                estado: solicitud.estado,
              }
            })
            : [],
      })
      await this.actualizarCompensaciones(respuesta, transaction)
      return asistenciaActualizada
    } catch (error) {
      this.logger.error('Error al procesar asistencias:', error)
    }
  }

  async actualizarAsistencia(
    idAsistencia: string,
    datosActualizar: QueryDeepPartialEntity<Asistencia>,
    transaction?: EntityManager
  ) {
    try {
      await this.asistenciaRepository.actualizarDatosAsistencia(
        idAsistencia,
        datosActualizar,
        transaction
      )
    } catch (error) {
      throw new Error(
        `No se pudo actualizar la asistencia ${idAsistencia}: ${error?.message || error
        }`
      )
    }
  }

  async listarResgistrosAsistencias({
    filtroQueryDto,
    transaction,
    idUsuario,
    idsUsuarios,
  }: {
    filtroQueryDto: FiltroAsistenciaDto
    transaction?: EntityManager
    idUsuario?: string
    idsUsuarios?: string[]
  }) {
    const { observaciones, limite, pagina, tipoSolicitudSalida } =
      filtroQueryDto

    if (observaciones && observaciones.length > 0) {
      const paginarArray = <T>(
        array: T[],
        limite: number,
        pagina: number
      ): T[] => {
        const inicio = (pagina - 1) * limite
        const fin = pagina * limite
        return array.slice(inicio, fin)
      }
      const filtros: FiltroAsistenciaDto = {
        ...filtroQueryDto,
        limite: 0,
        saltar: -1,
      }
      const asistencias = await this.asistenciaRepository.listar(
        filtros,
        transaction,
        idUsuario,
        idsUsuarios
      )

      const asistenciasFormateadas = this.darFormatoListadoAsistencias(
        asistencias[0]
      )

      const asistenciasFiltradas = this.filtrarAsistenciasPorObservacion(
        asistenciasFormateadas,
        observaciones
      )
      const asistenciasPaginadas = paginarArray(
        asistenciasFiltradas,
        limite,
        pagina
      )

      return [asistenciasPaginadas, asistenciasFiltradas.length]
    }

    if (
      tipoSolicitudSalida &&
      filtroQueryDto.fechaDesde === DateService.obtenerFechaActualYYYYMMDD()
    ) {
      filtroQueryDto.fechaDesde = DateService.primerFechaMesActual()
    }
    /* TODO: LISATAR SIN SOLICITUD */
    const asistencias = await this.asistenciaRepository.listar(
      filtroQueryDto,
      transaction,
      idUsuario,
      idsUsuarios
    )

    const asistenciasFormateadas = this.darFormatoListadoAsistencias(
      asistencias[0]
    )

    return [asistenciasFormateadas, asistencias[1]]
  }

  async listarRegistros(
    paginacionQueryDto: PaginacionQueryDto,
    filtroQueryDto: FiltroAsistenciaDto
  ) {
    return await this.asistenciaRepository.listar(filtroQueryDto)
  }

  async listar(
    idUsuarioPeticion: string,
    rolUsuarioPeticion: string,
    filtroQueryDto: FiltroAsistenciaDto
  ) {
    let fechaInicial = ''
    let fechaFinal = ''
    let idsFuncionariosDependientes: string[] = []

    const rolesConDependencias = [
      RolEnum.INMEDIATO_SUPERIOR,
      RolEnum.SUPERIOR_JERARQUICO,
      RolEnum.DIRECTOR,
    ]

    if (rolesConDependencias.includes(rolUsuarioPeticion as RolEnum)) {
      await this.validacionDeIdsUsuariosEnCasoDeSuperioresGerarquicos(
        idUsuarioPeticion,
        rolUsuarioPeticion,
        filtroQueryDto.usuarios
      )
      const asignacionPuesto =
        await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
          idUsuarioPeticion
        )

      if (!asignacionPuesto) {
        throw new PreconditionFailedException(
          Messages.SIN_PUESTO_ASIGNADO_ASISTENCIAS_UNIDAD
        )
      }

      const { puesto } = asignacionPuesto
      if (!puesto) {
        throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
      }
      const { idUnidadOrganizacional } = puesto

      const idsUnidadesOrganizacionales =
        await this.unidadOrganizacionalService.obtenerDependenciasPorIdUnidadOrganizacional(
          idUnidadOrganizacional
        )

      const funcionariosDependientes =
        await this.usuarioService.obtenerUsuariosDeUnidadOrganizacional(
          idsUnidadesOrganizacionales
        )

      if (funcionariosDependientes.length === 0) {
        throw new PreconditionFailedException(
          Messages.SIN_FUNCIONARIOS_DEPENDIENTES
        )
      }

      idsFuncionariosDependientes = funcionariosDependientes.map(
        (funcionario) => funcionario.id
      )
    }

    const { fechaDesde, fechaHasta } = filtroQueryDto
    if (fechaDesde && fechaHasta) {
      const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
      const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
      if (fechaDesdeDate.isAfter(fechaHastaDate)) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
        )
      }
      if (fechaDesdeDate.isAfter(DateService.obtenerFechaActual())) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_ACTUAL
        )
      }
      fechaInicial = fechaDesde
      fechaFinal = fechaHasta
    } else {
      fechaInicial = DateService.obtenerFechaActual().format('YYYY-MM-DD')
      fechaFinal = DateService.obtenerFechaActual().format('YYYY-MM-DD')
    }
    const filtroAsistencia: FiltroAsistenciaDto = {
      ...filtroQueryDto,
      saltar: filtroQueryDto.saltar,
      fechaDesde: fechaInicial,
      fechaHasta: fechaFinal,
    }

    try {
      const op = async (transaction: EntityManager) => {
        const asistenciasFiltro = await this.asistenciaRepository.listar(
          filtroAsistencia,
          transaction
        )
        if (asistenciasFiltro[1] > 0) {
          const idAsistencias = asistenciasFiltro[0].map(
            (asistencia) => asistencia.id
          )
          if (idAsistencias && idAsistencias.length > 0) {
            const asistencias =
              await this.asistenciaRepository.obtenerAsistenciasPorId(
                idAsistencias,
                transaction
              )
            await this.actualizarDetalleAsistencia(asistencias, transaction)
          }
        }

        const asistencias = await this.listarResgistrosAsistencias({
          filtroQueryDto: filtroAsistencia,
          transaction,
          idsUsuarios:
            idsFuncionariosDependientes.length > 0
              ? idsFuncionariosDependientes
              : undefined,
        })

        const asistenciasVerificadas: any[] = []
        for await (const asistencia of asistencias[0]) {
          const registrosMarcaciones =
            await this.registroService.obtenerMarcacionesPorAsistencia(
              asistencia.id
            )

          const marcacionesConstantesVerificadas: boolean[] = []
          for (const registroMarcacion of registrosMarcaciones) {
            const { idUsuarioMarcacion, fecha, hora, hash } =
              registroMarcacion.marcacion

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
            marcacionesConstantesVerificadas.push(esConstante)
          }
          const marcacionesConstantes = marcacionesConstantesVerificadas.some(
            (marcarcionConstante) => {
              return marcarcionConstante === false
            }
          )
          asistenciasVerificadas.push({
            ...asistencia,
            sonMarcacionesConstantes: marcacionesConstantes,
          })
        }
        return [asistenciasVerificadas, asistencias[1]]
      }
      return await this.asistenciaRepository.runTransaction(op)
    } catch (error) {
      throw new Error(error.message ?? error)
    }
  }

  filtrarAsistenciasPorObservacion(
    asistenciasFormateadas,
    observaciones: string[]
  ) {
    return asistenciasFormateadas.filter((asistencia) => {
      return observaciones.some(
        (observacion) =>
          (asistencia.observacionEntradaPrimerPeriodo &&
            asistencia.observacionEntradaPrimerPeriodo
              ?.toUpperCase()
              .indexOf(observacion) > -1) ||
          (asistencia.observacionSalidaPrimerPeriodo &&
            asistencia.observacionSalidaPrimerPeriodo
              ?.toUpperCase()
              .indexOf(observacion) > -1) ||
          (asistencia.observacionEntradaSegundoPeriodo &&
            asistencia.observacionEntradaSegundoPeriodo
              ?.toUpperCase()
              .indexOf(observacion) > -1) ||
          (asistencia.observacionSalidaSegundoPeriodo &&
            asistencia.observacionSalidaSegundoPeriodo
              ?.toUpperCase()
              .indexOf(observacion) > -1) ||
          (observacion === AusenciaAsistenciaType.ATRASO &&
            ((asistencia.arrayObservacionEntradaPrimerPeriodo &&
              JSON.stringify(asistencia.arrayObservacionEntradaPrimerPeriodo)
                ?.toUpperCase()
                .indexOf(observacion) > -1) ||
              (asistencia.arrayObservacionSalidaPrimerPeriodo &&
                JSON.stringify(asistencia.arrayObservacionSalidaPrimerPeriodo)
                  ?.toUpperCase()
                  .indexOf(observacion) > -1) ||
              (asistencia.arrayObservacionEntradaSegundoPeriodo &&
                JSON.stringify(asistencia.arrayObservacionEntradaSegundoPeriodo)
                  ?.toUpperCase()
                  .indexOf(observacion) > -1) ||
              (asistencia.arrayObservacionSalidaSegundoPeriodo &&
                JSON.stringify(asistencia.arrayObservacionSalidaSegundoPeriodo)
                  ?.toUpperCase()
                  .indexOf(observacion) > -1)))
      )
    })
  }

  esFiltroAnual(observaciones: string[]) {
    if (observaciones.length !== 1) return false
    const filtrosAnuales = [
      TiposPermisosObservacion.VACACIONES,
      TiposPermisosObservacion.LICENCIA_ANUAL,
    ]
    return filtrosAnuales.includes(observaciones[0])
  }

  async listarAsistenciaPersonal(
    idUsuario: string,
    filtroQueryDto: FiltroAsistenciaDto,
    usuarioAuditoria: string
  ) {
    const opUpdateAsistencias = async (transaccion: EntityManager) => {
      const asistenciasFiltro = await this.asistenciaRepository.listar(
        filtroQueryDto,
        transaccion,
        idUsuario
      )
      if (asistenciasFiltro[1] > 0) {
        const idAsistencias = asistenciasFiltro[0].map(
          (asistencia) => asistencia.id
        )
        if (idAsistencias && idAsistencias.length > 0) {
          const asistencias =
            await this.asistenciaRepository.obtenerAsistenciasPorId(
              idAsistencias,
              transaccion
            )
          await this.actualizarDetalleAsistencia(asistencias, transaccion)
        }
      }
    }
    await this.asistenciaRepository.runTransaction(opUpdateAsistencias)

    const op = async (transaction: EntityManager) => {
      if (idUsuario !== usuarioAuditoria) {
        throw new PreconditionFailedException(
          'La asistencia solicitada no está disponible.'
        )
      }

      const { fechaDesde, fechaHasta, observaciones, limite, pagina } =
        filtroQueryDto
      let fechaInicial = ''
      let fechaFinal = ''

      if (this.esFiltroAnual(observaciones ?? [])) {
        fechaInicial = DateService.obtenerFechaInicioDelAnio()
        fechaFinal = DateService.obtenerFechaFinDelAnio()
      } else if (fechaDesde && fechaHasta) {
        const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
        const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
        if (fechaDesdeDate.isAfter(fechaHastaDate)) {
          throw new PreconditionFailedException(
            Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
          )
        }

        if (fechaDesde && fechaHasta) {
          const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
          const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
          if (fechaDesdeDate.isAfter(fechaHastaDate)) {
            throw new PreconditionFailedException(
              Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
            )
          }
          if (fechaDesdeDate.isAfter(DateService.obtenerFechaActual())) {
            throw new PreconditionFailedException(
              Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_ACTUAL
            )
          }
          fechaInicial = fechaDesde
          fechaFinal = fechaHasta
        }
      } else {
        //aqui tambien
        const fechaCorte =
          await this.fechaCorteService.obtenerFechaCorteEnCurso(
            TipoCorte.ASISTENCIA,
            transaction
          )
        fechaInicial = fechaCorte.fechaInicial
        fechaFinal = fechaCorte.fechaFinal
      }
      if (observaciones && observaciones.length > 0) {
        const paginarArray = <T>(
          array: T[],
          limite: number,
          pagina: number
        ): T[] => {
          const inicio = (pagina - 1) * limite
          const fin = pagina * limite
          return array.slice(inicio, fin)
        }
        const filtros: FiltroAsistenciaDto = {
          ...filtroQueryDto,
          limite: 0,
          saltar: -1,
        }
        const asistencias =
          await this.asistenciaRepository.listarAsistenciasPorIdUsuario(
            Number(idUsuario),
            filtros,
            fechaInicial,
            fechaFinal,
            transaction
          )
        const asistenciasFormateadas = this.darFormatoListadoAsistencias(
          asistencias[0]
        )

        const asistenciasFiltradas = asistenciasFormateadas.filter(
          (asistencia) =>
            observaciones.some(
              (observacion) =>
                (asistencia.observacionEntradaPrimerPeriodo &&
                  asistencia.observacionEntradaPrimerPeriodo
                    ?.toUpperCase()
                    .indexOf(observacion) > -1) ||
                (asistencia.observacionSalidaPrimerPeriodo &&
                  asistencia.observacionSalidaPrimerPeriodo
                    ?.toUpperCase()
                    .indexOf(observacion) > -1) ||
                (asistencia.observacionEntradaSegundoPeriodo &&
                  asistencia.observacionEntradaSegundoPeriodo
                    ?.toUpperCase()
                    .indexOf(observacion) > -1) ||
                (asistencia.observacionSalidaSegundoPeriodo &&
                  asistencia.observacionSalidaSegundoPeriodo
                    ?.toUpperCase()
                    .indexOf(observacion) > -1)
            )
        )

        const asistenciasPaginadas = paginarArray(
          asistenciasFiltradas,
          limite,
          pagina
        )
        return [asistenciasPaginadas, asistenciasFiltradas.length]
      }
      const asistencias =
        await this.asistenciaRepository.listarAsistenciasPorIdUsuario(
          Number(idUsuario),
          filtroQueryDto,
          fechaInicial,
          fechaFinal,
          transaction
        )
      const asistenciasFormateadas = this.darFormatoListadoAsistencias(
        asistencias[0]
      )

      const asistenciasVerificadas: any[] = []
      for await (const asistencia of asistenciasFormateadas) {
        const registrosMarcaciones =
          await this.registroService.obtenerMarcacionesPorAsistencia(
            asistencia.id
          )

        const marcacionesConstantesVerificadas: boolean[] = []
        for (const registroMarcacion of registrosMarcaciones) {
          const { idUsuarioMarcacion, fecha, hora, hash } =
            registroMarcacion.marcacion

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
          marcacionesConstantesVerificadas.push(esConstante)
        }
        const marcacionesConstantes = marcacionesConstantesVerificadas.some(
          (marcarcionConstante) => {
            return marcarcionConstante === false
          }
        )
        asistenciasVerificadas.push({
          ...asistencia,
          sonMarcacionesConstantes: marcacionesConstantes,
        })
      }
      return [asistenciasVerificadas, asistencias[1]]
    }
    return await this.asistenciaRepository.runTransaction(op)
  }

  async listarParaReporteRefrigerio(
    filtroQueryDto: FiltroReporteAsistenciaDto
  ) {
    if (!filtroQueryDto.tipoFuncionario) {
      throw new NotFoundException('Es necesario un tipo de funcionario.')
    }
    if (!filtroQueryDto.fechaDesde || !filtroQueryDto.fechaHasta) {
      throw new PreconditionFailedException('Seleccione un rango de fechas.')
    }
    const usuarios = await this.usuarioService.obtenerUsuariosConPuesto({
      idParametricaTipoFuncionario: filtroQueryDto.tipoFuncionario[0],
      fechaInicio: DateService.obtenerFormatoYYYYMMDD(
        filtroQueryDto.fechaDesde
      ),
      fechaFin: DateService.obtenerFormatoYYYYMMDD(filtroQueryDto.fechaHasta),
    })
    filtroQueryDto.usuarios = usuarios.map((usuario) => {
      return usuario.id
    })

    const resultado =
      await this.asistenciaRepository.listarParaReporteRefrigerio(
        filtroQueryDto
      )
    return resultado
  }

  agruparObservaciones(observacionesAsistencia) {
    const registroObservacion: registroObservacionReporte[] = []
    for (let i = 0; i < observacionesAsistencia.length; i++) {
      for (let j = 0; j < observacionesAsistencia[i].length; j++) {
        const observacion = observacionesAsistencia[i][j]

        const cite = observacion.cite
        const justificacion = observacion.justificacion
        const sigla = observacion.sigla
        const tipoPermiso = observacion.tipo
        const horaInicio =
          observacion.horaInicio !== '' ? observacion.horaInicio : null
        const horaFin = observacion.horaFin !== '' ? observacion.horaFin : null
        const indiceObservacion = registroObservacion.findIndex(
          (item) => item.cite === cite
        )
        if (indiceObservacion !== -1) {
          registroObservacion[indiceObservacion][`observacionPeriodo${i + 1}`] =
            observacion.observacion
        } else {
          registroObservacion.push({
            cite,
            justificacion: justificacion,
            sigla: sigla,
            tipo: tipoPermiso,
            horaInicio: horaInicio,
            horaFin: horaFin,
            observacionPeriodo1: '',
            observacionPeriodo2: '',
            observacionPeriodo3: '',
            observacionPeriodo4: '',
          })

          registroObservacion[registroObservacion.length - 1][
            `observacionPeriodo${i + 1}`
          ] = observacion.observacion
        }
      }
    }

    return registroObservacion
  }

  obtnerResumenDeSolicitudes(observacionAsistencias) {
    const registroObservacion: registroObservacionReporte[] = []
    for (let i = 0; i < observacionAsistencias.length; i++) {
      for (let j = 0; j < observacionAsistencias[i].length; j++) {
        const observacion = observacionAsistencias[i][j]

        const cite = observacion.cite
        const justificacion = observacion.justificacion
        const sigla = observacion.sigla
        const horaInicio =
          observacion.horaInicio !== '' ? observacion.horaInicio : null
        const horaFin = observacion.horaFin !== '' ? observacion.horaFin : null
        const indiceObservacion = registroObservacion.findIndex(
          (item) => item.cite === cite
        )

        if (indiceObservacion !== -1) {
          registroObservacion[indiceObservacion][`observacionPeriodo${i + 1}`] =
            observacion.observacion
        } else {
          registroObservacion.push({
            cite,
            justificacion: justificacion,
            horaInicio: horaInicio,
            horaFin: horaFin,
            sigla: sigla,
            observacionPeriodo1: '',
            observacionPeriodo2: '',
            observacionPeriodo3: '',
            observacionPeriodo4: '',
          })

          registroObservacion[registroObservacion.length - 1][
            `observacionPeriodo${i + 1}`
          ] = observacion.observacion
        }
      }
    }

    const ObservacionSolicitudesResult = registroObservacion.filter(
      (observacion) =>
        observacion.cite !== '' &&
        observacion.cite !== AusenciaAsistenciaType.FERIADO
    )
    return ObservacionSolicitudesResult
  }

  async obtenerTiempoCompensacion(idUsuario: string) {
    const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
    const periodo =
      await this.fechaCorteService.obtenerFechaCorteEnCursoPorFecha(fechaActual)
    if (!periodo) {
      throw new PreconditionFailedException(Messages.INVALID_FECHA_CORTE)
    }
    const compensaciones =
      await this.detalleCompensacionService.obtenerCompensacionesEnRango(
        idUsuario,
        periodo.fechaInicial,
        periodo.fechaFinal
      )
    let horasACompensar = 0
    let horasCompensadas = 0
    compensaciones.map((compensacion) => {
      horasACompensar = horasACompensar + compensacion.horasACompensar
      horasCompensadas = horasCompensadas + compensacion.horasCompensadas
    })

    return {
      horasACompensar,
      horasCompensadas,
    }
  }

  async resumenAsistenciaUsuario(
    idUsuario: string,
    filtroQueryDto: FiltroAsistenciaDto
  ) {
    const { fechaDesde, fechaHasta } = filtroQueryDto
    let fechaInicial = ''
    let fechaFinal = ''

    if (fechaDesde && fechaHasta) {
      const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
      const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
      if (fechaDesdeDate.isAfter(fechaHastaDate)) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
        )
      }
      if (fechaDesdeDate.isAfter(DateService.obtenerFechaActual())) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_ACTUAL
        )
      }
      fechaInicial = fechaDesde
      fechaFinal = fechaHasta
    } else {
      const fechaCorte = await this.fechaCorteService.obtenerFechaCorteEnCurso(
        TipoCorte.ASISTENCIA
      )
      fechaInicial = fechaCorte.fechaInicial
      fechaFinal = fechaCorte.fechaFinal
    }

    const tipoAsignacionPuestoUsuario =
      await this.usuarioService.obtenerTipoAsignacionPuesto(idUsuario)

    if (!tipoAsignacionPuestoUsuario) {
      throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
    }
    const asistencias =
      await this.asistenciaRepository.obtenerAsistenciasPorUsuarioFechaCorte(
        Number(idUsuario),
        fechaInicial,
        fechaFinal
      )
    const atrasosUsuario =
      await this.asistenciaRepository.obtenerMinutosAtrasoPorUsuarioFechaCorte(
        [Number(idUsuario)],
        fechaInicial,
        fechaFinal
      )

    const totalAtrasos =
      Number(atrasosUsuario.minutosdeatrasoprimerperiodo) +
      Number(atrasosUsuario.minutosdeatrasosegundoperiodo)

    const atrasos = {
      titulo: 'Atrasos',
      cantidad: totalAtrasos,
    }

    let licenciasAnuales: null | object = null
    let vacaciones: null | object = null
    let licenciasMensuales: null | object = null
    let horasACompensar: null | object = null
    let horasCompensadas: null | object = null

    const {
      cantidadOmisionesMarcado,
      cantidadAusencias,
      cantidadInasistencias,
    } =
      await this.miAsistenciaResumenObservacionesService.obtenerTotalObservaciones(
        asistencias
      )
    const ausencias = {
      titulo: 'Ausencias',
      cantidad: cantidadAusencias,
    }

    const omisiones = {
      titulo: 'Omisiones',
      cantidad: cantidadOmisionesMarcado,
    }

    const inasistencias = {
      titulo: 'Inasistencias',
      cantidad: cantidadInasistencias,
    }

    if (tipoAsignacionPuestoUsuario === TiposAsignacionPuesto.ITEM) {
      const fechaInicio = DateService.obtenerFechaInicioDelAnio()
      const fechaFin = DateService.obtenerFechaFinDelAnio()
      const cantidadLincenciasAnuales =
        await this.solicitudSalidaService.obtenerTiempoTotalSolicitudSalidaLicenciaAnual(
          idUsuario,
          fechaInicio,
          fechaFin
        )
      const tiempoVacaciones =
        await this.solicitudSalidaService.obtenerTiempoVacacionesTomadas(
          idUsuario,
          fechaInicio,
          fechaFin
        )

      const cantidadLicenciasMensuales =
        await this.solicitudSalidaService.obtenerTiempoTotalSolicitudSalidaLicenciaMensual(
          idUsuario,
          fechaInicial,
          fechaFinal
        )
      licenciasAnuales = {
        titulo: 'Lics. Personales',
        tiempo: cantidadLincenciasAnuales,
      }
      vacaciones = {
        titulo: 'Vacaciones',
        tiempo: tiempoVacaciones,
      }
      licenciasMensuales = {
        titulo: 'Lics. PPCGH',
        tiempo: cantidadLicenciasMensuales,
      }
    } else if (
      tipoAsignacionPuestoUsuario === TiposAsignacionPuesto.CONSULTORIA
    ) {
      const { tiempoACompensar, tiempoCompensado } =
        await this.solicitudSalidaService.obtenerTiempoCompensacion(idUsuario)

      horasACompensar = {
        titulo: 'A compensar',
        tiempo: tiempoACompensar,
      }
      horasCompensadas = {
        titulo: 'Compensadas',
        tiempo: tiempoCompensado,
      }
    }

    return {
      atrasos,
      ausencias,
      omisiones,
      inasistencias,
      licenciasAnuales,
      vacaciones,
      licenciasMensuales,
      horasACompensar,
      horasCompensadas,
    }
  }

  async resumenAsistencia(
    idUsuarioPeticion: string,
    rolUsuarioPeticion: string,
    filtroQueryDto: FiltroAsistenciaDto
  ) {
    const { fechaDesde, fechaHasta, usuarios } = filtroQueryDto
    let fechaInicial = ''
    let fechaFinal = ''
    let idsFuncionariosDependientes: string[] = []

    if (rolUsuarioPeticion === RolEnum.INMEDIATO_SUPERIOR) {
      const asignacionPuesto =
        await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
          idUsuarioPeticion
        )

      if (!asignacionPuesto) {
        throw new PreconditionFailedException(
          Messages.SIN_PUESTO_ASIGNADO_ASISTENCIAS_UNIDAD
        )
      }

      const { puesto } = asignacionPuesto
      if (!puesto) {
        throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
      }
      const { idUnidadOrganizacional } = puesto

      const funcionariosDependientes =
        await this.usuarioService.obtenerUsuariosDeUnidadOrganizacional([
          idUnidadOrganizacional,
        ])
      if (funcionariosDependientes.length === 0) {
        throw new PreconditionFailedException(
          Messages.SIN_FUNCIONARIOS_DEPENDIENTES
        )
      }
      idsFuncionariosDependientes = funcionariosDependientes.map(
        (funcionario) => funcionario.id
      )
    } else if (rolUsuarioPeticion === RolEnum.SUPERIOR_JERARQUICO) {
      const asignacionPuesto =
        await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
          idUsuarioPeticion
        )

      if (!asignacionPuesto) {
        throw new PreconditionFailedException(
          Messages.SIN_PUESTO_ASIGNADO_ASISTENCIAS_UNIDAD
        )
      }

      const { puesto } = asignacionPuesto
      if (!puesto) {
        throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
      }
      const { idUnidadOrganizacional } = puesto

      const idsUnidadesOrganizacionales =
        await this.unidadOrganizacionalService.obtenerDependenciasPorIdUnidadOrganizacional(
          idUnidadOrganizacional
        )
      const funcionariosDependientes =
        await this.usuarioService.obtenerUsuariosDeUnidadOrganizacional(
          idsUnidadesOrganizacionales
        )
      if (funcionariosDependientes.length === 0) {
        throw new PreconditionFailedException(
          Messages.SIN_FUNCIONARIOS_DEPENDIENTES
        )
      }
      idsFuncionariosDependientes = funcionariosDependientes.map(
        (funcionario) => funcionario.id
      )
    }

    if (fechaDesde && fechaHasta) {
      const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
      const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
      if (fechaDesdeDate.isAfter(fechaHastaDate)) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
        )
      }
      if (fechaDesdeDate.isAfter(DateService.obtenerFechaActual())) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_ACTUAL
        )
      }
      fechaInicial = fechaDesde
      fechaFinal = fechaHasta
    } else {
      fechaInicial = DateService.obtenerFechaActual().format('YYYY-MM-DD')
      fechaFinal = DateService.obtenerFechaActual().format('YYYY-MM-DD')
    }

    if (usuarios && usuarios?.length) {
      if (
        rolUsuarioPeticion !== RolEnum.RECURSOS_HUMANOS &&
        rolUsuarioPeticion !== RolEnum.DIRECTOR
      ) {
        for (const usuario of usuarios) {
          if (!idsFuncionariosDependientes.includes(usuario)) {
            throw new PreconditionFailedException(
              'El o los usuarios buscados no figuran como dependientes.'
            )
          }
        }
      }
      idsFuncionariosDependientes = usuarios
    }
    const asistencias =
      await this.asistenciaRepository.obtenerAsistenciasPorFecha(
        fechaInicial,
        fechaFinal,
        idsFuncionariosDependientes.length > 0
          ? idsFuncionariosDependientes
          : undefined
      )
    const {
      cantidadOmisionesMarcado,
      cantidadAusencias,
      cantidadInasistencias,
      cantidadVacaciones,
    } =
      await this.miAsistenciaResumenObservacionesService.obtenerTotalObservaciones(
        asistencias
      )

    let totalAtrasos = 0
    const idsUsuario: number[] = []
    const diccionarioID = {}
    for (const asistencia of asistencias) {
      if (!diccionarioID[asistencia.idUsuario]) {
        diccionarioID[asistencia.idUsuario] = asistencia.idUsuario
        idsUsuario.push(asistencia.idUsuario)
      }
    }
    if (idsUsuario.length > 0) {
      const atrasosUsuario =
        await this.asistenciaRepository.obtenerMinutosAtrasoPorUsuarioFechaCorte(
          idsUsuario,
          fechaInicial,
          fechaFinal
        )
      totalAtrasos =
        Number(atrasosUsuario.minutosdeatrasoprimerperiodo) +
        Number(atrasosUsuario.minutosdeatrasosegundoperiodo)
    }

    const atrasos = {
      titulo: 'Atrasos',
      cantidad: totalAtrasos,
    }
    const ausencias = {
      titulo: 'Ausencias',
      cantidad: cantidadAusencias,
    }

    const omisiones = {
      titulo: 'Omisiones',
      cantidad: cantidadOmisionesMarcado,
    }

    const inasistencias = {
      titulo: 'Inasistencias',
      cantidad: cantidadInasistencias,
    }

    const vacaciones = {
      titulo: 'Vacaciones',
      cantidad: cantidadVacaciones,
    }

    return {
      atrasos,
      ausencias,
      omisiones,
      inasistencias,
      vacaciones,
    }
  }

  obtenerObservacionFormateada(tipoObservacion: string) {
    if (
      tipoObservacion.indexOf('No marco entrada') > -1 ||
      tipoObservacion.indexOf('No marco salida') > -1 ||
      tipoObservacion.indexOf('No marco Entrada') > -1 ||
      tipoObservacion.indexOf('No marco Salida') > -1 ||
      tipoObservacion.indexOf('No marco entrada') > -1 ||
      tipoObservacion.indexOf('No marco salida') > -1 ||
      tipoObservacion.indexOf('No marco Entrada') > -1 ||
      tipoObservacion.indexOf('No marco Salida') > -1
    ) {
      return AusenciaAsistenciaType.LLAMADA_ATENCION
    }
    if (
      tipoObservacion.toUpperCase().indexOf(AusenciaAsistenciaType.ATRASO) > -1
    ) {
      return AusenciaAsistenciaType.ATRASO
    }
    return tipoObservacion.toUpperCase()
  }

  obtenerPermisoFormateado(tipoObservacion: string) {
    if (
      tipoObservacion === AusenciaAsistenciaType.OMISION ||
      tipoObservacion === TipoPermisosNombreCompleto.OMISION
    )
      return AusenciaAsistenciaType.REGULARIZADO_OMISION
    return tipoObservacion
  }

  obtenerObservacionFormateado(observacion: ObservacionAsistencia) {
    const permisosConHora = [`${AusenciaAsistenciaType.COMPENSACION}`]
    let horaInicio: string | null = null
    let horaFin: string | null = null
    if (permisosConHora.includes(observacion.tipo)) {
      horaInicio = observacion.horaInicio
      horaFin = observacion.horaFin
    }
    if (observacion.tipo) {
      const horas = horaInicio ? ` ${horaInicio} - ${horaFin}` : ''
      return `${this.obtenerPermisoFormateado(observacion.tipo)}${horas}`
    }
    if (observacion.observacion) {
      return this.obtenerObservacionFormateada(observacion.observacion)
    }
    return
  }

  obtenerObservacionesPeriodo(
    arrayObservacionesEntrada: ObservacionAsistencia[],
    arrayObservacionesSalida: ObservacionAsistencia[]
  ) {
    const observacionesEntrada = arrayObservacionesEntrada.filter(
      (observacion) =>
        observacion.observacion.indexOf(AusenciaAsistenciaType.ATRASO) === -1
    )
    const observacionesSalida = arrayObservacionesSalida.filter(
      (observacion) =>
        observacion.observacion.indexOf(AusenciaAsistenciaType.ATRASO) === -1
    )
    const observacionesUnicas = observacionesEntrada.map((observacion) => {
      return this.obtenerObservacionFormateado(observacion)
    })
    for (const observacionSalida of observacionesSalida) {
      const observacion = observacionesEntrada.find(
        (observacion) =>
          (observacion.cite !== '' &&
            observacion.cite === observacionSalida.cite) ||
          (observacion.observacion !== '' &&
            observacion.observacion === observacionSalida.observacion)
      )
      if (!observacion) {
        observacionesUnicas.push(
          this.obtenerObservacionFormateado(observacionSalida)
        )
      }
    }
    return observacionesUnicas
  }

  obtenerObservacionesAsistencias(asistencia: Asistencia) {
    const observacionesPrimerPeriodo = this.obtenerObservacionesPeriodo(
      asistencia.arrayObservacionEntradaPrimerPeriodo ?? [],
      asistencia.arrayObservacionSalidaPrimerPeriodo ?? []
    )
    const observacionesSegundoPeriodo = this.obtenerObservacionesPeriodo(
      asistencia.arrayObservacionEntradaSegundoPeriodo ?? [],
      asistencia.arrayObservacionSalidaSegundoPeriodo ?? []
    )
    return {
      observacionesPrimerPeriodo,
      observacionesSegundoPeriodo,
    }
  }

  async actualizarAsistenciaDeUnaFechaEspecificaDeUnUsuario(
    idUsuario: string,
    fecha: string,
    transaccion: EntityManager
  ) {
    const asistencia =
      await this.asistenciaRepository.ObtenerAsistenciaDeUnaFechaDeUnUsuario(
        fecha,
        idUsuario,
        transaccion
      )
    if (asistencia) {
      const asistenciaConDetalleSolicitud =
        await this.asistenciaRepository.obtenerAsistenciasPorId(
          [asistencia.id],
          transaccion
        )
      await this.actualizarDetalleAsistencia(
        asistenciaConDetalleSolicitud,
        transaccion
      )
    }
  }

  ordernarDescripcionSolicitud(descripcion: SolicitudesSalida[]) {
    descripcion.sort((a, b) =>
      HorarioHoraService.HoraEsMenor(a.horaInicio, b.horaInicio) ? -1 : 1
    )
  }

  private darFormatoListadoAsistencias(asistencias: Asistencia[]) {
    return asistencias.map((asistencia) => {
      const descripcion = asistencia.solicitudesSalida
      this.ordernarDescripcionSolicitud(descripcion)
      const detalles = this.obtenerDetalleAsistencia(asistencia, descripcion)
      return {
        ...asistencia,
        observacionEntradaPrimerPeriodo:
          asistencia.observacionEntradaPrimerPeriodo,
        observacionSalidaPrimerPeriodo:
          asistencia.observacionSalidaPrimerPeriodo,
        observacionEntradaSegundoPeriodo:
          asistencia.observacionEntradaSegundoPeriodo,
        observacionSalidaSegundoPeriodo:
          asistencia.observacionSalidaSegundoPeriodo,
        entradaPrimerPeriodo:
          asistencia.entradaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO
            ? null
            : asistencia.entradaPrimerPeriodo,
        salidaPrimerPeriodo:
          asistencia.salidaPrimerPeriodo === AusenciaAsistenciaType.NO_MARCO
            ? null
            : asistencia.salidaPrimerPeriodo,
        entradaSegundoPeriodo:
          asistencia.entradaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO
            ? null
            : asistencia.entradaSegundoPeriodo,
        salidaSegundoPeriodo:
          asistencia.salidaSegundoPeriodo === AusenciaAsistenciaType.NO_MARCO
            ? null
            : asistencia.salidaSegundoPeriodo,
        observaciones: this.obtenerObservacionesAsistencias(asistencia),
        descripcion,
        detalles,
      }
    })
  }

  private obtenerAtraso(asistencia: Asistencia, index: number) {
    let atraso: ObservacionAsistencia | undefined = undefined
    if (!index) {
      atraso = asistencia.arrayObservacionEntradaPrimerPeriodo?.find(
        (observacion) => {
          return observacion.observacion.includes(AusenciaAsistenciaType.ATRASO)
        }
      )
    } else {
      atraso = asistencia.arrayObservacionEntradaSegundoPeriodo?.find(
        (observacion) => {
          return observacion.observacion.includes(AusenciaAsistenciaType.ATRASO)
        }
      )
    }
    if (atraso) {
      const cantidadAtraso = atraso?.observacion
        ?.replace(`${AusenciaAsistenciaType.ATRASO}:`, '')
        .replace(' mins', '')
      return Number(cantidadAtraso)
    }
    return 0
  }

  obtenerHoraSalida(
    horaInicio: string,
    horaEntrada: string,
    horaSalida: string
  ) {
    return horaInicio > horaEntrada && horaInicio < horaSalida
      ? horaInicio
      : null
  }

  obtenerHoraIngreso(
    horaFin: string,
    horaEntrada: string,
    horaSalida: string,
    salidaMinima: string
  ) {
    if (salidaMinima !== horaSalida) {
      return horaFin > horaEntrada && horaFin < salidaMinima ? horaFin : null
    } else {
      return horaFin > horaEntrada && horaFin < horaSalida ? horaFin : null
    }
  }

  obtenerObservacionesPorPeriodo(
    observacionesEntrada: ObservacionAsistencia[],
    observacionesSalida: ObservacionAsistencia[],
    index: number
  ) {
    return !index ? observacionesEntrada : observacionesSalida
  }

  private obtenerDetalleAsistencia(
    asistencia: Asistencia,
    solicitudesDeSalida: SolicitudesSalida[]
  ) {
    const { horario } = asistencia
    const { periodos } = horario
    const periodosOrdenados =
      this.miAsistenciaResumenObservacionesService.ordenarPeriodos(periodos)
    const detallesRespuesta: DetalleRespuesta[] = []
    let marcacionInicio: string | null = null
    let marcacionFin: string | null = null
    let atraso = 0
    const observacionesEntrada =
      asistencia?.arrayObservacionEntradaPrimerPeriodo?.concat(
        asistencia?.arrayObservacionEntradaPrimerPeriodo,
        asistencia?.arrayObservacionSalidaPrimerPeriodo
      )
    const observacionesSalida =
      asistencia?.arrayObservacionEntradaPrimerPeriodo?.concat(
        asistencia?.arrayObservacionEntradaSegundoPeriodo,
        asistencia?.arrayObservacionSalidaSegundoPeriodo
      )
    if (periodosOrdenados.length > 0) {
      periodosOrdenados.forEach((periodo, index) => {
        const { marcacionEntrada, marcacionSalida } =
          this.miAsistenciaResumenObservacionesService.obtenerMarcacion(
            asistencia,
            index
          )
        marcacionInicio = marcacionEntrada
        marcacionFin = marcacionSalida
        atraso = this.obtenerAtraso(asistencia, index)
        const { horaEntrada, horaSalida, salidaMinima } = periodo
        const horasSolicitudesSalida: DetalleSolicitud[] = []
        if (solicitudesDeSalida && solicitudesDeSalida.length > 0) {
          solicitudesDeSalida.forEach((solicitud) => {
            if (
              solicitud.estado === EstadoSolicitudSalida.CUMPLE &&
              solicitud.tipoSolicitud !== AusenciaAsistenciaType.OMISION
            ) {
              const observaciones = this.obtenerObservacionesPorPeriodo(
                observacionesEntrada,
                observacionesSalida,
                index
              )
              const detalle = observaciones.find(
                (observacion) => observacion.cite === solicitud.cite
              )
              if (detalle) {
                const { horaInicio, horaFin } = detalle
                const horaSalidaSolicitud = this.obtenerHoraSalida(
                  horaInicio,
                  horaEntrada,
                  horaSalida
                )
                const horaRegresoSolicitud = this.obtenerHoraIngreso(
                  horaFin,
                  horaEntrada,
                  horaSalida,
                  salidaMinima
                )
                horasSolicitudesSalida.push({
                  horaInicio: horaSalidaSolicitud,
                  horaFin: horaRegresoSolicitud,
                  marcacionInicio:
                    this.miAsistenciaResumenObservacionesService.formatearMarcacion(
                      detalle.marcacionInicio ?? null
                    ),
                  marcacionFin:
                    this.miAsistenciaResumenObservacionesService.formatearMarcacion(
                      detalle.marcacionFin ?? null
                    ),
                  atraso: detalle.atraso ?? 0,
                })
              }
            }
          })
        }
        detallesRespuesta.push({
          horaEntrada,
          horaSalida,
          marcacionInicio,
          marcacionFin,
          atraso: atraso,
          horasSolicitudesSalida: horasSolicitudesSalida
            .sort((a, b) =>
              (a.horaInicio ?? '') > (b.horaInicio ?? '') ? 1 : -1
            )
            .filter((hora) => hora.horaInicio || hora.horaFin),
        })
      })
    }
    return detallesRespuesta
  }

  async validacionDeIdsUsuariosEnCasoDeSuperioresGerarquicos(
    idUsuarioPeticion: string,
    rolUsuarioPeticion: string,
    idsUsuariosAValidar?: string[]
  ) {
    const RolesValidos = [
      RolEnum.INMEDIATO_SUPERIOR,
      RolEnum.SUPERIOR_JERARQUICO,
      RolEnum.DIRECTOR,
    ]

    if (!RolesValidos.includes(rolUsuarioPeticion as RolEnum)) {
      return
    }
    if (!idsUsuariosAValidar || idsUsuariosAValidar?.length === 0) {
      return
    }
    const funcionarios = await this.usuarioService.listarUsuariosFuncionarios(
      idUsuarioPeticion,
      rolUsuarioPeticion
    )
    if (funcionarios[0]?.length === 0 && idsUsuariosAValidar?.length > 0) {
      throw new PreconditionFailedException(`No existen funcionarios`)
    }
    const existenTodosIds = idsUsuariosAValidar.every((id) =>
      funcionarios[0].some((usuario) => usuario.id === id)
    )

    if (!existenTodosIds) {
      throw new PreconditionFailedException(`Existen funcionarios no validos`)
    }
  }

  async actualizarHorarioAsistencia(
    id: string,
    actualizarAsistenciaDto: ModificarHoarioDeAsistenciaDto,
    usuarioAuditoria: string
  ) {
    const asistencia = await this.asistenciaRepository.buscarPorId(id)

    const horario = await this.horarioService.buscarPorId(
      actualizarAsistenciaDto.idHorario
    )

    if (!asistencia) {
      throw new PreconditionFailedException(
        `No se encontro registro de asistencia`
      )
    }

    if (!horario) {
      throw new PreconditionFailedException(
        `No se encontro registro de horario`
      )
    }

    const respuesta =
      await this.asistenciaRepository.actualizarHorarioAsistencia(
        id,
        actualizarAsistenciaDto,
        usuarioAuditoria
      )

    return respuesta
  }

  async eliminarAsistencia(id: string) {
    const asistencia = await this.asistenciaRepository.buscarPorId(id)
    if (!asistencia) {
      throw new PreconditionFailedException(
        `No se encontró registro de asistencia.`
      )
    }
    const opEliminarAsistencia = async (transaccion: EntityManager) => {
      await this.registroService.eliminarPorIdAsistencia(id, transaccion)
      await this.asistenciaRepository.eliminarAsistencia(id, transaccion)
      await this.marcacionRepository.eliminarMarcacionesPorFecha(
        asistencia.fecha,
        String(asistencia.idUsuario),
        transaccion
      )
    }
    return this.asistenciaRepository.runTransaction(opEliminarAsistencia)
  }
}
