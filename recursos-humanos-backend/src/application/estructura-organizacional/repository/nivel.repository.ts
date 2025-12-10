import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Nivel } from '../entity/nivel.entity'
import { FiltrosNivelDto } from '../dto/filtro-nivel.dto'
import { NivelSincronizadoDto } from '../dto/nivel.dto'
import { Order, Status } from '../../../common/constants'

@Injectable()
export class NivelRepository {
  constructor(protected dataSource: DataSource) {}

  async listar(idGestion: string, paginacionQueryDto: FiltrosNivelDto) {
    const { limite, saltar, filtro, estado } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('nivel')
      .select(['nivel.id', 'nivel.nombre', 'nivel.grado', 'nivel.estado'])
      .where('nivel.idGestion = :idGestion', {
        idGestion,
      })
      .andWhere('nivel.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('nivel.grado', Order.ASC)

    if (limite && saltar) {
      query.take(limite).skip(saltar)
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(nivel.nombre) LIKE :filtro', {
            filtro: `%${filtro.toLocaleLowerCase()}%`,
          })
        })
      )
    }
    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('nivel.estado = :estado', {
            estado: estado,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async obtenerNivelesPorGestion(idGestion: string) {
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('niveles')
      .select([
        'niveles.nombre',
        'niveles.grado',
        'niveles.id',
        'niveles.uuid',
        'niveles.fechaCreacion',
        'niveles.fechaModificacion',
        'niveles.estado',
        'niveles.idGestion',
      ])
      .where('niveles.idGestion = :idGestion', { idGestion })
    return await query.getMany()
  }

  async obtenerGradoPorId(id: string) {
    const query = this.dataSource
      .getRepository(Nivel)
      .createQueryBuilder('nivel')
      .select(['nivel.grado', 'nivel.id'])
      .where('nivel.id = :id', { id })
      .andWhere('nivel.estado = :estado', { estado: Status.ACTIVE })
    return await query.getOne()
  }

  async actualizar(
    idNivel: string,
    nuevoNivel: Partial<NivelSincronizadoDto>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...nivel } = nuevoNivel
    return await repo.update(idNivel, {
      ...nivel,
      usuarioCreacion: usuarioAuditoria,
    })
  }

  async crear(
    nivel: NivelSincronizadoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)

    const nivelGuardar = new Nivel({
      ...nivel,
      usuarioCreacion: usuarioAuditoria,
    })

    const nuevoNivel = await repo.insert(nivelGuardar)
    return nuevoNivel.identifiers[0].id
  }
  /*
  async crear(
    puesto: NivelSincronizadoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)

    const puestosGuardar = new Nivel({
      ...puesto,
      usuarioCreacion: usuarioAuditoria,
    })

    return await repo.insert(puestosGuardar)
  }
  */
  async inactivarEstado(
    idEntidad: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)

    return await repo.update(idEntidad, {
      usuarioModificacion: usuarioAuditoria,
      estado: Status.INACTIVE,
    })
  }

  async insertarNiveles(
    niveles: NivelSincronizadoDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Nivel)
      : this.dataSource.getRepository(Nivel)

    /*
    const datosAGuardar = niveles.map((nivel) => {
      const nuevoNivel = new Nivel({
        ...nivel,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
      idsDiccionario[nivel.id] = nuevoNivel.id
      return nuevoNivel
    })
    */
    const idsDiccionario = {}
    for (const nivel of niveles) {
      const nuevoNivel = new Nivel({
        ...nivel,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
      })
      const res = await repo.insert(nuevoNivel)
      idsDiccionario[nivel.id] = res.identifiers[0].id
    }
    return idsDiccionario
    //await repo.insert(datosAGuardar)
  }
}
