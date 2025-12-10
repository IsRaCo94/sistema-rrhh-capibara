import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { EscalaSalarial } from '../entity'
import { BaseRepository } from 'src/common/base/base-repository'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import {
  CrearEscalaSalarialDto,
  ActualizarEscalaSalarialDto,
  FIltrosEscalaSalarialDto,
} from '../dto'
import { EstadosEscalaSalarial } from '../constant'
import { TextService } from 'src/common/lib/text.service'

@Injectable()
export class EscalaSalarialRepository extends BaseRepository<EscalaSalarial> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, EscalaSalarial)
  }

  async contarEscalasActivas(): Promise<number> {
    return await this.dataSource.getRepository(EscalaSalarial).count({
      where: {
        estado: EstadosEscalaSalarial.ACTIVO,
      },
    })
  }

  async listarPorGestion(
    idGestion: string,
    paginacionQueryDto: FIltrosEscalaSalarialDto
  ) {
    const {
      limite,
      saltar,
      filtro,
      orden,
      sentido,
      cargo,
      estado,
      haberMensual,
    } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(EscalaSalarial)
      .createQueryBuilder('escalaSalarial')
      .leftJoinAndSelect('escalaSalarial.gestion', 'gestion')
      .select([
        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.idGestion',
        'escalaSalarial.estado',

        'gestion.id',
        'gestion.version',
        'gestion.periodo',
      ])
      .where('gestion.id = :idGestion', { idGestion })

    if (limite || saltar) {
      query.take(limite).skip(saltar)
    }

    switch (orden) {
      case 'nivel_salarial':
        query.addOrderBy('escalaSalarial.nivelSalarial', sentido)
        break
      case 'cargo':
        query.addOrderBy('escalaSalarial.cargo', sentido)
        break
      case 'haber_mensual':
        query.addOrderBy('escalaSalarial.haberMensual', sentido)
        break
      case 'frecuencia':
        query.addOrderBy('escalaSalarial.frecuencia', sentido)
        break
      case 'estado':
        query.addOrderBy('escalaSalarial.estado', sentido)
        break
      default:
        query.orderBy('escalaSalarial.nivelSalarial', 'ASC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(escalaSalarial.nivelSalarial) LIKE :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    if (cargo) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(escalaSalarial.cargo) LIKE :cargo', {
            cargo: `%${cargo.toLocaleLowerCase()}%`,
          })
        })
      )
    }
    if (haberMensual) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(
            'CAST(escalaSalarial.haberMensual as VARCHAR) LIKE :haberMensual',
            {
              haberMensual: `%${haberMensual}%`,
            }
          )
        })
      )
    }
    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('escalaSalarial.estado = :estado', {
            estado: estado,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async buscarPorIdyIdGestion(id: string, idGestion: string) {
    return await this.dataSource
      .getRepository(EscalaSalarial)
      .createQueryBuilder('escalaSalarial')
      .select([
        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.idGestion',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',
      ])
      .where({ id, idGestion })
      .getOne()
  }

  async buscarPorEstado(id: string, estado: string) {
    return await this.dataSource
      .getRepository(EscalaSalarial)
      .createQueryBuilder('escalaSalarial')
      .select(['escalaSalarial.id', 'escalaSalarial.estado'])
      .where('escalaSalarial.id = :id', { id: id })
      .andWhere('escalaSalarial.estado = :estado', { estado: estado })
      .getOne()
  }

  async buscarPorNivelSalarialOCargo(
    idGestion: string,
    nivelSalarial: number,
    cargo: string
  ) {
    return await this.dataSource
      .getRepository(EscalaSalarial)
      .createQueryBuilder('escalaSalarial')
      .where('escalaSalarial.idGestion = :idGestion', { idGestion })
      .select([
        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
      ])
      .andWhere(
        new Brackets((qb) => {
          qb.where('escalaSalarial.cargo ILIKE :cargo', {
            cargo,
          }).orWhere('escalaSalarial.nivelSalarial = :nivelSalarial', {
            nivelSalarial,
          })
        })
      )
      .getOne()
  }

  async crear(
    nuevaEscalaSalarial: CrearEscalaSalarialDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datosGuardar: QueryDeepPartialEntity<EscalaSalarial> =
      new EscalaSalarial({
        ...nuevaEscalaSalarial,
        idGestion,
        uuid: TextService.generateUuid(),
        usuarioCreacion: usuarioAuditoria,
      })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async insertarMuchos(
    escalasSalariales: CrearEscalaSalarialDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(EscalaSalarial)
      : this.dataSource.getRepository(EscalaSalarial)

    const escalasSalarialesGuardar: QueryDeepPartialEntity<EscalaSalarial>[] =
      escalasSalariales.map(
        (escalaSalarial) =>
          new EscalaSalarial({
            ...escalaSalarial,
            idGestion,
            usuarioCreacion: usuarioAuditoria,
            uuid: TextService.generateUuid(),
          })
      )
    return await repo.insert(escalasSalarialesGuardar)
  }

  async actualizar(
    id: string,
    actualizarEscalaSalarial: ActualizarEscalaSalarialDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const escalaAntes = await this.dbBuscarRegistro(
      { where: { id } },
      transaction
    )

    if (!escalaAntes) {
      throw new Error('Escala salarial no encontrada')
    }

    const escalaSalarial: QueryDeepPartialEntity<EscalaSalarial> = {
      ...actualizarEscalaSalarial,
      usuarioModificacion: usuarioAuditoria,
    }

    if (escalaAntes.uuid) {
      escalaSalarial.uuid = escalaAntes.uuid
    }

    return await this.dbActualizarRegistro({ id }, escalaSalarial, transaction)
  }

  async actualizarEstado(
    id: string,
    datos: { estado: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const escalaSalarial: QueryDeepPartialEntity<EscalaSalarial> = {
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    }
    return await this.dbActualizarRegistro({ id }, escalaSalarial, transaction)
  }

  async obtenerEscalasSalarialesPorGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('escalaSalarial')
      .select([
        'escalaSalarial.id',
        'escalaSalarial.uuid',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.fechaCreacion',
        'escalaSalarial.fechaModificacion',
        'escalaSalarial.estado',
        'escalaSalarial.idGestion',
      ])
      .where('escalaSalarial.idGestion = :idGestion', { idGestion })
      .getMany()
  }
}
