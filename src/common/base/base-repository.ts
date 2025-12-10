import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import {
  BaseEntity,
  Brackets,
  DataSource,
  DeepPartial,
  EntityManager,
  EntityTarget,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
  SelectQueryBuilder,
  TreeRepository,
} from 'typeorm'
import { LoggerService } from '../../core/logger'

export class BaseRepository<E extends BaseEntity> {
  protected dataSource: DataSource
  protected entityTarget: EntityTarget<E>
  protected logger: LoggerService

  constructor(dataSource: DataSource, entityTarget: EntityTarget<E>) {
    this.dataSource = dataSource
    this.entityTarget = entityTarget
    this.logger = LoggerService.getInstance()
  }

  protected dbObtenerRepo(transaction?: EntityManager): Repository<E> {
    const repo = transaction
      ? transaction.getRepository(this.entityTarget)
      : this.dataSource.getRepository(this.entityTarget)
    return repo
  }

  protected dbTreeObtenerRepo(transaction?: EntityManager): TreeRepository<E> {
    const treeRepo = transaction
      ? transaction.getTreeRepository(this.entityTarget)
      : this.dataSource.getTreeRepository(this.entityTarget)
    return treeRepo
  }

  protected async dbCrearRegistro(
    datosCrear: QueryDeepPartialEntity<E>,
    transaction?: EntityManager
  ): Promise<{ id: string }> {
    const repo = this.dbObtenerRepo(transaction)
    const insertResult = await repo.insert(datosCrear)
    const idRegistro: string = insertResult.identifiers[0].id
    return { id: idRegistro }
  }

  protected async dbTreeCrearRegistro(
    datosCrear: DeepPartial<E>,
    transaction?: EntityManager
  ): Promise<{ id: string }> {
    const repo = this.dbTreeObtenerRepo(transaction)
    const insertResult = await repo.save(datosCrear)
    // eslint-disable-next-line
    // @ts-ignore
    const idRegistro: string = insertResult.id
    return { id: idRegistro }
  }

  protected async dbBuscarRegistro(
    consulta: FindOneOptions<E>,
    transaction?: EntityManager
  ): Promise<E | null> {
    const repo = this.dbObtenerRepo(transaction)
    return await repo.findOne(consulta)
  }

  protected async dbActualizarRegistro(
    criterio: FindOptionsWhere<E>,
    datosActualizar: QueryDeepPartialEntity<E>,
    transaction?: EntityManager
  ): Promise<void> {
    const repo = this.dbObtenerRepo(transaction)
    await repo.update(criterio, datosActualizar)
  }

  protected async dbTreeActualizarRegistro(
    criterio: FindOptionsWhere<E>,
    datosActualizar: QueryDeepPartialEntity<E>,
    transaction?: EntityManager
  ): Promise<void> {
    const repo = this.dbTreeObtenerRepo(transaction)
    await repo.update(criterio, datosActualizar)
  }

  protected async dbEliminarRegistro(
    criterio: FindOptionsWhere<E>,
    transaction?: EntityManager
  ): Promise<void> {
    const repo = this.dbObtenerRepo(transaction)
    await repo.delete(criterio)
  }

  protected whereUnaccent(
    query: SelectQueryBuilder<E>,
    campo: string,
    filtro: string,
    alias: string
  ): SelectQueryBuilder<E> {
    return query.andWhere(
      new Brackets((qb) => {
        qb.orWhere(`UNACCENT(${campo}) ilike UNACCENT(:${alias})`, {
          [alias]: `%${filtro}%`,
        })
        qb.orWhere(
          `to_tsvector('spanish', UNACCENT(${campo})) @@ plainto_tsquery('spanish', UNACCENT(:${alias}))`,
          {
            [alias]: `%${filtro}%`,
          }
        )
      })
    )
  }

  runTransaction<E>(op: (entityManager: EntityManager) => Promise<E>) {
    return this.dataSource.transaction<E>(op)
  }
}
