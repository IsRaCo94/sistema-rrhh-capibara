import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { DetallePermisoDto } from '../dto/detalle-permiso.dto'
import { DetalleSolicitudSalida } from '../entities/detalle-solicitud-salida.entity'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { EstadoSolicitudSalida, Status } from '../../../common/constants'

@Injectable()
export class DetalleSolicitudSalidaRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    detallePermiso: DetallePermisoDto,
    usuarioCreacion: string,
    transaction?: EntityManager
  ) {
    const nuevoDetallePermiso = new DetalleSolicitudSalida({
      ...detallePermiso,
      usuarioCreacion,
    })
    return await (
      transaction?.getRepository(DetalleSolicitudSalida) ??
      this.dataSource.getRepository(DetalleSolicitudSalida)
    ).save(nuevoDetallePermiso)
  }

  async actualizar(
    id: string,
    detallePermiso: DetallePermisoDto,
    usuarioAuditoria: string
  ) {
    const {
      minutosDeAtraso,
      horaFinMarcado,
      horaInicioMarcado,
      marcacionFin,
      marcacionInicio,
    } = detallePermiso

    const datosActualizar: QueryDeepPartialEntity<DetalleSolicitudSalida> =
      new DetalleSolicitudSalida({
        minutosDeAtraso,
        horaFinMarcado,
        horaInicioMarcado,
        marcacionFin,
        marcacionInicio,
        usuarioModificacion: usuarioAuditoria,
      })
    await this.dataSource
      .getRepository(DetalleSolicitudSalida)
      .update({ id: id }, datosActualizar)
  }

  async obtenerPermisoEnHorario(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string,
    idUsuario: string
  ) {
    const query = this.dataSource
      .getRepository(DetalleSolicitudSalida)
      .createQueryBuilder('detalleSolicitudSalida')
      .leftJoin('detalleSolicitudSalida.solicitudSalida', 'solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .where(
        'detalleSolicitudSalida.fechaSolicitudSalida BETWEEN :fechaInicio AND :fechaFin',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere(
        '((detalleSolicitudSalida.horaInicio <= :horaInicio AND detalleSolicitudSalida.horaFin >= :horaInicio) OR' +
          '(detalleSolicitudSalida.horaInicio <= :horaFin AND detalleSolicitudSalida.horaFin >= :horaFin) OR ' +
          '(detalleSolicitudSalida.horaInicio >= :horaInicio AND detalleSolicitudSalida.horaFin <= :horaFin))',
        { horaInicio, horaFin }
      )
      .andWhere('detalleSolicitudSalida.estado like :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('usuario.id = :idUsuario', { idUsuario })

    return await query.getMany()
  }

  async eliminarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(DetalleSolicitudSalida) ??
      this.dataSource.getRepository(DetalleSolicitudSalida)
    ).delete({ idSolicitudSalida })
  }

  async obtenerDetalleIdSolicitudSalida(
    idSolicitudSalida: string,
    fechaSolicitud: Date,
    horaInicio: string,
    horaFin: string,
    transaction?: EntityManager
  ) {
    const repostory = transaction ?? this.dataSource
    const query = repostory
      .getRepository(DetalleSolicitudSalida)
      .createQueryBuilder('detalleSolicitudSalida')
      .select([
        'detalleSolicitudSalida.id',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'detalleSolicitudSalida.horaInicio',
        'detalleSolicitudSalida.horaFin',
      ])
      .where('detalleSolicitudSalida.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida,
      })
      .andWhere(
        'detalleSolicitudSalida.fechaSolicitudSalida = :fechaSolicitud',
        {
          fechaSolicitud,
        }
      )
      .andWhere('detalleSolicitudSalida.horaInicio = :horaInicio', {
        horaInicio,
      })
      .andWhere('detalleSolicitudSalida.horaFin = :horaFin', {
        horaFin,
      })
    return await query.getOne()
  }

  async obtenerDetalleSolicitudEnFecha(
    fecha: string[],
    idUsuario: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(DetalleSolicitudSalida)
      .createQueryBuilder('detalleSolicitudSalida')
      .leftJoin('detalleSolicitudSalida.solicitudSalida', 'solicitudSalida')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida',
        'justificacion',
        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'detalleSolicitudSalida.id',
        'detalleSolicitudSalida.horaInicio',
        'detalleSolicitudSalida.horaFin',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'usuarioSolicitudSalida',
      ])
      .where('detalleSolicitudSalida.fechaSolicitudSalida in (:...fecha)', {
        fecha,
      })
      .andWhere('solicitudSalida.estado like :estado', {
        estado: EstadoSolicitudSalida.CUMPLE,
      })
      .andWhere('usuarioSolicitudSalida.idUsuario in (:...idUsuario)', {
        idUsuario,
      })

    return await query.getMany()
  }

  async obtenerDetalleSolicitudPorFecha(
    idUsuario: string,
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource

    const query = repository
      .getRepository(DetalleSolicitudSalida)
      .createQueryBuilder('detalleSolicitudSalida')
      .leftJoin('detalleSolicitudSalida.solicitudSalida', 'solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select([
        'solicitudSalida',
        'detalleSolicitudSalida.id',
        'detalleSolicitudSalida.horaInicio',
        'detalleSolicitudSalida.horaFin',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'usuarioSolicitudSalida.id',
      ])
      .where('detalleSolicitudSalida.fechaSolicitudSalida = :fecha', { fecha })
      .andWhere('solicitudSalida.estado like :EstadoSolicitudSalida', {
        EstadoSolicitudSalida: EstadoSolicitudSalida.CUMPLE,
      })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })

    return await query.getMany()
  }

  async inactivarDetalleSolicitudSalida(
    idDetalleSolicitudSalida: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository =
      transaction?.getRepository(DetalleSolicitudSalida) ??
      this.dataSource.getRepository(DetalleSolicitudSalida)

    return await repository.update(
      { id: idDetalleSolicitudSalida },
      { estado: Status.INACTIVE, usuarioModificacion: usuarioAuditoria }
    )
  }
}
