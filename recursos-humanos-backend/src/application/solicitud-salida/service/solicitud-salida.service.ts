import {
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import dayjs from 'dayjs'
import { BaseService } from '../../../common/base/base-service'
import { SolicitudSalidaRepository } from '../repository/solicitud-salida.repository'
import {
  CrearEditarAnulacionSolicitudDto,
  CrearSolicitudSalidaDto,
  NotificacionPorRol,
  ParticipantesFlujoSolicitud,
} from '../dto/crear-solicitud-salida.dto'
import { Messages } from '../../../common/constants/response-messages'
import {
  AccionesSolicitudSalida,
  AplicabilidadTipoPermiso,
  CodigoParametricasTiempoRegularizacion,
  TiposAdicionalesAsignacionPuesto,
  EstadoDocumentoBandeja,
  EstadoSolicitudSalida,
  estadosValidosPorAprobar,
  ExtensionArchivo,
  ExtensionImagen,
  INACTIVAR_INTERINATOS,
  ParticipacionFlujo,
  Status,
  TipoAccionSolicitudSalida,
  TipoCorte,
  TipoListaSolicitudSalida,
  TipoPermisosNombreCompleto,
  TiposDocumento,
  TiposPeriodo,
  TiposSolicitudesSalida,
  TiposUnidadMedidaPermisos,
  USUARIO_SISTEMA,
  Roles,
  TipoPermisos,
  GestionesAsiaAtrasVacaciones,
} from '../../../common/constants'
import {
  ActualizarSolicitudSalidaDto,
  ActualizarOmisionRevisorDto,
  ActualizarSolicitudSalidaMasiva,
  CumpleSolicitudSalidaMasivo,
} from '../dto/actualizar-solictud-salida.dto'
import {
  SolicitudSalida,
  SolicitudSalidaEstado,
} from '../entities/solicitud-salida.entity'

import { EntityManager } from 'typeorm'
import { DetalleSolicitudSalidaService } from './detalle-solicitud-salida.service'
import { PermisoService } from './permiso.service'
import { Permiso } from '../entities/permiso.entity'
import { DetallePermisoDto } from '../dto/detalle-permiso.dto'
import { FeriadosService } from '../../control-asistencia/service/feriados.service'
import { FiltrosPermisoDto } from '../dto/filtro-permisos.dto'
import { FechaCorteService } from '../../control-asistencia/service/fecha-corte.service'
import { DocumentoService } from '../service/documento.service'
import { AsignacionPuestoService } from '../../estructura-organizacional/service/asignacion-puesto.service'
import { DetalleCompensacionService } from './detalle-compensacion.service'
import { HorarioService } from '../../control-asistencia/service/horario.service'
import { FlujoService } from '../../aprobacion/service/flujo.service'
import { EventoFlujoService } from '../../aprobacion/service/evento-flujo.service'
import {
  CrearFlujoDtoGenerico,
  DatosFlujoDto,
  ParticipantesFlujoDto,
  flujoParticipantesVerificados,
} from '../../aprobacion/dto/flujo.dto'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { TextService } from '../../../common/lib/text.service'
import { DateService } from '../../../common/lib/date.service'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { CrearEditarRespaldoSalidaDto } from '../dto/crear-respaldo-salida.dto'
import { UsuarioSolicitudSalidaService } from './usuario-solicitud-salida.service'
import { RolEnum } from '../../../core/authorization/rol.enum'
import {
  ActualizarRespaldoSalidaDto,
  CrearRespaldoSalidaDto,
} from '../dto/respaldo-salida.dto'
import {
  ActualizarOmisionUsuarioDto,
  CrearSolicitudOmisionDto,
  FlujoOmisionDto,
} from '../dto/solicitud-omision.dto.'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'
import { AsignacionHorariosService } from '../../../application/control-asistencia/service/asignacion-horarios.service'
import { ObservarSolicitudSalidaDto } from '../dto/observar-solicitud-salida.dto'
import { CrearEventoFlujoGenericoDto } from '../../aprobacion/dto/evento-flujo.dto'
import { LibreriaCiteService } from '../../aprobacion/lib/libreria-cite.service'
import { HorarioPeriodoDto } from '../../control-asistencia/dto/horario.dto'
import { DetalleCompensacionDto } from '../dto/detalle-compensacion.dto'
import { AsistenciaRepository } from '../../../application/control-asistencia/repository/asistencia.repository'
import { Flujo } from '../../../application/aprobacion/entity/flujo.entity'
import { ValidacionesSolicitudesSalidasService } from '../lib/validaciones-solicitudes-salidas.service'
import { AsistenciaService } from '../../../application/control-asistencia/service/asistencia.service'
import { FechaCorteDto } from '../../../application/sancion/dto/fecha-corte.dto'
import { Cron } from '@nestjs/schedule'
import { FiltroRespaldosSalidaDto } from '../dto/filtro-respaldos-salida.dto'
import { PermisoEspecialService } from '../../../application/estructura-organizacional/service/permiso-especial.service'
import { AsignacionPuesto } from '../../../application/estructura-organizacional/entity'
import { CitesService } from './cites.service'
import { RolService } from '../../../core/authorization/service/rol.service'
import { SaldoRepository } from '../repository/saldo.repository'
import { RegistroGasto } from '../dto/registroGasto.dto'
import { Saldos } from '../entities/saldo.entity'
import { UsuarioSolicitudSalida } from '../entities/usuario-solicitud-salida.entity'
import { VerificadorFirmaService } from '../../../core/external-services/verificador-firma/verificador-firma.service'
import { PdfValidarService } from '../lib/validacion-pdf-malicioso.service'
import { Horario } from 'src/application/control-asistencia/entity/horario.entity'

@Injectable()
export class SolicitudSalidaService extends BaseService {
  constructor(
    @Inject(SolicitudSalidaRepository)
    private solicitudSalidaRepository: SolicitudSalidaRepository,
    private permisoService: PermisoService,
    private usuarioSolicitudSalidaService: UsuarioSolicitudSalidaService,
    private detalleSolicitudSalidaService: DetalleSolicitudSalidaService,
    private detalleCompensacionService: DetalleCompensacionService,
    private feriadoService: FeriadosService,
    private fechaCorteService: FechaCorteService,
    private documentoService: DocumentoService,
    private horarioService: HorarioService,
    private flujoService: FlujoService,
    private eventoFlujoService: EventoFlujoService,
    private archivoService: ArchivoService,
    private usuarioRepository: UsuarioRepository,
    private usuarioRolRepository: UsuarioRolRepository,
    private asignacionHorarioService: AsignacionHorariosService,
    private asignacionPuestoService: AsignacionPuestoService,
    private asistenciaRepository: AsistenciaRepository,
    private validacionesSolicitudesSalidasService: ValidacionesSolicitudesSalidasService,
    private asistenciaService: AsistenciaService,
    private permisoEspecialService: PermisoEspecialService,
    private citesService: CitesService,
    private rolService: RolService,
    private saldoRepository: SaldoRepository,
    private pdfValidarService: PdfValidarService,
    private readonly verificadorFirma: VerificadorFirmaService
  ) {
    super()
  }

  @Cron(INACTIVAR_INTERINATOS, {
    name: 'devolverSolicitudesSalidasDeInterinatosExpirados',
    timeZone: 'America/La_Paz',
  })
  async observarSolicitudesSalidasDeInterinatosComisionesExpirados() {
    this.logger.info({
      origen: 'CRON',
      programacion: INACTIVAR_INTERINATOS,
      servicio: 'solicitudes-salidas.service',
      metodo: 'observarSolicitudesSalidasDeInterinatosComisionesExpirados',
      fechaHora: DateService.obtenerFechaHoraYYYYMMDDHHmm(),
    })
    const op = async (transaction: EntityManager) => {
      const usuarioAuditoria = USUARIO_SISTEMA
      const fecha = DateService.obtenerFechaActualYYYYMMDD()
      const {
        idsAsignacionesExpiradas,
        idsUsuarioRoles,
        idsUsuario,
        idsAsignacionComision,
      } = await this.obtenerAsignacionesExpiradas(fecha, transaction)

      const solicitudesSalidaInterinato =
        await this.obtenerSolicitudesSalidaInterinato(
          idsUsuarioRoles,
          transaction
        )

      const idSolicitudesSalidasExpiradas = solicitudesSalidaInterinato.map(
        (solicitudeSalida) => solicitudeSalida.id
      )

      if (idSolicitudesSalidasExpiradas.length > 0) {
        const solicitudesSalidaExpiradas =
          await this.solicitudSalidaRepository.obtenerSolicitudesSalidaPorIds(
            idSolicitudesSalidasExpiradas,
            transaction
          )

        await this.observarSolicitudesSalida(
          solicitudesSalidaExpiradas,
          Messages.INTERIM_ASSIGN_EXPIRED,
          usuarioAuditoria,
          transaction
        )
      }

      const solicitudesSalidaComision =
        await this.obtenerSolicitudesSalidaComision(
          idsUsuario,
          idsAsignacionComision,
          transaction
        )

      if (solicitudesSalidaComision.length > 0)
        await this.observarSolicitudesSalida(
          solicitudesSalidaComision,
          Messages.COMMISSION_ASSIGN_EXPIRED,
          usuarioAuditoria,
          transaction
        )

      await this.inactivarAsignacionesExpiradas(
        idsAsignacionesExpiradas,
        transaction
      )
    }
    await this.solicitudSalidaRepository.runTransaction(op)
  }

  async obtenerAsignacionesExpiradas(
    fecha: string,
    transaction: EntityManager
  ) {
    const asignacionesInterinatos =
      await this.asignacionPuestoService.obtenerInterinosComisionesActivos(
        fecha,
        [TiposAdicionalesAsignacionPuesto.INTERINATO],
        transaction
      )

    const asignacionesComision =
      await this.asignacionPuestoService.obtenerInterinosComisionesActivos(
        fecha,
        [TiposAdicionalesAsignacionPuesto.COMISION],
        transaction
      )

    const idsUsuarioRoles = asignacionesInterinatos.flatMap((asignacion) => {
      if (asignacion.idUsuarioRol) return asignacion.idUsuarioRol
      return []
    })

    const idsUsuario = asignacionesComision.map(
      (asignacion) => asignacion.idUsuario
    )

    const idsAsignacionInterinato = asignacionesInterinatos.map(
      (asignacion) => asignacion.id
    )

    const idsAsignacionComision = asignacionesComision.map(
      (asignacion) => asignacion.id
    )

    return {
      idsAsignacionesExpiradas: idsAsignacionInterinato.concat(
        idsAsignacionComision
      ),
      idsUsuarioRoles,
      idsUsuario,
      idsAsignacionComision,
    }
  }

  async inactivarAsignacionesExpiradas(
    idsAsignacionesExpiradas: string[],
    transaction: EntityManager
  ) {
    for (const idAsignacionExpirada of idsAsignacionesExpiradas) {
      await this.asignacionPuestoService.inactivarPuesto(
        String(idAsignacionExpirada),
        USUARIO_SISTEMA,
        transaction
      )
    }
  }

  async obtenerSolicitudesSalidaInterinato(
    idsUsuarioRol: string[],
    transaction: EntityManager
  ) {
    let solicitudesInterinato: SolicitudSalida[] = []
    if (idsUsuarioRol.length)
      solicitudesInterinato =
        await this.solicitudSalidaRepository.obtenerSolicitudesSalidaInterinato(
          idsUsuarioRol,
          transaction
        )
    return solicitudesInterinato
  }

  async obtenerSolicitudesSalidaComision(
    idsUsuario: string[],
    idsAsignacionComision: string[],
    transaction: EntityManager
  ) {
    let solicitudesComision: SolicitudSalida[] = []
    if (idsUsuario.length) {
      const solicitudes =
        await this.solicitudSalidaRepository.obtenerSolicitudesSalidaPorParticipacion(
          idsAsignacionComision,
          transaction
        )
      const idsSolicitudSalida = solicitudes.map((solicitud) => solicitud.id)
      if (idsSolicitudSalida.length) {
        solicitudesComision =
          await this.solicitudSalidaRepository.obtenerSolicitudesSalidaComision(
            idsSolicitudSalida,
            transaction
          )
      }
    }

    return solicitudesComision
  }

  async observarSolicitudesSalida(
    solicitudesSalida: SolicitudSalida[],
    observacion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    if (solicitudesSalida.length) {
      const idsFlujo: string[] = []
      const idsSolicitudSalida = solicitudesSalida.map(
        (solcitudSalida) => solcitudSalida.id
      )
      solicitudesSalida.map((solicitudSalida) => {
        solicitudSalida.flujo.map((flujo) => {
          if (flujo.estadoBandeja === EstadoDocumentoBandeja.PENDIENTE) {
            idsFlujo.push(flujo.id)
          }
        })
      })
      await this.solicitudSalidaRepository.observarSolicitudesSalida(
        idsSolicitudSalida,
        observacion,
        transaction
      )
      await this.flujoService.observarFlujo(
        idsFlujo,
        usuarioAuditoria,
        transaction
      )
      await this.eventoFlujoService.observarEventoFlujo(
        idsFlujo,
        observacion,
        transaction
      )
    }
  }

  invertirSolicitudPadreHijo(solicitudesPadre: Array<SolicitudSalida>) {
    return solicitudesPadre.map((solicitudPadre) => {
      if (solicitudPadre?.solicitudReferencia?.length > 0) {
        const solicitudInvertida = {
          ...solicitudPadre.solicitudReferencia[0],
          solicitudReferencia: [{ ...solicitudPadre }],
        }
        return solicitudInvertida
      }
      return solicitudPadre
    })
  }

  async listar(paginacionQueryDto: FiltrosPermisoDto) {
    const resultado = await this.solicitudSalidaRepository.listar(
      paginacionQueryDto
    )
    return resultado
  }

  /**
   * @description Lista de SS para bandeja de usuario
   * @param idUsuario
   * @param paginacionQueryDto
   * @returns SolicitudesSalida
   */
  async listarPorUsuario(
    idUsuario: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const { tipoLista } = paginacionQueryDto
    if (String(tipoLista) === TipoListaSolicitudSalida.ANULACION_MODIFICACION) {
      const solicitudesPadre =
        await this.solicitudSalidaRepository.listarPorUsuarioAnulacionModificacion(
          idUsuario,
          paginacionQueryDto
        )
      const solicitud = this.invertirSolicitudPadreHijo(solicitudesPadre[0])

      return [solicitud, solicitudesPadre[1]]
    }

    const solicitudesPadre =
      await this.solicitudSalidaRepository.listarPorUsuario(
        idUsuario,
        paginacionQueryDto
      )
    return solicitudesPadre
  }

  /**
   * @description Lista de SS para bandeja de Inmediato/Superior jerarquico
   * @param idUsuario
   * @param paginacionQueryDto
   * @returns SolicitudesSalida
   */
  async listarRegistradosPorUsuario(
    idUsuario: string,
    rol: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const { tipoLista } = paginacionQueryDto
    const idsUsuariosRoles =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        rol
      )

    if (!idsUsuariosRoles)
      throw new PreconditionFailedException(Messages.NO_PERMISSION_ROL_USER)

    if (String(tipoLista) === TipoListaSolicitudSalida.ANULACION_MODIFICACION) {
      const solicitudesPadre =
        await this.solicitudSalidaRepository.listarDerivadosPorUsuarioAnulacionModificacion(
          String(idsUsuariosRoles.id),
          paginacionQueryDto
        )
      const solicitudes = this.invertirSolicitudPadreHijo(solicitudesPadre[0])
      return [solicitudes, solicitudesPadre[1]]
    }

    const solicitudesPadre =
      await this.solicitudSalidaRepository.listarDerivadosPorUsuario(
        String(idsUsuariosRoles.id),
        paginacionQueryDto
      )
    return solicitudesPadre
  }

  /**
   * @description Lista de SS para bandeja de RRHH
   * @param idUsuario
   * @param paginacionQueryDto
   * @returns SolicitudesSalida
   */
  async listarAprobados(paginacionQueryDto: FiltrosPermisoDto) {
    const { checkVerTodo, tipoLista } = paginacionQueryDto

    let idUsuarioDirectorInterino: null | number = null

    const usuario = await this.obtenerJefeUAFDirectorInterino()

    let idsSolicitesSalida: string[] = []

    if (usuario) {
      idUsuarioDirectorInterino = usuario?.idUsuario
      const solicitudesSalidas =
        await this.solicitudSalidaRepository.listarAprobadosJefeUAFDirectorInterino(
          idUsuarioDirectorInterino,
          checkVerTodo
        )
      idsSolicitesSalida = solicitudesSalidas.map(
        (solicitudSalida: SolicitudSalida) => solicitudSalida.id
      )
    }

    if (String(tipoLista) === TipoListaSolicitudSalida.ANULACION_MODIFICACION) {
      const solicitudesPadre =
        await this.solicitudSalidaRepository.listarAprobadosAnulacionModificacion(
          paginacionQueryDto,
          idsSolicitesSalida
        )

      const solicitudes = this.invertirSolicitudPadreHijo(solicitudesPadre[0])
      return [solicitudes, solicitudesPadre[1]]
    }

    const solicitudesPadre =
      await this.solicitudSalidaRepository.listarAprobados(
        paginacionQueryDto,
        idUsuarioDirectorInterino
      )

    return solicitudesPadre
  }

  async aplicarBajaLogica(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaccion: EntityManager) => {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida,
        transaccion
      )

      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          'No existe registro de la solicitud de salida.'
        )
      }
      await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
        rolToken as RolEnum,
        usuarioAuditoria,
        solicitudSalida.id
      )

      if (
        solicitudSalida.permiso.esOmision === false &&
        solicitudSalida.permiso.esRespaldoSalida === false &&
        solicitudSalida.estado !== EstadoSolicitudSalida.REGISTRADO &&
        solicitudSalida.estado !== EstadoSolicitudSalida.OBSERVADO
      ) {
        throw new PreconditionFailedException(
          'La solicitud de salida ya ha sido enviada para su aprobación.'
        )
      }

      await this.solicitudSalidaRepository.aplicarBajaLogica(
        idSolicitudSalida,
        usuarioAuditoria,
        transaccion
      )
      const usuariosSolicitud =
        await this.usuarioSolicitudSalidaService.listarPorIdSolicitudSalida(
          solicitudSalida.id,
          transaccion
        )
      const idsUsuarios = usuariosSolicitud.map((usuarioSolicitud) => {
        return usuarioSolicitud.idUsuario
      })

      await this.actualizarFichaDeAsistenciaDeNUsuarios(
        idsUsuarios,
        solicitudSalida.id,
        transaccion
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async listarPorUsuarioOmisiones(
    idUsuario: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const resultado =
      await this.solicitudSalidaRepository.listarPorUsuarioOmisiones(
        idUsuario,
        paginacionQueryDto
      )
    return resultado
  }

  async listarOmisionesRevisonRrhh(
    usuarioAuditoria: string,
    rolToken: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    if (
      ![RolEnum.REVISOR, RolEnum.RECURSOS_HUMANOS].includes(rolToken as RolEnum)
    ) {
      throw new PreconditionFailedException('No cuenta con un rol valido.')
    }

    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorUsuarioYRol(
        usuarioAuditoria,
        rolToken as RolEnum
      )
    if (!usuarioRol) {
      throw new PreconditionFailedException(
        'No tiene asignado el rol necesario'
      )
    }
    const resultado =
      await this.solicitudSalidaRepository.listarOmisionesRevisonRrhh(
        String(usuarioRol.id),
        rolToken,
        paginacionQueryDto
      )
    return resultado
  }

  private transformarFormatoRespaldosSalida(datos) {
    const [registros, total] = datos
    const registrosTransformados = registros.map((registro) => {
      const {
        id,
        fechaInicio,
        fechaFin,
        horaFin,
        horaInicio,
        diaCompleto,
        metadata,
        documentos,
        usuarioSolicitudSalida,
        cite,
        observacion,
      } = registro
      const { fechaDocumento } = metadata
      const documento = documentos.length > 0 ? documentos[0] : null

      const idsFuncionarios = usuarioSolicitudSalida.map(
        (usuario) => usuario.idUsuario
      )

      const nombresFuncionarios = usuarioSolicitudSalida.map((usuario) => {
        return `${usuario.usuario.persona.nombres} ${usuario.usuario.persona.primerApellido} ${usuario.usuario.persona.segundoApellido}`
      })

      return {
        id,
        fechaInicio,
        fechaFin,
        horaFin,
        diaCompleto,
        cite,
        fechaDocumento,
        horaInicio,
        observacion,
        documento,
        idsFuncionarios,
        nombresFuncionarios,
        justificacion: {
          id: registro.justificacion.id,
          nombre: registro.justificacion.nombre,
        },
      }
    })

    return [registrosTransformados, total]
  }

  async listarPorRespaldoSalida(
    filtroRespaldoSalida: FiltroRespaldosSalidaDto
  ) {
    const permisoRespaldoSalida =
      await this.permisoService.obtenerPermisoPorNombre(
        TipoPermisosNombreCompleto.RESPALDO_SALIDA
      )

    if (!permisoRespaldoSalida) {
      throw new PreconditionFailedException(
        Messages.NOT_FOUND_PERMISO_RESPALDO_SALIDA
      )
    }

    const { id } = permisoRespaldoSalida
    const resultado =
      await this.solicitudSalidaRepository.listarPorRespaldoSalida(
        id,
        filtroRespaldoSalida
      )
    const resultadoFormateado =
      this.transformarFormatoRespaldosSalida(resultado)
    return resultadoFormateado
  }

  async observarSolicitudSalida(
    idSolicitudSalida: string,
    observacion: ObservarSolicitudSalidaDto,
    usuarioAuditoria: string,
    rolToken: string
  ): Promise<void | PreconditionFailedException> {
    const op = async (transaction: EntityManager) => {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida,
        transaction
      )
      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          'No se encontró registro de la solicitud de salida.'
        )
      }
      const ultimoSiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitudSalida,
          transaction
        )
      if (!ultimoSiclo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }
      const usuariRol =
        await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
          usuarioAuditoria,
          rolToken,
          transaction
        )
      if (!usuariRol) {
        throw new PreconditionFailedException(
          'No existe el usuario con el rol.'
        )
      }
      await this.borrarGastoSaldoYRestaurarSaldos(
        idSolicitudSalida,
        EstadoSolicitudSalida.OBSERVADO,
        transaction
      )
      await this.flujoService.crearCrearEventoEnviarYActivarElSiguienteFlujo(
        idSolicitudSalida,
        ultimoSiclo.ciclo,
        String(usuariRol.id),
        EstadoSolicitudSalida.OBSERVADO,
        usuarioAuditoria,
        observacion.observacion,
        transaction
      )
    }
    await this.solicitudSalidaRepository.runTransaction(op)
  }

  obtenerRol(rol: string) {
    if (
      [
        String(RolEnum.INMEDIATO_SUPERIOR),
        String(RolEnum.SUPERIOR_JERARQUICO),
        String(RolEnum.DIRECTOR),
      ].includes(rol)
    ) {
      return rol
    }
    throw new PreconditionFailedException(
      'El usuario no tiene permitido rechazar solicitudes de salida.'
    )
  }

  async rechazarSolicitudSalida(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    rol: string
  ) {
    const tipoRol = this.obtenerRol(rol)
    const op = async (transaction: EntityManager) => {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida,
        transaction
      )
      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          'No se encontró registro de la solicitud de salida.'
        )
      }
      const ultimoSiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitudSalida,
          transaction
        )
      if (!ultimoSiclo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }
      const usuariRol =
        await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
          usuarioAuditoria,
          tipoRol,
          transaction
        )
      if (!usuariRol) {
        throw new PreconditionFailedException(
          'No existe el usuario con el rol.'
        )
      }
      await this.borrarGastoSaldoYRestaurarSaldos(
        idSolicitudSalida,
        EstadoSolicitudSalida.RECHAZADO,
        transaction
      )
      await this.flujoService.crearCrearEventoEnviarYActivarElSiguienteFlujo(
        idSolicitudSalida,
        ultimoSiclo.ciclo,
        String(usuariRol.id),
        EstadoSolicitudSalida.RECHAZADO,
        usuarioAuditoria,
        null,
        transaction
      )
    }
    await this.solicitudSalidaRepository.runTransaction(op)
  }

  async observarPermiso(
    idPermiso: string,
    observacion: string,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const permiso = await this.solicitudSalidaRepository.buscarPorId(
        idPermiso
      )
      if (!permiso) {
        throw new PreconditionFailedException('El permiso no fue encontrado')
      }
      const ultimoCicloFlujo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          permiso.id,
          transaction
        )
      if (!ultimoCicloFlujo) {
        throw new PreconditionFailedException('La solicitud no tiene ciclo')
      }
      const rrhh = await this.flujoService.obtenerParticipanteRRHH(
        permiso.id,
        ultimoCicloFlujo.ciclo,
        transaction
      )

      if (!rrhh) {
        throw new PreconditionFailedException(
          'El participante de recursos humanos no fue encontrado.'
        )
      }

      const idFlujo = rrhh.id
      await this.flujoService.crearEventoFlujoParaRRHH(
        idFlujo,
        false,
        usuarioAuditoria,
        observacion,
        transaction
      )
      await this.solicitudSalidaRepository.actualizar(
        permiso.id,
        {
          estado: SolicitudSalidaEstado.NO_CUMPLE,
          observacion: observacion,
        },
        usuarioAuditoria,
        transaction
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async obtenerSolicitudSalidaEnFecha(
    idUsuario: string[],
    fechaAsistencia: string[],
    transaction?: EntityManager
  ) {
    const resultado =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaEnFecha(
        idUsuario,
        fechaAsistencia,
        transaction
      )
    return resultado
  }

  async obtenerSolicitudSalidaPorFecha(
    idUsuario: string[],
    fechaAsistencia: string,
    transaction?: EntityManager
  ) {
    const resultado =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorFechaRRHH(
        idUsuario,
        fechaAsistencia,
        transaction
      )
    return resultado
  }

  async obtenerSolicitudesRangoFechas(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string,
    transaccion?: EntityManager
  ) {
    const resultado =
      await this.solicitudSalidaRepository.obtenerSolicitudesRangoFechas(
        idUsuario,
        fechaInicio,
        fechaFin,
        transaccion
      )
    return resultado
  }

  async obtenerDetalleSolicitudSalida(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    if (rolToken === RolEnum.USUARIO) {
      await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
        rolToken as RolEnum,
        usuarioAuditoria,
        idSolicitudSalida
      )
    }
    const solicitudSalida: any =
      await this.solicitudSalidaRepository.obtenerDetallePorSolicitudSalida(
        idSolicitudSalida
      )
    const arrayDocumentos: object[] = []
    const arrayDocumento: object[] = []

    if (solicitudSalida?.documentos) {
      for (const documento of solicitudSalida.documentos) {
        const base64 = await this.archivoService.obtenerArchivoBase64(
          process.env.STORAGE_NFS_ADJUNTOS_PATH,
          documento.nombre
        )
        const firmas = await this.verificadorFirma.verificarFirma({ base64 })
        const firmantes: object[] = []
        for (const firma of firmas) {
          firmantes.push({
            ci: firma.certCarnetSubject,
            nombresApellidos: firma.certNombreComunSubject,
            fecha: DateService.formatearFechaDDMMYYYY(firma.signDate),
          })
        }
        arrayDocumento.push({ ...documento, firmantes: firmantes })
      }
      arrayDocumentos.push(arrayDocumento)
    }
    solicitudSalida.documentos = arrayDocumentos[0]

    const feriados: string[] = ['2025-01-01', '2024-12-25']

    if (!solicitudSalida?.detallesSolicitudSalida) {
      return solicitudSalida
    }

    const detallesFiltrados = solicitudSalida.detallesSolicitudSalida.filter(
      (detalle) =>
        typeof detalle.fechaSolicitudSalida === 'string' &&
        !feriados.includes(detalle.fechaSolicitudSalida)
    )

    const solicitudSalidaFiltros = {
      ...solicitudSalida,
      detallesSolicitudSalida: detallesFiltrados,
    }

    return solicitudSalidaFiltros
  }

  async obtenerBoletasSalida() {
    const resultado =
      await this.solicitudSalidaRepository.obtenerBoletasSalida()
    return resultado
  }

  async obtenerDetalleSolicitudPorCite(cite: string) {
    return await this.solicitudSalidaRepository.obtenerDetalleSolicitudPorCite(
      cite
    )
  }

  async obtenerflujoSolicitud(
    usuarioAuditoria: string,
    rolToken: string,
    idSolicitudSalida: string
  ) {
    await this.validarSiElUsuarioPuedeVerFlujoDeUnaSolicitudSalida(
      usuarioAuditoria,
      rolToken,
      idSolicitudSalida
    )
    const resultado = await this.flujoService.obtenerSalidaPorSolicitud(
      idSolicitudSalida
    )
    return resultado
  }

  async generarDetalleSolicitudSalida(
    idSolicitudSalida: string,
    solicitud: SolicitudSalida | ActualizarRespaldoSalidaDto,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const fechaInicio = solicitud.fechaInicio
    const fechaFin = solicitud.fechaFin

    const usuarioSolicitud =
      await this.usuarioSolicitudSalidaService.obtenerUsuariosSolicitudPorId(
        idSolicitudSalida
      )
    let feriados: string[] = []

    if (usuarioSolicitud.length === 1) {
      const idUsuario = usuarioSolicitud[0].idUsuario
      feriados = await this.feriadoService.obtenerFeriadoMes(
        idUsuario,
        fechaInicio.toString(),
        fechaFin.toString()
      )
    } else {
      feriados = await this.feriadoService.obtenerFeriadosRangoFechas(
        fechaInicio.toString(),
        fechaFin.toString()
      )
    }
    let fechaSolicitud = fechaInicio
    while (
      DateService.fechaMenorIgualANoMilisegundos(fechaSolicitud, fechaFin)
    ) {
      const fechaSolicitudString =
        DateService.formatearFechaYYYYMMDD(fechaSolicitud).toString()

      if (
        !DateService.VerSiUnaFechaEsFinDeSeamana(String(fechaSolicitud)) &&
        !feriados.includes(fechaSolicitudString)
      ) {
        const detalleSolicitud: DetallePermisoDto = {
          idSolicitudSalida,
          fechaSolicitudSalida: fechaSolicitud,
          horaInicio: solicitud.horaInicio,
          horaFin: solicitud.horaFin,
          turnoPeriodo: solicitud.turnoPeriodo,
        }
        const registroDetalleSolicitud =
          await this.detalleSolicitudSalidaService.obtenerDetalleSolicitudSalida(
            idSolicitudSalida,
            detalleSolicitud.fechaSolicitudSalida,
            detalleSolicitud.horaInicio,
            detalleSolicitud.horaFin,
            transaction
          )
        if (!registroDetalleSolicitud) {
          await this.detalleSolicitudSalidaService.crear(
            detalleSolicitud,
            usuarioAuditoria,
            transaction
          )
        }

        const usuarioSolicitud =
          await this.solicitudSalidaRepository.obtenerIdUsuarioPorIdSolicitud(
            idSolicitudSalida,
            transaction
          )

        if (usuarioSolicitud) {
          await this.asistenciaService.actualizarAsistenciaDeUnaFechaEspecificaDeUnUsuario(
            usuarioSolicitud.idUsuario,
            DateService.convertirFechaStringADate(String(fechaSolicitud)),
            transaction
          )
        }
      }
      fechaSolicitud =
        DateService.obtenerFechaDelDiaSiguienteDate(fechaSolicitud)
    }
  }

  async generarHorasRespaldoSalida(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string,
    idUsuario?: string
  ) {
    const fechaIncioFormateada = dayjs(fechaInicio)
    const fechaFinFormateada = dayjs(fechaFin)
    const horas: Array<{
      fecha: Date
      horaInicio: string
      horaFin: string
    }> = []

    if (fechaIncioFormateada.isSame(fechaFinFormateada, 'day')) {
      horas.push({
        fecha: fechaInicio,
        horaInicio,
        horaFin,
      })
      return horas
    }

    if (fechaIncioFormateada.isBefore(fechaFinFormateada, 'day')) {
      let feriados: string[] = []

      if (idUsuario) {
        feriados = await this.feriadoService.obtenerFeriadoMes(
          idUsuario,
          fechaInicio.toString(),
          fechaFin.toString()
        )
      } else {
        feriados = await this.feriadoService.obtenerFeriadosRangoFechas(
          fechaInicio.toString(),
          fechaFin.toString()
        )
      }

      let fechaSolicitud = fechaIncioFormateada

      let horaFinPorDefecto = '23:59'
      const horarioUsuario =
        await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
          Number(idUsuario),
          fechaSolicitud.format('YYYY-MM-DD')
        )

      if (horarioUsuario) {
        const { horario } = horarioUsuario
        const { periodos } = horario
        const periodosOrdenados = periodos.sort((a, b) =>
          dayjs(a.horaEntrada, 'HH:mm').diff(dayjs(b.horaEntrada, 'HH:mm')) > 0
            ? 1
            : -1
        )
        horaFinPorDefecto = periodosOrdenados[0].horaSalida
      }

      horas.push({
        fecha: fechaSolicitud.toDate(),
        horaInicio,
        horaFin:
          fechaFinFormateada === fechaIncioFormateada
            ? horaFin
            : horaFinPorDefecto,
      })
      fechaSolicitud = fechaSolicitud.add(1, 'day')
      while (
        DateService.fechaMenorIgualANoMilisegundos(
          fechaSolicitud.toDate(),
          fechaFin
        )
      ) {
        if (
          !DateService.VerSiUnaFechaEsFinDeSeamana(String(fechaSolicitud)) &&
          !feriados.includes(fechaSolicitud.format('YYYY-MM-DD'))
        ) {
          let horaInicioPorDefecto = ''
          let horaFinPorDefecto = ''
          if (idUsuario) {
            const horarioUsuario =
              await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
                Number(idUsuario),
                fechaSolicitud.format('YYYY-MM-DD')
              )
            if (horarioUsuario) {
              const { horario } = horarioUsuario
              const { periodos } = horario
              const periodosOrdenados = periodos.sort((a, b) =>
                dayjs(a.horaEntrada, 'HH:mm').diff(
                  dayjs(b.horaEntrada, 'HH:mm')
                ) > 0
                  ? 1
                  : -1
              )
              horaInicioPorDefecto = periodosOrdenados[0].horaEntrada
              horaFinPorDefecto = periodosOrdenados[0].horaSalida
            } else {
              horaInicioPorDefecto = '00:00'
            }
          } else {
            horaInicioPorDefecto = '00:00'
          }

          if (
            DateService.fechasIgualesSinMilisegundos(
              fechaSolicitud.toDate(),
              fechaFin
            )
          ) {
            horas.push({
              fecha: fechaSolicitud.toDate(),
              horaInicio: horaInicioPorDefecto,
              horaFin: horaFin,
            })

            fechaSolicitud = fechaSolicitud.add(1, 'day')
          } else {
            horas.push({
              fecha: fechaSolicitud.toDate(),
              horaInicio: horaInicioPorDefecto,
              horaFin: horaFinPorDefecto,
            })
          }
        }

        fechaSolicitud = fechaSolicitud.add(1, 'day')
      }

      return horas
    }

    return horas
  }

  async generarDetalleRespaldoSalida(
    idSolicitudSalida: string,
    solicitud: SolicitudSalida | ActualizarRespaldoSalidaDto,
    idsFuncionarios: string[],
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const { fechaInicio, fechaFin, horaInicio, horaFin } = solicitud

    const idUsuario =
      idsFuncionarios.length === 1 ? idsFuncionarios[0] : undefined

    const horasSolicitadas = await this.generarHorasRespaldoSalida(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      idUsuario
    )

    if (fechaInicio !== fechaFin) {
      const horasFormateadas = horasSolicitadas.map((hora) => {
        return {
          fecha: dayjs(hora.fecha).format('YYYY-MM-DD'),
          horaInicio: hora.horaInicio,
          horaFin: hora.horaFin,
        }
      })
      await this.solicitudSalidaRepository.actualizar(
        idSolicitudSalida,
        {
          horasDinamicas: true,
          arrayHorasDinamicas: horasFormateadas,
        },
        usuarioAuditoria,
        transaction
      )
    }

    for await (const horas of horasSolicitadas) {
      const detalleSolicitud: DetallePermisoDto = {
        idSolicitudSalida,
        fechaSolicitudSalida: horas.fecha,
        horaInicio: horas.horaInicio,
        horaFin: horas.horaFin,
      }
      const registroDetalleSolicitud =
        await this.detalleSolicitudSalidaService.obtenerDetalleSolicitudSalida(
          idSolicitudSalida,
          detalleSolicitud.fechaSolicitudSalida,
          detalleSolicitud.horaInicio,
          detalleSolicitud.horaFin,
          transaction
        )
      if (!registroDetalleSolicitud) {
        await this.detalleSolicitudSalidaService.crear(
          detalleSolicitud,
          usuarioAuditoria,
          transaction
        )
      }
    }
    await this.actualizarFichaDeAsistenciaDeNUsuarios(
      idsFuncionarios,
      idSolicitudSalida,
      transaction
    )
  }

  async crearDetalleSolicitudSalida(
    idSolicitudSalida: string,
    solicitud: SolicitudSalida,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    if (
      solicitud.horasDinamicas &&
      solicitud.arrayHorasDinamicas &&
      solicitud.arrayHorasDinamicas.length > 0
    ) {
      for await (const horasDinamicas of solicitud.arrayHorasDinamicas) {
        const dato = DateService.convertirFechaStringADate(horasDinamicas.fecha)
        const fecha = DateService.obtenerFormatoYYYYMMDD(dato)
        if (!DateService.VerSiUnaFechaEsFinDeSeamana(String(fecha))) {
          const detalleSolicitud: DetallePermisoDto = {
            idSolicitudSalida,
            fechaSolicitudSalida: fecha,
            horaInicio: horasDinamicas.horaInicio,
            horaFin: horasDinamicas.horaFin,
            ...(horasDinamicas?.turnoPeriodo
              ? {
                  turnoPeriodo: horasDinamicas.turnoPeriodo,
                }
              : {}),
          }
          if (
            solicitud.tipoAccion !== TipoAccionSolicitudSalida.ANULACION &&
            ![
              EstadoSolicitudSalida.MODIFICADO,
              EstadoSolicitudSalida.ANULADO,
            ].includes(solicitud.estado as EstadoSolicitudSalida)
          ) {
            const registroDetalleSolicitud =
              await this.detalleSolicitudSalidaService.obtenerDetalleSolicitudSalida(
                idSolicitudSalida,
                detalleSolicitud.fechaSolicitudSalida,
                detalleSolicitud.horaInicio,
                detalleSolicitud.horaFin,
                transaction
              )
            if (!registroDetalleSolicitud) {
              await this.detalleSolicitudSalidaService.crear(
                detalleSolicitud,
                usuarioAuditoria,
                transaction
              )
            }
          }
          const usuarioSolicitud =
            await this.solicitudSalidaRepository.obtenerIdUsuarioPorIdSolicitud(
              idSolicitudSalida,
              transaction
            )
          if (usuarioSolicitud) {
            await this.asistenciaService.actualizarAsistenciaDeUnaFechaEspecificaDeUnUsuario(
              usuarioSolicitud.idUsuario,
              DateService.convertirFechaStringADate(String(fecha)),
              transaction
            )
          }
        }
      }
      return
    }
    await this.generarDetalleSolicitudSalida(
      idSolicitudSalida,
      solicitud,
      usuarioAuditoria,
      transaction
    )
  }

  async crearAdjunto(
    idSolicitudSalida: string,
    extension: string,
    usuarioAuditoria: string,
    adjunto: Express.Multer.File,
    transaction: EntityManager
  ) {
    const nombreUnico = TextService.generateUuid() + extension
    await this.documentoService.crear(
      {
        nombrePublico: cleanText(adjunto.originalname),
        nombre: nombreUnico,
        tipo: TiposDocumento.ADJUNTO,
        idSolicitudSalida: idSolicitudSalida,
      },
      usuarioAuditoria,
      transaction
    )

    try {
      await this.reintentar(async () => {
        await this.archivoService.escribirArchivo(
          process.env.STORAGE_NFS_ADJUNTOS_PATH,
          nombreUnico,
          adjunto.buffer
        )
      })
      this.logger.info('Archivo guardado')
    } catch (error) {
      this.logger.error(`Error al guardar archivo: ${error}`)
    }
  }

  async crearAdjuntos(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    adjuntos: Array<Express.Multer.File>,
    transaction: EntityManager
  ) {
    await this.validarContenidoAdjuntos(adjuntos)
    await Promise.all(
      adjuntos.map(async (adjunto) => {
        await this.crearAdjunto(
          idSolicitudSalida,
          ExtensionArchivo.PDF,
          usuarioAuditoria,
          adjunto,
          transaction
        )
      })
    )
  }

  async validarContenidoAdjuntos(adjuntos: Array<Express.Multer.File>) {
    if (adjuntos.length === 0) return
    for await (const adjunto of adjuntos) {
      const esAdjuntoMalicioso =
        await this.pdfValidarService.validarPdfJavascript(adjunto.buffer)
      if (esAdjuntoMalicioso) {
        throw new PreconditionFailedException(
          `El archivo adjunto '${adjunto.originalname}' contiene código malicioso.`
        )
      }
    }
  }

  async crearAdjuntosImagen(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    adjuntos: Array<Express.Multer.File>,
    transaction: EntityManager
  ) {
    await Promise.all(
      adjuntos.map(async (adjunto) => {
        const extencionObtenida = adjunto.originalname.split('.')
        const extension = extencionObtenida[extencionObtenida.length - 1]
        if (
          extension === ExtensionImagen.JPEG ||
          extension === ExtensionImagen.PNG
        )
          throw new PreconditionFailedException(
            'Extensión de imagen no permitda'
          )
        await this.crearAdjunto(
          idSolicitudSalida,
          `.${extension}`,
          usuarioAuditoria,
          adjunto,
          transaction
        )
      })
    )
  }

  async reintentar(funcion: () => Promise<any>, intentos = 3, delay = 1000) {
    for (let i = 0; i < intentos; i++) {
      try {
        return await funcion()
      } catch (error) {
        if (i === intentos - 1) {
          throw error
        }
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }

  async eliminarAdjuntos(idSolicitudSalida: string) {
    await this.documentoService.eliminarDocumentosYAdjuntosSolicitud(
      idSolicitudSalida
    )
  }

  armarSolicitud(
    solicitud: SolicitudSalida | CrearSolicitudSalidaDto,
    idSolicitudReferencia: string,
    participantesFlujo: ParticipantesFlujoSolicitud,
    tipoAccion: string
  ): CrearSolicitudSalidaDto {
    return {
      tipoAccion: tipoAccion,
      estado: EstadoSolicitudSalida.REGISTRADO,
      motivo: solicitud.motivo,
      lugar: solicitud.lugar,
      fechaInicio: solicitud.fechaInicio,
      fechaFin: solicitud.fechaFin,
      horasSolicitadas: solicitud.horasSolicitadas,
      metadata: solicitud.metadata,
      horaInicio: solicitud.horaInicio,
      horaFin: solicitud.horaFin,
      horaMarcadoOmision: solicitud.horaMarcadoOmision,
      observacion: solicitud.observacion,
      cite: '',
      idPermiso: solicitud.idPermiso,
      idJustificacion: solicitud.idJustificacion,
      horasDinamicas: solicitud.horasDinamicas,
      arrayHorasDinamicas: solicitud.arrayHorasDinamicas,
      justificacionAnulacion: solicitud.justificacionAnulacion,
      idSolicitudReferencia: idSolicitudReferencia,
      esEnvio: '',
      participantesFlujo: participantesFlujo,
      turnoPeriodo: solicitud.turnoPeriodo,
    }
  }

  async crearCopiaFlujo(
    idSolicitudSalidaPadre: string,
    idSolicitudSalidaHijo: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const flujoPadre = await this.flujoService.obtenerFlujoDeUnaSolicitud(
      idSolicitudSalidaPadre,
      transaction
    )
    for (const flujo of flujoPadre) {
      const respuestaFlujo = await this.flujoService.crearSiguenteFlujo(
        {
          ordenParticipacion: flujo.ordenParticipacion,
          estadoBandeja: flujo.estadoBandeja,
          idUsuarioRol: flujo.idUsuarioRol,
          tipoParticipacion: flujo.tipoParticipacion,
          idSolicitudSalida: idSolicitudSalidaHijo,
          idUsuario: usuarioAuditoria,
          ciclo: flujo.ciclo,
          idAsignacionPuesto: flujo.idAsignacionPuesto
            ? flujo.idAsignacionPuesto
            : undefined,
          idAsignacionPuestoEventual: flujo.idAsignacionPuestoEventual
            ? flujo.idAsignacionPuestoEventual
            : undefined,
        },
        usuarioAuditoria,
        transaction
      )
      if (flujo.eventoFlujo && flujo.eventoFlujo.length > 0) {
        const respuestaEventoFlujo = await this.eventoFlujoService.crear(
          {
            ciclo: 0,
            idFlujo: respuestaFlujo.id,
            ordenParticipacion: flujo.eventoFlujo[0].ordenParticipacion,
            observacion: flujo.eventoFlujo[0].observacion,
          },
          usuarioAuditoria,
          transaction
        )
        await this.eventoFlujoService.cambiarEstado(
          respuestaEventoFlujo.id,
          flujo.eventoFlujo[0].estado as EstadoSolicitudSalida,
          usuarioAuditoria,
          undefined,
          transaction
        )
      }
    }
  }

  async crearSolicitudSalida(
    solicitud: CrearSolicitudSalidaDto | Partial<SolicitudSalida>,
    usuarioAuditoria: string,
    adjuntos: Array<Express.Multer.File>,
    transaction: EntityManager
  ) {
    const nuevaSolicitudSalida = await this.solicitudSalidaRepository.crear(
      solicitud,
      usuarioAuditoria,
      transaction
    )
    await this.usuarioSolicitudSalidaService.crear({
      idUsuario: usuarioAuditoria,
      idSolicitudSalida: nuevaSolicitudSalida.id,
      usuarioAuditoria: usuarioAuditoria,
      transaction,
    })

    await this.crearAdjuntos(
      nuevaSolicitudSalida.id,
      usuarioAuditoria,
      adjuntos,
      transaction
    )
    return nuevaSolicitudSalida
  }

  async crearAnulacion(
    solicitudSalida: CrearEditarAnulacionSolicitudDto,
    adjuntos: Array<Express.Multer.File>,
    rolToken: string,
    usuarioAuditoria: string
  ) {
    try {
      await this.validarFlujoAnulacionModificacion(
        usuarioAuditoria,
        solicitudSalida.participantesFlujo
      )
      const solicitud =
        await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorId(
          solicitudSalida.idSolicitudReferencia
        )
      if (!solicitud) {
        throw new PreconditionFailedException(
          'No se Puede crear una anulacion de una solicitud inexistente'
        )
      }

      await this.verificarSiEsDirectorInterinoParaModificarAnularSolicitud(
        usuarioAuditoria,
        solicitudSalida.idSolicitudReferencia
      )

      solicitud.justificacionAnulacion = solicitudSalida.justificacionAnulacion
      solicitud.idSolicitudReferencia = solicitudSalida.idSolicitudReferencia
      const solicitudAnulacion = this.armarSolicitud(
        solicitud,
        solicitudSalida.idSolicitudReferencia,
        solicitudSalida.participantesFlujo,
        TipoAccionSolicitudSalida.ANULACION
      )
      const op = async (transaction: EntityManager) => {
        await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
          rolToken as RolEnum,
          usuarioAuditoria,
          solicitud.id
        )
        if (solicitud.estado !== EstadoSolicitudSalida.CUMPLE) {
          throw new PreconditionFailedException(
            `No se Puede crear una anulacion de una solicitud con el Estado ${solicitud.estado}`
          )
        }

        const tieneSolicitudReferencia =
          await this.solicitudSalidaRepository.obtenerSolicitudesDeUnaSolicitudReferancia(
            solicitud.id
          )
        if (tieneSolicitudReferencia.length > 0) {
          throw new PreconditionFailedException(
            `Ya se solicitó una anulación para la solicitud`
          )
        }
        const nuevaSolicitudSalida = await this.crearSolicitudSalida(
          solicitudAnulacion,
          usuarioAuditoria,
          adjuntos,
          transaction
        )

        await this.crearCopiaFlujo(
          solicitud.id,
          nuevaSolicitudSalida.id,
          usuarioAuditoria,
          transaction
        )
        await this.procesarEnvioAnulacionModificion(
          nuevaSolicitudSalida.id,
          solicitudAnulacion,
          solicitudSalida.esEnvio,
          rolToken,
          usuarioAuditoria,
          transaction
        )
      }
      await this.solicitudSalidaRepository.runTransaction(op)
    } catch (error) {
      if (error instanceof HttpException) {
        throw error
      }
      throw new PreconditionFailedException(
        'Ocurrió un error al crear anulacion'
      )
    }
  }

  async actualizarAnulacion(
    idSolicitudSalida: string,
    solicitudSalida: CrearEditarAnulacionSolicitudDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    try {
      await this.validarFlujoAnulacionModificacion(
        usuarioAuditoria,
        solicitudSalida.participantesFlujo
      )

      const op = async (transaction: EntityManager) => {
        const solicitud =
          await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorId(
            idSolicitudSalida
          )
        if (!solicitud) {
          throw new PreconditionFailedException(
            'No se Puede crear una anulacion de una solicitud inexistente'
          )
        }
        await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
          rolToken as RolEnum,
          usuarioAuditoria,
          solicitud.id
        )
        solicitud.justificacionAnulacion =
          solicitudSalida.justificacionAnulacion
        solicitud.idSolicitudReferencia = solicitudSalida.idSolicitudReferencia
        const solicitudAnulacion = this.armarSolicitud(
          solicitud,
          solicitudSalida.idSolicitudReferencia,
          solicitudSalida.participantesFlujo,
          TipoAccionSolicitudSalida.ANULACION
        )
        await this.solicitudSalidaRepository.actualizarAnulacion(
          idSolicitudSalida,
          solicitudSalida,
          usuarioAuditoria,
          transaction
        )
        await this.eliminarAdjuntos(idSolicitudSalida)
        await this.crearAdjuntos(
          idSolicitudSalida,
          usuarioAuditoria,
          adjuntos,
          transaction
        )
        await this.procesarEnvioAnulacionModificion(
          idSolicitudSalida,
          solicitudAnulacion,
          solicitudSalida.esEnvio,
          rolToken,
          usuarioAuditoria,
          transaction
        )
      }

      await this.solicitudSalidaRepository.runTransaction(op)
    } catch (error) {
      throw new PreconditionFailedException(error)
    }
  }

  async crear(
    solicitudSalida: CrearSolicitudSalidaDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    esEnvio: boolean,
    rol: string,
    esModificacion: boolean
  ) {
    await this.validarFlujo(
      usuarioAuditoria,
      solicitudSalida.idPermiso,
      solicitudSalida.participantesFlujo,
      esModificacion
    )

    await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
      rol as RolEnum,
      usuarioAuditoria
    )
    const permiso = await this.validarSolicitudSalidaRelacionadaPermiso(
      solicitudSalida.idPermiso
    )
    if (permiso.periodo === TiposPeriodo.HORAS) {
      solicitudSalida.fechaFin = solicitudSalida.fechaInicio
    }

    if (permiso && permiso.cantidad !== null && permiso.cantidad > 0) {
      const cantidadPorUsuarioMes =
        await this.solicitudSalidaRepository.obtenerCantidadSolicitudesPorUsuarioMes(
          usuarioAuditoria,
          permiso.id
        )
      if (cantidadPorUsuarioMes >= permiso.cantidad) {
        throw new PreconditionFailedException(
          `Ya alcanzaste el número máximo de permisos (${permiso.nombre}) para este mes.`
        )
      }
    }

    const horarioUsuario =
      await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
        Number(usuarioAuditoria),
        DateService.obtenerFechaActual().toString()
      )

    let tiempoMinimoEnHoras = Number(permiso.tiempoMinimo)

    if (TiposUnidadMedidaPermisos.MINUTOS === permiso.unidadMedida) {
      tiempoMinimoEnHoras = tiempoMinimoEnHoras / 60
    }
    if (tiempoMinimoEnHoras > 0) {
      const esDinamico =
        solicitudSalida.horasDinamicas &&
        solicitudSalida.arrayHorasDinamicas &&
        solicitudSalida.arrayHorasDinamicas.length > 0
      let totalHoras = 0
      if (esDinamico === true) {
        totalHoras = DateService.calcularHorasDinamicas(
          solicitudSalida.arrayHorasDinamicas || []
        )
      } else {
        const { horasTotal } = DateService.calcularHorasPorDias(
          solicitudSalida.fechaInicio,
          solicitudSalida.fechaFin,
          solicitudSalida.horaInicio,
          solicitudSalida.horaFin,
          horarioUsuario?.horario?.periodos || []
        )
        totalHoras = horasTotal
      }
      if (totalHoras < tiempoMinimoEnHoras) {
        throw new PreconditionFailedException(
          `El tiempo mínimo requerido para realizar esta solicitud es de ${
            permiso?.tiempoMinimo
          } ${
            permiso.unidadMedida === TiposUnidadMedidaPermisos.MINUTOS
              ? 'Minutos'
              : 'Horas'
          }.`
        )
      }
    }
    await this.validacionesSolicitudesSalidasService.validarCrearSolicitudSalida(
      {
        solicitudSalidaDto: solicitudSalida,
        permiso,
        idUsuarioSolicitante: usuarioAuditoria,
        adjuntos,
        esModificacion,
      }
    )
    await this.validarTiempoRegularizacionPermiso(
      solicitudSalida.idPermiso,
      solicitudSalida,
      usuarioAuditoria
    )

    const horarioAsignado = await this.horarioService.obtenerHorarioPorUsuario(
      usuarioAuditoria
    )
    if (!horarioAsignado) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_USUARIO_HORARIO)
    }
    const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
    if (
      horarioAsignado.fechaInicio > fechaActual ||
      (horarioAsignado.fechaFin !== null &&
        horarioAsignado.fechaFin < fechaActual)
    ) {
      throw new PreconditionFailedException(
        'El horario asignado al usuario no se encuentra vigente, informe a Recursos Humanos.'
      )
    }

    this.validarHorarioLaboral(solicitudSalida, horarioAsignado)

    const feriados = await this.feriadoService.obtenerFeriadoMes(
      usuarioAuditoria,
      DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio),
      DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaFin)
    )
    const horasSolicitadas =
      solicitudSalida.horasDinamicas &&
      solicitudSalida.arrayHorasDinamicas &&
      solicitudSalida.arrayHorasDinamicas.length > 0
        ? HorarioHoraService.totalHorasDinamicas(
            solicitudSalida.arrayHorasDinamicas,
            horarioAsignado.periodos
          )
        : this.validarCantidadHoraPermiso(
            feriados,
            solicitudSalida,
            horarioAsignado,
            permiso
          )
    if (solicitudSalida.detallesCompensacion && permiso.compensable) {
      this.validarHoraCompensacion(solicitudSalida, horarioAsignado)
      this.validarHoraCompensacionPeriodo(solicitudSalida, horasSolicitadas)
    }

    const gestionesValidas =
      await this.saldoRepository.obtenerGestionesValidasPorUsuario(
        usuarioAuditoria,
        solicitudSalida.idPermiso
      )
    const gestiones = Array.isArray(gestionesValidas)
      ? gestionesValidas
          .map((saldo) => saldo.gestion)
          .filter((g) => typeof g === 'number')
          .sort((a, b) => b - a)
      : []

    await this.validarSaldoDeVacacionDeUnUsuario(
      permiso.id,
      usuarioAuditoria,
      horasSolicitadas,
      gestiones
    )

    solicitudSalida.horasSolicitadas = horasSolicitadas

    await this.validarPermisos(
      solicitudSalida,
      permiso,
      usuarioAuditoria,
      esModificacion && solicitudSalida.idSolicitudReferencia
        ? [solicitudSalida.idSolicitudReferencia]
        : undefined
    )
    await this.validarCantidadPermisoSolicitud(
      usuarioAuditoria,
      horarioAsignado,
      solicitudSalida,
      permiso,
      esModificacion && solicitudSalida.idSolicitudReferencia
        ? [solicitudSalida.idSolicitudReferencia]
        : undefined
    )

    const op = async (transaction: EntityManager) => {
      const solicitud: CrearSolicitudSalidaDto = {
        ...solicitudSalida,
        idJustificacion: solicitudSalida.idJustificacion
          ? solicitudSalida.idJustificacion
          : null,
        horaInicio: solicitudSalida.horaInicio,
        horaFin: solicitudSalida.horaFin,
        metadata: {
          detallesCompensacion: solicitudSalida.detallesCompensacion,
        },
        detallesCompensacion: [],
        turnoPeriodo: solicitudSalida.turnoPeriodo,
      }

      let idSolicitud: null | string = null

      if (esModificacion && solicitudSalida.idSolicitudReferencia) {
        await this.verificarSiEsDirectorInterinoParaModificarAnularSolicitud(
          usuarioAuditoria,
          solicitudSalida.idSolicitudReferencia,
          transaction
        )
        const solicitudSalidaPadre =
          await this.solicitudSalidaRepository.buscarPorId(
            solicitudSalida.idSolicitudReferencia
          )
        if (!solicitudSalidaPadre) {
          throw new PreconditionFailedException(
            `No existe la solicitud que se quiere modificar`
          )
        }
        if (solicitudSalidaPadre.estado !== EstadoSolicitudSalida.CUMPLE) {
          throw new PreconditionFailedException(
            `No se puede solicitar la modificacion de una solicitud con estado ${solicitudSalidaPadre.estado}`
          )
        }

        const tieneSolicitudReferencia =
          await this.solicitudSalidaRepository.obtenerSolicitudesDeUnaSolicitudReferancia(
            solicitudSalida.idSolicitudReferencia
          )
        if (tieneSolicitudReferencia.length > 0) {
          throw new PreconditionFailedException(
            `Ya se solicitó modificación para la solicitud`
          )
        }
        const solicitudArmada = this.armarSolicitud(
          solicitud,
          solicitudSalida.idSolicitudReferencia,
          solicitudSalida.participantesFlujo,
          TipoAccionSolicitudSalida.MODIFICACION
        )
        const nuevaSolicitudSalida = await this.crearSolicitudSalida(
          solicitudArmada,
          usuarioAuditoria,
          adjuntos,
          transaction
        )
        idSolicitud = nuevaSolicitudSalida.id
        if (solicitudArmada.idSolicitudReferencia)
          await this.crearCopiaFlujo(
            solicitudArmada.idSolicitudReferencia,
            nuevaSolicitudSalida.id,
            usuarioAuditoria,
            transaction
          )
      } else {
        const nuevaSolicitudSalida = await this.crearSolicitudSalida(
          solicitud,
          usuarioAuditoria,
          adjuntos,
          transaction
        )
        idSolicitud = nuevaSolicitudSalida.id
      }

      if (!idSolicitud) {
        throw new PreconditionFailedException(
          'No se pudo crear la solicitud de salida'
        )
      }
      const ultimoCiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitud,
          transaction
        )

      await this.crearFlujo(
        idSolicitud,
        solicitudSalida,
        usuarioAuditoria,
        ultimoCiclo ? parseInt(String(ultimoCiclo.ciclo)) + 1 : 1,
        transaction
      )
      if (esEnvio) {
        if (!esModificacion && !solicitudSalida.idSolicitudReferencia) {
          await this.atualizarSaldoDeUnUsuarioYUnPermiso(
            usuarioAuditoria,
            idSolicitud,
            permiso.sigla === TipoPermisos.VACACIONES
              ? gestiones
              : [DateService.obtenerGestionActual()],
            transaction
          )
        }

        await this.flujoService.enviar(
          idSolicitud,
          ultimoCiclo ? parseInt(String(ultimoCiclo.ciclo)) + 1 : 1,
          usuarioAuditoria,
          rol,
          transaction
        )
      }
    }

    await this.solicitudSalidaRepository.runTransaction(op)
  }

  async obtenerJefeUAFDirectorInterino() {
    const usuariosConRolDirector =
      await this.usuarioRolRepository.obtenerUsuariosRolesPorRoles([
        RolEnum.DIRECTOR,
      ])

    if (usuariosConRolDirector.length === 0)
      throw new PreconditionFailedException(
        `No hay usuarios asignados al rol ${RolEnum.DIRECTOR}`
      )

    for (const usuarioConRolDirector of usuariosConRolDirector) {
      const { idUsuario } = usuarioConRolDirector
      const unidadOrganizacionalRecursosHumanos =
        await this.asignacionPuestoService.obtenerPuestoDeRecursosHumanos(
          idUsuario
        )
      if (unidadOrganizacionalRecursosHumanos.length > 0)
        return { idUsuario: idUsuario }
    }
    return null
  }

  async verficiarSiEsRecursosHumanosYDirectorInterino(idUsuario: string) {
    const puestosAsignados =
      await this.asignacionPuestoService.obtenerPuestoDeRecursosHumanos(
        Number(idUsuario)
      )

    let perteneceAUnidadRecursosHumanos = false

    for (const puestoAsignado of puestosAsignados) {
      const { unidadOrganizacional } = puestoAsignado
      if (unidadOrganizacional?.esUnidadRecursosHumanos === true) {
        perteneceAUnidadRecursosHumanos = true
        break
      }
    }

    let tieneRolDirector = false

    if (perteneceAUnidadRecursosHumanos === true) {
      const rolDirector =
        await this.usuarioRolRepository.obtenerUsuarioRolPorUsuarioRol(
          String(idUsuario),
          RolEnum.DIRECTOR
        )
      if (rolDirector) tieneRolDirector = true
    }

    if (perteneceAUnidadRecursosHumanos && tieneRolDirector) {
      return true
    }
    return false
  }

  async aprobar(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida,
        transaction
      )
      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          'No se encontró registro de la solicitud de salida.'
        )
      }
      if (solicitudSalida.permiso.esOmision) {
        return await this.AprobarOmision(solicitudSalida.id, usuarioAuditoria)
      } else {
        return await this.flujoService.revisar(
          idSolicitudSalida,
          usuarioAuditoria,
          rolToken,
          transaction
        )
      }
    }
    await this.solicitudSalidaRepository.runTransaction(op)
  }

  async crearFlujo(
    idSolicitudSalida: string,
    solicitudSalida: CrearSolicitudSalidaDto,
    usuarioAuditoria: string,
    ciclo: number,
    transaction?: EntityManager,
    esOmision?: boolean
  ): Promise<void> {
    const UsuarioRolDePropietario =
      await this.usuarioRolRepository.obtenerUsuarioRolPorUsuarioYRol(
        usuarioAuditoria,
        RolEnum.USUARIO
      )
    if (!UsuarioRolDePropietario) {
      throw new PreconditionFailedException(
        'El propietario no tiene el rol usuario'
      )
    }
    if (esOmision) {
      await this.flujoService.crearParticipantes(
        idSolicitudSalida,
        [],
        usuarioAuditoria,
        ciclo,
        transaction
      )
    } else {
      const participantes: ParticipantesFlujoDto = {
        De: {
          idUsuarioRol: String(UsuarioRolDePropietario.id),
          tipoParticipacion: ParticipacionFlujo.DE,
          ordenParticipacion: 1000,
        },
        Via: {
          idAsignacionPuesto:
            solicitudSalida.participantesFlujo.idAsignacionPuestoVia,
          tipoParticipacion: ParticipacionFlujo.VIA,
          ordenParticipacion: 2000,
        },
        Para: {
          idAsignacionPuesto:
            solicitudSalida.participantesFlujo.idAsignacionPuestoPara,
          tipoParticipacion: ParticipacionFlujo.RECURSOS_HUMANOS,
          ordenParticipacion: 3000,
        },
      }
      const participantesFlujo = await this.ordenParticipantesFlujoAprobacion(
        participantes,
        transaction,
        usuarioAuditoria
      )

      await this.flujoService.crearParticipantes(
        idSolicitudSalida,
        participantesFlujo,
        usuarioAuditoria,
        ciclo,
        transaction
      )
    }
  }

  async ordenParticipantesFlujoAprobacion(
    participantes: ParticipantesFlujoDto,
    transaccion?: EntityManager,
    idUsuarioSolicitudSalida?: string
  ): Promise<DatosFlujoDto[]> {
    const puestoPropietario =
      await this.flujoService.obtenerPuestoVigenteDeUnUsuario(
        participantes.De.idUsuarioRol,
        transaccion
      )

    const flujo: DatosFlujoDto[] = [
      {
        tipoParticipacion: ParticipacionFlujo.DE,
        idUsuarioRol: participantes.De.idUsuarioRol,
        ordenParticipacion: 1000,
        idAsignacionPuesto: puestoPropietario?.idAsigancionPuesto,
        idAsignacionPuestoEventual:
          puestoPropietario?.idAsignacionPuestoEventual,
      },
    ]
    if (participantes.Via.idAsignacionPuesto) {
      const flujoDestinatario =
        await this.obtenerAsignacionPuestoDestinatariosFlujo(
          participantes.Via.idAsignacionPuesto,
          [RolEnum.INMEDIATO_SUPERIOR],
          ParticipacionFlujo.VIA,
          2000,
          transaccion
        )
      flujo.push(flujoDestinatario)
    }

    let esRecursosHumanosYDirectorInterino = false

    if (idUsuarioSolicitudSalida) {
      esRecursosHumanosYDirectorInterino =
        await this.verficiarSiEsRecursosHumanosYDirectorInterino(
          idUsuarioSolicitudSalida
        )
    }

    const flujoDestinatarioPara = esRecursosHumanosYDirectorInterino
      ? {
          tipoParticipacion: ParticipacionFlujo.RECURSOS_HUMANOS,
          idUsuarioRol: '',
          ordenParticipacion: 3000,
          idAsignacionPuesto: '',
        }
      : await this.obtenerAsignacionPuestoDestinatariosFlujo(
          participantes.Para.idAsignacionPuesto,
          [
            RolEnum.SUPERIOR_JERARQUICO,
            RolEnum.DIRECTOR,
            RolEnum.INMEDIATO_SUPERIOR,
            RolEnum.USUARIO,
          ],
          ParticipacionFlujo.PARA,
          3000,
          transaccion
        )
    flujo.push(flujoDestinatarioPara)
    return flujo
  }

  async obtenerAsignacionPuestoDestinatariosFlujo(
    idAsigancionPuesto: string,
    roles: RolEnum[],
    tipoParticipacion: ParticipacionFlujo,
    ordenParticipacion: number,
    transaccion?: EntityManager
  ): Promise<DatosFlujoDto> {
    const asignacionPuesto =
      await this.asignacionPuestoService.obtenerAsignacionPuestoPorIDyRol(
        idAsigancionPuesto,
        roles,
        transaccion
      )
    if (!asignacionPuesto || !asignacionPuesto.idUsuarioRol) {
      throw new PreconditionFailedException(
        `El participante ${tipoParticipacion} no tiene los roles validos en su asignación de puesto.`
      )
    }

    return {
      tipoParticipacion: tipoParticipacion,
      idUsuarioRol: asignacionPuesto.idUsuarioRol,
      ordenParticipacion: ordenParticipacion,
      idAsignacionPuesto: asignacionPuesto.id,
      idAsignacionPuestoEventual: undefined,
    }
  }

  async crearRespaldoSalida(
    respaldoSalidaDto: CrearEditarRespaldoSalidaDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string
  ) {
    const { idPermisoRespaldoSalida, esPagoRefrigerio } =
      await this.validacionesSolicitudesSalidasService.validarRespaldoSalida(
        respaldoSalidaDto,
        adjuntos
      )

    const op = async (transaction: EntityManager) => {
      const solicitud: CrearRespaldoSalidaDto = {
        ...respaldoSalidaDto,
        idPermiso: idPermisoRespaldoSalida,
        idJustificacion: respaldoSalidaDto.idJustificacion,
        horaInicio: respaldoSalidaDto.horaInicio,
        horaFin: respaldoSalidaDto.horaFin,
        diaCompleto: respaldoSalidaDto.getDiaCompleto,
        cite: respaldoSalidaDto.cite.replace(/\s+/g, '').toUpperCase(),
        metadata: {
          fechaDocumento: respaldoSalidaDto.fechaDocumento,
        },
        observacion: respaldoSalidaDto.observacion,
        esPagoRefrigerio: esPagoRefrigerio ?? false,
        estado: SolicitudSalidaEstado.CUMPLE,
        fechaAprobacion: respaldoSalidaDto.fechaDocumento,
      }
      const { id: idSolicitudSalida } =
        await this.solicitudSalidaRepository.crearRespaldoSalida(
          solicitud,
          usuarioAuditoria,
          transaction
        )

      if (!process.env.STORAGE_NFS_ADJUNTOS_PATH) {
        throw new PreconditionFailedException(
          'Variable de entorno para archivos no configurada'
        )
      }

      await this.crearAdjuntos(
        idSolicitudSalida,
        usuarioAuditoria,
        adjuntos,
        transaction
      )
      let idsFuncionarios = respaldoSalidaDto.idFuncionarios
      if (respaldoSalidaDto.seleccionTodos) {
        const [todosLosUsuarios] =
          await this.usuarioRepository.listarUsuariosFuncionarios()
        idsFuncionarios = todosLosUsuarios.map((usuario) => usuario.id)
      }

      const dataUsuariosSolicitudSalida = idsFuncionarios.map(
        (idFuncionario) => {
          const usuarioSolicitudSalida = new UsuarioSolicitudSalida({
            idSolicitudSalida: idSolicitudSalida,
            idUsuario: idFuncionario,
            usuarioCreacion: usuarioAuditoria,
          })
          return usuarioSolicitudSalida
        }
      )

      await this.usuarioSolicitudSalidaService.crearUsuarioSolicitudMasivo(
        dataUsuariosSolicitudSalida,
        transaction
      )

      await this.generarDetalleRespaldoSalida(
        idSolicitudSalida,
        solicitud,
        idsFuncionarios,
        usuarioAuditoria,
        transaction
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  generarFechas = (fechaInicial: Date, cantidad: number) => {
    const fechasArray: Array<any> = []
    for (let i = 0; i < cantidad; i++) {
      const nuevaFecha = dayjs(fechaInicial).add(i, 'day')
      const dia = nuevaFecha.day()
      if (dia !== 0 && dia !== 6) {
        fechasArray.push(nuevaFecha)
      }
    }
    return fechasArray
  }

  validarTiempoMinimoMaximo(
    permiso: CrearSolicitudSalidaDto,
    tipoPermiso: Permiso
  ) {
    const tiempoMinimo =
      tipoPermiso.unidadMedida === TiposUnidadMedidaPermisos.MINUTOS
        ? tipoPermiso.tiempoMinimo / 60
        : tipoPermiso.tiempoMinimo
    const tiempoMaximo =
      tipoPermiso.unidadMedida === TiposUnidadMedidaPermisos.MINUTOS
        ? tipoPermiso.tiempoMaximo / 60
        : tipoPermiso.tiempoMaximo
    if (tipoPermiso.limiteTiempo && permiso.horasSolicitadas < tiempoMinimo) {
      throw new PreconditionFailedException(
        `El tiempo solicitado no debe ser menor a ${tipoPermiso.tiempoMinimo}`
      )
    }
    if (permiso.horasSolicitadas > tiempoMaximo) {
      throw new PreconditionFailedException(
        `El tiempo solicitado no debe ser mayor a ${tipoPermiso.tiempoMaximo}`
      )
    }
  }

  async validarPermisos(
    solicitudSalidaDto: CrearSolicitudSalidaDto,
    tipoPermiso: Permiso,
    usuarioAuditoria: string,
    menosEsteosIds?: string[]
  ) {
    const { fechaInicio, fechaFin, horaInicio, horaFin } = solicitudSalidaDto
    this.validacionesSolicitudesSalidasService.validarFechaInicioFin(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin
    )
    await this.validarLimiteTiempo(
      solicitudSalidaDto,
      tipoPermiso,
      usuarioAuditoria,
      menosEsteosIds
    )
    await this.validarCompensacion(
      solicitudSalidaDto,
      tipoPermiso,
      usuarioAuditoria,
      menosEsteosIds
    )
    await this.validarOtrosPermisos(solicitudSalidaDto, usuarioAuditoria)
    await this.validarPermisoYFeriado(solicitudSalidaDto, tipoPermiso)
  }

  async validarPermisoYFeriado(
    permiso: CrearSolicitudSalidaDto,
    tipoPermiso: Permiso
  ) {
    const mesInicio = dayjs(permiso.fechaInicio).month() + 1

    const diaInicio = dayjs(permiso.fechaInicio).date() - 1

    const mesFin = dayjs(permiso.fechaFin).month() + 1

    const diaFin = dayjs(permiso.fechaFin).date() + 1
    if (tipoPermiso.unidoFeriado) {
      const feriadoDespues = await this.feriadoService.verificarFecha(
        diaInicio,
        mesInicio
      )
      if (feriadoDespues) {
        throw new PreconditionFailedException(
          'La fecha de inicio es continuo a un feriado'
        )
      }
      const feriadoAntes = await this.feriadoService.verificarFecha(
        diaFin,
        mesFin
      )
      if (feriadoAntes) {
        throw new PreconditionFailedException(
          'La fecha fin antecede un feriado'
        )
      }
    }
  }

  async validarOtrosPermisos(
    permiso: CrearSolicitudSalidaDto,
    idUsuario: string
  ) {
    const permisos =
      await this.detalleSolicitudSalidaService.obtenerPermisoEnHorario(
        permiso.fechaInicio,
        permiso.fechaFin,
        dayjs(permiso.horaInicio).format('HH:mm'),
        dayjs(permiso.horaFin).format('HH:mm'),
        idUsuario
      )
    if (permisos.length > 0) {
      throw new PreconditionFailedException(
        'Existe otra solicitud de salida con el mismo horario.'
      )
    }
    if (permiso.fechaInicio > permiso.fechaFin) {
      throw new PreconditionFailedException(
        'La fecha inicial no puede ser mayor a la final.'
      )
    }
    if (permiso.horaInicio > permiso.horaFin) {
      throw new PreconditionFailedException(
        'La hora inicial no puede ser mayor a la final.'
      )
    }
    if (permiso.horaInicio === permiso.horaFin && !permiso.horasDinamicas) {
      throw new PreconditionFailedException(
        'La hora inicial no puede ser igual a la final.'
      )
    }
    if (permiso.detallesCompensacion) {
      for (const compensacion of permiso.detallesCompensacion) {
        if (compensacion.fechaInicio > compensacion.fechaFin) {
          throw new PreconditionFailedException(
            'La fecha inicial de compensación no puede ser mayor a la final.'
          )
        }
        if (compensacion.horaInicio === compensacion.horaFin) {
          throw new PreconditionFailedException(
            'La hora inicial de compensación no puede ser igual a la final.'
          )
        }
        if (compensacion.horaInicio > compensacion.horaFin) {
          throw new PreconditionFailedException(
            'La hora inicial de compensación no puede ser mayor a la final.'
          )
        }
      }
    }
  }

  async validarLimiteTiempo(
    permisoDto: CrearSolicitudSalidaDto,
    tipoPermiso: Permiso,
    usuarioAuditoria: string,
    menosEstosIds?: string[]
  ) {
    if (tipoPermiso.limiteTiempo) {
      const horasTotalesPermiso = await this.obtenerHorasPorPermisoYUsuario(
        tipoPermiso.id,
        usuarioAuditoria,
        menosEstosIds,
        permisoDto.fechaInicio
      )

      const minutosTotales = DateService.horasDecimalTotalEnMinutos(
        horasTotalesPermiso.totalHoras
      )
      const minutosSolicitudos = DateService.horasDecimalTotalEnMinutos(
        permisoDto.horasSolicitadas
      )
      const minutosPermiso = DateService.convetirHoraMinutos(
        tipoPermiso.tiempoTotal
      )

      if (minutosPermiso < minutosTotales + minutosSolicitudos) {
        throw new PreconditionFailedException(
          Messages.LIMTE_SOLICITUD_PROCESADAS.replace(
            '%',
            tipoPermiso.tiempoTotal.toString()
          )
        )
      }
    }
  }

  async validarCompensacion(
    permisoDto: CrearSolicitudSalidaDto,
    tipoPermiso: Permiso,
    idUsuario: string,
    menosEstosIds?: string[]
  ) {
    const horario = await this.horarioService.obtenerHorarioPorUsuario(
      idUsuario
    )
    if (!horario)
      throw new PreconditionFailedException(Messages.NOT_FOUND_USUARIO_HORARIO)
    if (tipoPermiso.compensable && permisoDto.detallesCompensacion) {
      const totalACompensar: number = permisoDto.detallesCompensacion.reduce(
        (acc, item) => acc + item.totalCompensado,
        0
      )
      let tiempo = 0
      const { cantidadHoras, horasTotal } = DateService.calcularHorasPorDias(
        permisoDto.fechaInicio,
        permisoDto.fechaFin,
        permisoDto.horaInicio,
        permisoDto.horaFin,
        horario.periodos
      )
      tiempo = cantidadHoras
      if (tipoPermiso.limiteTiempo) {
        tiempo = (horasTotal * tipoPermiso.porcentajeCompensable) / 100
      }
      if (totalACompensar < tiempo) {
        throw new PreconditionFailedException(
          'El tiempo de compensacion es menor al tiempo a compensar'
        )
      }

      await this.validarOtrasCompensaciones(
        permisoDto,
        idUsuario,
        menosEstosIds
      )
      await this.validarCompensacionEnHorario(permisoDto, idUsuario)
      this.validarCompensacionAlMedioDia(permisoDto)
    }
  }

  async validarOtrasCompensaciones(
    permiso: CrearSolicitudSalidaDto,
    idUsuario: string,
    menosEstoIds?: string[]
  ) {
    if (!permiso.detallesCompensacion) {
      throw new PreconditionFailedException('No Existe Detalle Compensacion')
    }
    for await (const compensacion of permiso.detallesCompensacion) {
      const compensaciones =
        await this.detalleCompensacionService.obtenerCompensacionEnHorario(
          compensacion.fechaInicio,
          compensacion.fechaFin,
          compensacion.horaInicio,
          compensacion.horaFin,
          idUsuario,
          menosEstoIds
        )
      if (compensaciones.length > 0) {
        throw new PreconditionFailedException(
          'Existen otras compensaciones en el mismo horario'
        )
      }
    }
  }

  async validarCompensacionEnHorario(
    permiso: CrearSolicitudSalidaDto,
    idUsuario: string
  ) {
    const horario = await this.horarioService.obtenerHorarioPorUsuario(
      idUsuario
    )
    if (!horario) {
      throw new PreconditionFailedException('No tiene un horario asignado')
    }
    if (!permiso.detallesCompensacion) {
      throw new PreconditionFailedException('No Existe Detalle Compensacion')
    }
    for (const periodo of horario.periodos) {
      for (const compensacion of permiso.detallesCompensacion) {
        if (
          compensacion.horaInicio < periodo.horaSalida &&
          compensacion.horaFin > periodo.horaEntrada
        ) {
          throw new PreconditionFailedException(
            'No puede compensar en horario laboral'
          )
        }
      }
    }
  }

  validarCompensacionAlMedioDia(permiso: CrearSolicitudSalidaDto) {
    const horarioInicioNoPermitido = '12:30'
    const horarioFinNoPermitido = '14:30'
    if (!permiso.detallesCompensacion) {
      throw new PreconditionFailedException('No Existe Detalle Compensacion')
    }
    for (const compensacion of permiso.detallesCompensacion) {
      if (
        (compensacion.horaInicio >= horarioInicioNoPermitido &&
          compensacion.horaInicio < horarioFinNoPermitido) ||
        (compensacion.horaFin > horarioInicioNoPermitido &&
          compensacion.horaFin <= horarioFinNoPermitido) ||
        (compensacion.horaInicio <= horarioInicioNoPermitido &&
          compensacion.horaFin >= horarioFinNoPermitido)
      ) {
        throw new PreconditionFailedException(
          'No se puede realizar la compensación al medio día.'
        )
      }
    }
  }

  async verificarSiEsDirectorInterinoParaModificarAnularSolicitud(
    usuarioAuditoria: string,
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    const { id: idPuesto } =
      await this.asignacionPuestoService.obtenerIdPuestoPorNombre(
        RolEnum.DIRECTOR
      )

    const ultimoDirectorInterino =
      await this.asignacionPuestoService.obtenerInterinatosDePuestoDirector(
        idPuesto,
        [TiposAdicionalesAsignacionPuesto.INTERINATO],
        transaction
      )

    if (!ultimoDirectorInterino) {
      throw new PreconditionFailedException(
        `No se encontro el puesto con id ${idPuesto}.`
      )
    }

    const solicitudSalidaObtenida =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorId(
        idSolicitudSalida
      )

    if (!solicitudSalidaObtenida) {
      throw new PreconditionFailedException(
        `No se encontro la solicitud con id ${idSolicitudSalida}.`
      )
    }

    if (ultimoDirectorInterino.idUsuario === usuarioAuditoria) {
      const fechaInicioInterinato = DateService.formatearFechaDDMMYYYY(
        ultimoDirectorInterino.fechaInicio
      )

      const fechaFinInterinato = DateService.formatearFechaDDMMYYYY(
        ultimoDirectorInterino.fechaFin
      )

      const fechaCreacionSolicitudSalida = DateService.formatearFechaDDMMYYYY(
        solicitudSalidaObtenida.fechaCreacion
      )

      const estaEnRangoDeInterinato = DateService.fechaSeEncuentraEnElRango(
        fechaInicioInterinato,
        fechaFinInterinato,
        fechaCreacionSolicitudSalida
      )

      const esDirectorInterinoJefeUAF =
        await this.verficiarSiEsRecursosHumanosYDirectorInterino(
          solicitudSalidaObtenida.usuarioCreacion
        )

      if (estaEnRangoDeInterinato && !esDirectorInterinoJefeUAF) {
        throw new PreconditionFailedException(
          'El usuario a la fecha ya no se encuentra como interino, no se puede guardar ni enviar dicha solicitud'
        )
      }
    }
  }

  async actualizar(
    idSolicitudSalida: string,
    solicitudSalida: ActualizarSolicitudSalidaDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.verificarSiEsDirectorInterinoParaModificarAnularSolicitud(
      usuarioAuditoria,
      idSolicitudSalida
    )
    await this.validarSiElUsuarioTieneAccesoAlaSolicitud(
      rolToken as RolEnum,
      usuarioAuditoria,
      idSolicitudSalida
    )

    const op = async (transaction: EntityManager) => {
      const permiso = await this.permisoService.obtenerPorId(
        solicitudSalida.idPermiso,
        transaction
      )

      if (!permiso) {
        throw new PreconditionFailedException(
          'No se ha encontrado el tipo de permiso seleccionado.'
        )
      }

      if (permiso.periodo === TiposPeriodo.HORAS) {
        solicitudSalida.fechaFin = solicitudSalida.fechaInicio
      }

      await this.validarTiempoRegularizacionPermiso(
        permiso.id,
        solicitudSalida,
        usuarioAuditoria
      )

      const solicitudSalidaRegistrada =
        await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorId(
          idSolicitudSalida,
          transaction
        )

      if (!solicitudSalidaRegistrada) {
        throw new PreconditionFailedException(
          Messages.NOT_FOUND_SOLICITUD_SALIDA
        )
      }

      await this.validarFlujo(
        usuarioAuditoria,
        permiso.id,
        solicitudSalida.participantesFlujo,
        solicitudSalidaRegistrada.tipoAccion ===
          TipoAccionSolicitudSalida.MODIFICACION
      )

      await this.validacionesSolicitudesSalidasService.validarSiExistenPermisosEnLaFechaYHora(
        usuarioAuditoria,
        solicitudSalida,
        transaction,
        solicitudSalidaRegistrada.idSolicitudReferencia
          ? [
              solicitudSalidaRegistrada.id,
              solicitudSalidaRegistrada.idSolicitudReferencia,
            ]
          : [solicitudSalidaRegistrada.id]
      )
      const cicloFlujoMayorDeUnaSolicitud =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitudSalida,
          transaction
        )
      if (!cicloFlujoMayorDeUnaSolicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }

      const seInicioElFlujo =
        await this.flujoService.verSiUnFlujoCicloDeUnaSolicitudEmpezo(
          idSolicitudSalida,
          cicloFlujoMayorDeUnaSolicitud.ciclo,
          transaction,
          solicitudSalida.participantesFlujo.idAsignacionPuestoVia
            ? true
            : undefined
        )
      if (seInicioElFlujo) {
        await this.crearFlujo(
          idSolicitudSalida,
          solicitudSalida,
          usuarioAuditoria,
          parseInt(String(cicloFlujoMayorDeUnaSolicitud.ciclo)) + 1,
          transaction
        )
      }

      const cicloFlujoMayorDeUnaSolicitudNuevo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitudSalida,
          transaction
        )
      if (!cicloFlujoMayorDeUnaSolicitudNuevo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }
      const solicitudSalidaFlujo =
        await this.solicitudSalidaRepository.obtenerParticipanteFlujoPorIdSolicitudSalidaTipoParticipacion(
          idSolicitudSalida,
          cicloFlujoMayorDeUnaSolicitudNuevo.ciclo,
          transaction
        )

      if (!solicitudSalidaFlujo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no ha sido enviada para su aprobación.'
        )
      }

      const feriados = await this.feriadoService.obtenerFeriadoMes(
        usuarioAuditoria,
        DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio),
        DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaFin)
      )
      const horarioAsignado =
        await this.horarioService.obtenerHorarioPorUsuario(
          usuarioAuditoria,
          transaction
        )
      if (!horarioAsignado) {
        throw new PreconditionFailedException(
          Messages.NOT_FOUND_USUARIO_HORARIO
        )
      }
      const cantidadHoras =
        solicitudSalida.horasDinamicas &&
        solicitudSalida.arrayHorasDinamicas &&
        solicitudSalida.arrayHorasDinamicas.length > 0
          ? HorarioHoraService.totalHorasDinamicas(
              solicitudSalida.arrayHorasDinamicas,
              horarioAsignado.periodos
            )
          : this.validarCantidadHoraPermiso(
              feriados,
              solicitudSalida,
              horarioAsignado,
              permiso
            )
      solicitudSalida.horasSolicitadas = cantidadHoras

      const gestionesValidas =
        await this.saldoRepository.obtenerGestionesValidasPorUsuario(
          usuarioAuditoria,
          solicitudSalida.idPermiso
        )
      const gestiones = gestionesValidas.map((saldo) => saldo.gestion)
      await this.validarSaldoDeVacacionDeUnUsuario(
        permiso.id,
        usuarioAuditoria,
        cantidadHoras,
        gestiones
      )

      if (solicitudSalida.detallesCompensacion && permiso.compensable) {
        this.validarHoraCompensacion(solicitudSalida, horarioAsignado)
        this.validarHoraCompensacionPeriodo(solicitudSalida, cantidadHoras)
      }

      await this.validarPermisos(
        solicitudSalida,
        permiso,
        usuarioAuditoria,
        solicitudSalidaRegistrada.idSolicitudReferencia
          ? [
              solicitudSalidaRegistrada.id,
              solicitudSalidaRegistrada.idSolicitudReferencia,
            ]
          : [solicitudSalidaRegistrada.id]
      )

      const { horaInicio, horaFin, ...nuevosDatos } = solicitudSalida
      const { flujo: participantesFlujoActual } = solicitudSalidaFlujo

      await this.compararParticipantesFlujo(
        idSolicitudSalida,
        solicitudSalida.participantesFlujo,
        participantesFlujoActual,
        transaction,
        usuarioAuditoria
      )

      const solicitudSalidaActual: ActualizarSolicitudSalidaDto = {
        ...nuevosDatos,
        metadata: {
          ...solicitudSalidaRegistrada.metadata,
          detallesCompensacion: nuevosDatos.detallesCompensacion,
        },
        detallesCompensacion: undefined,
        horaInicio: horaInicio,
        horaFin: horaFin,
      }

      await this.solicitudSalidaRepository.actualizar(
        idSolicitudSalida,
        solicitudSalidaActual,
        usuarioAuditoria,
        transaction
      )

      await this.eliminarAdjuntos(idSolicitudSalida)
      await this.crearAdjuntos(
        idSolicitudSalida,
        usuarioAuditoria,
        adjuntos,
        transaction
      )

      if (solicitudSalida.esEnvio === 'true') {
        if (!solicitudSalidaRegistrada.idSolicitudReferencia) {
          await this.atualizarSaldoDeUnUsuarioYUnPermiso(
            usuarioAuditoria,
            idSolicitudSalida,
            permiso.sigla === TipoPermisos.VACACIONES
              ? gestiones
              : [DateService.obtenerGestionActual()],
            transaction
          )
        }

        await this.flujoService.enviar(
          idSolicitudSalida,
          cicloFlujoMayorDeUnaSolicitudNuevo.ciclo,
          usuarioAuditoria,
          rolToken,
          transaction
        )
      }
    }

    await this.solicitudSalidaRepository.runTransaction(op)
    return
  }

  async compararParticipantesFlujo(
    idSolicitudSalida: string,
    participantesNuevosFlujo: ParticipantesFlujoSolicitud,
    participantesActuales: Flujo[],
    transaction: EntityManager,
    usuarioAuditoria: string
  ) {
    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitudSalida
    )
    if (!solicitudSalida) {
      throw new PreconditionFailedException(
        `No se encontro la solicitud de salida.`
      )
    }

    const tiposParticipantes = [ParticipacionFlujo.VIA]

    const esDirectorInterinoJefeUAF =
      await this.verficiarSiEsRecursosHumanosYDirectorInterino(
        solicitudSalida.usuarioCreacion
      )

    const participantesNuevosArray = [
      {
        idAsignacionPuesto: participantesNuevosFlujo.idAsignacionPuestoVia,
        tipoParticipacion: ParticipacionFlujo.VIA,
      },
      {
        idAsignacionPuesto: participantesNuevosFlujo.idAsignacionPuestoPara,
        tipoParticipacion: ParticipacionFlujo.PARA,
      },
    ]

    if (esDirectorInterinoJefeUAF) {
      tiposParticipantes.push(ParticipacionFlujo.RECURSOS_HUMANOS)
      participantesNuevosArray.push({
        idAsignacionPuesto: '',
        tipoParticipacion: ParticipacionFlujo.RECURSOS_HUMANOS,
      })
    } else {
      tiposParticipantes.push(ParticipacionFlujo.PARA)
    }

    if (participantesNuevosFlujo.idAsignacionPuestoVia) {
      participantesNuevosArray.push({
        idAsignacionPuesto: participantesNuevosFlujo.idAsignacionPuestoVia,
        tipoParticipacion: ParticipacionFlujo.VIA,
      })
    }
    for (const tipoParticipante of tiposParticipantes) {
      const participanteNuevo = participantesNuevosArray.find(
        (participanteNuevo) => {
          if (participanteNuevo.tipoParticipacion === tipoParticipante)
            return participanteNuevo
        }
      )

      const participanteActual = participantesActuales.find(
        (participanteActual) => {
          if (participanteActual.tipoParticipacion === tipoParticipante)
            return participanteActual
        }
      )

      if (!participanteActual || !participanteNuevo) {
        if (tipoParticipante === ParticipacionFlujo.VIA) {
          continue
        }

        throw new PreconditionFailedException(
          `El orden de participación ${tipoParticipante} está incompleto.`
        )
      }

      if (
        participanteNuevo.idAsignacionPuesto !==
          participanteActual.idAsignacionPuesto &&
        participanteNuevo.idAsignacionPuesto !== ''
      ) {
        const AsignacionPuestoDelNuevoParticipante =
          await this.asignacionPuestoService.obtenerAsignacionPuestoPorIDyRol(
            participanteNuevo.idAsignacionPuesto,
            tipoParticipante === ParticipacionFlujo.VIA
              ? [RolEnum.INMEDIATO_SUPERIOR]
              : [
                  RolEnum.DIRECTOR,
                  RolEnum.SUPERIOR_JERARQUICO,
                  RolEnum.INMEDIATO_SUPERIOR,
                ],
            transaction
          )
        if (
          !AsignacionPuestoDelNuevoParticipante ||
          !AsignacionPuestoDelNuevoParticipante.idUsuarioRol
        ) {
          throw new PreconditionFailedException(
            `El Nuevo Destinatario ${tipoParticipante} no tiene un rol valido relacionado con su puesto.`
          )
        }
        await this.flujoService.actualizarFlujo(
          {
            id: participanteActual.id,
            estadoBandeja: participanteActual.estadoBandeja,
            ordenParticipacion: participanteActual.ordenParticipacion,
            idUsuario: usuarioAuditoria,
            tipoParticipacion: participanteActual.tipoParticipacion,
            idUsuarioRol: AsignacionPuestoDelNuevoParticipante.idUsuarioRol,
            idAsignacionPuesto: AsignacionPuestoDelNuevoParticipante.id,
          },
          transaction
        )
      }
    }
  }

  async activar(idPermiso: string, usuarioAuditoria: string) {
    const permiso = await this.solicitudSalidaRepository.buscarPorId(idPermiso)
    if (!permiso) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const solictudSalida = new CrearSolicitudSalidaDto()
    solictudSalida.estado = Status.ACTIVE
    await this.solicitudSalidaRepository.actualizar(
      idPermiso,
      solictudSalida,
      usuarioAuditoria
    )
    return { id: idPermiso, estado: solictudSalida.estado }
  }

  async inactivar(idPermiso: string, usuarioAuditoria: string) {
    const permiso = await this.solicitudSalidaRepository.buscarPorId(idPermiso)
    if (!permiso) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const permisoDto = new CrearSolicitudSalidaDto()
    permisoDto.estado = Status.INACTIVE
    await this.solicitudSalidaRepository.actualizar(
      idPermiso,
      permisoDto,
      usuarioAuditoria
    )
    return { id: idPermiso, estado: permisoDto.estado }
  }

  async obtenerCompensacionesOrdenadosPorFecha(
    usuario: string,
    fechaFichaAsistencia: string
  ) {
    return await this.solicitudSalidaRepository.obtenerCompensacionesOrdenadosPorFecha(
      usuario,
      fechaFichaAsistencia
    )
  }

  async obtenerHorasPorPermisoYUsuario(
    idPermiso: string,
    idUsuario: string,
    menosEstosIdsSolicitud?: string[],
    fechaSolicitud?: Date
  ) {
    const tipoPermiso = await this.permisoService.obtenerPorId(idPermiso)
    if (!tipoPermiso) {
      throw new PreconditionFailedException(Messages.EXCEPTION_NOT_FOUND)
    }
    let rango: null | {
      fechaInicio: Date
      fechaFin: Date
    } = null

    const fechaCorte =
      await this.fechaCorteService.obtenerFechaCortePorFechaSinGestion(
        String(DateService.obtenerFechaActual()),
        TipoCorte.ASISTENCIA
      )
    if (fechaCorte.length === 0) {
      throw new PreconditionFailedException(
        'No hay fecha de corte en curso para la fecha actual.'
      )
    }

    if (tipoPermiso.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL) {
      if (!tipoPermiso.estaDentrofechaCorte) {
        const fechaPermiso = new FechaCorteDto()

        if (fechaSolicitud) {
          const fechaPorMes = DateService.obtenerPrimerUltimoDiaMes(
            DateService.obtenerMes(fechaSolicitud)
          )

          fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
            fechaPorMes.fechaInicio
          )
          fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
            fechaPorMes.fechaFin
          )
        } else {
          const fechaMes = DateService.ObtenerPrimerYUltimaFechaDelMesActual()
          fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
            fechaMes.fechaInicio
          )
          fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
            fechaMes.fechaFin
          )
        }
        rango = {
          fechaInicio: DateService.obtenerFormatoYYYYMMDD(
            fechaPermiso.fechaInicial
          ),
          fechaFin: DateService.obtenerFormatoYYYYMMDD(fechaPermiso.fechaFinal),
        }
      } else {
        rango = {
          fechaInicio: DateService.obtenerFormatoYYYYMMDD(
            fechaCorte[0].fechaInicial
          ),
          fechaFin: DateService.obtenerFormatoYYYYMMDD(
            fechaCorte[0].fechaFinal
          ),
        }
      }
    }
    if (tipoPermiso.aplicabilidad === AplicabilidadTipoPermiso.ANUAL) {
      rango = DateService.ObtenerPrimerYUltimaFechaDelMesActual()
    }
    if (!rango) {
      return {
        idPermiso: 0,
        idUsuario: 0,
        totalHoras: 0,
        nombre: tipoPermiso.nombre,
      }
    }

    const resultado =
      await this.solicitudSalidaRepository.obtenerHorasPorPermisoYUsuario(
        idPermiso,
        idUsuario,
        rango,
        menosEstosIdsSolicitud
      )
    return {
      idPermiso: resultado?.permiso_id_permiso ?? 0,
      idUsuario: resultado?.usuario_id ?? 0,
      totalHoras: resultado?.total_horas ?? 0,
      nombre: tipoPermiso.nombre,
    }
  }

  async totalAtrasosPermisoUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    try {
      return await this.solicitudSalidaRepository.totalAtrasosPermisoUsuario(
        idUsuario,
        fechaInicio,
        fechaFin
      )
    } catch (error) {
      throw new Error(error)
    }
  }

  async totalAtrasosCompensacionUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    return await this.solicitudSalidaRepository.totalAtrasosCompensacionUsuario(
      idUsuario,
      fechaInicio,
      fechaFin
    )
  }

  async actualizarRespaldoSalida(
    idSolicitudSalida: string,
    respaldoSalidaDto: CrearEditarRespaldoSalidaDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const permiso = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida
      )
      if (!permiso) {
        throw new PreconditionFailedException(
          'No se encontraron datos del permiso a modificar'
        )
      }
      await this.validacionesSolicitudesSalidasService.validarRespaldoSalida(
        respaldoSalidaDto,
        adjuntos,
        idSolicitudSalida
      )

      if (adjuntos.length > 0) {
        if (!process.env.STORAGE_NFS_ADJUNTOS_PATH) {
          throw new PreconditionFailedException(
            'Variable de entorno para archivos no configurada'
          )
        }

        const documento = await this.documentoService.obtenerPorPermiso(
          idSolicitudSalida
        )

        await this.documentoService.actualizar(
          documento.id,
          {
            nombrePublico: cleanText(adjuntos[0].originalname),
          },
          usuarioAuditoria,
          transaction
        )

        const nombreUnicoOriginal = documento.nombre
        this.archivoService.escribirArchivo(
          process.env.STORAGE_NFS_ADJUNTOS_PATH,
          nombreUnicoOriginal,
          adjuntos[0].buffer
        )
      }

      await this.detalleSolicitudSalidaService.eliminarPorIdSolicitudSalida(
        idSolicitudSalida,
        transaction
      )

      const idsUsuariosaRefrescarFichaDeAsistencia: string[] = []
      const idsUsuarioSolicitudRegistrosAnteriores =
        await this.usuarioSolicitudSalidaService
          .listarPorIdSolicitudSalida(idSolicitudSalida)
          .then((usuariosSolicitud) =>
            usuariosSolicitud.map((usuarioSolicitud) => {
              idsUsuariosaRefrescarFichaDeAsistencia.push(
                usuarioSolicitud.idUsuario
              )
              return usuarioSolicitud.id
            })
          )

      await Promise.all(
        idsUsuarioSolicitudRegistrosAnteriores.map(
          async (idUsusarioSolicitud) => {
            await this.usuarioSolicitudSalidaService.eliminarUsusarioSolicitudPorId(
              idUsusarioSolicitud,
              transaction
            )
            return idSolicitudSalida
          }
        )
      )
      if (idsUsuariosaRefrescarFichaDeAsistencia.length > 0) {
        await this.actualizarFichaDeAsistenciaDeNUsuarios(
          idsUsuariosaRefrescarFichaDeAsistencia,
          idSolicitudSalida,
          transaction
        )
      }

      const solicitudSalidaRespaldo: ActualizarRespaldoSalidaDto = {
        fechaInicio: respaldoSalidaDto.fechaInicio,
        fechaFin: respaldoSalidaDto.fechaFin,
        horaInicio: respaldoSalidaDto.horaInicio,
        horaFin: respaldoSalidaDto.horaFin,
        diaCompleto: respaldoSalidaDto.getDiaCompleto,
        observacion: respaldoSalidaDto.observacion,
        cite: respaldoSalidaDto.cite,
        metadata: {
          fechaDocumento: respaldoSalidaDto.fechaDocumento,
        },
        fechaAprobacion: respaldoSalidaDto.fechaDocumento,
      }

      await this.solicitudSalidaRepository.actualizar(
        idSolicitudSalida,
        solicitudSalidaRespaldo,
        usuarioAuditoria,
        transaction
      )

      let idFuncionarios = respaldoSalidaDto.idFuncionarios

      if (respaldoSalidaDto.seleccionTodos) {
        const [todosLosUsuarios] =
          await this.usuarioRepository.listarUsuariosFuncionarios()
        idFuncionarios = todosLosUsuarios.map((usuario) => usuario.id)
      }

      await Promise.all(
        idFuncionarios.map(async (idFuncionario) => {
          await this.usuarioSolicitudSalidaService.crear({
            idUsuario: idFuncionario,
            idSolicitudSalida: idSolicitudSalida,
            usuarioAuditoria: usuarioAuditoria,
            transaction,
          })
          return idSolicitudSalida
        })
      )
      await this.generarDetalleRespaldoSalida(
        idSolicitudSalida,
        solicitudSalidaRespaldo,
        idFuncionarios,
        usuarioAuditoria,
        transaction
      )
    }

    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async eliminarRespaldoSalida(idSolicitudSalida: string) {
    const op = async (transaction: EntityManager) => {
      const permiso = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida
      )
      if (!permiso) {
        throw new PreconditionFailedException(
          'No se encontraron datos del permiso a modificar'
        )
      }

      await this.documentoService.eliminarDocumentosYAdjuntosSolicitud(
        idSolicitudSalida
      )
      await this.solicitudSalidaRepository.eliminarRespaldoSalida(
        idSolicitudSalida,
        transaction
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  validarMarcacionIngresadoRevisor(
    permiso: SolicitudSalida,
    actualizarOmisionDto: ActualizarOmisionRevisorDto
  ) {
    const { horaMarcadoOmision } = actualizarOmisionDto
    const { horaInicio, horaFin } = permiso
    if (
      HorarioHoraService.validarHoraEntreHoras(
        horaMarcadoOmision,
        horaInicio,
        horaFin
      )
    ) {
      return true
    }
    return false
  }

  async actualizarRevisionOmision(
    id: string,
    actualizarOmisionDto: ActualizarOmisionRevisorDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const permiso = await this.solicitudSalidaRepository.buscarPorId(id)
      if (!permiso) {
        throw new PreconditionFailedException(
          'No se encontraron datos del permiso a modificar'
        )
      }

      const { observacion, horaMarcadoOmision, cumple } = actualizarOmisionDto
      if (
        !this.validarMarcacionIngresadoRevisor(permiso, actualizarOmisionDto) &&
        cumple
      ) {
        throw new PreconditionFailedException(
          'La hora marcación debe estar dentro el rango de horas de la solicitud.'
        )
      }
      const actualizarSolicitudSalida = {
        observacion,
        horaMarcadoOmision,
      }
      await this.solicitudSalidaRepository.actualizar(
        id,
        actualizarSolicitudSalida,
        usuarioAuditoria,
        transaction
      )
      this.eliminarAdjuntos(id)
      this.crearAdjuntosImagen(id, usuarioAuditoria, adjuntos, transaction)
      const UltimoCicloSolicitud =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          id,
          transaction
        )

      if (!UltimoCicloSolicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }
      const usuarioRol =
        await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
          usuarioAuditoria,
          rolToken,
          transaction
        )
      if (!usuarioRol) {
        throw new PreconditionFailedException(
          'No tiene un rol permitido para realizar la acción.'
        )
      }
      const puesto = await this.flujoService.obtenerPuestoVigenteDeUnUsuario(
        String(usuarioRol.id),
        transaction
      )
      if (!puesto) {
        throw new PreconditionFailedException('El revisor no tiene puesto.')
      }
      const flujoDeSolicitud =
        await this.obtenerParticipantesDelUltimoSicloDeUnaSolitud(
          id,
          transaction
        )
      const FlujoRevisor = flujoDeSolicitud.find(
        (flujo) => flujo.tipoParticipacion === ParticipacionFlujo.REVISOR
      )
      if (!FlujoRevisor) {
        throw new PreconditionFailedException(
          'En el flujo no existe el revisor.'
        )
      }
      await this.flujoService.actualizarFlujo(
        {
          id: FlujoRevisor.id,
          estadoBandeja: FlujoRevisor.estadoBandeja,
          ordenParticipacion: FlujoRevisor.ordenParticipacion,
          tipoParticipacion: FlujoRevisor.tipoParticipacion,
          ciclo: FlujoRevisor.ciclo,
          idUsuario: usuarioAuditoria,
          idUsuarioRol: String(usuarioRol.id),
          idAsignacionPuesto: puesto.idAsigancionPuesto
            ? puesto.idAsigancionPuesto
            : undefined,
          idAsignacionPuestoEventual: puesto.idAsignacionPuestoEventual
            ? puesto.idAsignacionPuestoEventual
            : undefined,
        },
        transaction
      )

      let cite: string | null = null
      if (cumple) {
        const gestionActual = DateService.obtenerGestionActual()
        const nextval =
          await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
            TiposSolicitudesSalida.OMISION_MARCADO,
            gestionActual
          )
        cite = LibreriaCiteService.generarCite(
          nextval,
          TiposSolicitudesSalida.OMISION_MARCADO
        )
        await this.citesService.crear(
          {
            cite,
            tipo: TiposSolicitudesSalida.OMISION_MARCADO,
            gestion: gestionActual,
          },
          usuarioAuditoria,
          transaction
        )
      }

      await this.solicitudSalidaRepository.actualizar(
        id,
        {
          cite: cite ? cite : undefined,
          estado: cumple
            ? EstadoSolicitudSalida.APROBADO
            : SolicitudSalidaEstado.OBSERVADO,
          fechaAprobacion: new Date(),
          esJustificada: cumple,
        },
        usuarioAuditoria,
        transaction
      )
      await this.flujoService.crearCrearEventoEnviarYActivarElSiguienteFlujo(
        id,
        UltimoCicloSolicitud.ciclo,
        String(usuarioRol.id),
        cumple
          ? EstadoSolicitudSalida.APROBADO
          : SolicitudSalidaEstado.OBSERVADO,
        usuarioAuditoria,
        actualizarSolicitudSalida.observacion ?? undefined,
        transaction
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async actualizarUsuarioOmision(
    solicitudSalida: ActualizarOmisionUsuarioDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const tipoPermiso = await this.permisoService.obtenerPorId(
        solicitudSalida.idPermiso,
        transaction
      )
      if (!tipoPermiso) {
        throw new PreconditionFailedException(
          'No se encontro el tipo de omision'
        )
      }
      await this.validarTiempoRegularizacionPermiso(
        solicitudSalida.idPermiso,
        solicitudSalida,
        usuarioAuditoria,
        transaction
      )

      if (tipoPermiso.unidadMedida === TiposUnidadMedidaPermisos.MINUTOS) {
        this.validarTiempoDeRevision(
          solicitudSalida.horaInicio,
          solicitudSalida.horaFin,
          tipoPermiso.tiempoMinimo,
          tipoPermiso.tiempoMaximo
        )
      }
      await this.verSiElPermisoEstaEnHorarios(
        usuarioAuditoria,
        solicitudSalida,
        transaction
      )
      solicitudSalida.fechaFin = solicitudSalida.fechaInicio
      const { horaInicio, horaFin, enviar, id, ...nuevosDatos } =
        solicitudSalida
      const flujosSolicitudSalida =
        await this.solicitudSalidaRepository.obtenerFlujoPorIdSolicitudSalida(
          id,
          transaction
        )

      if (!flujosSolicitudSalida) {
        throw new PreconditionFailedException(
          'No se encontró el flujo de la solicitud de salida.'
        )
      }
      const omision = await this.solicitudSalidaRepository.buscarPorId(
        id,
        transaction
      )
      if (!omision) {
        throw new PreconditionFailedException(
          'No se encontraron datos de la omisión a modificar.'
        )
      }

      const nuevosDatosActualizar = {
        ...nuevosDatos,
        horaInicio: horaInicio,
        horaFin: horaFin,
      }

      await this.solicitudSalidaRepository.actualizar(
        id,
        nuevosDatosActualizar,
        usuarioAuditoria,
        transaction
      )
      const ultimoCiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          id,
          transaction
        )
      if (!ultimoCiclo) {
        throw new PreconditionFailedException('La solicitud no tiene ciclo.')
      }
      const empezoElFlujo =
        await this.flujoService.verSiUnFlujoCicloDeUnaSolicitudEmpezo(
          id,
          ultimoCiclo.ciclo,
          transaction
        )
      const fakeSolicitud = new CrearSolicitudSalidaDto()
      if (empezoElFlujo) {
        await this.crearFlujo(
          id,
          fakeSolicitud,
          usuarioAuditoria,
          parseInt(String(ultimoCiclo.ciclo)) + 1,
          transaction,
          true
        )
      }
      const ultimoCicloNuevo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          id,
          transaction
        )
      if (!ultimoCicloNuevo) {
        throw new PreconditionFailedException('La solicitud no tiene ciclo.')
      }
      if (enviar) {
        await this.flujoService.enviar(
          id,
          ultimoCicloNuevo.ciclo,
          usuarioAuditoria,
          rolToken,
          transaction
        )
      }
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async crearOmision(
    omision: CrearSolicitudOmisionDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const omisionesEnviadas =
        await this.solicitudSalidaRepository.obtenerPorEstado(
          usuarioAuditoria,
          EstadoSolicitudSalida.ENVIADO,
          transaction
        )
      if (omisionesEnviadas.length > 0) {
        throw new PreconditionFailedException(
          `Ya se ha realizado el envío una regularización de marcado el ${DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
            omisionesEnviadas[0].fechaCreacion
          )}`
        )
      }

      await this.validarCantidadPermisosPorTipo(
        usuarioAuditoria,
        omision.idPermiso,
        undefined,
        transaction
      )

      const permiso = await this.validarSolicitudSalidaRelacionadaPermiso(
        omision.idPermiso,
        transaction
      )

      if (!permiso) {
        throw new PreconditionFailedException(
          'No existe el tipo de omision que solicita.'
        )
      }
      await this.validarTiempoRegularizacionPermiso(
        omision.idPermiso,
        omision,
        usuarioAuditoria,
        transaction
      )
      await this.verSiElPermisoEstaEnHorarios(
        usuarioAuditoria,
        omision,
        transaction
      )

      if (permiso.unidadMedida === TiposUnidadMedidaPermisos.MINUTOS) {
        this.validarTiempoDeRevision(
          omision.horaInicio,
          omision.horaFin,
          permiso.tiempoMinimo,
          permiso.tiempoMaximo
        )
      }
      const enviar = omision.enviar

      if (permiso.periodo === TiposPeriodo.HORAS) {
        omision.fechaFin = omision.fechaInicio
      }
      const { id: idSolicitudSalida } =
        await this.solicitudSalidaRepository.crearOmision(
          {
            ...omision,
            idPermiso: omision.idPermiso,
            idJustificacion: null,
            horaInicio: omision.horaInicio,
            horaFin: omision.horaFin,
            estado: SolicitudSalidaEstado.REGISTRADO,
          },
          usuarioAuditoria,
          transaction
        )

      await this.usuarioSolicitudSalidaService.crear({
        idUsuario: usuarioAuditoria,
        idSolicitudSalida: idSolicitudSalida,
        usuarioAuditoria: usuarioAuditoria,
        transaction,
      })

      const ultimoCiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitudSalida,
          transaction
        )
      const solicitaSalidaFake = new CrearSolicitudSalidaDto()
      await this.crearFlujo(
        idSolicitudSalida,
        solicitaSalidaFake,
        usuarioAuditoria,
        ultimoCiclo ? parseInt(String(ultimoCiclo.ciclo)) + 1 : 1,
        transaction,
        true
      )
      if (enviar) {
        await this.flujoService.enviar(
          idSolicitudSalida,
          ultimoCiclo ? parseInt(String(ultimoCiclo.ciclo)) + 1 : 1,
          usuarioAuditoria,
          rolToken,
          transaction
        )
      }
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  async validarFlujo(
    idUsuario: string,
    idPermiso: string,
    participantes: ParticipantesFlujoSolicitud,
    esModificacionAnulacion: boolean
  ) {
    const permisoEspecial = await this.esFlujoEspecial(idPermiso, idUsuario)
    if (permisoEspecial?.personas) {
      this.validarFlujoEspecial(participantes, permisoEspecial)
    } else if (esModificacionAnulacion) {
      await this.validarFlujoAnulacionModificacion(idUsuario, participantes)
    } else {
      await this.validarFlujoSolicitudSalida(idUsuario, participantes)
    }
  }

  async esFlujoEspecial(idPermiso: string, idUsuario: string) {
    const permisosEspeciales =
      await this.permisoEspecialService.getPermisoUsuario(idUsuario)
    const permisoEspecial = permisosEspeciales.find((permiso) =>
      permiso.tipoPermisos.includes(idPermiso)
    )

    return permisoEspecial
  }

  validarFlujoEspecial(
    participantes: ParticipantesFlujoSolicitud,
    permisoEspecial: any
  ) {
    const { idAsignacionPuestoVia } = participantes
    if (idAsignacionPuestoVia) {
      throw new PreconditionFailedException(
        'El participante vía no es parte del flujo de aprobación de un permiso especial.'
      )
    }
    const { idAsignacionPuestoPara } = participantes
    const para = permisoEspecial?.personas?.find(
      (persona) => persona.idAsignacionPuesto === Number(idAsignacionPuestoPara)
    )
    if (!para) {
      throw new PreconditionFailedException(
        'El participante PARA no es parte del flujo de aprobación.'
      )
    }
  }

  async validarFlujoSolicitudSalida(
    idUsuario: string,
    participantes: ParticipantesFlujoSolicitud
  ) {
    const { idAsignacionPuestoVia } = participantes
    const { via, para } = await this.asignacionPuestoService.obtenerDeViaPara(
      idUsuario
    )
    const existeVia = via.find((via) => via.id === idAsignacionPuestoVia)
    if (idAsignacionPuestoVia && !existeVia) {
      throw new PreconditionFailedException(
        'El participante vía no es parte del flujo de aprobación.'
      )
    }

    const { idAsignacionPuestoPara } = participantes
    const existePara = para.find((para) => para.id === idAsignacionPuestoPara)
    if (idAsignacionPuestoPara && !existePara) {
      throw new PreconditionFailedException(
        'El participante para no es parte del flujo de aprobación.'
      )
    }
  }

  async validarFlujoAnulacionModificacion(
    idUsuario: string,
    participantes: ParticipantesFlujoSolicitud
  ) {
    const { idAsignacionPuestoPara } = participantes
    const { via, para } = await this.asignacionPuestoService.obtenerDeViaPara(
      idUsuario
    )
    let participantesFlujo: AsignacionPuesto[] = []
    if (via.length === 0) {
      participantesFlujo = para
    } else {
      participantesFlujo = via
    }
    const existePara = participantesFlujo.find(
      (para) => String(para.id) === String(idAsignacionPuestoPara)
    )
    if (idAsignacionPuestoPara && !existePara) {
      throw new PreconditionFailedException(
        'El participante para no es parte del flujo de aprobación.'
      )
    }
  }

  async validarSolicitudSalidaRelacionadaPermiso(
    idPermiso: string,
    transaccion?: EntityManager
  ): Promise<Permiso> {
    const permiso = await this.permisoService.obtenerPorId(
      idPermiso,
      transaccion
    )
    if (!permiso) {
      throw new PreconditionFailedException(
        'La solicitud de salida no está relacionada con un permiso registrado.'
      )
    }
    return permiso
  }

  async actualizarEstado(
    id: string,
    usuarioAuditoria: string,
    estado: string,
    transaction?: EntityManager
  ) {
    const actualizarEstado = {
      estado: estado,
    }
    return await this.solicitudSalidaRepository.actualizar(
      id,
      actualizarEstado,
      usuarioAuditoria,
      transaction
    )
  }

  async validarTiempoRegularizacionPermiso(
    idPermiso: string,
    solicitudSalida: CrearSolicitudSalidaDto | CrearSolicitudOmisionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const permiso = await this.permisoService.obtenerPorId(
      idPermiso,
      transaccion
    )
    const usuario = await this.usuarioRepository.buscarPorId(
      usuarioAuditoria,
      transaccion
    )

    if (!usuario) {
      throw new PreconditionFailedException('No existe el Usuario.')
    }
    if (!permiso) {
      throw new PreconditionFailedException(
        'La solicitud de salida no está relacionada con un permiso registrado.'
      )
    }
    const diaActual = DateService.obtenerFechaActualYYYYMMDD()

    const asignacionHorario =
      await this.asignacionHorarioService.obtenerAsignacionMaxima(
        Number(usuarioAuditoria),
        diaActual,
        transaccion
      )

    if (!asignacionHorario?.horario_id) {
      throw new PreconditionFailedException(
        'Usted aún no tiene asignado un horario.'
      )
    }
    const horarioDeUsuario = await this.horarioService.obtenerHorarioPorUsuario(
      usuarioAuditoria,
      transaccion
    )

    if (!horarioDeUsuario) {
      throw new PreconditionFailedException('No existe el horario asignado.')
    }
    if (
      permiso.unidadMedidaTiempoRegularizacion ===
      CodigoParametricasTiempoRegularizacion.DIAS_HABILES
    ) {
      if (permiso.esOmision) {
        const fecha_actual = new Date()
        if (
          !DateService.fechaMenorIgualANoMilisegundos(
            solicitudSalida.fechaFin,
            fecha_actual
          )
        ) {
          throw new PreconditionFailedException(
            'No puedes solicitar omisiones de fechas futuras.'
          )
        }
      }
    }
    if (
      permiso.unidadMedidaTiempoRegularizacion ===
      CodigoParametricasTiempoRegularizacion.DIAS
    ) {
      const cantidadDiasHabilesRegularizable = permiso.tiempoRegularizacion
      const diaActual = DateService.obtenerFechaActual()
      const fechaFin = DateService.obtenerFecha(solicitudSalida.fechaFin)
      const fechaLimite = fechaFin.add(cantidadDiasHabilesRegularizable, 'day')
      if (!DateService.fechaMayorOIgualA(fechaLimite, diaActual)) {
        throw new PreconditionFailedException(
          'No estas dentro de la regularización permitida.'
        )
      }
    }
    if (
      permiso.unidadMedidaTiempoRegularizacion ===
      CodigoParametricasTiempoRegularizacion.HORAS
    ) {
      const cantidadHorasRegularizable = permiso.tiempoRegularizacion
      const diaActual = DateService.obtenerFechaActual()
      const horaFin = HorarioHoraService.hora(solicitudSalida.horaFin)
      const fechaFin = DateService.obtenerFecha(solicitudSalida.fechaFin)
      const fechaHoraSolicitud = DateService.setFechaHora(horaFin, fechaFin)

      const horaLimite = fechaHoraSolicitud.add(
        cantidadHorasRegularizable,
        'hour'
      )

      if (!DateService.fechaMayorOIgualA(horaLimite, diaActual)) {
        throw new PreconditionFailedException(
          'Hora fin no esta dentro de la regularización permitida.'
        )
      }
    }
    if (
      permiso.unidadMedidaTiempoRegularizacion ===
      CodigoParametricasTiempoRegularizacion.DIAS_HABILES
    ) {
      const cantidadDiasHabilesRegularizable = permiso.tiempoRegularizacion
      const diaActual = DateService.obtenerFechaActual()
      const fechaSolicitud = DateService.obtenerFecha(
        solicitudSalida.fechaInicio
      )
      if (fechaSolicitud.isAfter(diaActual)) {
        return
      }
      const ultimaFechaRegularizacion =
        await this.feriadoService.obtenerFechaRegularizacionFeriado(
          usuarioAuditoria,
          diaActual.format('YYYY-MM-DD'),
          cantidadDiasHabilesRegularizable,
          transaccion
        )

      if (
        !DateService.fechaEntreFechas(
          fechaSolicitud.format('YYYY-MM-DD'),
          ultimaFechaRegularizacion.format('YYYY-MM-DD'),
          diaActual.format('YYYY-MM-DD')
        )
      ) {
        throw new PreconditionFailedException(
          `No puedes solicitar una solicitud de salida fuera de la regularización permitida. ${permiso.tiempoRegularizacion} días hábiles antes de la fecha actual.`
        )
      }
      const solicitoEnFeriado = await this.feriadoService.verificarFecha(
        fechaSolicitud.date(),
        fechaSolicitud.month() + 1,
        transaccion
      )
      if (
        solicitoEnFeriado &&
        solicitoEnFeriado.idDepartamento &&
        usuario.idDepartamento === String(solicitoEnFeriado.idDepartamento)
      ) {
        throw new PreconditionFailedException(
          'No puedes solicitar una solicitud de salida en un día feriado.'
        )
      }
    }
    return
  }

  async validarCantidadPermisosPorTipo(
    idUsuario: string,
    idPermiso: string,
    menosEsteIdSolicitud?: string[],
    transaccion?: EntityManager
  ) {
    const configuracionPermiso = await this.permisoService.obtenerPorId(
      idPermiso,
      transaccion
    )
    if (!configuracionPermiso) {
      throw new PreconditionFailedException(Messages.INVALID_PERMISO)
    }

    const fechaPermiso = new FechaCorteDto()
    if (!configuracionPermiso.estaDentrofechaCorte) {
      const fechaMes = DateService.ObtenerPrimerYUltimaFechaDelMesActual()
      fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
        fechaMes.fechaInicio
      )
      fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
        fechaMes.fechaFin
      )
    } else {
      const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
      const fechaCorte = await this.fechaCorteService.obtenerFechaCorte(
        fechaActual,
        transaccion
      )
      if (!fechaCorte) {
        throw new Error(Messages.FECHA_CORTE_INACTIVA)
      }

      fechaPermiso.fechaInicial = fechaCorte.fechaInicial
      fechaPermiso.fechaFinal = fechaCorte.fechaFinal
    }

    const cantidadPermisos =
      await this.solicitudSalidaRepository.obtenerCantidadPermisosPorTipo(
        idUsuario,
        idPermiso,
        fechaPermiso.fechaInicial,
        fechaPermiso.fechaFinal,
        menosEsteIdSolicitud,
        transaccion
      )

    const cantidad = configuracionPermiso.cantidad
    if (cantidad && cantidad <= cantidadPermisos[1]) {
      throw new PreconditionFailedException(
        Messages.LIMITE_PERMISO.replace('%', cantidad.toString())
      )
    }
    return cantidadPermisos
  }

  async desifrarFlujoOmision(
    estadoActual: string,
    estadoFuturo: FlujoOmisionDto,
    idUsuario: string,
    idSolicitud: string,
    transaction: EntityManager
  ) {
    const flujo: CrearFlujoDtoGenerico = {
      idSolicitudSalida: idSolicitud,
      idUsuario: idUsuario,
      estadoBandeja: null,
      ordenParticipacion: 0,
      tipoParticipacion: ParticipacionFlujo.PROPIETARIO,
    }
    const eventoFlujo: CrearEventoFlujoGenericoDto = {
      idFlujo: '0',
      ciclo: 1,
      estado: EstadoSolicitudSalida.REGISTRADO,
      observacion: null,
      ordenParticipacion: 0,
      tipoParticipacion: ParticipacionFlujo.PROPIETARIO,
    }

    if (
      estadoActual === EstadoSolicitudSalida.REGISTRADO &&
      estadoFuturo.estado === EstadoSolicitudSalida.ENVIADO
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.ENVIADO_RRHH
      flujo.ordenParticipacion = 1000
      flujo.tipoParticipacion = ParticipacionFlujo.DE

      eventoFlujo.tipoParticipacion = ParticipacionFlujo.DE
      eventoFlujo.estado = EstadoSolicitudSalida.ENVIADO
      eventoFlujo.ordenParticipacion = 1000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }

    if (
      estadoActual === EstadoSolicitudSalida.ENVIADO &&
      estadoFuturo.estado === EstadoSolicitudSalida.OBSERVADO
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.RECHAZADO
      flujo.ordenParticipacion = 2000
      flujo.tipoParticipacion = ParticipacionFlujo.PARA
      if (estadoFuturo.observacion) {
        eventoFlujo.observacion = estadoFuturo.observacion
      }
      eventoFlujo.tipoParticipacion = ParticipacionFlujo.PARA
      eventoFlujo.estado = EstadoSolicitudSalida.OBSERVADO
      eventoFlujo.ordenParticipacion = 2000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }
    if (
      estadoActual === EstadoSolicitudSalida.ENVIADO &&
      estadoFuturo.estado === EstadoSolicitudSalida.APROBADO
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.PROCESADO
      flujo.ordenParticipacion = 2000
      flujo.tipoParticipacion = ParticipacionFlujo.PARA
      eventoFlujo.tipoParticipacion = ParticipacionFlujo.PARA
      eventoFlujo.estado = EstadoSolicitudSalida.APROBADO
      eventoFlujo.ordenParticipacion = 2000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }
    if (
      estadoActual === EstadoSolicitudSalida.APROBADO &&
      estadoFuturo.estado === EstadoSolicitudSalida.ENVIADO_RRHH
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.ENVIADO_RRHH
      flujo.ordenParticipacion = 2000
      flujo.tipoParticipacion = ParticipacionFlujo.PARA
      eventoFlujo.tipoParticipacion = ParticipacionFlujo.PARA
      eventoFlujo.estado = EstadoSolicitudSalida.ENVIADO_RRHH
      eventoFlujo.ordenParticipacion = 2000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }

    if (
      estadoActual === EstadoSolicitudSalida.ENVIADO_RRHH &&
      estadoFuturo.estado === EstadoSolicitudSalida.CUMPLE
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.PROCESADO
      flujo.ordenParticipacion = 3000
      flujo.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS
      eventoFlujo.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS
      eventoFlujo.estado = EstadoSolicitudSalida.CUMPLE
      eventoFlujo.ordenParticipacion = 3000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }
    if (
      estadoActual === EstadoSolicitudSalida.ENVIADO_RRHH &&
      estadoFuturo.estado === EstadoSolicitudSalida.OBSERVADO
    ) {
      flujo.estadoBandeja = EstadoDocumentoBandeja.RECHAZADO
      flujo.ordenParticipacion = 3000
      flujo.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS

      if (estadoFuturo.observacion) {
        eventoFlujo.observacion = estadoFuturo.observacion
      }
      eventoFlujo.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS
      eventoFlujo.estado = EstadoSolicitudSalida.OBSERVADO
      eventoFlujo.ordenParticipacion = 3000
      await this.flujoService.crearFlujoCAS(flujo, eventoFlujo, transaction)
      return estadoFuturo
    }
    throw new PreconditionFailedException(
      'Error: La solicitud no cumple con el flujo.'
    )
  }

  async AprobarOmision(idSolicitud: string, usuarioAuditoria: string) {
    const op = async (transaction: EntityManager) => {
      const omisionsolicitud = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitud
      )

      if (!omisionsolicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salida no existe.'
        )
      }
      await this.actualizarEstado(
        omisionsolicitud.id,
        usuarioAuditoria,
        SolicitudSalidaEstado.CUMPLE,
        transaction
      )
      const detalleSolicitud: DetallePermisoDto = {
        idSolicitudSalida: omisionsolicitud.id,
        fechaSolicitudSalida: omisionsolicitud.fechaInicio,
        horaInicio: omisionsolicitud.horaInicio,
        horaFin: omisionsolicitud.horaFin,
      }
      await this.detalleSolicitudSalidaService.crear(
        detalleSolicitud,
        usuarioAuditoria,
        transaction
      )
      const ultimoCicloFlujo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitud
        )
      if (!ultimoCicloFlujo) {
        throw new PreconditionFailedException('La solicitud no tiene ciclo')
      }
      const rrhh = await this.flujoService.obtenerParticipanteRRHH(
        idSolicitud,
        ultimoCicloFlujo.ciclo,
        transaction
      )

      if (!rrhh) {
        throw new PreconditionFailedException(
          'El participante de recursos humanos no fue encontrado.'
        )
      }

      const idFlujo = rrhh.id
      await this.flujoService.crearEventoFlujoParaRRHH(
        idFlujo,
        true,
        usuarioAuditoria,
        undefined,
        transaction
      )
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  calcularHorasACompensar(horaInicio: string, horaFin: string) {
    const diferenciaTiempo = HorarioHoraService.diferenciaEntreHoras(
      horaInicio,
      horaFin
    )

    if (!isNaN(diferenciaTiempo)) {
      const horas = diferenciaTiempo / 60
      return horas > 0 ? horas : 0
    }

    return 0
  }

  async crearCompensacion(
    solicitudSalida: SolicitudSalida,
    compensacionDto: Array<any>,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    for (const compensacion of compensacionDto) {
      const fechaInicio = compensacion.fechaInicio
      const fechaFin = compensacion.fechaFin
      let fechaCompensar = fechaInicio
      while (
        DateService.fechaMenorIgualANoMilisegundos(fechaCompensar, fechaFin)
      ) {
        if (!DateService.VerSiUnaFechaEsFinDeSeamana(String(fechaCompensar))) {
          const horasACompensar = this.calcularHorasACompensar(
            compensacion.horaInicio,
            compensacion.horaFin
          )
          const nuevaCompensacion: DetalleCompensacionDto = {
            idSolicitudSalida: solicitudSalida.id,
            fechaCompensacion: fechaCompensar,
            horaFin: compensacion.horaFin,
            horaInicio: compensacion.horaInicio,
            horasACompensar: horasACompensar,
          }
          if (
            solicitudSalida.tipoAccion !==
              TipoAccionSolicitudSalida.ANULACION &&
            ![
              EstadoSolicitudSalida.MODIFICADO,
              EstadoSolicitudSalida.ANULADO,
            ].includes(solicitudSalida.estado as EstadoSolicitudSalida)
          ) {
            const registroDetalleCompensacion =
              await this.detalleCompensacionService.obtenerDetalleCompensacion(
                solicitudSalida.id,
                DateService.formatearFechaYYYYMMDD(fechaCompensar),
                compensacion.horaInicio,
                compensacion.horaFin,
                transaction
              )
            if (!registroDetalleCompensacion) {
              await this.detalleCompensacionService.crear(
                nuevaCompensacion,
                usuarioAuditoria,
                transaction
              )
            }
          }
          const usuarioSolicitud =
            await this.solicitudSalidaRepository.obtenerIdUsuarioPorIdSolicitud(
              solicitudSalida.id,
              transaction
            )
          if (usuarioSolicitud) {
            await this.asistenciaService.actualizarAsistenciaDeUnaFechaEspecificaDeUnUsuario(
              usuarioSolicitud.idUsuario,
              DateService.convertirFechaStringADate(String(fechaCompensar)),
              transaction
            )
          }
        }
        fechaCompensar =
          DateService.obtenerFechaDelDiaSiguienteDate(fechaCompensar)
      }
    }
  }

  async consolidarCumple(
    idSolicitud: string,
    cumple: boolean,
    usuarioAuditoria: string,
    rolToken: string,
    observacion?: string
  ) {
    const op = async (transaction: EntityManager) => {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitud,
        transaction
      )
      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          'No se encontró registro de la solicitud de salida.'
        )
      }

      if (
        solicitudSalida.estado === EstadoSolicitudSalida.CUMPLE ||
        solicitudSalida.estado === EstadoSolicitudSalida.NO_CUMPLE
      ) {
        throw new PreconditionFailedException(
          `La solicitud de salida ya se encuentra consolidada como ${solicitudSalida.estado}.`
        )
      }

      const ultimoCicloFlujo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitud,
          transaction
        )
      if (!ultimoCicloFlujo) {
        throw new PreconditionFailedException('La solicitud no tiene ciclo.')
      }

      const recursosHumanos = await this.flujoService.obtenerParticipanteRRHH(
        idSolicitud,
        ultimoCicloFlujo.ciclo,
        transaction
      )

      if (!recursosHumanos) {
        throw new PreconditionFailedException(
          'El participante de Recursos Humanos no fue encontrado.'
        )
      }

      const idFlujo = recursosHumanos.id
      await this.flujoService.crearEventoFlujoParaRRHH(
        idFlujo,
        cumple,
        usuarioAuditoria,
        observacion,
        transaction
      )

      const esDirectorInterinoJefeUAF =
        await this.verficiarSiEsRecursosHumanosYDirectorInterino(
          solicitudSalida.usuarioCreacion
        )
      let cite: string | null = null
      if (
        esDirectorInterinoJefeUAF &&
        solicitudSalida.tipoAccion !== TipoAccionSolicitudSalida.MODIFICACION &&
        solicitudSalida.tipoAccion !== TipoAccionSolicitudSalida.ANULACION
      ) {
        const gestionActual = DateService.obtenerGestionActual()

        const tipoSolicitudSalida = TiposSolicitudesSalida.SOLICITUD_SALIDA

        const nextval =
          await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
            tipoSolicitudSalida,
            gestionActual
          )
        cite = LibreriaCiteService.generarCite(nextval, tipoSolicitudSalida)
        await this.citesService.crear(
          {
            cite,
            tipo: tipoSolicitudSalida,
            gestion: gestionActual,
          },
          usuarioAuditoria,
          transaction
        )
        solicitudSalida.fechaAprobacion = new Date()
      }

      if (
        solicitudSalida.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION
      ) {
        const gestionActual = DateService.obtenerGestionActual()

        const tipoSolicitudSalida =
          TiposSolicitudesSalida.SOLICITUD_SALIDA_MODIFICADA

        const nextval =
          await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
            tipoSolicitudSalida,
            gestionActual
          )
        cite = LibreriaCiteService.generarCite(nextval, tipoSolicitudSalida)
        await this.citesService.crear(
          {
            cite,
            tipo: tipoSolicitudSalida,
            gestion: gestionActual,
          },
          usuarioAuditoria,
          transaction
        )
        solicitudSalida.fechaAprobacion = new Date()
      }

      if (!cumple) {
        await this.borrarGastoSaldoYRestaurarSaldos(
          solicitudSalida.id,
          EstadoSolicitudSalida.NO_CUMPLE,
          transaction
        )
      }
      await this.solicitudSalidaRepository.actualizar(
        solicitudSalida.id,
        {
          estado: cumple
            ? SolicitudSalidaEstado.CUMPLE
            : SolicitudSalidaEstado.NO_CUMPLE,
          cite: cite ? cite : solicitudSalida.cite,
          fechaAprobacion: solicitudSalida.fechaAprobacion,
        },
        usuarioAuditoria,
        transaction
      )
      if (cumple) {
        if (
          solicitudSalida.idSolicitudReferencia &&
          solicitudSalida.tipoAccion &&
          [
            TipoAccionSolicitudSalida.ANULACION,
            TipoAccionSolicitudSalida.MODIFICACION,
          ].includes(solicitudSalida.tipoAccion as TipoAccionSolicitudSalida)
        ) {
          if (
            solicitudSalida.tipoAccion === TipoAccionSolicitudSalida.ANULACION
          ) {
            await this.borrarGastoSaldoYRestaurarSaldos(
              solicitudSalida.idSolicitudReferencia,
              EstadoSolicitudSalida.ANULADO,
              transaction
            )
          }
          if (
            solicitudSalida.tipoAccion ===
            TipoAccionSolicitudSalida.MODIFICACION
          ) {
            await this.borrarGastoSaldoYRestaurarSaldos(
              solicitudSalida.idSolicitudReferencia,
              EstadoSolicitudSalida.ANULADO,
              transaction
            )

            const permiso = await this.permisoService.obtenerPorId(
              solicitudSalida.idPermiso,
              transaction
            )
            if (!permiso) {
              throw new PreconditionFailedException(
                'No se encontró el Tipo de Permiso.'
              )
            }
            const usuarioSolicitud =
              await this.usuarioSolicitudSalidaService.listarPorIdSolicitudSalida(
                solicitudSalida.id,
                transaction
              )
            if (usuarioSolicitud.length === 0) {
              throw new PreconditionFailedException(
                'No existe el usuario relacionado con la solicitud.'
              )
            }

            const gestionesValidas =
              await this.saldoRepository.obtenerGestionesValidasPorUsuario(
                usuarioAuditoria,
                solicitudSalida.idPermiso
              )
            const gestiones = gestionesValidas.map((saldo) => saldo.gestion)

            await this.atualizarSaldoDeUnUsuarioYUnPermiso(
              usuarioSolicitud[0].idUsuario,
              solicitudSalida.id,
              permiso.sigla === TipoPermisos.VACACIONES
                ? gestiones
                : [DateService.obtenerGestionActual()],
              transaction
            )
          }

          await this.solicitudSalidaRepository.actualizar(
            solicitudSalida.idSolicitudReferencia,
            {
              estado:
                solicitudSalida.tipoAccion ===
                TipoAccionSolicitudSalida.ANULACION
                  ? EstadoSolicitudSalida.ANULADO
                  : solicitudSalida.tipoAccion ===
                    TipoAccionSolicitudSalida.MODIFICACION
                  ? EstadoSolicitudSalida.MODIFICADO
                  : '',
            },
            usuarioAuditoria,
            transaction
          )

          const solicitudSalidaAntigua =
            await this.solicitudSalidaRepository.buscarPorId(
              solicitudSalida.idSolicitudReferencia,
              transaction
            )
          if (!solicitudSalidaAntigua) {
            throw new PreconditionFailedException(
              'No se encontró registro de la solicitud de salida.'
            )
          }
          await this.crearDetalleSolicitudSalida(
            solicitudSalidaAntigua.id,
            solicitudSalidaAntigua,
            usuarioAuditoria,
            transaction
          )
          if (solicitudSalidaAntigua.permiso.compensable) {
            await this.crearCompensacion(
              solicitudSalidaAntigua,
              solicitudSalidaAntigua.metadata.detallesCompensacion,
              usuarioAuditoria,
              transaction
            )
          }
        }
        if (
          solicitudSalida.tipoAccion !== TipoAccionSolicitudSalida.ANULACION
        ) {
          await this.crearDetalleSolicitudSalida(
            solicitudSalida.id,
            solicitudSalida,
            usuarioAuditoria,
            transaction
          )

          if (solicitudSalida.permiso.compensable) {
            await this.crearCompensacion(
              solicitudSalida,
              solicitudSalida.metadata.detallesCompensacion,
              usuarioAuditoria,
              transaction
            )
          }
        }
      }
    }
    return await this.solicitudSalidaRepository.runTransaction(op)
  }

  obtenerHorarioAsignadoUsuario(horarioAsignado: HorarioPeriodoDto) {
    if (horarioAsignado.cantidadPeriodos >= 3)
      throw new PreconditionFailedException(
        'El usuario tiene más de un horario ACTIVO asignado, informe a Recursos Humanos.'
      )
    const horarioLaboral: string[] = []
    for (let index = 0; index < horarioAsignado.periodos.length; index++) {
      horarioLaboral.push(horarioAsignado.periodos[index].horaEntrada)
      horarioLaboral.push(horarioAsignado.periodos[index].horaSalida)
    }
    return horarioLaboral
  }

  validarHorarioLaboral(
    solicitudSalida: CrearSolicitudSalidaDto,
    horarioAsignado: HorarioPeriodoDto
  ) {
    const horarioLaboral = this.obtenerHorarioAsignadoUsuario(horarioAsignado)
    const { horaInicio, horaFin } = solicitudSalida
    if (
      solicitudSalida.horasDinamicas &&
      solicitudSalida.arrayHorasDinamicas &&
      solicitudSalida.arrayHorasDinamicas?.length > 0
    ) {
      solicitudSalida.arrayHorasDinamicas.map((dataDinamica) => {
        const esHorarioInicio = HorarioHoraService.validacionHorarioLaboral(
          dataDinamica.horaInicio,
          horarioLaboral
        )
        const esHorarioFin = HorarioHoraService.validacionHorarioLaboral(
          dataDinamica.horaFin,
          horarioLaboral
        )
        if (!esHorarioInicio) {
          throw new PreconditionFailedException(
            'La hora inicial esta fuera de su horario laboral.'
          )
        }
        if (!esHorarioFin) {
          throw new PreconditionFailedException(
            'La hora final esta fuera de su horario laboral.'
          )
        }
      })
    } else {
      const esHorarioInicio = HorarioHoraService.validacionHorarioLaboral(
        horaInicio,
        horarioLaboral
      )
      const esHorarioFin = HorarioHoraService.validacionHorarioLaboral(
        horaFin,
        horarioLaboral
      )
      if (!esHorarioInicio) {
        throw new PreconditionFailedException(
          'La hora inicial esta fuera de su horario laboral.'
        )
      }
      if (!esHorarioFin) {
        throw new PreconditionFailedException(
          'La hora final esta fuera de su horario laboral.'
        )
      }
    }
  }

  validarHoraCompensacion(
    solicitudSalida: CrearSolicitudSalidaDto,
    horarioAsignado: HorarioPeriodoDto
  ) {
    const horarioLaboral = this.obtenerHorarioAsignadoUsuario(horarioAsignado)
    if (!solicitudSalida.detallesCompensacion) {
      throw new PreconditionFailedException('No existe detalle compensacion.')
    }
    solicitudSalida.detallesCompensacion.forEach((compensacion) => {
      if (
        DateService.fechaMenorA(
          DateService.formatearFechaYYYYMMDD(compensacion.fechaInicio),
          DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio)
        ) ||
        DateService.fechaMenorA(
          DateService.formatearFechaYYYYMMDD(compensacion.fechaFin),
          DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio)
        )
      )
        throw new PreconditionFailedException(
          'La fecha de compensación no debe ser anterior a la fecha actual.'
        )
      if (
        HorarioHoraService.validacionFueraHoraLaboral(
          compensacion.horaInicio,
          compensacion.horaFin,
          horarioLaboral
        )
      )
        throw new PreconditionFailedException(
          'La hora de compensación debe estar fuera de su horario laboral.'
        )
    })
  }

  validarHoraCompensacionPeriodo(
    solicitudSalida: CrearSolicitudSalidaDto,
    horaTotalPermiso: number
  ) {
    let horaTotalCompensar = 0
    if (!solicitudSalida.detallesCompensacion) {
      throw new PreconditionFailedException('No Existe Detalle Compensacion')
    }
    solicitudSalida.detallesCompensacion.forEach((compensacion) => {
      const cantidadDiasCompensacion = DateService.calcularDiasLaborales(
        compensacion.fechaInicio,
        compensacion.fechaFin
      )
      horaTotalCompensar =
        horaTotalCompensar +
        HorarioHoraService.horasTotales(
          compensacion.horaInicio,
          compensacion.horaFin
        ) *
          cantidadDiasCompensacion
    })

    const compensacionTotal =
      HorarioHoraService.convertirMilisegundoAHora(horaTotalCompensar)

    if (compensacionTotal > horaTotalPermiso) {
      throw new PreconditionFailedException(
        'La hora de compensación es mayor al tiempo restante.'
      )
    }
  }

  validarCantidadHoraPermiso(
    feridos: string[],
    solicitudSalida: CrearSolicitudSalidaDto | SolicitudSalida,
    horarioAsignado: HorarioPeriodoDto,
    permiso: Permiso
  ) {
    let horaTotalPermiso = HorarioHoraService.horasTotales(
      solicitudSalida.horaInicio,
      solicitudSalida.horaFin
    )
    const periodoHoraInicio = HorarioHoraService.numeroPeriodo(
      horarioAsignado.periodos,
      solicitudSalida.horaInicio
    )
    const periodoHoraFin = HorarioHoraService.numeroPeriodo(
      horarioAsignado.periodos,
      solicitudSalida.horaFin
    )
    if (periodoHoraInicio !== periodoHoraFin) {
      let horaSalida = ''
      let horaEntrada = ''
      for (let i = 0; i < horarioAsignado.periodos.length; i++) {
        if (i % 2 === 0) {
          horaSalida = horarioAsignado.periodos[i].horaSalida
        } else {
          horaEntrada = horarioAsignado.periodos[i].horaEntrada
        }
      }
      horaTotalPermiso =
        horaTotalPermiso -
        HorarioHoraService.horasTotales(horaSalida, horaEntrada)
    }
    const cantidadDias = DateService.calcularDiasLaboralesFeriados(
      solicitudSalida.fechaInicio,
      solicitudSalida.fechaFin,
      feridos
    )
    const cantidadHoras =
      HorarioHoraService.convertirMilisegundoAHora(horaTotalPermiso)
    const horaTotal = cantidadDias * cantidadHoras
    if (horaTotal > permiso.tiempoTotal && permiso.limiteTiempo) {
      throw new PreconditionFailedException(
        'La solicitud supera el limite de tiempo del permiso.'
      )
    }
    return horaTotal
  }

  async validarCantidadPermisoSolicitud(
    idUsuario: string,
    horarioAsignado: HorarioPeriodoDto,
    solicitudSalida: CrearSolicitudSalidaDto,
    permiso: Permiso,
    menosEsteIdSolicitud?: string[]
  ) {
    if (permiso.limiteTiempo) {
      const horasRestanteSolicitud =
        await this.validarCantidadHorasPorPermisosPorSolicitud(
          idUsuario,
          horarioAsignado,
          solicitudSalida,
          menosEsteIdSolicitud
        )

      if (horasRestanteSolicitud) {
        const minutosRestantes = DateService.horasDecimalTotalEnMinutos(
          horasRestanteSolicitud
        )
        const minutosSolicitudos = DateService.horasDecimalTotalEnMinutos(
          solicitudSalida.horasSolicitadas
        )
        if (minutosSolicitudos > minutosRestantes) {
          throw new PreconditionFailedException(Messages.LIMITE_TIEMPO)
        }
      }
    } else {
      await this.validarCantidadPermisosPorTipo(
        idUsuario,
        permiso.id,
        menosEsteIdSolicitud
      )
    }
  }

  async cantidadHorasPorSolicitud(
    idUsuario: string,
    idPermiso: string,
    menosEsteIdSolicitud?: string[],
    mesSolicitud?: number
  ) {
    let mesAsignado = 0
    const configuracionPermiso = await this.permisoService.obtenerPorId(
      idPermiso
    )
    if (!configuracionPermiso) {
      throw new PreconditionFailedException(Messages.INVALID_PERMISO)
    }
    if (!configuracionPermiso.limiteTiempo) return

    const fechaPermiso = new FechaCorteDto()
    if (!configuracionPermiso.estaDentrofechaCorte) {
      if (
        configuracionPermiso.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL
      ) {
        let fechaMes
        if (mesSolicitud && mesSolicitud > 0 && mesSolicitud < 13) {
          mesAsignado = mesSolicitud

          fechaMes = DateService.obtenerPrimerUltimoDiaMes(mesAsignado)
        } else {
          mesAsignado = 0

          fechaMes = DateService.ObtenerPrimerYUltimaFechaDelMesActual()
        }

        fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
          fechaMes.fechaInicio
        )
        fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
          fechaMes.fechaFin
        )
      }

      if (
        configuracionPermiso.aplicabilidad === AplicabilidadTipoPermiso.ANUAL
      ) {
        mesAsignado = 0
        const fechaInicioFinAnualActual =
          DateService.ObtenerPrimerYUltimaFechaDelAñoActual()
        fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
          fechaInicioFinAnualActual.fechaInicio
        )
        fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
          fechaInicioFinAnualActual.fechaFin
        )
      }
    } else {
      const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
      const fechaCorte = await this.fechaCorteService.obtenerFechaCorte(
        fechaActual
      )
      if (!fechaCorte) {
        throw new Error(Messages.FECHA_CORTE_INACTIVA)
      }

      fechaPermiso.fechaInicial = fechaCorte.fechaInicial
      fechaPermiso.fechaFinal = fechaCorte.fechaFinal
    }

    const horarioAsignado = await this.horarioService.obtenerHorarioPorUsuario(
      idUsuario
    )
    if (!horarioAsignado)
      throw new PreconditionFailedException(Messages.NOT_FOUND_USUARIO_HORARIO)

    const GestionActual = DateService.obtenerGestionActual()
    const horasSaldo =
      await this.obtenerSaldoEnHorasDeUnaPermisodDeNGestionesDeUnUsuario(
        configuracionPermiso.id,
        idUsuario,
        [GestionActual],
        menosEsteIdSolicitud,
        mesAsignado
      )
    if (horasSaldo.tieneSaldosRegistradosEnLasGestiones) {
      return horasSaldo.horas
    } else {
      const { horasSolicitadas: horasTotales } =
        await this.solicitudSalidaRepository.obtenerCantidadHorasPorPermisosSolicitas(
          idUsuario,
          idPermiso,
          fechaPermiso.fechaInicial,
          fechaPermiso.fechaFinal,
          menosEsteIdSolicitud
        )
      const horasRestantes = configuracionPermiso.tiempoTotal - horasTotales

      return horasRestantes
    }
  }

  async validarCantidadHorasPorPermisosPorSolicitud(
    idUsuario: string,
    horarioAsignado: HorarioPeriodoDto,
    solicitudSalida: CrearSolicitudSalidaDto,
    menosEstosIdsSolicitud?: string[]
  ) {
    const fechaSolicitud = solicitudSalida.fechaInicio
    const mesSolicitud = DateService.obtenerMes(fechaSolicitud)
    const configuracionPermiso = await this.permisoService.obtenerPorId(
      solicitudSalida.idPermiso
    )
    if (!configuracionPermiso) {
      throw new PreconditionFailedException(Messages.INVALID_PERMISO)
    }
    if (!configuracionPermiso.limiteTiempo) return

    const fechaPermiso = new FechaCorteDto()
    if (!configuracionPermiso.estaDentrofechaCorte) {
      if (
        configuracionPermiso.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL
      ) {
        const fechaMesPorSolicitud =
          DateService.obtenerPrimerUltimoDiaMes(mesSolicitud)
        fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
          fechaMesPorSolicitud.fechaInicio
        )
        fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
          fechaMesPorSolicitud.fechaFin
        )
      }
      if (
        configuracionPermiso.aplicabilidad === AplicabilidadTipoPermiso.ANUAL
      ) {
        const fechaInicioFinAnual =
          DateService.ObtenerPrimerYUltimaFechaDelAñoActual()
        fechaPermiso.fechaInicial = DateService.formatearFechaYYYYMMDD(
          fechaInicioFinAnual.fechaInicio
        )
        fechaPermiso.fechaFinal = DateService.formatearFechaYYYYMMDD(
          fechaInicioFinAnual.fechaFin
        )
      }
    } else {
      const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
      const fechaCorte = await this.fechaCorteService.obtenerFechaCorte(
        fechaActual
      )
      if (!fechaCorte) {
        throw new Error(Messages.FECHA_CORTE_INACTIVA)
      }

      fechaPermiso.fechaInicial = fechaCorte.fechaInicial
      fechaPermiso.fechaFinal = fechaCorte.fechaFinal
    }

    const GestionActual = DateService.obtenerGestionActual()
    const horasSaldo =
      await this.obtenerSaldoEnHorasDeUnaPermisodDeNGestionesDeUnUsuario(
        configuracionPermiso.id,
        idUsuario,
        [GestionActual],
        menosEstosIdsSolicitud,
        mesSolicitud
      )
    if (horasSaldo.tieneSaldosRegistradosEnLasGestiones) {
      return horasSaldo.horas
    } else {
      const { horasSolicitadas: horasTotales } =
        await this.solicitudSalidaRepository.obtenerCantidadHorasPorPermisosSolicitas(
          idUsuario,
          solicitudSalida.idPermiso,
          fechaPermiso.fechaInicial,
          fechaPermiso.fechaFinal,
          menosEstosIdsSolicitud
        )
      const horasRestanteSolicitud =
        configuracionPermiso.tiempoTotal - horasTotales
      if (configuracionPermiso.tiempoTotal <= horasTotales)
        throw new PreconditionFailedException(
          'Se alcanzó el limite de permisos permitidos'
        )
      return horasRestanteSolicitud ?? 0
    }
  }

  async obtenerSolicitudSalidaPorCite(cite: string) {
    const solicitudSalidaId = await this.solicitudSalidaRepository.buscarCite(
      cite
    )

    if (!solicitudSalidaId) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_SOLICITUD_SALIDA)
    }

    const id = solicitudSalidaId.id
    const esRespaldoSalida = solicitudSalidaId.permiso.esRespaldoSalida
    if (esRespaldoSalida) {
      const solicitudSalida =
        await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorCite(cite)
      if (!solicitudSalida) {
        throw new PreconditionFailedException(
          Messages.NOT_FOUND_SOLICITUD_SALIDA
        )
      }
      return solicitudSalida
    }

    const ultimoFlujo =
      await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(id)
    if (!ultimoFlujo) {
      throw new PreconditionFailedException(
        'La solicitud de salida no tiene ciclo.'
      )
    }
    const ultimoCiclo = ultimoFlujo.ciclo
    const solicitudSalida =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorCite(
        cite,
        ultimoCiclo
      )

    if (!solicitudSalida) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_SOLICITUD_SALIDA)
    }

    return solicitudSalida
  }

  async buscarUsuarioporCite(cite: string) {
    const usuarioSolicitudSalida =
      await this.solicitudSalidaRepository.buscarUsuarioporCite(cite)

    if (!usuarioSolicitudSalida) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_SOLICITUD_SALIDA)
    }

    return usuarioSolicitudSalida
  }

  async validarSiLaSolicitudYUsuarioYRolExisten(
    idSolicitud: string,
    idUsuario: string,
    transaccion: EntityManager
  ) {
    try {
      const usuario = await this.usuarioRepository.buscarPorId(
        idUsuario,
        transaccion
      )
      if (!usuario) {
        throw new PreconditionFailedException('El usuario no existe.')
      }
      const solicitud = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitud,
        transaccion
      )
      if (!solicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salidad requerida no existe.'
        )
      }

      return { usuario: usuario, solicitud: solicitud }
    } catch (error) {
      this.logger.error(error)
      throw new Error(
        'Error en la validación de usuario y solicitud de salida.'
      )
    }
  }

  async procesarEnvioAnulacionModificion(
    idSolicitud: string,
    solicitudSalida: CrearSolicitudSalidaDto,
    esEnvio: boolean,
    rolToken: string,
    usuarioAuditoria: string,
    transaccion: EntityManager
  ) {
    try {
      const esDirectorInterinoJefeUAF =
        await this.verficiarSiEsRecursosHumanosYDirectorInterino(
          usuarioAuditoria
        )

      const ultimoCiclo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitud,
          transaccion
        )
      if (!ultimoCiclo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo.'
        )
      }
      const seInicioElFlujo =
        await this.flujoService.verSiUnFlujoCicloDeUnaSolicitudEmpezo(
          idSolicitud,
          ultimoCiclo.ciclo,
          transaccion
        )
      if (seInicioElFlujo) {
        await this.crearFlujo(
          idSolicitud,
          solicitudSalida,
          usuarioAuditoria,
          parseInt(String(ultimoCiclo.ciclo)) + 1,
          transaccion
        )
      }
      const ultimoCicloNuevo =
        await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
          idSolicitud,
          transaccion
        )
      if (!ultimoCicloNuevo) {
        throw new PreconditionFailedException(
          'La solicitud de salida no tiene ciclo Nuevo.'
        )
      }

      if (!esDirectorInterinoJefeUAF) {
        const rolesValidosPara = [
          RolEnum.INMEDIATO_SUPERIOR,
          RolEnum.SUPERIOR_JERARQUICO,
          RolEnum.DIRECTOR,
        ]
        const asignacionPuestoNuevoPara =
          await this.asignacionPuestoService.obtenerAsignacionPuestoPorIDyRol(
            solicitudSalida.participantesFlujo.idAsignacionPuestoPara,
            rolesValidosPara,
            transaccion
          )

        if (
          !asignacionPuestoNuevoPara ||
          !asignacionPuestoNuevoPara.idUsuarioRol
        ) {
          throw new PreconditionFailedException(
            'El nuevo para no tiene un rol valido relacionado con el puesto'
          )
        }
        const paricipacionFlujo =
          await this.flujoService.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
            idSolicitud,
            ultimoCicloNuevo.ciclo,
            transaccion
          )
        const participantePara = paricipacionFlujo.find(
          (participante) =>
            participante.tipoParticipacion === ParticipacionFlujo.PARA
        )
        if (!participantePara) {
          throw new PreconditionFailedException(
            `No existe el Participante Para en el flujo con el ciclo. Nro ${ultimoCicloNuevo.ciclo}`
          )
        }
        if (
          String(asignacionPuestoNuevoPara.id) !==
          participantePara.idAsignacionPuesto
        ) {
          await this.flujoService.actualizarFlujo(
            {
              id: participantePara.id,
              estadoBandeja: participantePara.estadoBandeja,
              ordenParticipacion: participantePara.ordenParticipacion,
              idUsuario: usuarioAuditoria,
              tipoParticipacion: participantePara.tipoParticipacion,
              idUsuarioRol: String(asignacionPuestoNuevoPara.idUsuarioRol),
              idAsignacionPuesto: String(asignacionPuestoNuevoPara.id),
            },
            transaccion
          )
        }
      }
      if (esEnvio) {
        await this.flujoService.enviar(
          idSolicitud,
          ultimoCicloNuevo.ciclo,
          usuarioAuditoria,
          rolToken,
          transaccion
        )
      }
    } catch (error) {
      throw new PreconditionFailedException(
        `Error en proceso Envio Anulacion` + error
      )
    }
  }

  async obtenerParticipantesDelUltimoSicloDeUnaSolitud(
    idSolicitud: string,
    transaccion?: EntityManager
  ) {
    const ultimoSiclo =
      await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(
        idSolicitud,
        transaccion
      )
    if (!ultimoSiclo) {
      throw new PreconditionFailedException(
        'La solicitud de salida no tiene ciclo.'
      )
    }

    return await this.flujoService.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
      idSolicitud,
      ultimoSiclo.ciclo,
      transaccion
    )
  }

  async obtenerTiempoTotalSolicitudSalidaLicenciaAnual(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    const licenciasAnuales =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorNombrePermisoUsuario(
        idUsuario,
        TipoPermisosNombreCompleto.LICENCIA_ANUAL_ASUNTOS_PERSONALES,
        fechaInicio,
        fechaFin
      )
    let totalDias = 0
    let totalHoras = 0
    let totalMinutos = 0

    for (const licencia of licenciasAnuales) {
      const { detallesSolicitudSalida } = licencia
      for (const detalle of detallesSolicitudSalida) {
        const fechaSolicitud = DateService.formatearFechaYYYYMMDD(
          detalle.fechaSolicitudSalida
        )
        const horarioUsuario =
          await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
            Number(idUsuario),
            fechaSolicitud
          )
        if (horarioUsuario) {
          const tiempoSolicitudSalida =
            DateService.obtenerTiempoDeSolictudSalida(
              detalle.horaInicio,
              detalle.horaFin,
              horarioUsuario.horario.periodos
            )
          const { cantidadDias, cantidadHoras, cantidadMinutos, horasTrabajo } =
            tiempoSolicitudSalida
          totalDias = totalDias + cantidadDias
          totalHoras = totalHoras + cantidadHoras
          totalMinutos = totalMinutos + cantidadMinutos

          if (totalMinutos >= 60) {
            totalHoras = totalHoras + 1
            totalMinutos = totalMinutos - 60
          }

          if (totalHoras >= horasTrabajo) {
            totalDias = totalDias + 1
            totalHoras = totalHoras - 8
          }
        }
      }
    }

    return {
      totalDias,
      totalHoras,
      totalMinutos,
    }
  }

  async obtenerTiempoTotalSolicitudSalidaLicenciaMensual(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    const licenciasMensuales =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorNombrePermisoUsuario(
        idUsuario,
        TipoPermisosNombreCompleto.PERMISO_CON_GOCE_DE_HABERES,
        fechaInicio,
        fechaFin
      )
    let totalHoras = 0
    let totalMinutos = 0

    for (const licencia of licenciasMensuales) {
      const { detallesSolicitudSalida } = licencia
      for (const detalle of detallesSolicitudSalida) {
        const fechaSolicitud = DateService.formatearFechaYYYYMMDD(
          detalle.fechaSolicitudSalida
        )
        const horarioUsuario =
          await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
            Number(idUsuario),
            fechaSolicitud
          )
        if (horarioUsuario) {
          const tiempoSolicitudSalida =
            DateService.obtenerTiempoDeSolictudSalida(
              detalle.horaInicio,
              detalle.horaFin,
              horarioUsuario.horario.periodos
            )
          totalHoras = totalHoras + tiempoSolicitudSalida.cantidadHoras
          totalMinutos = totalMinutos + tiempoSolicitudSalida.cantidadMinutos
        }
      }
    }

    while (totalMinutos >= 60) {
      totalHoras = totalHoras + 1
      totalMinutos = totalMinutos - 60
    }
    return {
      totalHoras,
      totalMinutos,
    }
  }

  async obtenerTiempoCompensacion(idUsuario: string) {
    const fechaCorte = await this.fechaCorteService.obtenerFechaCorteEnCurso(
      TipoCorte.ASISTENCIA
    )
    if (!fechaCorte) {
      throw new PreconditionFailedException(Messages.FECHA_CORTE_INACTIVA)
    }
    const { fechaInicial, fechaFinal } = fechaCorte
    const solicitudesSalidaCompensacion =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorNombrePermisoUsuario(
        idUsuario,
        TipoPermisosNombreCompleto.LICENCIA_SIN_GOCE_DE_HABER,
        fechaInicial,
        fechaFinal
      )
    let totalHorasACompensar = 0
    let totalHorasCompensadas = 0

    for (const solicitudSalida of solicitudesSalidaCompensacion) {
      const { detallesCompensacion } = solicitudSalida
      for (const detalle of detallesCompensacion) {
        const { horasACompensar, horasCompensadas } = detalle
        if (horasACompensar) {
          totalHorasACompensar = totalHorasACompensar + horasACompensar
        }
        if (horasCompensadas) {
          totalHorasCompensadas = totalHorasCompensadas + horasCompensadas
        }
      }
    }

    const horasACompensarEnteras = Math.floor(totalHorasACompensar)
    const minutosACompensar = Math.round(
      (totalHorasACompensar - horasACompensarEnteras) * 60
    )

    const horasCompensadasEnteras = Math.floor(totalHorasCompensadas)
    const minutosCompensados = Math.round(
      (totalHorasCompensadas - horasCompensadasEnteras) * 60
    )

    return {
      tiempoACompensar: {
        horas: horasACompensarEnteras,
        minutos: minutosACompensar,
      },
      tiempoCompensado: {
        horas: horasCompensadasEnteras,
        minutos: minutosCompensados,
      },
    }
  }

  async obtenerTiempoVacacionesTomadas(
    idUsuario: string,
    fechaInicial: string,
    fechaFinal: string
  ) {
    const solicitudesSalidaVacaciones =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorNombrePermisoUsuario(
        idUsuario,
        TipoPermisosNombreCompleto.VACACIONES,
        fechaInicial,
        fechaFinal
      )
    let totalDias = 0
    let totalHoras = 0
    let totalMinutos = 0

    for (const solicitudSalida of solicitudesSalidaVacaciones) {
      const { detallesSolicitudSalida } = solicitudSalida
      for (const detalle of detallesSolicitudSalida) {
        const fechaSolicitud = DateService.formatearFechaYYYYMMDD(
          detalle.fechaSolicitudSalida
        )
        const verificarFeriado =
          await this.feriadoService.verificarFeriadoPorFecha(fechaSolicitud)
        if (verificarFeriado) {
          continue
        }
        const horarioUsuario =
          await this.asistenciaRepository.obtenerHorarioPorIdUsuarioFecha(
            Number(idUsuario),
            fechaSolicitud
          )
        if (horarioUsuario) {
          const { cantidadDias, cantidadHoras, cantidadMinutos, horasTrabajo } =
            DateService.obtenerTiempoDeSolictudSalida(
              detalle.horaInicio,
              detalle.horaFin,
              horarioUsuario.horario.periodos
            )
          totalDias = totalDias + cantidadDias
          totalHoras = totalHoras + cantidadHoras
          totalMinutos = totalMinutos + cantidadMinutos

          if (totalMinutos >= 60) {
            totalHoras = totalHoras + 1
            totalMinutos = totalMinutos - 60
          }

          if (totalHoras >= horasTrabajo) {
            totalDias = totalDias + 1
            totalHoras = totalHoras - horasTrabajo
          }
        }
      }
    }
    return {
      totalDias,
      totalHoras,
      totalMinutos,
    }
  }

  async verSiElFlujoEstaEnElUsuario(
    idSolicitud: string,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const ultimoSiclo =
      await this.flujoService.obtenerNumeroCicloMayorDeUnaSolicitud(idSolicitud)
    if (!ultimoSiclo) {
      throw new PreconditionFailedException(
        'La solicitud de salida no tiene ciclo.'
      )
    }

    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken
      )

    if (!usuarioRol) {
      throw new PreconditionFailedException('El usuario no tiene un rol valido')
    }

    const ultimoPuntoDondeEstaElFlujo =
      await this.flujoService.obtenerUltimoPuntoDondeSequedoElFlujo(
        idSolicitud,
        ultimoSiclo.ciclo
      )

    if (!ultimoPuntoDondeEstaElFlujo) {
      return false
    }

    if (ultimoPuntoDondeEstaElFlujo.idUsuarioRol === String(usuarioRol.id)) {
      return true
    }

    return false
  }

  async validarSiExistenPermisosEnLaFechaYHora(
    usuarioAuditoria: string,
    solicitudSalida: CrearSolicitudSalidaDto,
    transaccion?: EntityManager,
    idSolicitud?: string[]
  ) {
    const solicitudesEnElRangoDeFechas =
      await this.solicitudSalidaRepository.obtenerSolicitudesEnElRangoDeFechasDeUnUsuario(
        usuarioAuditoria,
        String(solicitudSalida.fechaInicio),
        String(solicitudSalida.fechaFin),
        transaccion,
        idSolicitud
      )
    if (solicitudesEnElRangoDeFechas[0].length === 0) {
      return
    }
    for (const solicitud of solicitudesEnElRangoDeFechas[0]) {
      if (
        solicitud.horasDinamicas &&
        solicitud.arrayHorasDinamicas &&
        solicitud.arrayHorasDinamicas.length > 0
      ) {
        if (
          solicitudSalida.arrayHorasDinamicas &&
          solicitudSalida.arrayHorasDinamicas.length > 0
        ) {
          for (const fechaHora of solicitudSalida.arrayHorasDinamicas) {
            solicitud.arrayHorasDinamicas.find((fechaHoraRegistradas) => {
              if (
                DateService.fechaEntreFechas(
                  fechaHora.fecha,
                  fechaHora.fecha,
                  fechaHoraRegistradas.fecha
                ) &&
                ((HorarioHoraService.rangoEntreHoras(
                  fechaHoraRegistradas.horaInicio,
                  fechaHoraRegistradas.horaFin,
                  fechaHora.horaInicio
                ) &&
                  HorarioHoraService.HoraEsMenor(
                    fechaHora.horaInicio,
                    fechaHoraRegistradas.horaFin
                  )) ||
                  (HorarioHoraService.rangoEntreHoras(
                    fechaHoraRegistradas.horaInicio,
                    fechaHoraRegistradas.horaFin,
                    fechaHora.horaFin
                  ) &&
                    HorarioHoraService.HoraEsMayor(
                      fechaHora.horaFin,
                      fechaHoraRegistradas.horaInicio
                    )))
              ) {
                throw new PreconditionFailedException(
                  `Ya existe un permiso ${
                    solicitud.permiso.nombre
                  } en la fecha ${DateService.obtenerFormatoDDMMYYYY(
                    fechaHoraRegistradas.fecha
                  )} de ${fechaHoraRegistradas.horaInicio}-${
                    fechaHoraRegistradas.horaFin
                  }`
                )
              }
            })
          }
        } else {
          solicitud.arrayHorasDinamicas.find((fechaHoraRegistradas) => {
            if (
              DateService.fechaEntreFechas(
                solicitudSalida.fechaInicio,
                solicitudSalida.fechaFin,
                fechaHoraRegistradas.fecha
              ) &&
              ((HorarioHoraService.rangoEntreHoras(
                fechaHoraRegistradas.horaInicio,
                fechaHoraRegistradas.horaFin,
                solicitudSalida.horaInicio
              ) &&
                HorarioHoraService.HoraEsMenor(
                  solicitudSalida.horaInicio,
                  fechaHoraRegistradas.horaFin
                )) ||
                (HorarioHoraService.rangoEntreHoras(
                  fechaHoraRegistradas.horaInicio,
                  fechaHoraRegistradas.horaFin,
                  solicitudSalida.horaFin
                ) &&
                  HorarioHoraService.HoraEsMayor(
                    solicitudSalida.horaFin,
                    fechaHoraRegistradas.horaInicio
                  )))
            ) {
              throw new PreconditionFailedException(
                `Ya existe un permiso ${
                  solicitud.permiso.nombre
                } en fecha ${DateService.obtenerFormatoDDMMYYYY(
                  fechaHoraRegistradas.fecha
                )} de ${fechaHoraRegistradas.horaInicio}-${
                  fechaHoraRegistradas.horaFin
                }.`
              )
            }
          })
        }
      } else {
        if (
          solicitudSalida.arrayHorasDinamicas &&
          solicitudSalida.arrayHorasDinamicas.length > 0
        ) {
          for (const fechaHora of solicitudSalida.arrayHorasDinamicas) {
            if (
              DateService.fechaEntreFechas(
                solicitud.fechaInicio,
                solicitud.fechaFin,
                fechaHora.fecha
              ) &&
              ((HorarioHoraService.rangoEntreHoras(
                solicitud.horaInicio,
                solicitud.horaFin,
                fechaHora.horaInicio
              ) &&
                HorarioHoraService.HoraEsMenor(
                  fechaHora.horaInicio,
                  solicitud.horaFin
                )) ||
                (HorarioHoraService.rangoEntreHoras(
                  solicitud.horaInicio,
                  solicitud.horaFin,
                  fechaHora.horaFin
                ) &&
                  HorarioHoraService.HoraEsMayor(
                    fechaHora.horaFin,
                    solicitud.horaInicio
                  )))
            ) {
              throw new PreconditionFailedException(
                `Ya existe un permiso ${
                  solicitud.permiso.nombre
                } de fechas ${DateService.obtenerFormatoDDMMYYYY(
                  solicitud.fechaInicio
                )}- ${DateService.obtenerFormatoDDMMYYYY(
                  solicitud.fechaFin
                )} de horas ${solicitud.horaInicio}-${solicitud.horaFin}`
              )
            }
          }
        } else {
          if (
            (HorarioHoraService.rangoEntreHoras(
              solicitud.horaInicio,
              solicitud.horaFin,
              solicitudSalida.horaInicio
            ) &&
              HorarioHoraService.HoraEsMenor(
                solicitudSalida.horaInicio,
                solicitud.horaFin
              )) ||
            (HorarioHoraService.rangoEntreHoras(
              solicitud.horaInicio,
              solicitud.horaFin,
              solicitudSalida.horaFin
            ) &&
              HorarioHoraService.HoraEsMayor(
                solicitudSalida.horaFin,
                solicitud.horaInicio
              ))
          ) {
            throw new PreconditionFailedException(
              `Ya existe un permiso ${
                solicitud.permiso.nombre
              } de fechas ${DateService.obtenerFormatoDDMMYYYY(
                solicitud.fechaInicio
              )}- ${DateService.obtenerFormatoDDMMYYYY(
                solicitud.fechaFin
              )} de horas ${solicitud.horaInicio}-${solicitud.horaFin}`
            )
          }
        }
      }
    }
  }
  async obtenerSolicitudSalidaPorId(
    idSolicitud: string,
    idUsuarioPeticion: string
  ) {
    const solicitudSalida =
      await this.solicitudSalidaRepository.obtenerSolicitudSalidaPorId(
        idSolicitud
      )

    if (!solicitudSalida) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_SOLICITUD_SALIDA)
    }

    if (solicitudSalida.usuarioCreacion !== idUsuarioPeticion) {
      throw new PreconditionFailedException(
        Messages.SOLICITUD_SALIDA_NO_TIENE_ACCESO
      )
    }

    return solicitudSalida
  }

  validarTiempoDeRevision(
    horaInicio: string,
    HoraFin: string,
    minimo: number,
    maximo: number
  ) {
    const diferenciaEnMinutos = HorarioHoraService.diferenciaEntreHoras(
      horaInicio,
      HoraFin
    )

    if (diferenciaEnMinutos > maximo) {
      throw new PreconditionFailedException(
        `El tiempo maximo de revisión es de ${maximo} minutos`
      )
    }

    if (diferenciaEnMinutos < minimo) {
      throw new PreconditionFailedException(
        `El tiempo minimo de revisión es de ${minimo} minutos`
      )
    }
  }

  async actualizarEstadoSolicitudSalidaMasivo(
    idUsuario: string,
    rol: string,
    solicitudesSalida: ActualizarSolicitudSalidaMasiva,
    accion: AccionesSolicitudSalida
  ) {
    const idsSolictudVerificado: string[] = []
    const { idsSolicitudSalida } = solicitudesSalida
    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        rol
      )
    if (!usuarioRol) {
      throw new PreconditionFailedException('No existe el usuario con el rol.')
    }

    for (const idSolicitudSalida of idsSolicitudSalida) {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida
      )
      if (
        solicitudSalida &&
        estadosValidosPorAprobar.includes(solicitudSalida.estado) &&
        !solicitudSalida.tipoAccion &&
        !solicitudSalida.permiso.esOmision
      ) {
        idsSolictudVerificado.push(solicitudSalida.id)
      }
    }

    const { flujosSolicitudSalida, tipoParticipante } =
      await this.flujoService.verificarFlujo(
        idsSolictudVerificado,
        String(usuarioRol.id)
      )
    let idsSolicitudesProcesadas: string[] = []
    if (
      accion === AccionesSolicitudSalida.APROBAR &&
      flujosSolicitudSalida.length > 0
    ) {
      idsSolicitudesProcesadas = await this.aprobarSolicitudSalidaMasiva(
        flujosSolicitudSalida,
        tipoParticipante,
        idUsuario
      )
    }
    if (
      accion === AccionesSolicitudSalida.RECHAZAR &&
      flujosSolicitudSalida.length > 0
    ) {
      idsSolicitudesProcesadas =
        await this.observarRechazarSolicitudSalidaMasiva(
          flujosSolicitudSalida,
          idUsuario,
          EstadoSolicitudSalida.RECHAZADO
        )
    }
    if (
      accion === AccionesSolicitudSalida.OBSERVAR &&
      flujosSolicitudSalida.length > 0
    ) {
      idsSolicitudesProcesadas =
        await this.observarRechazarSolicitudSalidaMasiva(
          flujosSolicitudSalida,
          idUsuario,
          EstadoSolicitudSalida.OBSERVADO,
          solicitudesSalida.observacion
        )
    }
    return `cantidad de solicitudes procesadas ${idsSolicitudesProcesadas.length}/${idsSolicitudSalida.length}`
  }

  async aprobarSolicitudSalidaMasiva(
    flujosSolicitudSalida: flujoParticipantesVerificados[],
    tipoParticipante: string,
    idUsuario: string
  ) {
    let idsSolicitudesProcesadas: string[] = []
    const op = async (transaction: EntityManager) => {
      for (const flujo of flujosSolicitudSalida) {
        const accion =
          flujo.flujos[0].tipoParticipacion === ParticipacionFlujo.PARA
            ? EstadoSolicitudSalida.APROBADO
            : EstadoSolicitudSalida.ACEPTADO
        const idsSolicitudSalidaVerificados =
          await this.flujoService.actualizarFlujoCrearEventoFlujo(
            [flujo],
            idUsuario,
            accion,
            transaction
          )

        if (flujo.flujos[0].tipoParticipacion === ParticipacionFlujo.VIA) {
          await this.solicitudSalidaRepository.actualizarEstadoMasivo(
            idsSolicitudSalidaVerificados,
            accion,
            idUsuario,
            transaction
          )
        } else {
          await this.actualizarCitesSolicitudes(
            idsSolicitudSalidaVerificados,
            accion,
            idUsuario,
            transaction
          )
        }
        idsSolicitudesProcesadas = idsSolicitudSalidaVerificados
      }
    }
    await this.solicitudSalidaRepository.runTransaction(op)
    return idsSolicitudesProcesadas
  }

  async rechazarSolicitudSalidaMasiva(
    flujosSolicitudSalida: flujoParticipantesVerificados[],
    idUsuario: string,
    accion: EstadoSolicitudSalida
  ) {
    let idsSolicitudesProcesadas: string[] = []
    const op = async (transaction: EntityManager) => {
      const idsSolicitudSalidaVerificados =
        await this.flujoService.actualizarFlujoCrearEventoFlujo(
          flujosSolicitudSalida,
          idUsuario,
          accion,
          transaction
        )
      await this.solicitudSalidaRepository.actualizarEstadoMasivo(
        idsSolicitudSalidaVerificados,
        accion,
        idUsuario,
        transaction
      )
      idsSolicitudesProcesadas = idsSolicitudSalidaVerificados
    }
    await this.solicitudSalidaRepository.runTransaction(op)
    return idsSolicitudesProcesadas
  }

  async observarRechazarSolicitudSalidaMasiva(
    flujosSolicitudSalida: flujoParticipantesVerificados[],
    idUsuario: string,
    accion: EstadoSolicitudSalida,
    observacion?: string
  ) {
    let idsSolicitudesProcesadas: string[] = []
    const op = async (transaction: EntityManager) => {
      const idsSolicitudSalidaVerificados =
        await this.flujoService.actualizarFlujoCrearEventoFlujo(
          flujosSolicitudSalida,
          idUsuario,
          accion,
          transaction,
          observacion
        )
      await this.borrarGastoSaldoYRestaurarSaldosMasivo(
        idsSolicitudSalidaVerificados,
        accion,
        transaction
      )
      await this.solicitudSalidaRepository.actualizarEstadoMasivo(
        idsSolicitudSalidaVerificados,
        accion,
        idUsuario,
        transaction
      )
      idsSolicitudesProcesadas = idsSolicitudSalidaVerificados
    }
    await this.solicitudSalidaRepository.runTransaction(op)
    return idsSolicitudesProcesadas
  }

  async actualizarCitesSolicitudes(
    idsSolicitudSalida: string[],
    estadoAccion: any,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    for (const idSolicitudSalida of idsSolicitudSalida) {
      const cite = await this.generaCiteSolicitudSalida(
        estadoAccion,
        usuarioAuditoria
      )
      await this.solicitudSalidaRepository.actualizar(
        idSolicitudSalida,
        {
          estado: estadoAccion,
          cite: cite ? cite : undefined,
          fechaAprobacion: cite ? new Date() : undefined,
        },
        usuarioAuditoria,
        transaccion
      )
    }
  }

  async generaCiteSolicitudSalida(estadoAccion: any, usuarioAuditoria: string) {
    let cite: string | null = null
    if (estadoAccion === EstadoSolicitudSalida.APROBADO) {
      const gestionActual = DateService.obtenerGestionActual()
      const nextval =
        await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
          TiposSolicitudesSalida.SOLICITUD_SALIDA,
          gestionActual
        )
      cite = LibreriaCiteService.generarCite(
        nextval,
        TiposSolicitudesSalida.SOLICITUD_SALIDA
      )
      await this.citesService.crear(
        {
          cite,
          tipo: TiposSolicitudesSalida.SOLICITUD_SALIDA,
          gestion: gestionActual,
        },
        usuarioAuditoria
      )
    }

    return cite
  }

  async consolidarSolicitudMasivaCumple(
    idUsuario: string,
    rol: string,
    solicitudesSalida: CumpleSolicitudSalidaMasivo
  ) {
    const idsSolictudVerificado: string[] = []
    const { idsSolicitudSalida, observacion, cumple } = solicitudesSalida
    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        rol
      )
    if (!usuarioRol) {
      throw new PreconditionFailedException('No existe el usuario con el rol.')
    }
    const puesto = await this.flujoService.obtenerPuestoVigenteDeUnUsuario(
      String(usuarioRol.id)
    )
    if (
      !puesto ||
      (!puesto.idAsigancionPuesto && !puesto.idAsignacionPuestoEventual)
    ) {
      throw new PreconditionFailedException(
        'El usuario no tiene un puesto asignado'
      )
    }

    for (const idSolicitudSalida of idsSolicitudSalida) {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida
      )
      if (!solicitudSalida?.usuarioCreacion) continue
      const esDirectorInterinoJefeUAF =
        await this.verficiarSiEsRecursosHumanosYDirectorInterino(
          solicitudSalida.usuarioCreacion
        )
      if (
        solicitudSalida &&
        (solicitudSalida.estado === EstadoSolicitudSalida.APROBADO ||
          esDirectorInterinoJefeUAF) &&
        !solicitudSalida.tipoAccion &&
        !solicitudSalida.permiso.esOmision
      ) {
        idsSolictudVerificado.push(solicitudSalida.id)

        let cite: string | null = null
        if (
          esDirectorInterinoJefeUAF &&
          solicitudSalida.tipoAccion !==
            TipoAccionSolicitudSalida.MODIFICACION &&
          solicitudSalida.tipoAccion !== TipoAccionSolicitudSalida.ANULACION
        ) {
          const gestionActual = DateService.obtenerGestionActual()

          const tipoSolicitudSalida = TiposSolicitudesSalida.SOLICITUD_SALIDA

          const nextval =
            await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
              tipoSolicitudSalida,
              gestionActual
            )
          cite = LibreriaCiteService.generarCite(nextval, tipoSolicitudSalida)
          await this.citesService.crear(
            {
              cite,
              tipo: tipoSolicitudSalida,
              gestion: gestionActual,
            },
            idUsuario
          )
          solicitudSalida.fechaAprobacion = new Date()

          await this.solicitudSalidaRepository.actualizar(
            solicitudSalida.id,
            {
              estado: cumple
                ? SolicitudSalidaEstado.CUMPLE
                : SolicitudSalidaEstado.NO_CUMPLE,
              cite: cite ? cite : solicitudSalida.cite,
              fechaAprobacion: solicitudSalida.fechaAprobacion,
            },
            idUsuario
          )
        }
      }
    }

    const flujosSolicitudSalida = await this.flujoService.verificarFlujoRRHH(
      idsSolictudVerificado
    )
    if (flujosSolicitudSalida.length === 0)
      return 'No se procesó ninguna solicitud'
    const accion = cumple
      ? EstadoSolicitudSalida.CUMPLE
      : EstadoSolicitudSalida.NO_CUMPLE

    const op = async (transaction: EntityManager) => {
      const idsSolicitudesProcesados =
        await this.flujoService.actualizarFlujoInsertarEventoFlujoRRHH(
          flujosSolicitudSalida,
          idUsuario,
          String(usuarioRol.id),
          accion,
          observacion,
          puesto.idAsigancionPuesto ?? undefined,
          puesto.idAsignacionPuestoEventual ?? undefined,
          transaction
        )

      await this.borrarGastoSaldoYRestaurarSaldosMasivo(
        idsSolicitudesProcesados,
        accion,
        transaction
      )
      await this.solicitudSalidaRepository.actualizarEstadoMasivo(
        idsSolicitudesProcesados,
        accion,
        idUsuario,
        transaction
      )
      if (cumple) {
        await this.generarDetallesMasivoSolicitudSalida(
          idsSolicitudesProcesados,
          idUsuario,
          transaction
        )
      }
    }
    await this.solicitudSalidaRepository.runTransaction(op)

    return `cantidad de solicitudes procesadas ${flujosSolicitudSalida.length}/${idsSolicitudSalida.length}`
  }

  async generarDetallesMasivoSolicitudSalida(
    idsSolicitudeSalida: string[],
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    for (const idSolicitudSalida of idsSolicitudeSalida) {
      const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitudSalida
      )
      if (
        solicitudSalida &&
        solicitudSalida.tipoAccion !== TipoAccionSolicitudSalida.ANULACION
      ) {
        await this.crearDetalleSolicitudSalida(
          solicitudSalida.id,
          solicitudSalida,
          usuarioAuditoria,
          transaction
        )

        if (solicitudSalida.permiso.compensable) {
          await this.crearCompensacion(
            solicitudSalida,
            solicitudSalida.metadata.detallesCompensacion,
            usuarioAuditoria,
            transaction
          )
        }
      }
    }
  }

  async obtenerCantidadSolicitudesPendientesAprobadas() {
    return await this.solicitudSalidaRepository.obtenerCantidadSolicitudesPendientesAprobadas()
  }

  async obtenerCantidadSolicitudesPendientesAnuladasModificadas() {
    return await this.solicitudSalidaRepository.obtenerCantidadSolicitudesPendientesAnuladasModificadas()
  }

  async cantidadsolicitudesObservadas(idUsuario: string, tipo: string) {
    const esSolicitud = TipoListaSolicitudSalida.ANULACION_MODIFICACION === tipo
    return await this.solicitudSalidaRepository.canidadsolicitudesObservadas(
      idUsuario,
      esSolicitud
    )
  }

  async obtenerCantidadSolicitudesProcesar(idUsuario: string, rol: string) {
    const idsUsuariosRoles =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        rol
      )

    if (!idsUsuariosRoles)
      throw new PreconditionFailedException(Messages.NO_PERMISSION_ROL_USER)

    const solicitudesModificadas =
      await this.solicitudSalidaRepository.obtenerSolictudDerivadosModificado(
        String(idsUsuariosRoles.id)
      )

    const solicitudesDerivadas =
      await this.solicitudSalidaRepository.obtenerSolictudDerivados(
        String(idsUsuariosRoles.id)
      )
    return {
      datoModificados: solicitudesModificadas,
      datoDerivados: solicitudesDerivadas,
      total: solicitudesModificadas + solicitudesDerivadas,
    }
  }

  async obtenerCantidadProcesarPorRoles(idUsuario: string) {
    const rolesUsuario =
      await this.usuarioRolRepository.obtenerTodosLosRolesDeUnUsuario(idUsuario)
    const notificacionRol: NotificacionPorRol[] = []
    for (const rol of rolesUsuario) {
      if (rol.rol.rol === Roles.USUARIO) {
        const cantidadOmisionesObservadas =
          await this.obtenerCantidadOmisionesPorProcesar(
            idUsuario,
            rol.rol.rol,
            Roles.USUARIO
          )
        const cantidadProcesosObservados =
          await this.cantidadsolicitudesObservadas(idUsuario, '0')
        const cantidadProcesosModificados =
          await this.cantidadsolicitudesObservadas(idUsuario, '1')
        const total =
          cantidadOmisionesObservadas +
          cantidadProcesosObservados +
          cantidadProcesosModificados

        notificacionRol.push({ cantidad: total, rol: Roles.USUARIO })
      }

      if (rol.rol.rol === Roles.RECURSOS_HUMANOS) {
        const cantidadProcesosaAprobar =
          await this.obtenerCantidadSolicitudesPendientesAprobadas()
        const cantidadProcesosModificados =
          await this.obtenerCantidadSolicitudesPendientesAnuladasModificadas()
        const cantidadOmisionesAprobar =
          await this.obtenerCantidadOmisionesPorProcesar(
            idUsuario,
            rol.rol.rol,
            Roles.RECURSOS_HUMANOS
          )
        const total =
          cantidadProcesosaAprobar +
          cantidadProcesosModificados +
          cantidadOmisionesAprobar
        notificacionRol.push({ cantidad: total, rol: Roles.RECURSOS_HUMANOS })
      }

      if (rol.rol.rol === Roles.INMEDIATO_SUPERIOR) {
        const { total } = await this.obtenerCantidadSolicitudesProcesar(
          idUsuario,
          rol.rol.rol
        )
        notificacionRol.push({ cantidad: total, rol: Roles.INMEDIATO_SUPERIOR })
      }

      if (rol.rol.rol === Roles.SUPERIOR_JERARQUICO) {
        const { total } = await this.obtenerCantidadSolicitudesProcesar(
          idUsuario,
          rol.rol.rol
        )
        notificacionRol.push({
          cantidad: total,
          rol: Roles.SUPERIOR_JERARQUICO,
        })
      }

      if (rol.rol.rol === Roles.REVISOR) {
        const cantidadOmisionesAprobar =
          await this.obtenerCantidadOmisionesPorProcesar(
            idUsuario,
            rol.rol.rol,
            Roles.REVISOR
          )
        notificacionRol.push({
          cantidad: cantidadOmisionesAprobar,
          rol: Roles.REVISOR,
        })
      }

      if (rol.rol.rol === Roles.DIRECTOR) {
        const { total } = await this.obtenerCantidadSolicitudesProcesar(
          idUsuario,
          rol.rol.rol
        )
        notificacionRol.push({
          cantidad: total,
          rol: Roles.DIRECTOR,
        })
      }
    }
    return notificacionRol
  }

  async obtenerCantidadOmisionesPorProcesar(
    idUsuario: string,
    usuarioRol: string,
    tipoRol: string
  ) {
    const usuariosRoles =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        usuarioRol
      )
    if (!usuariosRoles)
      throw new PreconditionFailedException(Messages.NO_PERMISSION_ROL_USER)

    let estado: EstadoSolicitudSalida = EstadoSolicitudSalida.REGISTRADO
    if (tipoRol === Roles.RECURSOS_HUMANOS)
      estado = EstadoSolicitudSalida.APROBADO
    if (tipoRol === Roles.REVISOR) estado = EstadoSolicitudSalida.ENVIADO
    if (tipoRol === Roles.USUARIO) {
      const omisionProcesar =
        await this.solicitudSalidaRepository.obtenerCantidadOmisioneProcesar(
          EstadoSolicitudSalida.OBSERVADO,
          idUsuario
        )
      return omisionProcesar
    }

    const omisonProcesar =
      await this.solicitudSalidaRepository.obtenerCantidadOmisioneProcesar(
        estado
      )
    return omisonProcesar
  }

  async obtenerSolicitudesSalidaPorFechaYUsuario(
    idUsuario: string,
    fecha: string
  ) {
    return await this.solicitudSalidaRepository.obtenerSolicitudesSalidaPorFechaYUsuario(
      idUsuario,
      fecha
    )
  }

  async validarSiElUsuarioTieneAccesoAlaSolicitud(
    rolToken: RolEnum,
    idUsuario: string,
    idSolicitud?: string
  ) {
    const verificarRolDeUsuario = await this.rolService.buscarRolDeUsuario(
      rolToken as RolEnum,
      idUsuario
    )
    if (!verificarRolDeUsuario) {
      throw new PreconditionFailedException(
        'El usuario no cuenta con un rol válido'
      )
    }

    if (verificarRolDeUsuario.rol === RolEnum.RECURSOS_HUMANOS && idSolicitud) {
      const solicitud = await this.solicitudSalidaRepository.buscarPorId(
        idSolicitud
      )
      if (!solicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salida no está disponible.'
        )
      }
      const permiso = await this.permisoService.obtenerPorId(
        solicitud.idPermiso
      )
      if (!permiso) {
        throw new PreconditionFailedException(
          'La solicitud de salida tiene un permiso no registrado.'
        )
      }
      if (permiso.esRespaldoSalida) {
        return
      }
    }

    if (verificarRolDeUsuario.rol !== RolEnum.USUARIO) {
      throw new PreconditionFailedException(
        'No cuentas con un rol válido para crear o modificar solicitudes.'
      )
    }

    if (idSolicitud) {
      const solicitud =
        await this.solicitudSalidaRepository.obtenerSolicitudeDeSalidaPorIdYIdUsuario(
          idSolicitud,
          idUsuario
        )
      if (!solicitud) {
        throw new PreconditionFailedException(
          'La solicitud de salida no está disponible.'
        )
      }
    }
  }

  async verSiElPermisoEstaEnHorarios(
    idUsuario: string,
    omision: CrearSolicitudOmisionDto,
    transaccion?: EntityManager
  ) {
    const horarioDelUsuario =
      await this.horarioService.obtenerHorarioPorUsuario(idUsuario, transaccion)

    if (!horarioDelUsuario) {
      throw new PreconditionFailedException(
        'El usuario no tiene un horario activo.'
      )
    }
    let control = true
    for (const periodo of horarioDelUsuario.periodos) {
      if (
        (HorarioHoraService.HoraEstaEntreRango(
          periodo.entradaMinima,
          periodo.entradaMaxima,
          omision.horaInicio
        ) &&
          HorarioHoraService.HoraEstaEntreRango(
            periodo.entradaMinima,
            periodo.entradaMaxima,
            omision.horaFin
          )) ||
        (HorarioHoraService.HoraEstaEntreRango(
          periodo.horaSalida,
          periodo.salidaMaxima,
          omision.horaInicio
        ) &&
          HorarioHoraService.HoraEstaEntreRango(
            periodo.horaSalida,
            periodo.salidaMaxima,
            omision.horaFin
          ))
      ) {
        control = false
        break
      }
    }

    if (control) {
      throw new PreconditionFailedException(
        'El rango de horas no coincide con los periodos establecidos.'
      )
    }
  }

  async validarSaldoDeVacacionDeUnUsuario(
    idTipoPermiso: string,
    usuarioAuditoria: string,
    horasASolicitar: number,
    gestiones: number[]
  ) {
    const horarioUsuario = await this.horarioService.obtenerHorarioPorUsuario(
      usuarioAuditoria
    )

    let horasTrabajoUsuario = 0
    if (horarioUsuario) {
      const periodosHorario =
        horarioUsuario.periodos.length === 1
          ? [
              {
                id: horarioUsuario.id,
                horaEntrada: horarioUsuario.periodos[0].horaEntrada,
                horaSalida: horarioUsuario.periodos[0].horaSalida,
              },
            ]
          : [
              {
                id: horarioUsuario.id,
                horaEntrada: horarioUsuario.periodos[0].horaEntrada,
                horaSalida: horarioUsuario.periodos[0].horaSalida,
              },
              {
                id: horarioUsuario.id,
                horaEntrada: horarioUsuario.periodos[1].horaEntrada,
                horaSalida: horarioUsuario.periodos[1].horaSalida,
              },
            ]
      const horasUsuario =
        DateService.obtenerHorasTrabajoYDescanso(periodosHorario)
      horasTrabajoUsuario = horasUsuario.horasTrabajo
    }
    const permiso = await this.permisoService.obtenerPorId(idTipoPermiso)
    if (!permiso) {
      throw new PreconditionFailedException('No existe registro del permiso.')
    }

    if (!permiso.limiteTiempo && permiso.sigla === TipoPermisos.VACACIONES) {
      const saldos =
        await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
          usuarioAuditoria,
          idTipoPermiso,
          gestiones
        )
      const totalminutosASolicitar = horasASolicitar * 60
      const minutosSaldo = this.convertirArrayDeSaldosEnMinutos(saldos)
      const saldo = minutosSaldo - totalminutosASolicitar

      if (saldo < 0 && horarioUsuario) {
        const diferenciaHorasSolicitudSaldo =
          horasASolicitar - DateService.convertirMinutosAHoras(minutosSaldo)

        const { cantidadDias, cantidadHoras } = DateService.convertirHorasADias(
          diferenciaHorasSolicitudSaldo,
          horasTrabajoUsuario
        )

        const mensaje = `${cantidadDias > 0 ? `${cantidadDias} día(s)` : ''} ${
          cantidadHoras > 0 ? `${cantidadHoras} hora(s)` : ''
        }`

        throw new PreconditionFailedException(
          `El tiempo solicitado excede su tiempo disponible en ${mensaje}.`
        )
      }
    }
  }

  ///aqui
  async obtenerSaldoRestanteVacacionDeUnUsuario(
    idTipoPermiso: string,
    usuarioAuditoria: string
  ) {
    const permiso = await this.permisoService.obtenerPorId(idTipoPermiso)
    if (!permiso) {
      throw new PreconditionFailedException('No existe registro del permiso.')
    }

    if (permiso.limiteTiempo || permiso.sigla !== TipoPermisos.VACACIONES) {
      return 0
    }

    const gestionesValidas =
      await this.saldoRepository.obtenerGestionesValidasPorUsuario(
        usuarioAuditoria,
        idTipoPermiso
      )

    // Si el funcionario no tiene registro de saldos entonces se devuelve saldo 0
    if (gestionesValidas.length === 0) {
      return {
        totalhoras: 0,
      }
    }

    const gestiones = gestionesValidas.map((saldo) => saldo.gestion)

    const saldos =
      await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
        usuarioAuditoria,
        idTipoPermiso,
        gestiones
      )
    const horarios = await this.horarioService.obtenerHorarioPorUsuario(
      usuarioAuditoria
    )

    if (!horarios) {
      throw new PreconditionFailedException(
        'No se encontró un horario asignado para el usuario.'
      )
    }
    const turnos = this.obtenerTurnos(horarios)
    return {
      totalhoras: DateService.convertirMinutosAHoras(
        this.convertirArrayDeSaldosEnMinutos(saldos)
      ),
      ...turnos,
    }
  }

  obtenerTurnos(horario: Horario) {
    const periodos = horario.periodos
    const horaCorte = horario.horaCorte

    if (horario.cantidadPeriodos === 1) {
      const periodo = periodos[0]
      return {
        turnoManana: {
          horaEntrada: periodo.horaEntrada,
          horaSalida: horaCorte,
        },
        turnoTarde: {
          horaEntrada: horaCorte,
          horaSalida: periodo.horaSalida,
        },
        turnoCompleto: {
          horaEntrada: periodo.horaEntrada,
          horaSalida: periodo.horaSalida,
        },
      }
    }

    if (horario.cantidadPeriodos === 2) {
      const [periodoManana, periodoTarde] = periodos
      return {
        turnoManana: {
          horaEntrada: periodoManana.horaEntrada,
          horaSalida: periodoManana.horaSalida,
        },
        turnoTarde: {
          horaEntrada: periodoTarde.horaEntrada,
          horaSalida: periodoTarde.horaSalida,
        },
        turnoCompleto: {
          horaEntrada: periodoManana.horaEntrada,
          horaSalida: periodoTarde.horaSalida,
        },
      }
    }
    throw new Error('El horario no puede tener más de 2 periodos')
  }

  async obtenerSaldoDetalle(idTipoPermiso: string, idUsuario: string) {
    const permiso = await this.permisoService.obtenerPorId(idTipoPermiso)
    if (!permiso) {
      throw new PreconditionFailedException('No existe registro del permiso.')
    }

    const datosLaborales =
      await this.saldoRepository.obtenerRegistrosDatosLaborales(idUsuario)

    const fechaIngreso = datosLaborales?.fechaIngreso

    if (!permiso.esVistaSaldo) {
      return []
    }

    let gestiones: number[] = []

    if (permiso.sigla === TipoPermisos.VACACIONES) {
      gestiones = this.obtenerGestionesValidasDeVacaiones()
    } else {
      gestiones = [DateService.obtenerGestionActual()]
    }

    const saldos = await this.saldoRepository.obtenerSaldosPorUsuarioPermiso(
      idUsuario,
      idTipoPermiso,
      gestiones
    )

    saldos.forEach((saldo: any) => {
      if (saldo.usuarioCreacion?.id === '1') {
        saldo.usuarioCreacion.nombreUsuario = 'migración'
      }
    })

    saldos.forEach((saldo: any) => {
      if (saldo.usuarioModificacion?.id === '1') {
        saldo.usuarioModificacion.nombreUsuario = 'migración'
      }
    })

    const saldosConSolicitudes = saldos.map((saldo) => ({
      ...saldo,
      solicitudes: [] as any[],
    }))

    for (const saldoConSolicitudes of saldosConSolicitudes) {
      const { arrayRegistrosGastos } = saldoConSolicitudes
      if (Array.isArray(arrayRegistrosGastos)) {
        for (const gasto of arrayRegistrosGastos) {
          const { idSolicitudSalida } = gasto

          if (idSolicitudSalida) {
            const solicitudSalida =
              await this.solicitudSalidaRepository.buscarPorId(
                idSolicitudSalida
              )
            if (solicitudSalida) {
              saldoConSolicitudes.solicitudes.push(solicitudSalida)
            }
          }
        }
      }
    }
    return { saldosConSolicitudes, fechaIngreso }
  }

  async obtenerSaldoEnHorasDeUnaPermisodDeNGestionesDeUnUsuario(
    idTipoPermiso: string,
    usuarioAuditoria: string,
    gestiones: number[],
    idsSolicitudGastoProcesadas?: string[],
    mesSolicitud?: number
  ) {
    let saldos: Saldos[]
    if (mesSolicitud && mesSolicitud > 0 && mesSolicitud < 13) {
      saldos = await this.saldoRepository.obtenerSaldosPorUsuarioMes(
        usuarioAuditoria,
        idTipoPermiso,
        gestiones,
        mesSolicitud
      )
    } else {
      saldos =
        await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
          usuarioAuditoria,
          idTipoPermiso,
          gestiones
        )
    }
    let minutosSaldo = 0
    const TieneRegistradoSaldoEnLasGestiones = saldos.length > 0 ? true : false
    for (const saldo of saldos) {
      let SALDO = saldo
      if (
        idsSolicitudGastoProcesadas &&
        idsSolicitudGastoProcesadas.length > 0
      ) {
        if (
          saldo.arrayRegistrosGastos &&
          saldo.arrayRegistrosGastos.length > 0
        ) {
          const gastoConEsasSolicitudes = saldo.arrayRegistrosGastos?.filter(
            (gasto) =>
              idsSolicitudGastoProcesadas.includes(gasto.idSolicitudSalida)
          )
          if (gastoConEsasSolicitudes && gastoConEsasSolicitudes.length > 0) {
            let gastoDiasSolicitud = 0
            let gastohorasSolicitud = 0
            let gastominutosSolicitud = 0
            gastoConEsasSolicitudes.map((gasto) => {
              gastoDiasSolicitud = gastoDiasSolicitud + gasto.diasGasto
              gastohorasSolicitud = gastohorasSolicitud + gasto.horasGasto
              gastominutosSolicitud = gastominutosSolicitud + gasto.minutosGasto
            })
            const newSaldo = new Saldos({
              ...saldo,
              diasSaldo: saldo.diasSaldo + gastoDiasSolicitud,
              horasSaldo: saldo.horasSaldo + gastohorasSolicitud,
              minutosSaldo: saldo.minutosSaldo + gastominutosSolicitud,
            })
            SALDO = newSaldo
          }
        }
      }
      minutosSaldo = minutosSaldo + this.convertirSaldoEnMinutos(SALDO)
    }
    return {
      horas: DateService.convertirMinutosAHoras(minutosSaldo),
      tieneSaldosRegistradosEnLasGestiones: TieneRegistradoSaldoEnLasGestiones,
    }
  }

  obtenerGestionesValidasDeVacaiones() {
    let breakGestion = GestionesAsiaAtrasVacaciones
    const gestionActual = DateService.obtenerGestionActual()
    const ArrayGestiones: number[] = [gestionActual]
    while (breakGestion > 0) {
      ArrayGestiones.push(gestionActual - breakGestion)
      breakGestion = breakGestion - 1
    }
    return ArrayGestiones
  }

  async atualizarSaldoDeUnUsuarioYUnPermiso(
    idUsuario: string,
    idSolicitud: string,
    gestiones: number[],
    transaccion?: EntityManager
  ) {
    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitud,
      transaccion
    )
    if (!solicitudSalida) {
      throw new PreconditionFailedException('No existe esa solicitud.')
    }
    const configuracionPermiso = await this.permisoService.obtenerPorId(
      solicitudSalida.idPermiso
    )
    if (!configuracionPermiso) {
      throw new PreconditionFailedException(Messages.INVALID_PERMISO)
    }
    let saldos: Saldos[]
    if (
      !configuracionPermiso.estaDentrofechaCorte &&
      configuracionPermiso.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL
    ) {
      const mesSolicitud = DateService.obtenerMes(solicitudSalida.fechaInicio)
      saldos = await this.saldoRepository.obtenerSaldosPorUsuarioMes(
        idUsuario,
        solicitudSalida.idPermiso,
        gestiones,
        mesSolicitud,
        transaccion
      )
    } else {
      saldos =
        await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
          idUsuario,
          solicitudSalida.idPermiso,
          gestiones,
          transaccion
        )
    }
    if (saldos.length === 0) return

    const gastoDeSolicitudEnMinutos = DateService.convertirhorasAMinutos(
      solicitudSalida.horasSolicitadas
    )

    await this.procesarSaldoYGasto(
      saldos,
      gastoDeSolicitudEnMinutos,
      solicitudSalida.id,
      transaccion
    )
  }

  convertirSaldoEnMinutos(saldo: Saldos) {
    const minutosDia = DateService.convertirDiasLaboralesAMinutos(
      saldo.diasSaldo
    )
    const minutosHoras = DateService.convertirhorasAMinutos(saldo.horasSaldo)
    const minutosSaldo = minutosDia + minutosHoras + saldo.minutosSaldo
    return minutosSaldo
  }

  convertirArrayDeSaldosEnMinutos(saldos: Saldos[]) {
    let minutos = 0
    for (const saldo of saldos) {
      minutos = minutos + this.convertirSaldoEnMinutos(saldo)
    }
    return minutos
  }

  async procesarSaldoYGasto(
    saldos: Saldos[],
    gastoEnMinutos: number,
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    let gastoDeSolicitudEnMinutos = gastoEnMinutos
    const registroGastos: RegistroGasto[] = []
    if (
      this.convertirArrayDeSaldosEnMinutos(saldos) < gastoDeSolicitudEnMinutos
    ) {
      throw new PreconditionFailedException(
        'El tiempo restante es menor a el tiempo solicitado.'
      )
    }
    for (const saldo of saldos) {
      const minutosSaldo = this.convertirSaldoEnMinutos(saldo)
      if (minutosSaldo <= 0) continue
      if (gastoDeSolicitudEnMinutos <= 0) break

      const gasto =
        gastoDeSolicitudEnMinutos >= minutosSaldo
          ? minutosSaldo
          : gastoDeSolicitudEnMinutos
      const newSaldo = minutosSaldo - gasto

      const gastoConvertido =
        DateService.convertirMinutosADiasHorasYMinutos(gasto)
      const newSaldoConvertido =
        DateService.convertirMinutosADiasHorasYMinutos(newSaldo)

      const saldoRegistro: Partial<Saldos> = {
        diasSaldo: Number(newSaldoConvertido.dias.toFixed(0)),
        horasSaldo: Number(newSaldoConvertido.horas.toFixed(0)),
        minutosSaldo: Number(newSaldoConvertido.minutos.toFixed(0)),
        arrayRegistrosGastos: [
          ...(saldo.arrayRegistrosGastos ? saldo.arrayRegistrosGastos : []),
          {
            diaLaboral: `${gastoConvertido.diaLaboral}hrs`,
            diasGasto: Number(gastoConvertido.dias.toFixed(0)),
            horasGasto: Number(gastoConvertido.horas.toFixed(0)),
            minutosGasto: Number(gastoConvertido.minutos.toFixed(0)),
            idSaldo: saldo.id,
            idSolicitudSalida: idSolicitudSalida,
          },
        ],
      }
      await this.saldoRepository.actualizarSaldo(
        saldo.id,
        saldoRegistro,
        transaccion
      )
      gastoDeSolicitudEnMinutos = gastoDeSolicitudEnMinutos - minutosSaldo
    }
    return registroGastos
  }

  async borrarGastoSaldoYRestaurarSaldos(
    idSolicitudSalid: string,
    accion: string,
    transaccion?: EntityManager
  ) {
    const accionesPermitidas = [
      EstadoSolicitudSalida.OBSERVADO,
      EstadoSolicitudSalida.ANULADO,
      EstadoSolicitudSalida.RECHAZADO,
      EstadoSolicitudSalida.MODIFICADO,
      EstadoSolicitudSalida.NO_CUMPLE,
    ]
    if (!accionesPermitidas.includes(accion as EstadoSolicitudSalida)) {
      this.logger.warn(
        'Borrar_GASTO: entro a la accion borrar gasto pero con una accion no valida'
      )
      return
    }
    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitudSalid,
      transaccion
    )
    if (!solicitudSalida) {
      throw new PreconditionFailedException('No existe Esa solicitud.')
    }
    const usuarioSolicitud =
      await this.usuarioSolicitudSalidaService.listarPorIdSolicitudSalida(
        solicitudSalida.id,
        transaccion
      )
    if (usuarioSolicitud.length === 0) {
      throw new PreconditionFailedException('Solicitud Sin Usuario.')
    }
    const saldos = await this.saldoRepository.obtenerTodosLosSaldosDEUnUsuario(
      usuarioSolicitud[0].idUsuario,
      transaccion
    )

    for (const saldo of saldos) {
      const gastoConEsaSolicitud = saldo.arrayRegistrosGastos?.find(
        (gasto) => gasto.idSolicitudSalida === idSolicitudSalid
      )
      if (!gastoConEsaSolicitud) continue

      const newArrayGastos = saldo.arrayRegistrosGastos?.filter(
        (gasto) => gasto.idSolicitudSalida !== idSolicitudSalid
      )

      const saldoRegistro: Partial<Saldos> = {
        diasSaldo: saldo.diasSaldo + gastoConEsaSolicitud.diasGasto,
        horasSaldo: saldo.horasSaldo + gastoConEsaSolicitud.horasGasto,
        minutosSaldo: saldo.minutosSaldo + gastoConEsaSolicitud.minutosGasto,
        arrayRegistrosGastos: newArrayGastos,
      }
      await this.saldoRepository.actualizarSaldo(
        saldo.id,
        saldoRegistro,
        transaccion
      )
    }
  }

  async borrarGastoSaldoYRestaurarSaldosMasivo(
    idSolicitudSalicitudes: string[],
    accion: string,
    transaccion?: EntityManager
  ) {
    const accionesPermitidas = [
      EstadoSolicitudSalida.OBSERVADO,
      EstadoSolicitudSalida.ANULADO,
      EstadoSolicitudSalida.RECHAZADO,
      EstadoSolicitudSalida.MODIFICADO,
      EstadoSolicitudSalida.NO_CUMPLE,
    ]
    if (!accionesPermitidas.includes(accion as EstadoSolicitudSalida)) {
      this.logger.warn(
        'Borrar_GASTO: entro a la accion borrar gasto masivo pero con una accion no valida'
      )
      return
    }

    const usuarioSolicitud =
      await this.usuarioSolicitudSalidaService.listarPorIdsSolicitudSalida(
        idSolicitudSalicitudes,
        transaccion
      )
    if (usuarioSolicitud.length === 0) return
    const saldos =
      await this.saldoRepository.obtenerTodosLosSaldosDeVAriosUsuarios(
        usuarioSolicitud.map((usuarioSolicitud) => usuarioSolicitud.idUsuario),
        transaccion
      )

    for (const saldo of saldos) {
      const gastoConEsaSolicitud = saldo.arrayRegistrosGastos?.filter((gasto) =>
        idSolicitudSalicitudes.includes(gasto.idSolicitudSalida)
      )
      if (!gastoConEsaSolicitud || gastoConEsaSolicitud.length === 0) continue

      const newArrayGastos = saldo.arrayRegistrosGastos?.filter(
        (gasto) => !idSolicitudSalicitudes.includes(gasto.idSolicitudSalida)
      )
      let gastoDiasSolicitud = 0
      let gastohorasSolicitud = 0
      let gastominutosSolicitud = 0
      gastoConEsaSolicitud.map((gasto) => {
        gastoDiasSolicitud = gastoDiasSolicitud + gasto.diasGasto
        gastohorasSolicitud = gastohorasSolicitud + gasto.horasGasto
        gastominutosSolicitud = gastominutosSolicitud + gasto.minutosGasto
      })

      const saldoRegistro: Partial<Saldos> = {
        diasSaldo: saldo.diasSaldo + gastoDiasSolicitud,
        horasSaldo: saldo.horasSaldo + gastohorasSolicitud,
        minutosSaldo: saldo.minutosSaldo + gastominutosSolicitud,
        arrayRegistrosGastos: newArrayGastos,
      }
      await this.saldoRepository.actualizarSaldo(
        saldo.id,
        saldoRegistro,
        transaccion
      )
    }
  }

  async validarSiElUsuarioPuedeVerFlujoDeUnaSolicitudSalida(
    usuarioAuditoria: string,
    rolToken: string,
    idSolicitud: string
  ) {
    const usuarioRolDeUsuario =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken
      )
    if (!usuarioRolDeUsuario) {
      throw new PreconditionFailedException('Solicitud Sin Usuario.')
    }
    const rolVerificado = [
      RolEnum.RECURSOS_HUMANOS,
      RolEnum.SUPERIOR_JERARQUICO,
    ]
    if (rolVerificado.includes(rolToken as RolEnum)) {
      return
    }
    const flujo =
      await this.flujoService.obtenerFlujoPorSolicitudSalidaUsuarioRol(
        idSolicitud,
        String(usuarioRolDeUsuario.id)
      )
    if (!flujo) {
      throw new PreconditionFailedException(
        'No se puede acceder a esa información.'
      )
    }
  }

  async actualizarFichaDeAsistenciaDeNUsuarios(
    idsUsuarios: string[],
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitudSalida,
      transaccion
    )

    if (!solicitudSalida) {
      throw new PreconditionFailedException(
        'No existe registro de la solicitud de salida.'
      )
    }
    const asistenciasFiltro = await this.asistenciaRepository.listar(
      {
        fechaDesde: DateService.convertirFechaStringADate(
          String(solicitudSalida.fechaInicio)
        ),
        fechaHasta: DateService.convertirFechaStringADate(
          String(solicitudSalida.fechaFin)
        ),
        limite: -1,
        saltar: 0,
        pagina: 1,
      },
      transaccion,
      undefined,
      idsUsuarios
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
        await this.asistenciaService.actualizarDetalleAsistencia(
          asistencias,
          transaccion
        )
      }
    }
  }

  async verificarFeriadoTemporal(usuario: string, fecha: string) {
    const detalleSalida =
      await this.detalleSolicitudSalidaService.obtenerDetalleSolicitudPorFecha(
        usuario,
        fecha
      )
    if (detalleSalida.length > 0) {
      const idSolicitudSalida = detalleSalida[0].solicitudSalida.id
      const idDetalleSolicitudSalida = detalleSalida[0].id

      const saldosEspciales =
        await this.saldoRepository.obtenerTodosLosSaldosDEUnUsuario(usuario)

      const saldosConSolicitud = saldosEspciales.filter((saldo) =>
        saldo.arrayRegistrosGastos?.some(
          (gasto) => gasto.idSolicitudSalida === idSolicitudSalida
        )
      )

      const saldoMayorGestion = saldosConSolicitud.reduce((prev, current) => {
        return prev.gestion > current.gestion ? prev : current
      }, saldosConSolicitud[0])

      if (saldoMayorGestion) {
        const newArrayGastos = saldoMayorGestion.arrayRegistrosGastos?.map(
          (gasto) => {
            if (gasto.idSolicitudSalida === idSolicitudSalida) {
              const newDiasGasto = Math.max(gasto.diasGasto - 1, 0)
              return { ...gasto, diasGasto: newDiasGasto }
            }
            return gasto
          }
        )

        const saldoRegistro: Partial<Saldos> = {
          diasSaldo: saldoMayorGestion.diasSaldo + 1,
          arrayRegistrosGastos: newArrayGastos,
        }

        await this.saldoRepository.actualizarSaldo(
          saldoMayorGestion.id,
          saldoRegistro
        )
      }

      await this.detalleSolicitudSalidaService.inactivarDetalleSolicitudSalida(
        idDetalleSolicitudSalida,
        usuario
      )
    }
  }
}
