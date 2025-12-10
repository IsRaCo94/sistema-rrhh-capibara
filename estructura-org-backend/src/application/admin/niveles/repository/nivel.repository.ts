import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { BaseRepository } from 'src/common/base/base-repository'
import { CrearNivelDto, ActualizarNivelDto } from '../dto'
import { Nivel } from '../entities/nivel.entity'
import { FiltrosNivelDto } from '../dto/filtro-nivel.dto'
import { TextService } from 'src/common/lib/text.service'
import { Order } from 'src/common/constants'

@Injectable()
export class NivelRepository extends BaseRepository<Nivel> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, Nivel)
  }

  async buscarPorIdYGestion(id: string, idGestion?: string) {
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('nivel')
      .leftJoinAndSelect('nivel.gestion', 'gestion')
      .where({ id: id })

    if (idGestion) {
      query.andWhere('nivel.idGestion = :idGestion', { idGestion })
    }
    return await query.getOne()
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosNivelDto) {
    const { limite, saltar, filtro, orden, sentido, estado } =
      paginacionQueryDto
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('nivel')
      .select(['nivel.id', 'nivel.nombre', 'nivel.grado', 'nivel.estado'])
      .where('nivel.idGestion = :idGestion', {
        idGestion,
      })

    if (limite && saltar) {
      query.take(limite).skip(saltar)
    }

    switch (orden) {
      case 'nombre':
        query.addOrderBy('nivel.nombre', sentido)
        break
      case 'grado':
        query.addOrderBy('nivel.grado', sentido)
        break
      case 'estado':
        query.addOrderBy('nivel.estado', sentido)
        break
      default:
        query.orderBy('nivel.grado', Order.ASC)
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(nivel.nombre) LIKE :filtro', {
            filtro: `%${filtro.toLocaleLowerCase()}%`,
          })
        })
      )
    }
    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('nivel.estado = :estado', {
            estado: estado,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async crear(
    datos: CrearNivelDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datosGuardar: QueryDeepPartialEntity<Nivel> = new Nivel({
      nombre: datos.nombre,
      grado: datos.grado,
      idGestion: idGestion,
      usuarioCreacion: usuarioAuditoria,
      uuid: TextService.generateUuid(),
    })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async actualizar(
    id: string,
    datos: ActualizarNivelDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nivel: QueryDeepPartialEntity<Nivel> = new Nivel({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, nivel, transaction)
  }

  async actualizarEstado(
    id: string,
    datos: { estado: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nivel: QueryDeepPartialEntity<Nivel> = new Nivel({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, nivel, transaction)
  }

  async obtenerNivelesPorIdGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('niveles')
      .select([
        'niveles.nombre',
        'niveles.grado',
        'niveles.id',
        'niveles.uuid',
        'niveles.fechaCreacion',
        'niveles.fechaModificacion',
        'niveles.estado',
        'niveles.idGestion',
      ])
      .where('niveles.idGestion = :idGestion', { idGestion })
      .getMany()
  }

  async insertarMuchos(
    niveles: Nivel[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)

    const nivelesGuardar = niveles.map(
      (nivel) =>
        new Nivel({
          nombre: nivel.nombre,
          grado: nivel.grado,
          usuarioCreacion: usuarioAuditoria,
          idGestion,
          uuid: TextService.generateUuid(),
        })
    )
    return await repo.insert(nivelesGuardar)
  }

  async obtenerNivelesPorGrado(grado: number, idGestion: string) {
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('niveles')
      .select([
        'niveles.nombre',
        'niveles.grado',
        'niveles.id',
        'niveles.uuid',
        'niveles.fechaCreacion',
        'niveles.fechaModificacion',
        'niveles.estado',
        'niveles.idGestion',
      ])
      .where('niveles.grado = :grado', { grado })
      .andWhere('niveles.idGestion = :idGestion', { idGestion })
    return await query.getOne()
  }
}
