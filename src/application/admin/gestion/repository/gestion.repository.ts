import { Injectable } from '@nestjs/common'
import { BaseRepository } from 'src/common/base/base-repository'
import { Gestion } from '../entity'
import { Brackets, DataSource, EntityManager, Not } from 'typeorm'
import { FiltroGestionDto } from '../dto/filtro-gestion.dto'
import { CrearGestionDto } from '../dto/crear-gestion.dto'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { GestionEstado } from '../constant'

@Injectable()
export class GestionRepository extends BaseRepository<Gestion> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, Gestion)
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select([
        'gestion.id',
        'gestion.periodo',
        'gestion.estado',
        'gestion.tipo',
      ])
      .where({ id })
      .getOne()
  }

  async buscarPorIdConRegionales(id: string) {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .leftJoinAndSelect('gestion.regionales', 'regional')
      .where({ id: id })
      .getOne()
  }

  async listar(paginacionQueryDto: FiltroGestionDto) {
    const { limite, saltar, filtro } = paginacionQueryDto

    const query = this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select(['gestion.periodo'])
      .groupBy('gestion.periodo')
      .orderBy('gestion.periodo', 'DESC')
    if (limite || saltar) {
      query.skip(saltar).take(limite)
    }
    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(gestion.periodo) LIKE :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    return await query.getRawMany()
  }
  //TODO: Borrar
  async obtenerVersionPorPeriodo(periodo: string) {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select([
        'gestion.id',
        'gestion.version',
        'gestion.estado',
        'gestion.tipo',
      ])
      .where('gestion.periodo = :periodo', { periodo: periodo })
      .orderBy('gestion.version', 'DESC')
      .getMany()
  }

  async obtenerGestionActiva(): Promise<Gestion | null> {
    return await this.dbObtenerRepo()
      .createQueryBuilder('gestion')
      .select([
        'gestion.id',
        'gestion.periodo',
        'gestion.version',
        'gestion.tipo',
      ])
      .where('gestion.estado = :estado', { estado: GestionEstado.ACTIVO })
      .getOne()
  }

  async crear(
    crearGesionDto: CrearGestionDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const { periodo } = crearGesionDto
    const version = await this.calcularUltimaVersion(periodo)
    const datosGuardar: QueryDeepPartialEntity<Gestion> = new Gestion({
      version: version,
      periodo: periodo,
      tipo: crearGesionDto.tipo,
      usuarioCreacion: usuarioAuditoria,
    })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async calcularUltimaVersion(periodo: string): Promise<number> {
    const resultadoPeriodo = await this.obtenerUltimaVersionPorPeriodo(periodo)
    const DEFAULT_VERSION = 1
    if (resultadoPeriodo?.version > 0) return resultadoPeriodo.version + 1
    return DEFAULT_VERSION
  }

  async obtenerUltimaVersionPorPeriodo(periodo: string) {
    try {
      return await this.dataSource
        .getRepository(Gestion)
        .createQueryBuilder('variante')
        .select('MAX(variante.version)', 'version')
        .where('variante.periodo = :periodo', {
          periodo: periodo,
        })
        .getRawOne()
    } catch (error) {
      throw new Error(error)
    }
  }

  async actualizarEstado(
    id: string,
    datos: { estado: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const gestion: QueryDeepPartialEntity<Gestion> = new Gestion({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, gestion, transaction)
  }

  async desactivarGestionesAnteriores(
    ultimoIdGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datos: QueryDeepPartialEntity<Gestion> = {
      estado: GestionEstado.INACTIVO,
      usuarioModificacion: usuarioAuditoria,
    }
    return await this.dbActualizarRegistro(
      { id: Not(ultimoIdGestion) },
      datos,
      transaction
    )
  }
  //TODO: Borrar
  async totalPeriodos() {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select('COUNT(DISTINCT gestion.periodo)', 'total')
      .getRawOne()
  }
}
