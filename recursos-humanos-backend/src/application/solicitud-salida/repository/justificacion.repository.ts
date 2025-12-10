import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { Order, Status } from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Justificacion } from '../entities/justificacion.entity'
import {
  ActualizarJustificacionDto,
  CrearTipoJustificacionDto,
} from '../dto/crear-tipo-justificacion.dto'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { FiltrosJustificacionDto } from '../dto/flitro-justificaciones.dto'

@Injectable()
export class JustificacionRepository {
  constructor(private dataSource: DataSource) {}

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Justificacion)
      .createQueryBuilder('justificacion')
      .select([
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.descripcion',
        'justificacion.esDescontableRefrigerio',
        'justificacion.estado',
        'justificacion.sigla',
        'justificacion.esEditable',
      ])
      .orderBy('justificacion.nombre', Order.ASC)
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(justificacion.descripcion ILIKE :filtro or justificacion.nombre ILIKE :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }
  async obtenerPorId(id: string) {
    return await this.dataSource
      .getRepository(Justificacion)
      .createQueryBuilder('justificacion')
      .select([
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.descripcion',
        'justificacion.esDescontableRefrigerio',
        'justificacion.estado',
        'justificacion.sigla',
      ])
      .where({ id: id })
      .getOne()
  }

  async crear(
    tipoJustificacionDto: CrearTipoJustificacionDto,
    usuarioAuditoria: string
  ) {
    const justificacion = new Justificacion({
      ...tipoJustificacionDto,
      estado: Status.ACTIVE,
      usuarioCreacion: usuarioAuditoria,
    })

    return await this.dataSource
      .getRepository(Justificacion)
      .save(justificacion)
  }
  async actualizar(
    id: string,
    tipoJustificacionDto: Partial<ActualizarJustificacionDto>,
    usuarioAuditoria: string
  ) {
    const { ...restoDatos } = tipoJustificacionDto
    const justificacion: QueryDeepPartialEntity<Justificacion> =
      new Justificacion({
        ...restoDatos,
        usuarioModificacion: usuarioAuditoria,
      })
    return await this.dataSource
      .getRepository(Justificacion)
      .update(id, justificacion)
  }

  async obtenerUltimaIdJustificacion() {
    return await this.dataSource
      .getRepository(Justificacion)
      .createQueryBuilder('justificacion')
      .select(['justificacion.id'])
      .orderBy('id', Order.DESC)
      .getOne()
  }

  async listarTodos(filtroJustificaciones: FiltrosJustificacionDto) {
    const { tipoPermiso } = filtroJustificaciones
    return await this.dataSource
      .getRepository(Justificacion)
      .createQueryBuilder('justificacion')
      .leftJoin('justificacion.permisoJustificacion', 'permisoJustificacion')
      .leftJoin('permisoJustificacion.permiso', 'permiso')
      .select([
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.sigla',
        'justificacion.esEditable',
      ])
      .where('permiso.nombre = :tipoPermiso', { tipoPermiso })
      .getMany()
  }

  async obtenerJustificaciones() {
    return await this.dataSource
      .getRepository(Justificacion)
      .createQueryBuilder('justificacion')
      .leftJoin('justificacion.permisoJustificacion', 'permisoJustificacion')
      .leftJoin('permisoJustificacion.permiso', 'permiso')
      .select([
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.descripcion',
        'justificacion.esDescontableRefrigerio',
        'justificacion.estado',
        'justificacion.sigla',
      ])
      .where('justificacion.estado = :estado', { estado: Status.ACTIVE })
      .getMany()
  }
}
