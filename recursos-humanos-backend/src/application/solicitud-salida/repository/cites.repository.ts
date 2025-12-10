import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import {
  Order,
  Status,
  TiposSolicitudesSalida,
} from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Cites } from '../entities/cites.entity'
import { ActualizarCitesDto, CrearCitesDto } from '../dto/crear-cites.dto'

@Injectable()
export class CitesRepository {
  constructor(private dataSource: DataSource) {}

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Cites)
      .createQueryBuilder('cites')
      .select(['cites.id', 'cites.cite', 'cites.tipo', 'cites.gestion'])
      .orderBy('cites.cite', Order.ASC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async obtenerPorId(id: string) {
    return await this.dataSource
      .getRepository(Cites)
      .createQueryBuilder('cites')
      .select(['cites.id', 'cites.cite', 'cites.tipo', 'cites.gestion'])
      .where({ id: id })
      .getOne()
  }

  async obtenerCiteGestion(gestion: number, tipo: TiposSolicitudesSalida) {
    return await this.dataSource
      .getRepository(Cites)
      .createQueryBuilder('cites')
      .select(['cites.id', 'cites.cite', 'cites.tipo', 'cites.gestion'])
      .where('cites.gestion = :gestion', { gestion })
      .andWhere('cites.tipo = :tipo', { tipo })
      .getMany()
  }

  async obtenerPorCite(cite: string) {
    return await this.dataSource
      .getRepository(Cites)
      .createQueryBuilder('cites')
      .select(['cites.id', 'cites.cite', 'cites.tipo', 'cites.gestion'])
      .where('cites.cite = :cite', { cite })
      .getOne()
  }
  async obtenerPorTipoUltmaSecuencia(tipo: TiposSolicitudesSalida) {
    return await this.dataSource
      .getRepository(Cites)
      .createQueryBuilder('cites')
      .select(['cites.id', 'cites.cite', 'cites.tipo', 'cites.gestion'])
      .where({ tipo: tipo })
      .orderBy('id', Order.DESC)
      .getOne()
  }

  async crear(
    citeDto: CrearCitesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const cite = new Cites({
      ...citeDto,
      estado: Status.ACTIVE,
      usuarioCreacion: usuarioAuditoria,
    })

    return await (
      transaccion?.getRepository(Cites) ?? this.dataSource.getRepository(Cites)
    ).save(cite)
  }

  async actualizar(
    id: string,
    citeDto: Partial<ActualizarCitesDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const cite = new Cites({
      ...citeDto,
      usuarioModificacion: usuarioAuditoria,
    })
    return await (
      transaccion?.getRepository(Cites) ?? this.dataSource.getRepository(Cites)
    ).update(id, cite)
  }

  async obtenerSecuenciaSolicitudSalida(transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    const secuencia = await repository.query(
      `SELECT nextval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ss_seq')`
    )
    return secuencia[0].nextval
  }

  async obtenerSecuenciaSolicitudSalidaModificada(transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    const secuencia = await repository.query(
      `SELECT nextval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ssm_seq')`
    )
    return secuencia[0].nextval
  }

  async obtenerSecuenciaOmision() {
    const secuencia = await this.dataSource.query(
      `SELECT nextval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_om_seq')`
    )
    return secuencia[0].nextval
  }

  async restablecerSecuenciaOmision() {
    const secuencia = await this.dataSource.query(
      `SELECT setval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_om_seq',1)`
    )
    return secuencia[0].setval
  }

  async restablecerSecuenciaSolicitudSalidaModificada(
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const secuencia = await repository.query(
      `SELECT setval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ssm_seq',1)`
    )
    return secuencia[0].setval
  }

  async restablecerSecuenciaSolicitudSalida(transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    const secuencia = await repository.query(
      `SELECT setval('${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ss_seq',1)`
    )
    return secuencia[0].setval
  }
}
