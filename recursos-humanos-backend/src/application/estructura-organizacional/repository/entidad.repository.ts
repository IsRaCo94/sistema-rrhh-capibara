import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { EntidadDto } from '../dto/entidad.dto'
import { Entidad, EntidadEstado } from '../entity'

@Injectable()
export class EntidadRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerEntidadActual() {
    return await this.dataSource.getRepository(Entidad).findOne({
      where: { estado: EntidadEstado.ACTIVO },
    })
  }

  async listarEntidades() {
    return await this.dataSource
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoin('entidad.documento', 'documento')
      .select([
        'entidad',
        'documento.id',
        'documento.idEntidad',
        'documento.nombre',
        'documento.nombrePublico',
        'documento.tipo',
      ])
      .where('entidad.estado = :estado', { estado: EntidadEstado.ACTIVO })
      .getMany()
  }

  async insertarEntidad(
    entidadNueva: EntidadDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const repo = transaccion
      ? transaccion.getRepository(Entidad)
      : this.dataSource.getRepository(Entidad)

    const datosEntidad = new Entidad({
      nombre: entidadNueva.nombre,
      sigla: entidadNueva.sigla,
      codigoEntidad: entidadNueva.codigoEntidad,
      direccion: entidadNueva.direccion,
      telefono: entidadNueva.telefono,
      correoElectronico: entidadNueva.correoElectronico,
      nit: entidadNueva.nit,
      codigoFuente: entidadNueva.codigoFuente,
      fuente: entidadNueva.fuente,
      codigoOrganismo: entidadNueva.codigoOrganismo,
      organismo: entidadNueva.organismo,
      logo: entidadNueva.logo,
      usuarioCreacion: usuarioAuditoria,
    })

    return await repo.save(datosEntidad)
  }

  async actualizarEntidad(
    id: string,
    dataosEntidad: Partial<EntidadDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const repo = transaccion
      ? transaccion.getRepository(Entidad)
      : this.dataSource.getRepository(Entidad)

    return await repo.update(id, {
      ...dataosEntidad,
      usuarioModificacion: usuarioAuditoria,
    })
  }

  runTransaction<E>(op: (entityManager: EntityManager) => Promise<E>) {
    return this.dataSource.transaction<E>(op)
  }
}
