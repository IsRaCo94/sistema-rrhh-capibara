import { LoggerService } from '../../core/logger/logger.service'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import {
  BaseEntity,
  DataSource,
  EntityManager,
  EntityTarget,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
  TreeRepository,
} from 'typeorm'

export class BaseRepository<E extends BaseEntity> {
  protected context = 'BASE'
  protected dataSource: DataSource
  protected entityTarget: EntityTarget<E>
  protected logger: LoggerService

  constructor(
    context: string,
    dataSource: DataSource,
    entityTarget: EntityTarget<E>
  ) {
    this.context = context
    this.dataSource = dataSource
    this.entityTarget = entityTarget
    this.logger = LoggerService.getInstance()
  }

  protected _obtenerRepo(transaction?: EntityManager): Repository<E> {
    const repo = transaction
      ? transaction.getRepository(this.entityTarget)
      : this.dataSource.getRepository(this.entityTarget)
    return repo
  }

  protected _obtenerTreeRepo(transaction?: EntityManager): TreeRepository<E> {
    const treeRepo = transaction
      ? transaction.getTreeRepository(this.entityTarget)
      : this.dataSource.getTreeRepository(this.entityTarget)
    return treeRepo
  }

  protected async _crearRegistro(
    datosCrear: QueryDeepPartialEntity<E>,
    transaction?: EntityManager
  ): Promise<{ id: string }> {
    const repo = this._obtenerRepo(transaction)
    const insertResult = await repo.insert(datosCrear)
    const idRegistro: string = insertResult.identifiers[0].id
    return { id: idRegistro }
  }

  protected async _buscarRegistro(
    consulta: FindOneOptions<E>,
    transaction?: EntityManager
  ): Promise<E | null> {
    const repo = this._obtenerRepo(transaction)
    return await repo.findOne(consulta)
  }

  protected async _actualizarRegistro(
    criterio: FindOptionsWhere<E>,
    datosActualizar: QueryDeepPartialEntity<E>,
    transaction?: EntityManager
  ): Promise<void> {
    const repo = this._obtenerRepo(transaction)
    await repo.update(criterio, datosActualizar)
  }

  protected async _eliminarRegistro(
    criterio: FindOptionsWhere<E>,
    transaction?: EntityManager
  ): Promise<void> {
    const repo = this._obtenerRepo(transaction)
    await repo.delete(criterio)
  }

  async runTransaction<E>(op: (entityManager: EntityManager) => Promise<E>) {
    return this.dataSource.transaction<E>(op)
  }
}
