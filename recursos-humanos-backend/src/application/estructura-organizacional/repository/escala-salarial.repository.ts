import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { FIltrosEscalaSalarialDto } from '../dto/filtro-escala-salarial.dto'
import { EscalaSalarial } from '../entity/escala-salarial.entity'
import { EscalaSalarialSincroDto } from '../dto/escala-salarial.dto'
import { Status } from '../../../common/constants'

@Injectable()
export class EscalaSalarialRepository {
  constructor(protected dataSource: DataSource) {}

  async listarPorGestion(
    idGestion: string,
    paginacionQueryDto: FIltrosEscalaSalarialDto
  ) {
    const { limite, saltar, filtro, cargo, estado, haberMensual } =
      paginacionQueryDto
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
      .orderBy('escalaSalarial.id', 'ASC')

    if (limite || saltar) {
      query.take(limite).skip(saltar)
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

  async obtenerEscalasSalarialesPorGestion(idGestion: string) {
    const query = this.dataSource
      .getRepository(EscalaSalarial)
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
    return await query.getMany()
  }

  async crear(
    nuevaEscalaSalarial: EscalaSalarialSincroDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const escalaSalarial = new EscalaSalarial({
      ...nuevaEscalaSalarial,
      usuarioCreacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(EscalaSalarial) ??
      this.dataSource.getRepository(EscalaSalarial)
    ).insert(escalaSalarial)
  }

  async actualizar(
    id: string,
    nuevaEscalaSalarial: Partial<EscalaSalarialSincroDto>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(EscalaSalarial)
      : this.dataSource.getRepository(EscalaSalarial)

    return await repo.update(id, {
      ...nuevaEscalaSalarial,
      id: id,
      usuarioCreacion: usuarioAuditoria,
    })
  }

  async inactivarEstado(
    idEntidad: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(EscalaSalarial)
      : this.dataSource.getRepository(EscalaSalarial)

    return await repo.update(idEntidad, {
      usuarioModificacion: usuarioAuditoria,
      estado: Status.INACTIVE,
    })
  }

  async insertarEscalaSalariales(
    escalasSalariales: EscalaSalarialSincroDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(EscalaSalarial)
      : this.dataSource.getRepository(EscalaSalarial)
    /*
    const datosAGuardar = escalasSalariales.map((escala) => {
      return new EscalaSalarial({
        ...escala,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
    })
    await repo.insert(datosAGuardar)
    */
    const idsDiccionario = {}
    for (const escala of escalasSalariales) {
      const nuevoEscala = new EscalaSalarial({
        ...escala,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
      const res = await repo.insert(nuevoEscala)
      idsDiccionario[escala.id] = res.identifiers[0].id
    }
    return idsDiccionario
  }
}
