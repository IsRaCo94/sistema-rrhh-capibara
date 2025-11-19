import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Entidad } from '../entity'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { BaseRepository } from 'src/common/base/base-repository'
import { CrearEntidadDto, EditarEntidadDto } from '../dto'

@Injectable()
export class EntidadRepository extends BaseRepository<Entidad> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, Entidad)
  }

  async crear(
    datos: CrearEntidadDto,
    usuarioAuditoria: string,
    ubicacionImagen: string | null,
    transaction?: EntityManager
  ) {
    const datosGuardar: QueryDeepPartialEntity<Entidad> = new Entidad({
      nombre: datos.nombre,
      sigla: datos.sigla,
      codigoEntidad: datos.codigoEntidad,
      direccion: datos.direccion,
      telefono: datos.telefono,
      correoElectronico: datos.correoElectronico,
      nit: datos.nit,
      usuarioCreacion: usuarioAuditoria,
      codigoFuente: datos.codigoFuente,
      fuente: datos.fuente,
      codigoOrganismo: datos.codigoOrganismo,
      organismo: datos.organismo,
      logo: ubicacionImagen,
    })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async actualizar(
    id: string,
    datos: EditarEntidadDto,
    usuarioAuditoria: string,
    logo: string | null,
    transaccion?: EntityManager
  ) {
    const entidad: QueryDeepPartialEntity<Entidad> = new Entidad({
      ...datos,
      logo: logo,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, entidad, transaccion)
  }
  //TODO: Modificar en caso de que sea multientidad
  async buscarEntidad(transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(Entidad)
      : this.dataSource.getRepository(Entidad)

    return await repo
      .createQueryBuilder('entidad')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.codigoEntidad',
        'entidad.direccion',
        'entidad.telefono',
        'entidad.correoElectronico',
        'entidad.nit',
        'entidad.logo',
        'entidad.fechaCreacion',
        'entidad.fechaModificacion',
        'entidad.codigoFuente',
        'entidad.fuente',
        'entidad.codigoOrganismo',
        'entidad.organismo',
      ])
      .getOne()
  }
}
