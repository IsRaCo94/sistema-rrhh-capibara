import { Injectable } from '@nestjs/common'
import { BaseRepository } from 'src/common/base/base-repository'
import { DataSource, EntityManager } from 'typeorm'
import { Puesto } from '../entity'
import { FiltrosPuestoDto } from '../dto/filtro-puesto.dto'
import { PuestoEstado } from '../constant'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { CrearPuestoDto } from '../dto'
import { ActualizarPuestoDto } from '../dto/crear-puesto.dto'
import { TextService } from 'src/common/lib/text.service'

@Injectable()
export class PuestoRepository extends BaseRepository<Puesto> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, Puesto)
  }

  async contarPuestosActivos(): Promise<number> {
    return await this.dataSource.getRepository(Puesto).count({
      where: {
        estado: PuestoEstado.ACTIVO,
      },
    })
  }

  async buscarPorIdIdUnidad(
    id: string,
    idGestion: string,
    idUnidadOrganizacional: string
  ) {
    return await this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .where({ id })
      .andWhere('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .getOne()
  }

  async listar(
    idGestion: string,
    idUnidadOrganizacional: string,
    paginacionQueryDto: FiltrosPuestoDto
  ) {
    const { limite, saltar, orden, sentido, nombre, estado } =
      paginacionQueryDto
    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')

      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',

        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',
      ])
      .where('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('unidadOrganizacional.idGestion = :idGestion', { idGestion })

    if (limite) {
      query.take(limite).skip(saltar)
    }

    switch (orden) {
      case 'nombre':
        query.addOrderBy('puesto.nombre', sentido)
        break
      case 'estado':
        query.addOrderBy('puesto.estado', sentido)
        break
      default:
        query.orderBy('puesto.id', 'ASC')
    }

    if (nombre) {
      query.andWhere('puesto.nombre iLIKE :nombre', { nombre: `%${nombre}%` })
    }

    if (estado) {
      query.andWhere('puesto.estado = :estado', { estado })
    }
    return await query.getManyAndCount()
  }

  async listarConsumible() {
    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')

      .select([
        'puesto.id',
        'puesto.uuid',
        'puesto.nombre',
        'puesto.estado',
        'puesto.fechaCreacion',
        'puesto.fechaModificacion',

        'escalaSalarial.id',
        'escalaSalarial.uuid',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',
        'escalaSalarial.fechaCreacion',
        'escalaSalarial.fechaModificacion',

        'unidadOrganizacional.id',
        'unidadOrganizacional.uuid',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',
        'unidadOrganizacional.fechaCreacion',
        'unidadOrganizacional.fechaModificacion',
      ])
      .where('escalaSalarial.estado = :estado', { estado: 'ACTIVO' })
    return await query.getManyAndCount()
  }

  async listarConsumibles(idGestion: string) {
    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'puesto.id',
        'puesto.uuid',
        'puesto.nombre',
        'puesto.estado',
        'puesto.fechaCreacion',
        'puesto.fechaModificacion',
        'puesto.idUnidadOrganizacional',
        'puesto.idEscalaSalarial',
      ])
      .where('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .andWhere('puesto.estado = :estado', { estado: 'ACTIVO' })
    return await query.getMany()
  }

  async buscarNombrePorIdGestionIdUnidad(
    nombre: string,
    idGestion: string,
    idUnidadOrganizacional: string
  ) {
    return await this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'puesto.id, unidadOrganizacional.idGestion, unidadOrganizacional.id',
      ])
      .where('puesto.nombre = :nombre', { nombre })
      .andWhere('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .getOne()
  }

  async crear(
    nuevoPuesto: CrearPuestoDto,
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datosGuardar: QueryDeepPartialEntity<Puesto> = new Puesto({
      nombre: nuevoPuesto.nombre,
      idEscalaSalarial: nuevoPuesto.idEscalaSalarial,
      idUnidadOrganizacional,
      uuid: TextService.generateUuid(),
      usuarioCreacion: usuarioAuditoria,
    })
    return await this.dbCrearRegistro(datosGuardar, transaction)
  }

  async insertarMuchos(
    puestos: CrearPuestoDto[],
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)

    const puestosGuardar = puestos.map(
      (puesto) =>
        new Puesto({
          nombre: puesto.nombre,
          idEscalaSalarial: puesto.idEscalaSalarial,
          idUnidadOrganizacional,
          usuarioCreacion: usuarioAuditoria,
          uuid: TextService.generateUuid(),
        })
    )

    return await repo.insert(puestosGuardar)
  }

  async actualizar(
    id: string,
    actualizarPuesto: ActualizarPuestoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const puesto: QueryDeepPartialEntity<Puesto> = new Puesto({
      ...actualizarPuesto,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, puesto, transaction)
  }

  async actualizarEstado(
    id: string,
    datos: { estado: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const puesto: QueryDeepPartialEntity<Puesto> = new Puesto({
      ...datos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dbActualizarRegistro({ id }, puesto, transaction)
  }

  async obtenerPuestosPorIdEscalaSalarialIdGestionIdUnidad(
    idEscalaSalarial: string,
    idGestion: string,
    idUnidadOrganizacional: string
  ) {
    return await this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'puesto.id',
        'puesto.nombre',
        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.frecuencia',
      ])
      .where('puesto.idEscalaSalarial = :idEscalaSalarial', {
        idEscalaSalarial,
      })
      .andWhere('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .getMany()
  }
}
