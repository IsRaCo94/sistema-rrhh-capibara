import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import {
  FichaPersonal,
  FichaPersonalEstado,
} from '../entities/ficha-personal.entity'
import { Status } from '../../../common/constants'

@Injectable()
export class FichaPersonalRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    fichaPersonalDto: { idPersona: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const fichaPersonal = new FichaPersonal({
      ...fichaPersonalDto,
      usuarioCreacion: usuarioAuditoria,
      estado: FichaPersonalEstado.ACTIVE,
    })
    return await (
      transaction?.getRepository(FichaPersonal) ??
      this.dataSource.getRepository(FichaPersonal)
    ).save(fichaPersonal)
  }

  async obtenerPorId(id: string) {
    const query = this.dataSource
      .getRepository(FichaPersonal)
      .createQueryBuilder('fichaPersonal')
      .where('fichaPersonal.id = :id', { id })
    return await query.getOne()
  }

  async obtenerPorPersona(idPersona: string) {
    const query = this.dataSource
      .getRepository(FichaPersonal)
      .createQueryBuilder('fichaPersonal')
      .where('fichaPersonal.idPersona = :idPersona', { idPersona })
    return await query.getOne()
  }

  async obtenerFichaPersonalPorIdUsuariYIDFichaPersonal(
    idUsuario: string,
    idFichaPersonal: string
  ) {
    const query = this.dataSource
      .getRepository(FichaPersonal)
      .createQueryBuilder('fichaPersonal')
      .innerJoin('fichaPersonal.persona', 'persona')
      .innerJoin('persona.usuarios', 'usuarios')
      .select(['fichaPersonal'])
      .where('fichaPersonal.id = :idFichaPersonal', { idFichaPersonal })
      .andWhere('usuarios.id =:idUsuario', { idUsuario })
    return await query.getOne()
  }

  async obtenerTipoFuncionarioFichaPersonal(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(FichaPersonal)
      .createQueryBuilder('fichaPersonal')
      .innerJoin('fichaPersonal.persona', 'persona')
      .innerJoin('persona.usuarios', 'usuario')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .select([
        'fichaPersonal.id',
        'persona.id',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.fechaCreacion',
        'asignacionPuesto.fechaModificacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.fechaCreacion',
        'asignacionPuestoEventual.fechaModificacion',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
      ])
      .where('fichaPersonal.id = :idFichaPersonal', { idFichaPersonal })
    return await query.getOne()
  }
}
