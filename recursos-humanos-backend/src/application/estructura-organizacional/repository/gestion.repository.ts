import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager, Not } from 'typeorm'
import { GestionDto } from '../dto/gestion.dto'
import { Gestion, GestionEstado } from '../entity'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { FiltroGestionDto } from '../dto/filtro-gestion.dto'
import { Status, TiposDocumento } from '../../../common/constants'
import { Documento } from '../../../application/solicitud-salida/entities/documento.entity'
@Injectable()
export class GestionRepository {
  constructor(private dataSource: DataSource) {}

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

  async insertar(
    gestion: GestionDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ): Promise<{ id: string }> {
    const repo = transaction
      ? transaction.getRepository(Gestion)
      : this.dataSource.getRepository(Gestion)

    const datosAGuardar: QueryDeepPartialEntity<Gestion> = new Gestion({
      ...gestion,
      usuarioCreacion: usuarioAuditoria,
    })

    const insertResult = await repo.insert(datosAGuardar)

    return { id: insertResult.identifiers[0].id }
  }

  async obtenerGestionActiva(transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(Gestion)
      : this.dataSource.getRepository(Gestion)

    return await repo.findOne({
      where: { estado: GestionEstado.ACTIVO },
    })
  }

  async obtenerPorId(id: string, transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(Gestion)
      : this.dataSource.getRepository(Gestion)

    return await repo.findOne({
      where: { id },
    })
  }

  runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async inactivarGestionesAnteriores(
    idGestionActual: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Gestion)
      : this.dataSource.getRepository(Gestion)

    const datos: QueryDeepPartialEntity<Gestion> = {
      usuarioModificacion: usuarioAuditoria,
      estado: GestionEstado.INACTIVO,
    }

    return await repo.update(
      {
        id: Not(idGestionActual),
      },
      datos
    )
  }

  async totalPeriodos() {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select('COUNT(DISTINCT gestion.periodo)', 'total')
      .getRawOne()
  }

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

  async obtenerGestionPorVersion(version: number, periodo: string) {
    return await this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select([
        'gestion.id',
        'gestion.version',
        'gestion.estado',
        'gestion.tipo',
        'gestion.periodo',
      ])
      .where('gestion.version = :version', { version: version })
      .andWhere('gestion.periodo = :periodo', { periodo: periodo })
      .getOne()
  }

  async activarGestion(
    idGestionActual: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Gestion)
      : this.dataSource.getRepository(Gestion)

    const datos: QueryDeepPartialEntity<Gestion> = {
      usuarioModificacion: usuarioAuditoria,
      estado: GestionEstado.ACTIVO,
    }

    return await repo.update(idGestionActual, datos)
  }

  async litarReportesDeTodasLasGestiones(paginacionQueryDto: FiltroGestionDto) {
    const { limite, saltar } = paginacionQueryDto

    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .innerJoin('documento.gestion', 'gestion')
      .select([
        'gestion.id',
        'gestion.periodo',
        'gestion.tipo',
        'gestion.version',
        'gestion.estado',
        'documento.id',
        'documento.fechaCreacion',
        'documento.fechaModificacion',
        'documento.tipo',
        'documento.tipoReporte',
        'documento.nombre',
      ])
      .where('documento.estado != :estadoDocumento', {
        estadoDocumento: Status.INACTIVE,
      })
      .orderBy('documento.fechaCreacion', 'DESC')
    if (limite || saltar) {
      query.skip(saltar).take(limite)
    }

    return await query.getManyAndCount()
  }

  async listarReporteSaldoVacaciones(paginacionQueryDto: FiltroGestionDto) {
    const { limite, saltar } = paginacionQueryDto

    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .innerJoin('documento.gestion', 'gestion')
      .select([
        'gestion.id',
        'gestion.periodo',
        'gestion.tipo',
        'gestion.version',
        'gestion.estado',
        'documento.id',
        'documento.fechaCreacion',
        'documento.fechaModificacion',
        'documento.tipo',
        'documento.tipoReporte',
        'documento.nombre',
        'documento.metadatos',
      ])
      .where('documento.estado != :estadoDocumento', {
        estadoDocumento: Status.INACTIVE,
      })
      .andWhere('documento.tipo = :tipo', {
        tipo: TiposDocumento.REPORTE_VACACIONES,
      })
      .orderBy('documento.fechaCreacion', 'DESC')

    if (limite || saltar) {
      query.skip(saltar ?? 0).take(limite ?? 0)
    }

    return await query.getManyAndCount()
  }

  async listarGestionesVersion() {
    const query = this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .select(['gestion.periodo', 'gestion.id', 'gestion.version'])
      .orderBy('gestion.periodo', 'DESC')
    return await query.getMany()
  }

  async obtenerGestionPorIdPuesto(idPuesto: string) {
    const query = this.dataSource
      .getRepository(Gestion)
      .createQueryBuilder('gestion')
      .innerJoin('gestion.unidadOrganizacional', 'uo')
      .innerJoin('uo.puestos', 'p')
      .where('p.id = :idPuesto', { idPuesto })
      .getOne()

    return query
  }
}
