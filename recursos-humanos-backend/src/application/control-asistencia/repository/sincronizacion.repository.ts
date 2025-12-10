import { DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'
import { Sincronizacion } from '../entity/sincronizacion.entity'
@Injectable()
export class SincronizacionRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorTipo(tipo: string) {
    return await this.dataSource
      .getRepository(Sincronizacion)
      .createQueryBuilder('sincronizacion')
      .where({ tipo: tipo })
      .getOne()
  }

  async crear(
    tipo: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const sincronizacion = new Sincronizacion()
    sincronizacion.tipo = tipo
    sincronizacion.usuarioCreacion = usuarioAuditoria
    return await repository.getRepository(Sincronizacion).save(sincronizacion)
  }

  async actualizar(
    idSincronizacion: string,
    estado: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const sincronizacion = new Sincronizacion()
    sincronizacion.estado = estado
    sincronizacion.usuarioModificacion = usuarioAuditoria
    return await repository
      .getRepository(Sincronizacion)
      .update(idSincronizacion, sincronizacion)
  }
}
