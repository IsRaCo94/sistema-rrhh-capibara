import { Messages } from '../../../common/constants/response-messages'
import { CrearEditarRespaldoSalidaDto } from '../dto/crear-respaldo-salida.dto'
import { Permiso } from '../entities/permiso.entity'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { SolicitudSalida } from '../entities/solicitud-salida.entity'
import { PermisoService } from '../service/permiso.service'
import {
  TipoPermisosNombreCompleto,
  TiposJustificacionesRespaldoSalida,
  TiposPeriodo,
} from '../../../common/constants'
import { SolicitudSalidaRepository } from '../repository/solicitud-salida.repository'
import { JustificacionService } from '../service/justificacion.service'
import dayjs from 'dayjs'
import { PermisosMessages } from '../../../common/constants/permisos.messages'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import {
  CrearSolicitudSalidaDto,
  ParticipantesFlujoSolicitud,
} from '../dto/crear-solicitud-salida.dto'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { DateService } from '../../../common/lib/date.service'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { EntityManager } from 'typeorm'
import { HorarioService } from '../../../application/control-asistencia/service/horario.service'
import { Horario } from '../../../application/control-asistencia/entity/horario.entity'

export interface ValidarRespaldosSalida {
  respaldoSalidaDto: CrearEditarRespaldoSalidaDto
  adjuntos: Array<Express.Multer.File>
  permisoRespaldoSalida: Permiso | null
  cite: SolicitudSalida | null
}

export interface ValidarCrearSolicitudSalida {
  solicitudSalidaDto: CrearSolicitudSalidaDto
  permiso: Permiso
  idUsuarioSolicitante: string
  adjuntos: Array<Express.Multer.File>
  esModificacion: boolean
}

@Injectable()
export class ValidacionesSolicitudesSalidasService {
  constructor(
    private readonly solicitudSalidaRepository: SolicitudSalidaRepository,
    private readonly permisoService: PermisoService,
    private readonly justificacionService: JustificacionService,
    private readonly usuarioRepository: UsuarioRepository,
    private readonly usuarioService: UsuarioService,
    private readonly horarioService: HorarioService
  ) {}

  dias = [
    'domingo',
    'lunes',
    'martes',
    'miercoles',
    'jueves',
    'viernes',
    'sabado',
  ]

  async validarRespaldoSalida(
    respaldoSalidaDto: CrearEditarRespaldoSalidaDto,
    adjuntos: Array<Express.Multer.File>,
    idSolicitudSalida?: string
  ) {
    const {
      cite,
      idFuncionarios,
      idJustificacion,
      esPagoRefrigerio,
      horaInicio,
      horaFin,
      fechaInicio,
      fechaFin,
      seleccionTodos,
      fechaDocumento,
    } = respaldoSalidaDto
    const permisoRespaldoSalida =
      await this.permisoService.obtenerPermisoPorNombre(
        TipoPermisosNombreCompleto.RESPALDO_SALIDA
      )
    if (!permisoRespaldoSalida) {
      throw new PreconditionFailedException(
        Messages.NOT_FOUND_PERMISO_RESPALDO_SALIDA
      )
    }

    const justificacion = await this.justificacionService.obtenerPorId(
      idJustificacion
    )

    if (!justificacion) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_JUSTIFICACION)
    }

    this.validarAdjuntos(adjuntos)

    this.validarFechaInicioFin(fechaInicio, fechaFin, horaInicio, horaFin)

    const fechaDocumentoMasCincoDias = dayjs(fechaDocumento).add(5, 'day')
    const fechaMayorACincoDias = fechaDocumentoMasCincoDias.isBefore(
      dayjs(fechaInicio),
      'day'
    )

    if (fechaMayorACincoDias) {
      throw new PreconditionFailedException(
        Messages.FECHA_MAYOR_A_CINCO_DIAS_RS
      )
    }

    const { nombre: nombreJustificacion } = justificacion

    if (idFuncionarios.length === 0) {
      throw new PreconditionFailedException(
        Messages.DEBE_SELECCIONAR_UN_FUNCIONARIO
      )
    }

    if (!seleccionTodos) await this.validarIdsFuncionarios(idFuncionarios)

    const pagoRefrigerioDeterminado = this.determinarPagoRefrigerio({
      nombreJustificacion,
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      idFuncionarios,
      esPagoRefrigerio,
    })

    const citeFormateado = cite.replace(/\s+/g, '').toUpperCase()

    const existeCite = await this.solicitudSalidaRepository.buscarCite(
      citeFormateado
    )

    if (existeCite) {
      if (!idSolicitudSalida) {
        throw new PreconditionFailedException(Messages.EXIST_CITE)
      } else if (existeCite.id !== idSolicitudSalida) {
        throw new PreconditionFailedException(Messages.EXIST_CITE)
      }
    }

    return {
      idPermisoRespaldoSalida: permisoRespaldoSalida.id,
      esPagoRefrigerio: pagoRefrigerioDeterminado,
    }
  }

  determinarPagoRefrigerio({
    nombreJustificacion,
    fechaInicio,
    fechaFin,
    horaInicio,
    horaFin,
    idFuncionarios,
    esPagoRefrigerio,
  }: {
    nombreJustificacion: string
    fechaInicio: Date
    fechaFin: Date
    horaInicio: string
    horaFin: string
    idFuncionarios: Array<string>
    esPagoRefrigerio: boolean | undefined
  }) {
    if (
      [
        TiposJustificacionesRespaldoSalida.COMISION_VIAJE,
        TiposJustificacionesRespaldoSalida.BAJA_MEDICA,
      ].some((tipo) => nombreJustificacion.includes(tipo))
    ) {
      if (idFuncionarios.length > 1) {
        throw new PreconditionFailedException(
          Messages.NO_SE_PUEDE_SELECCIONAR_MAS_DE_UN_FUNCIONARIO
        )
      }
      return this.pagoDeRefrigerio({
        fechaInicio,
        fechaFin,
        horaInicio,
        horaFin,
      })
    }

    if (
      nombreJustificacion.includes(
        TiposJustificacionesRespaldoSalida.OTRAS_COMISIONES
      )
    ) {
      if (!esPagoRefrigerio) {
        throw new PreconditionFailedException(
          Messages.DEBE_SELECCIONAR_SI_PAGA_REFRIGERIO
        )
      }
      return esPagoRefrigerio
    }

    if (
      nombreJustificacion.includes(
        TiposJustificacionesRespaldoSalida.TOLERANCIA
      )
    ) {
      return this.pagoDeRefrigerio({
        fechaInicio,
        fechaFin,
        horaInicio,
        horaFin,
      })
    }

    return esPagoRefrigerio
  }

  pagoDeRefrigerio({
    fechaInicio,
    fechaFin,
    horaInicio,
    horaFin,
  }: {
    fechaInicio: Date
    fechaFin: Date
    horaInicio: string
    horaFin: string
  }) {
    const fechaInicioFormateada = dayjs(fechaInicio, 'YYYY-MM-DD')
    const fechaFinFormateada = dayjs(fechaFin, 'YYYY-MM-DD')
    const diasSolicitados = fechaFinFormateada.diff(
      fechaInicioFormateada,
      'days',
      true
    )
    const horaInicioFormateada = dayjs(horaInicio, 'HH:mm')
    const horaFinFormateada = dayjs(horaFin, 'HH:mm')
    if (diasSolicitados === 0) {
      return horaFinFormateada.diff(horaInicioFormateada, 'hours', true) >= 4
        ? false
        : true
    }
    return false
  }

  validarAdjuntos(adjuntos: Array<Express.Multer.File>) {
    if (adjuntos.length === 0) {
      throw new PreconditionFailedException('Debe adjuntar un archivo PDF')
    }
  }

  validarFechaInicioFin(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string
  ) {
    if (fechaInicio > fechaFin) {
      throw new PreconditionFailedException(PermisosMessages.FECHA_INCORRECTA)
    }

    if (fechaInicio === fechaFin && horaInicio > horaFin) {
      throw new PreconditionFailedException(PermisosMessages.HORA_INCORRECTA)
    }
  }

  async validarIdsFuncionarios(idsFuncionarios: Array<string>) {
    if (idsFuncionarios.length === 0) {
      throw new PreconditionFailedException(
        'Debe seleccionar al menos un funcionario'
      )
    }
    const [usuarios] = await this.usuarioRepository.listarUsuariosFuncionarios(
      idsFuncionarios
    )
    const idsUsuarios = usuarios.map((usuario) => usuario.id)
    const idsFuncionariosInvalidos = idsFuncionarios.some(
      (idFuncionario) => !idsUsuarios.includes(idFuncionario)
    )
    if (idsFuncionariosInvalidos) {
      throw new PreconditionFailedException(
        'Los funcionarios seleccionados no son válidos'
      )
    }
  }

  async validarCrearSolicitudSalida({
    solicitudSalidaDto,
    permiso,
    idUsuarioSolicitante,
    adjuntos,
    esModificacion,
  }: ValidarCrearSolicitudSalida) {
    const {
      participantesFlujo,
      idPermiso,
      idJustificacion,
      motivo,
      lugar,
      fechaInicio,
      fechaFin,
    } = solicitudSalidaDto

    const usuarioSolicitante =
      await this.usuarioRepository.obtenerPuestoUsuario(idUsuarioSolicitante)

    if (!usuarioSolicitante) {
      throw new PreconditionFailedException(
        PermisosMessages.USUARIO_SOLICITANTE_NO_ENCOTRADO
      )
    }

    const asignacionHorarioUsuario =
      await this.horarioService.obtenerHorarioPorUsuario(idUsuarioSolicitante)

    if (!asignacionHorarioUsuario) {
      throw new PreconditionFailedException(
        PermisosMessages.USUARIO_SIN_HORARIO
      )
    }

    await this.validarParticipantesFlujo(
      participantesFlujo,
      idUsuarioSolicitante,
      esModificacion
    )
    await this.validarTipoPermiso({
      usuarioSolicitante,
      idTipoPermiso: idPermiso,
      idJustificacion,
      motivoSolicitud: motivo,
      lugarSolicitud: lugar,
      adjuntosSolicitud: adjuntos,
      fechaInicioSolicitud: fechaInicio,
      fechaFinSolicitud: fechaFin,
      tipoPermiso: permiso,
      asignacionHorarioUsuario,
    })

    await this.validarSiExistenPermisosEnLaFechaYHora(
      idUsuarioSolicitante,
      solicitudSalidaDto,
      undefined,
      esModificacion && solicitudSalidaDto.idSolicitudReferencia
        ? [solicitudSalidaDto.idSolicitudReferencia]
        : undefined
    )
  }

  async validarParticipantesFlujo(
    participantesFlujo: ParticipantesFlujoSolicitud,
    idUsuarioSolicitante: string,
    esModificacion: boolean
  ) {
    if (!participantesFlujo) {
      throw new PreconditionFailedException(PermisosMessages.FLUJO_OBLIGATORIO)
    }

    const flujoAprobacion = await this.usuarioService.obtenerFlujoAprobacion(
      idUsuarioSolicitante
    )
    const { para } = flujoAprobacion
    const { idAsignacionPuestoPara } = participantesFlujo
    if (esModificacion) {
      if (!idAsignacionPuestoPara) {
        throw new PreconditionFailedException(
          PermisosMessages.FLUJO_PARA_OBLIGATORIO
        )
      }
    } else {
      if (para && para.length > 0) {
        if (!idAsignacionPuestoPara) {
          throw new PreconditionFailedException(
            PermisosMessages.FLUJO_PARA_OBLIGATORIO
          )
        }
      } else {
        throw new PreconditionFailedException(
          PermisosMessages.FLUJO_PARA_OBLIGATORIO
        )
      }
    }
  }

  async validarTipoPermiso({
    usuarioSolicitante,
    idTipoPermiso,
    idJustificacion,
    motivoSolicitud,
    lugarSolicitud,
    adjuntosSolicitud,
    fechaInicioSolicitud,
    fechaFinSolicitud,
    tipoPermiso,
    asignacionHorarioUsuario,
  }: {
    usuarioSolicitante: Usuario
    idTipoPermiso: string
    idJustificacion: string | null | undefined
    motivoSolicitud: string | undefined
    lugarSolicitud: string | undefined
    adjuntosSolicitud: Array<Express.Multer.File>
    fechaInicioSolicitud: Date
    fechaFinSolicitud: Date
    tipoPermiso: Permiso
    asignacionHorarioUsuario: Horario
  }) {
    if (!idTipoPermiso) {
      throw new PreconditionFailedException(
        PermisosMessages.TIPO_PERMISO_OBLIGATORIO
      )
    }

    let asignacionPuestoUsuario = ''
    const { asignacionPuestoEventual, asignacionPuesto } = usuarioSolicitante

    if (asignacionPuesto && asignacionPuesto.length > 0) {
      asignacionPuestoUsuario = asignacionPuesto[0].tipoAsignacion
    } else if (
      asignacionPuestoEventual &&
      asignacionPuestoEventual.length > 0
    ) {
      asignacionPuestoUsuario =
        asignacionPuestoEventual[0].puestoEventual.tipoPuesto
    } else {
      throw new PreconditionFailedException(PermisosMessages.USUARIO_SIN_PUESTO)
    }

    const {
      permisoJustificacion,
      grupo,
      motivo,
      lugar,
      adjunto,
      propiedadesCampos,
      periodo,
    } = tipoPermiso

    const { asignacionesHorarios } = asignacionHorarioUsuario

    const fechaInicioSolicitudFormateada = dayjs(fechaInicioSolicitud)

    if (asignacionesHorarios && asignacionesHorarios.length > 0) {
      const diaFechaInicioSolicitud = fechaInicioSolicitudFormateada.day()
      const dia = this.dias[diaFechaInicioSolicitud]
      const asignacionDia = asignacionesHorarios[0][dia]
      if (!asignacionDia) {
        throw new PreconditionFailedException(
          PermisosMessages.FECHA_INICIO_DIA_NO_LABORABLE
        )
      }
    }

    if (periodo === TiposPeriodo.DIAS) {
      if (!fechaFinSolicitud) {
        throw new PreconditionFailedException(
          PermisosMessages.FECHA_FIN_OBLIGATORA
        )
      }
      const fechaFinSolicitudFormateada = dayjs(fechaFinSolicitud)
      const diaFechaFinSolicitud = fechaFinSolicitudFormateada.day()
      const dia = this.dias[diaFechaFinSolicitud]
      const asignacionDia = asignacionesHorarios[0][dia]
      if (!asignacionDia) {
        throw new PreconditionFailedException(
          PermisosMessages.FECHA_FIN_DIA_NO_LABORABLE
        )
      }
    }

    if (grupo !== 'TODOS' && grupo !== asignacionPuestoUsuario) {
      throw new PreconditionFailedException(
        PermisosMessages.TIPO_PERMISO_SIN_ACCESO
      )
    }

    if (permisoJustificacion && permisoJustificacion.length > 0) {
      if (!idJustificacion) {
        throw new PreconditionFailedException(
          PermisosMessages.JUSTIFICACION_OBLIGATORIA
        )
      }
      const idsJustificaciones = permisoJustificacion.map(
        (justificacion) => justificacion.idJustificacion
      )
      if (!idsJustificaciones.includes(idJustificacion)) {
        throw new PreconditionFailedException(
          PermisosMessages.JUSTIFICACION_NO_VALIDA
        )
      }
    }

    if (motivo) {
      const esObligatorio = propiedadesCampos.find(
        (propiedadCampo) =>
          propiedadCampo.campo === 'motivo' &&
          propiedadCampo.propiedades[0].propiedad === 'required'
      )
      if (esObligatorio && !motivoSolicitud) {
        throw new PreconditionFailedException(
          PermisosMessages.MOTIVO_OBLIGATORIO
        )
      }
    }

    if (lugar) {
      const esObligatorio = propiedadesCampos.find(
        (propiedadCampo) =>
          propiedadCampo.campo === 'lugar' &&
          propiedadCampo.propiedades[0].propiedad === 'required'
      )
      if (esObligatorio && !lugarSolicitud) {
        throw new PreconditionFailedException(
          PermisosMessages.LUGAR_OBLIGATORIO
        )
      }
    }

    if (adjunto) {
      const esObligatorio = propiedadesCampos.find(
        (propiedadCampo) =>
          propiedadCampo.campo === 'adjunto' &&
          propiedadCampo.propiedades[0].propiedad === 'required'
      )
      if (esObligatorio && adjuntosSolicitud.length === 0) {
        throw new PreconditionFailedException(
          PermisosMessages.ADJUNTOS_OBLIGATORIOS
        )
      }
    }
  }

  async validarSiExistenPermisosEnLaFechaYHora(
    usuarioAuditoria: string,
    solicitudSalida: CrearSolicitudSalidaDto,
    transaccion?: EntityManager,
    idSolicitud?: string[]
  ) {
    const solicitudesEnElRangoDeFechas =
      await this.solicitudSalidaRepository.obtenerSolicitudesEnElRangoDeFechas(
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
                ((HorarioHoraService.verificarRangoHoras(
                  fechaHoraRegistradas.horaInicio,
                  fechaHoraRegistradas.horaFin,
                  fechaHora.horaInicio
                ) &&
                  HorarioHoraService.HoraEsMenor(
                    fechaHora.horaInicio,
                    fechaHoraRegistradas.horaFin
                  )) ||
                  (HorarioHoraService.verificarRangoHoras(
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
                  `Ya existe una solicitud tipo ${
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
              DateService.fechaSeEncuentraEnElRango(
                solicitudSalida.fechaInicio,
                solicitudSalida.fechaFin,
                fechaHoraRegistradas.fecha
              ) &&
              ((HorarioHoraService.verificarRangoHoras(
                fechaHoraRegistradas.horaInicio,
                fechaHoraRegistradas.horaFin,
                solicitudSalida.horaInicio
              ) &&
                HorarioHoraService.HoraEsMenor(
                  solicitudSalida.horaInicio,
                  fechaHoraRegistradas.horaFin
                )) ||
                (HorarioHoraService.verificarRangoHoras(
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
                `Ya existe una solicitud tipo ${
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
              ((HorarioHoraService.verificarRangoHoras(
                solicitud.horaInicio,
                solicitud.horaFin,
                fechaHora.horaInicio
              ) &&
                HorarioHoraService.HoraEsMenor(
                  fechaHora.horaInicio,
                  solicitud.horaFin
                )) ||
                (HorarioHoraService.verificarRangoHoras(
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
                `Ya existe una solicitud tipo ${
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
            (HorarioHoraService.verificarRangoHoras(
              solicitud.horaInicio,
              solicitud.horaFin,
              solicitudSalida.horaInicio
            ) &&
              HorarioHoraService.HoraEsMenor(
                solicitudSalida.horaInicio,
                solicitud.horaFin
              )) ||
            (HorarioHoraService.verificarRangoHoras(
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
              `Ya existe una solicitud tipo ${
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
}
