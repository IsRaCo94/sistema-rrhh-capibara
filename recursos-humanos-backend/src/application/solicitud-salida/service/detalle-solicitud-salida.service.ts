import { Inject, Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { BaseService } from '../../../common/base/base-service'
import {
  DetalleConHorarios,
  DetallePermisoDto,
} from '../dto/detalle-permiso.dto'
import { DetalleSolicitudSalidaRepository } from '../repository/detalle-solicitud-salida.repository'
import {
  AusenciaAsistenciaType,
  TipoMarcacion,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { SolicitudSalida } from '../entities/solicitud-salida.entity'
import { horasHorarioTypeDto } from '../dto/permisos-horas.dto'

@Injectable()
export class DetalleSolicitudSalidaService extends BaseService {
  constructor(
    @Inject(DetalleSolicitudSalidaRepository)
    private detalleSolicitudSalidaRepository: DetalleSolicitudSalidaRepository
  ) {
    super()
  }

  async crear(
    detallePermiso: DetallePermisoDto,
    usuarioCreacion: string,
    transaction?: EntityManager
  ) {
    const resultado = await this.detalleSolicitudSalidaRepository.crear(
      detallePermiso,
      usuarioCreacion,
      transaction
    )
    return resultado
  }

  async actualizarDetallePermisos(
    permisos: SolicitudSalida[],
    permisosConHorarios: DetalleConHorarios[],
    horasHorario: horasHorarioTypeDto[] | undefined
  ) {
    for (const detalle of permisosConHorarios) {
      const actualizarRegistro = new DetallePermisoDto()
      actualizarRegistro.idSolicitudSalida = detalle.idPermiso
      actualizarRegistro.minutosDeAtraso = detalle.minutosDeAtraso
      actualizarRegistro.horaFinMarcado = detalle.horaEntradaMarcada
      actualizarRegistro.horaInicioMarcado = detalle.horaSalidaMarcada
      actualizarRegistro.marcacionFin = horasHorario
        ? horasHorario
            ?.map((a) => {
              return a.horaSalida === detalle.horaSalida
                ? TipoMarcacion.MARCACION_NO_REQUERIDA
                : detalle.horaSalidaMarcada === AusenciaAsistenciaType.NO_MARCO
                ? TipoMarcacion.OMISION_MARCADO
                : undefined
            })
            .find((item) => item !== undefined)
        : detalle.horaEntradaMarcada === AusenciaAsistenciaType.NO_MARCO
        ? TipoMarcacion.OMISION_MARCADO
        : TipoMarcacion.MARCACION_REQUERIDA
      actualizarRegistro.marcacionInicio = horasHorario
        ? horasHorario
            ?.map((a) => {
              return a.horaEntrada === detalle.horaEntrada
                ? TipoMarcacion.MARCACION_NO_REQUERIDA
                : detalle.horaSalidaMarcada === AusenciaAsistenciaType.NO_MARCO
                ? TipoMarcacion.OMISION_MARCADO
                : undefined
            })
            .find((item) => item !== undefined)
        : detalle.horaSalidaMarcada === AusenciaAsistenciaType.NO_MARCO
        ? TipoMarcacion.OMISION_MARCADO
        : TipoMarcacion.MARCACION_NO_REQUERIDA
      await this.detalleSolicitudSalidaRepository.actualizar(
        detalle.idPermiso,
        actualizarRegistro,
        USUARIO_SISTEMA
      )
    }
  }

  async obtenerPermisoEnHorario(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string,
    idUsuario: string
  ) {
    return await this.detalleSolicitudSalidaRepository.obtenerPermisoEnHorario(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      idUsuario
    )
  }

  async eliminarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await this.detalleSolicitudSalidaRepository.eliminarPorIdSolicitudSalida(
      idSolicitudSalida,
      transaction
    )
  }

  async obtenerDetalleSolicitudSalida(
    idSolicitudSalida: string,
    fecha: Date,
    horaInicio: string,
    horaFin: string,
    transaction?: EntityManager
  ) {
    return await this.detalleSolicitudSalidaRepository.obtenerDetalleIdSolicitudSalida(
      idSolicitudSalida,
      fecha,
      horaInicio,
      horaFin,
      transaction
    )
  }

  async obtenerDetalleSolicitudEnFecha(
    idUsuario: string[],
    fecha: string[],
    transaction?: EntityManager
  ) {
    const resultado =
      await this.detalleSolicitudSalidaRepository.obtenerDetalleSolicitudEnFecha(
        fecha,
        idUsuario,
        transaction
      )
    return resultado
  }

  async obtenerDetalleSolicitudPorFecha(
    idUsuario: string,
    fecha: string,
    transaction?: EntityManager
  ) {
    const resultado =
      await this.detalleSolicitudSalidaRepository.obtenerDetalleSolicitudPorFecha(
        idUsuario,
        fecha,
        transaction
      )
    return resultado
  }

  async inactivarDetalleSolicitudSalida(
    idDetalleSolicitudSalida: string,
    usuarioAuditoria: string
  ) {
    const inactivarDetalle =
      await this.detalleSolicitudSalidaRepository.inactivarDetalleSolicitudSalida(
        idDetalleSolicitudSalida,
        usuarioAuditoria
      )
    return inactivarDetalle
  }
}
