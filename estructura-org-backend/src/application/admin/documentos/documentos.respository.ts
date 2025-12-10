import { Injectable } from '@nestjs/common'

import { DataSource, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Documento } from './entity/documento.entity'
import { Status } from 'src/common/constants'
@Injectable()
export class DocumentoRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    documento: Partial<Documento>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nuevoDocumento = new Documento(documento)
    nuevoDocumento.usuarioCreacion = usuarioAuditoria
    const repository = transaction
      ? transaction.getRepository(Documento)
      : this.dataSource.getRepository(Documento)
    return await repository.save(nuevoDocumento)
  }

  async actualizar(
    id: string,
    documento: Partial<Documento>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nuevoDocumento: QueryDeepPartialEntity<Documento> = new Documento({
      ...documento,
      usuarioModificacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(Documento) ??
      this.dataSource.getRepository(Documento)
    ).update(id, nuevoDocumento)
  }

  async obtenerPorUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idUsuario = :idUsuario', { idUsuario })
      .andWhere('documento.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerPorNombre(nombre: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.nombre = :nombre', { nombre })
      .getOne()
  }

  async eliminar(idDocumento: string, transaction?: EntityManager) {
    const eliminar = transaction
      ? transaction.getRepository(Documento).delete(idDocumento)
      : this.dataSource.getRepository(Documento).delete(idDocumento)
    return await eliminar
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where({ id: id })
      .getOne()
  }
}
