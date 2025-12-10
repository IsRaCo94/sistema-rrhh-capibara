import { Flujo } from '../../../application/aprobacion/entity/flujo.entity'
import { Periodo } from '../../../application/control-asistencia/entity/periodo.entity'
import { TipoNombreColumnaDetalle } from '../../../application/solicitud-salida/dto/respaldo-solicitud-salida.dto'
import { SolicitudSalida } from '../../../application/solicitud-salida/entities/solicitud-salida.entity'
import {
  ParticipacionFlujo,
  TipoPermisosNombreCompleto,
} from '../../../common/constants'
import { CadenaService } from '../../../common/lib/cadena.service'
import { DateService } from '../../../common/lib/date.service'

const enum Messages {
  SIN_PERMISO = 'Sin permiso',
  SIN_JUSTIFICACION = 'Sin justificación',
  SIN_OBSERVACION = 'Sin observación',
  SIN_VIA = 'Sin vía',
  SIN_PARA = 'Sin para',
  SIN_REVISOR = 'Sin revisor',
  SIN_APROBADOR = 'Sin aprobador',
}

export class RespaldoBoletaSalidaReporte {
  static obtenerTipoPermiso(solicitudSalida: SolicitudSalida): string {
    const { permiso } = solicitudSalida
    if (permiso) {
      const { nombre } = permiso
      if (nombre) {
        return nombre
      }
      return Messages.SIN_PERMISO
    }
    return Messages.SIN_PERMISO
  }

  static obtenerJustificacion(solicitudSalida: SolicitudSalida): string {
    const { justificacion } = solicitudSalida
    if (justificacion) {
      const { nombre } = justificacion
      if (nombre) {
        return nombre
      }
      return Messages.SIN_JUSTIFICACION
    }
    return Messages.SIN_JUSTIFICACION
  }

  static obtenerNroDocumentoFuncionario(flujo: Flujo | null): string {
    if (flujo) {
      const { usuario } = flujo.usuarioRol
      const { persona } = usuario
      const { nroDocumento } = persona
      if (nroDocumento) {
        return nroDocumento
      }
      return '-'
    }
    return '-'
  }

  static obtenerParticipanteFlujo(
    solicitudSalida: SolicitudSalida,
    participante: ParticipacionFlujo
  ): {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  } {
    const flujo = this.obtenerFlujoParticipante(solicitudSalida, participante)
    if (flujo) {
      const { usuarioRol, fechaModificacion } = flujo
      const { usuario } = usuarioRol
      const { persona } = usuario
      const nombrePuesto = this.obtenerPuesto(flujo)
      if (persona) {
        const nombreCompleto = CadenaService.capitalizarNombre(
          `${persona.nombres} ${persona.primerApellido} ${persona.segundoApellido}`
        )
        const fechaAprobacion =
          DateService.formatearFechaConHoraMinutos(fechaModificacion)
        return {
          nombreCompleto,
          fechaAprobacion,
          nombrePuesto,
        }
      }
    }
    return {
      nombreCompleto: this.obtenerMesajeParticipate(participante),
      fechaAprobacion: '-',
      nombrePuesto: '-',
    }
  }

  static obtenerFlujoParticipante(
    solicitudSalida: SolicitudSalida,
    tipoParticipacion: ParticipacionFlujo
  ) {
    const { flujo } = solicitudSalida
    for (const participante of flujo) {
      if (
        String(participante.tipoParticipacion) === String(tipoParticipacion)
      ) {
        return participante
      }
    }

    return null
  }

  static obtenerNombreUsuario(flujo: Flujo | null): string {
    if (flujo) {
      const { usuario } = flujo.usuarioRol
      const { nombreUsuario } = usuario
      if (nombreUsuario) {
        return nombreUsuario
      }
      return '-'
    }
    return '-'
  }

  static obtenerItem(flujo: Flujo | null): string | number {
    if (flujo) {
      const { asignacionPuesto, asignacionPuestoEventual } = flujo
      const nroItem = asignacionPuesto
        ? asignacionPuesto.nroItem
        : asignacionPuestoEventual
        ? asignacionPuestoEventual.nroItem
        : '-'
      return nroItem
    }
    return '-'
  }

  static obtenerFechaSolicitud(solicitudSalida: SolicitudSalida): string {
    const { fechaCreacion } = solicitudSalida
    if (fechaCreacion) {
      return DateService.formatearFechaEnEspanol(fechaCreacion)
    }
    return '-'
  }

  static obtenerNombreApellidoUsuario(flujo: Flujo | null): string {
    if (flujo) {
      if (flujo.usuarioRol && flujo.usuarioRol.usuario) {
        const persona = flujo.usuarioRol.usuario.persona
        return `${persona.nombres} ${persona.primerApellido} ${persona.segundoApellido}`
      }
    }
    return '-'
  }

  static obtenerPuesto(flujo: any) {
    const { asignacionPuesto } = flujo
    const { asignacionPuestoEventual } = flujo
    if (asignacionPuesto) {
      return asignacionPuesto.puesto.nombre
    } else if (asignacionPuestoEventual) {
      return asignacionPuestoEventual.puestoEventual.nombre
    } else {
      return '-'
    }
  }

  static obtenerUnidadOrganizacional(flujo: any | null): string {
    if (flujo) {
      const { asignacionPuesto } = flujo
      const { asignacionPuestoEventual } = flujo
      if (asignacionPuesto) {
        return asignacionPuesto.puesto.unidadOrganizacional.nombre
      } else if (asignacionPuestoEventual) {
        return asignacionPuestoEventual.puestoEventual.unidadOrganizacional
          .nombre
      } else {
        return '-'
      }
    }
    return '-'
  }

  static obtenerMesajeParticipate(participante: ParticipacionFlujo) {
    let mensaje = '-'
    switch (participante) {
      case ParticipacionFlujo.DE:
        mensaje = '-'
        break
      case ParticipacionFlujo.VIA:
        mensaje = Messages.SIN_VIA
        break
      case ParticipacionFlujo.PARA:
        mensaje = Messages.SIN_PARA
        break
      case ParticipacionFlujo.REVISOR:
        mensaje = Messages.SIN_REVISOR
        break
      case ParticipacionFlujo.RECURSOS_HUMANOS:
        mensaje = Messages.SIN_APROBADOR
        break
      default:
        mensaje = '-'
    }
    return mensaje
  }

  static obtenerDetalleSolicitudSalida(
    solicitudSalida: SolicitudSalida,
    periodos: Periodo[],
    feriados: string[]
  ) {
    const { arrayHorasDinamicas, fechaInicio, fechaFin, horaInicio, horaFin } =
      solicitudSalida

    if (arrayHorasDinamicas && arrayHorasDinamicas.length > 0) {
      return arrayHorasDinamicas
        .filter((detalle) => {
          const { fecha } = detalle
          const nuevoFecha = new Date(fecha)
          const fechaFormateada = nuevoFecha.toISOString().split('T')[0]
          return !feriados.includes(fechaFormateada.toString())
        })
        .map((detalle) => {
          let tiempoSolicitudSalida = ''
          const { fecha, horaInicio, horaFin } = detalle
          const { cantidadDias, cantidadHoras, cantidadMinutos } =
            DateService.obtenerTiempoDeSolictudSalida(
              horaInicio,
              horaFin,
              periodos
            )

          if (cantidadDias > 0) {
            tiempoSolicitudSalida =
              cantidadDias === 1
                ? `${cantidadDias} día`
                : `${cantidadDias} días`
          }
          if (cantidadHoras > 0) {
            tiempoSolicitudSalida =
              cantidadHoras === 1
                ? `${tiempoSolicitudSalida} ${cantidadHoras} hora`
                : `${tiempoSolicitudSalida} ${cantidadHoras} horas`
          }
          if (cantidadMinutos > 0) {
            tiempoSolicitudSalida =
              cantidadMinutos === 1
                ? `${tiempoSolicitudSalida} ${cantidadMinutos} minuto`
                : `${tiempoSolicitudSalida} ${cantidadMinutos} minutos`
          }

          return {
            fechaSolicitudSalida: DateService.obtenerFormatoDDMMYYYY(fecha),
            horaInicio,
            horaFin,
            tiempoSolicitado: tiempoSolicitudSalida,
          }
        })
    }

    if (fechaInicio !== fechaFin) {
      return DateService.obtenerDetallePermisoPorDias(
        fechaInicio,
        fechaFin,
        horaInicio,
        horaFin,
        periodos,
        feriados
      )
    }

    if (fechaInicio === fechaFin) {
      let tiempoSolicitudSalida = ''
      const { cantidadDias, cantidadHoras, cantidadMinutos } =
        DateService.obtenerTiempoDeSolictudSalida(horaInicio, horaFin, periodos)

      if (cantidadDias > 0) {
        tiempoSolicitudSalida =
          cantidadDias === 1 ? `${cantidadDias} día` : `${cantidadDias} días`
      }
      if (cantidadHoras > 0) {
        tiempoSolicitudSalida =
          cantidadHoras === 1
            ? `${tiempoSolicitudSalida} ${cantidadHoras} hora`
            : `${tiempoSolicitudSalida} ${cantidadHoras} horas`
      }
      if (cantidadMinutos > 0) {
        if (cantidadHoras > 0) {
          tiempoSolicitudSalida = `${tiempoSolicitudSalida} y `
        }
        tiempoSolicitudSalida =
          cantidadMinutos === 1
            ? `${tiempoSolicitudSalida} ${cantidadMinutos} minuto`
            : `${tiempoSolicitudSalida} ${cantidadMinutos} minutos`
      }

      return [
        {
          fechaSolicitudSalida: DateService.obtenerFormatoDDMMYYYY(fechaInicio),
          horaInicio,
          horaFin,
          tiempoSolicitado: tiempoSolicitudSalida,
        },
      ]
    }
    return []
  }

  static obtenerTiempoTotalSolicitudSalida(
    solicitudSalida: SolicitudSalida,
    periodos: Periodo[],
    feriados: string[]
  ) {
    const detalleSolicitud = this.obtenerTiempoDetalleSolicitudSalida(
      solicitudSalida,
      periodos,
      feriados
    )

    const { totalDias, totalHoras, totalMinutos } =
      DateService.obtenerTiempoTotalSolicitudSalidad(detalleSolicitud)
    const dias = totalDias > 1 ? 'días' : 'día'
    const horas = totalHoras > 1 ? 'horas' : 'hora'
    const minutos = totalMinutos > 1 ? 'minutos' : 'minuto'

    if (totalDias > 0 && totalHoras > 0 && totalMinutos > 0) {
      return `${totalDias} ${dias}, ${totalHoras} ${horas} y ${totalMinutos} ${minutos}`
    }
    if (totalDias > 0 && totalHoras > 0) {
      return `${totalDias} ${dias} y ${totalHoras} ${horas}`
    }
    if (totalDias > 0 && totalMinutos > 0) {
      return `${totalDias} ${dias} y ${totalMinutos} ${minutos}`
    }
    if (totalHoras > 0 && totalMinutos > 0) {
      return `${totalHoras} ${horas} y ${totalMinutos} ${minutos}`
    }
    if (totalDias > 0) {
      return `${totalDias} ${dias}`
    }
    if (totalHoras > 0) {
      return `${totalHoras} ${horas}`
    }
    if (totalMinutos > 0) {
      return `${totalMinutos} ${minutos}`
    }
    return '-'
  }

  static obtenerObservaciones(
    solicitudSalida: SolicitudSalida,
    detalle: any
  ): string {
    const { observacion, motivo } = solicitudSalida
    if (solicitudSalida.permiso.esOmision)
      return `${detalle[0].fechaSolicitudSalida} - ${detalle[0].horaInicio} a ${detalle[0].horaFin}`
    if (observacion) {
      if (solicitudSalida.permiso.esRespaldoSalida) {
        return observacion
      }
    }
    if (motivo) {
      return motivo
    }

    return Messages.SIN_OBSERVACION
  }

  static obtenerColumnaDetalleTotal(
    solicitudSalida: SolicitudSalida
  ): TipoNombreColumnaDetalle {
    if (this.esTipoOmision(solicitudSalida)) {
      return TipoNombreColumnaDetalle.observacion
    }
    return TipoNombreColumnaDetalle.horaDias
  }

  static esTipoOmision(solicitudSalida: SolicitudSalida): boolean {
    const esOmision =
      this.obtenerTipoPermiso(solicitudSalida) ===
      TipoPermisosNombreCompleto.OMISION
    return esOmision
  }

  static esTipoRespaldoSalida(solicitudSalida: SolicitudSalida): boolean {
    const esRespaldoSalida =
      this.obtenerTipoPermiso(solicitudSalida) ===
      TipoPermisosNombreCompleto.RESPALDO_SALIDA
    return esRespaldoSalida
  }

  static obtenerTiempoDetalleSolicitudSalida(
    solicitudSalida: SolicitudSalida,
    periodos: Periodo[],
    feriados: string[]
  ) {
    const { arrayHorasDinamicas, fechaInicio, fechaFin, horaInicio, horaFin } =
      solicitudSalida
    if (arrayHorasDinamicas && arrayHorasDinamicas.length > 0) {
      return arrayHorasDinamicas.map((detalle) => {
        const { fecha, horaInicio, horaFin } = detalle
        return {
          fechaSolicitudSalida: DateService.obtenerFormatoDDMMYYYY(fecha),
          horaInicio,
          horaFin,
          tiempoSolictado: DateService.obtenerTiempoDeSolictudSalida(
            horaInicio,
            horaFin,
            periodos
          ),
        }
      })
    }

    if (fechaInicio !== fechaFin) {
      return DateService.obtenerTiempoDetalleSolicitud(
        fechaInicio,
        fechaFin,
        horaInicio,
        horaFin,
        periodos,
        feriados
      )
    }

    return [
      {
        fechaSolicitudSalida: DateService.obtenerFormatoDDMMYYYY(fechaInicio),
        horaInicio,
        horaFin,
        tiempoSolictado: DateService.obtenerTiempoDeSolictudSalida(
          horaInicio,
          horaFin,
          periodos
        ),
      },
    ]
  }

  static obtenerDatoUsuarioRespladoSalida(usuario: any) {
    const nombreUsuario = usuario.nombreUsuario ?? '-'
    const nombreCompleto =
      usuario.persona.nombres +
      ' ' +
      usuario.persona.primerApellido +
      ' ' +
      usuario.persona.segundoApellido
    const nroDocumento = usuario.persona.nroDocumento ?? '-'
    const nroItem = usuario.asignacionPuesto[0]
      ? usuario.asignacionPuesto[0].nroItem
      : '-'
    let nombrePuesto = '-'
    let unidadOrganizacional = '-'
    if (usuario.asignacionPuesto[0]) {
      nombrePuesto = usuario.asignacionPuesto[0].puesto.nombre
    }
    if (usuario.asignacionPuestoEventual[0]) {
      nombrePuesto = usuario.asignacionPuestoEventual[0].puestoEventual.nombre
    }

    if (usuario.asignacionPuesto[0]) {
      unidadOrganizacional =
        usuario.asignacionPuesto[0].puesto.unidadOrganizacional.nombre
    }
    if (usuario.asignacionPuestoEventual[0]) {
      unidadOrganizacional =
        usuario.asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional
          .nombre
    }
    return {
      nombreUsuario,
      nombreCompleto,
      nroDocumento,
      nroItem,
      nombrePuesto,
      unidadOrganizacional,
    }
  }
}
