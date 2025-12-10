import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Regional } from '../entity'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { FiltrosRegionalDto } from '../dto'
import { RegionalEstado } from '../constant'
import { BaseRepository } from 'src/common/base/base-repository'
import { Status } from 'src/common/constants'
import { Parametro } from 'src/application/parametro/entity'
import { CrearRegionalDto } from '../dto'
import {
  ActualizarRegionalDto,
  ColorGestionNacionalDto,
} from '../dto/crear-regional.dto'
import { TextService } from 'src/common/lib/text.service'

@Injectable()
export class RegionalRepository extends BaseRepository<Regional> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, Regional)
  }

  async contarRegionalesActivas(idGestion: string): Promise<number> {
    return await this.dataSource.getRepository(Regional).count({
      where: {
        estado: Status.ACTIVE,
        idGestion: idGestion,
      },
    })
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Regional)
      .createQueryBuilder('regional')
      .where({ id: id })
      .getOne()
  }

  async buscarRegionalPorIdYGestion(id: string, idGestion?: string) {
    return await this.dataSource
      .getRepository(Regional)
      .createQueryBuilder('regional')
      .where({ id: id })
      .andWhere('regional.idGestion = :idGestion', { idGestion })
      .getOne()
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosRegionalDto) {
    const { limite, saltar, filtro, orden, sentido, sigla, estado } =
      paginacionQueryDto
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

    if (limite && saltar) {
      query.take(limite).skip(saltar)
    }

    switch (orden) {
      case 'nombre':
        query.addOrderBy('regional.nombre', sentido)
        break
      case 'sigla':
        query.addOrderBy('regional.sigla', sentido)
        break
      case 'color':
        query.addOrderBy('regional.color', sentido)
        break
      case 'estado':
        query.addOrderBy('regional.estado', sentido)
        break
      default:
        query.orderBy('regional.id', 'DESC')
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

  async listarDatosGenerales(idGestion: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Regional) ??
      this.dataSource.getRepository(Regional)
    )
      .createQueryBuilder('regional')
      .select([
        'regional.id',
        'regional.nombre',
        'regional.sigla',
        'regional.color',
      ])
      .andWhere('regional.estado = :estado', {
        estado: RegionalEstado.ACTIVO,
      })
      .andWhere('regional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .getMany()
  }

  async buscarNombre(nombre: string, idGestion: string) {
    return await this.dataSource
      .getRepository(Regional)
      .findOne({ where: { nombre: nombre, idGestion: idGestion } })
  }

  async buscarPorSigla(sigla: string, idGestion: string) {
    return await this.dataSource
      .getRepository(Regional)
      .findOne({ where: { sigla: sigla, idGestion: idGestion } })
  }

  async buscarPorCodColorTema(codColorTema: string, idGestion: string) {
    return await this.dataSource.getRepository(Regional).findOne({
      where: {
        color: codColorTema,
        estado: RegionalEstado.ACTIVO,
        idGestion: idGestion,
      },
    })
  }

  async crear(
    datos: CrearRegionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datosGuardar: QueryDeepPartialEntity<Regional> = new Regional({
      nombre: datos.nombre,
      sigla: datos.sigla,
      color: datos.color,
      usuarioCreacion: usuarioAuditoria,
      idGestion: datos.idGestion,
      uuid: TextService.generateUuid(),
    })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async insertarMuchos(
    regionales: CrearRegionalDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Regional)
      : this.dataSource.getRepository(Regional)

    const regionalesGuardar = regionales.map(
      (regional) =>
        new Regional({
          nombre: regional.nombre,
          sigla: regional.sigla,
          color: regional.color,
          usuarioCreacion: usuarioAuditoria,
          idGestion,
          uuid: TextService.generateUuid(),
        })
    )
    return await repo.insert(regionalesGuardar)
  }

  async actualizar(
    id: string,
    datos: ActualizarRegionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const regional: QueryDeepPartialEntity<Regional> = new Regional({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, regional, transaction)
  }

  async actualizarEstado(
    id: string,
    datos: { estado: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const regional: QueryDeepPartialEntity<Regional> = new Regional({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, regional, transaction)
  }

  async listarColoresDisponibles(idGestion: string, colores: Parametro[]) {
    const todasRegionales = await this.dbObtenerRepo().find({
      select: { color: true },
      where: { estado: RegionalEstado.ACTIVO, idGestion: idGestion },
    })
    return colores.map((color) => {
      return {
        codigoColor: color.codigo,
        asignado: todasRegionales.some((reg) => reg.color === color.codigo),
      }
    })
  }

  async obtenerRegionalesPorIdGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('regional')
      //.leftJoinAndSelect('regional.gestion', 'gestion')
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
      .getMany()
  }
  async actualizarColorNacional(
    id: string,
    datos: ColorGestionNacionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const regional: QueryDeepPartialEntity<Regional> = new Regional({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, regional, transaction)
  }
}
