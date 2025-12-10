import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { RegionalSincronizadoDto } from '../dto/regional.dto'
import { Regional } from '../entity'
import { FiltrosRegionalDto } from '../dto/filtro-regional.dto'
import { Status } from '../../../common/constants'

@Injectable()
export class RegionalRepository {
  constructor(private dataSource: DataSource) {}

  async listar(idGestion: string, paginacionQueryDto: FiltrosRegionalDto) {
    const { limite, saltar, filtro, sigla, estado } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Regional)
      .createQueryBuilder('regional')
      .select([
        'regional.id',
        'regional.nombre',
        'regional.color',
        'regional.sigla',
        'regional.estado',
      ])
      .where('regional.idGestion = :idGestion', {
        idGestion,
      })
      .orderBy('regional.id', 'ASC')

    if (limite && saltar) {
      query.take(limite).skip(saltar)
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(regional.nombre) LIKE :filtro', {
            filtro: `%${filtro.toLocaleLowerCase()}%`,
          })
        })
      )
    }

    if (sigla) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(regional.sigla) LIKE :sigla', {
            sigla: `%${sigla.toLocaleLowerCase()}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('regional.estado = :estado', {
            estado: estado,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async obtenerRegionesPorGestion(idGestion: string) {
    const query = this.dataSource
      .getRepository(Regional)
      .createQueryBuilder('regional')
      .select([
        'regional.id',
        'regional.uuid',
        'regional.nombre',
        'regional.sigla',
        'regional.color',
        'regional.fechaCreacion',
        'regional.fechaModificacion',
        'regional.idGestion',
        'regional.estado',
      ])
      .where('regional.idGestion = :idGestion', { idGestion })

    return await query.getMany()
  }
  async crear(
    datos: RegionalSincronizadoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const region = new Regional({
      ...datos,
      usuarioCreacion: usuarioAuditoria,
    })
    const nuevaRegion = await (
      transaction?.getRepository(Regional) ??
      this.dataSource.getRepository(Regional)
    ).insert(region)

    return nuevaRegion.identifiers[0].id
  }
  /*
  async crear(
    datos: RegionalSincronizadoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const region = new Regional({
      ...datos,
      usuarioCreacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(Regional) ??
      this.dataSource.getRepository(Regional)
    ).insert(region)
  }
  */

  async actualizar(
    idRegional: string,
    nuevaRegion: Partial<RegionalSincronizadoDto>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Regional)
      : this.dataSource.getRepository(Regional)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...region } = nuevaRegion
    return await repo.update(idRegional, {
      ...region,
      usuarioCreacion: usuarioAuditoria,
    })
  }

  async inactivarEstado(
    idEntidad: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Regional)
      : this.dataSource.getRepository(Regional)

    return await repo.update(idEntidad, {
      usuarioModificacion: usuarioAuditoria,
      estado: Status.INACTIVE,
    })
  }

  async insertarRegiones(
    regionales: RegionalSincronizadoDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Regional)
      : this.dataSource.getRepository(Regional)
    /*
    const datosAGuardar = regionales.map((region) => {
      return new Regional({
        ...region,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
    })
    await repo.insert(datosAGuardar)
    */
    const idsDiccionario = {}
    for (const region of regionales) {
      const nuevaRegion = new Regional({
        ...region,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
      const res = await repo.insert(nuevaRegion)
      idsDiccionario[region.id] = res.identifiers[0].id
    }
    return idsDiccionario
  }
}
