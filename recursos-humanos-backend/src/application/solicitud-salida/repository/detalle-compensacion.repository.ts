import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import {
  ActualizarDetalleCompensacionDto,
  DetalleCompensacionDto,
} from '../dto/detalle-compensacion.dto'
import { DetalleCompensacion } from '../entities/detalle-compensacion.entity'
import { EstadoSolicitudSalida } from '../../../common/constants'

@Injectable()
export class DetalleCompensacionRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    detalleCompensacion: DetalleCompensacionDto,
    usuarioCreacion: string,
    transaction?: EntityManager
  ) {
    const nuevoDetallePermiso = new DetalleCompensacion({
      ...detalleCompensacion,
      usuarioCreacion,
    })
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(DetalleCompensacion)
      .save(nuevoDetallePermiso)
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerCompensacionEnHorario(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string,
    idUsuario: string,
    menosEstosIds?: string[]
  ) {
    const query = this.dataSource
      .getRepository(DetalleCompensacion)
      .createQueryBuilder('detalleCompensacion')
      .leftJoin('detalleCompensacion.solicitudSalida', 'solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .where(
        'detalleCompensacion.fechaCompensacion BETWEEN :fechaInicio AND :fechaFin',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere(
        '((detalleCompensacion.horaInicio <= :horaInicio AND detalleCompensacion.horaFin >= :horaInicio) OR' +
          '(detalleCompensacion.horaInicio <= :horaFin AND detalleCompensacion.horaFin >= :horaFin) OR ' +
          '(detalleCompensacion.horaInicio >= :horaInicio AND detalleCompensacion.horaFin <= :horaFin))',
        { horaInicio, horaFin }
      )
      .andWhere('solicitudSalida.estado NOT IN (:...estados)', {
        estados: [
          EstadoSolicitudSalida.ELIMINADO,
          EstadoSolicitudSalida.ANULADO,
        ],
      })
      .andWhere('usuario.id = :idUsuario', { idUsuario })
    if (menosEstosIds && menosEstosIds.length > 0) {
      query.andWhere('solicitudSalida.id not in (:...menosEstosIds)', {
        menosEstosIds: menosEstosIds,
      })
    }

    return await query.getMany()
  }

  async obtenerCompensacionEnFecha(
    fecha: string[],
    idUsuario: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(DetalleCompensacion)
      .createQueryBuilder('detalleCompensacion')
      .leftJoin('detalleCompensacion.solicitudSalida', 'solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida',
        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'detalleCompensacion.id',
        'detalleCompensacion.horaInicio',
        'detalleCompensacion.horaFin',
        'detalleCompensacion.fechaCompensacion',
        'usuarioSolicitudSalida',
      ])
      .where('detalleCompensacion.fechaCompensacion in (:...fecha)', { fecha })
      .andWhere('solicitudSalida.estado like :estado', {
        estado: EstadoSolicitudSalida.CUMPLE,
      })
      .andWhere('usuarioSolicitudSalida.idUsuario in (:...idUsuario)', {
        idUsuario,
      })

    return await query.getMany()
  }

  async usuarioConCompensacion(
    idUsuario: string,
    fechaCompensacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = await repository
      .getRepository(DetalleCompensacion)
      .createQueryBuilder('detalles_compensaciones')
      .leftJoinAndSelect('detalles_compensaciones.compensacion', 'compensacion')
      .leftJoinAndSelect('compensacion.solicitudSalida', 'solicitudSalida')
      .leftJoinAndSelect(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoinAndSelect('usuarioSolicitudSalida.usuario', 'usuario')
      .select([
        'detalles_compensaciones.id',
        'detalles_compensaciones.horaInicio',
        'detalles_compensaciones.horaFin',
      ])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere(
        'detalles_compensaciones.fechaCompensacion = :fechaCompensacion',
        { fechaCompensacion }
      )
      .getOne()
    return query
  }

  async actualizarDetallesCompensacion(
    id: string,
    detalleCompensacion: ActualizarDetalleCompensacionDto,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository.getRepository(DetalleCompensacion).update(
      { id: id },
      new DetalleCompensacion({
        ...detalleCompensacion,
      })
    )
  }

  async obtenerCompensacionesEnRango(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    const repository = this.dataSource
    const query = repository
      .getRepository(DetalleCompensacion)
      .createQueryBuilder('detalleCompensacion')
      .leftJoin('detalleCompensacion.solicitudSalida', 'solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida',
        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'detalleCompensacion.id',
        'detalleCompensacion.horaInicio',
        'detalleCompensacion.horaFin',
        'detalleCompensacion.fechaCompensacion',
        'detalleCompensacion.horasACompensar',
        'detalleCompensacion.horasCompensadas',
      ])
      .where(
        'detalleCompensacion.fechaCompensacion >=:fechaInicio and detalleCompensacion.fechaCompensacion <=:fechaFin',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere('solicitudSalida.estado like :estado', {
        estado: EstadoSolicitudSalida.CUMPLE,
      })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
    return await query.getMany()
  }

  async obtenerDetalleCompensacion(
    idSolicitudSalida: string,
    fechaCompensacion: string,
    horaInicio: string,
    horaFin: string,
    transaction?: EntityManager
  ) {
    const repostory = transaction ?? this.dataSource
    const query = repostory
      .getRepository(DetalleCompensacion)
      .createQueryBuilder('detalleCompensacion')
      .select([
        'detalleCompensacion.id',
        'detalleCompensacion.fechaCompensacion',
        'detalleCompensacion.horaInicio',
        'detalleCompensacion.horaFin',
      ])
      .where('detalleCompensacion.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida,
      })
      .andWhere('detalleCompensacion.fechaCompensacion = :fechaCompensacion', {
        fechaCompensacion,
      })
      .andWhere('detalleCompensacion.horaInicio = :horaInicio', {
        horaInicio,
      })
      .andWhere('detalleCompensacion.horaFin = :horaFin', {
        horaFin,
      })
    return await query.getOne()
  }
}
