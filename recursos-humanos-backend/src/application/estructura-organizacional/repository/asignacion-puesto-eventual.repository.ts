import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { AsignarPuestoEventualDto } from '../dto/asignacion-puesto-eventual.dto'
import {
  AsignacionPuestoEventual,
  AsignacionPuestoEventualEstado,
} from '../entity'
import { Order, Status } from '../../../common/constants'

@Injectable()
export class AsignacionPuestoEventualRepository {
  constructor(private dataSource: DataSource) {}

  async asignarPuestoEventual(
    asignarPuestoEventualDto: AsignarPuestoEventualDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuestoEventual)
      : this.dataSource.getRepository(AsignacionPuestoEventual)

    const asignacionPuestoEventual = new AsignacionPuestoEventual({
      idPuestoEventual: asignarPuestoEventualDto.idPuestoEventual,
      idUsuario: asignarPuestoEventualDto.idUsuario,
      fechaInicio: asignarPuestoEventualDto.fechaInicio ?? undefined,
      fechaFin: asignarPuestoEventualDto.fechaFin ?? undefined,
      usuarioCreacion: usuarioAuditoria,
    })

    return await repo.save(asignacionPuestoEventual)
  }

  async buscarPorIdUsuario(idUsuario: string, transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuestoEventual)
      : this.dataSource.getRepository(AsignacionPuestoEventual)

    return await repo.findOne({
      where: { idUsuario, estado: AsignacionPuestoEventualEstado.ACTIVE },
    })
  }

  async removerAsignacionPuestoEventual(
    id: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuestoEventual)
      : this.dataSource.getRepository(AsignacionPuestoEventual)
    return await repo.update(id, {
      estado: AsignacionPuestoEventualEstado.INACTIVE,
      fechaFin: new Date(),
      usuarioModificacion: usuarioAuditoria,
    })
  }

  async obtenerResultados(idUsuario: string) {
    return await this.dataSource
      .getRepository(AsignacionPuestoEventual)
      .createQueryBuilder('asignacionPuestoEventual')
      .leftJoinAndSelect('asignacionPuestoEventual.usuario', 'usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacional'
      )
      .select([
        'asignacionPuestoEventual.estado',
        'usuario.estado',
        'usuarioRol.estado',
        'rol.rol',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puestoEventual.nombre',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
      ])
      .where('asignacionPuestoEventual.idUsuario = :id', { id: idUsuario })
      .getMany()
  }

  async obtenerAsignacionPuestoEventualPorIdUsuario(
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuestoEventual)
      : this.dataSource.getRepository(AsignacionPuestoEventual)

    return await repo
      .createQueryBuilder('asignacionPuestoEventual')
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual',
        'puestoEventual.estado=:estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacional',
        'unidadOrganizacional.estado=:estadoUnidad',
        { estadoUnidad: Status.ACTIVE }
      )
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado=:estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuestoEventual',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacional.id',
        'gestion.estado',
      ])
      .where('asignacionPuestoEventual.estado=:estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .andWhere('asignacionPuestoEventual.idUsuario = :idUsuario', {
        idUsuario,
      })
      .orderBy('asignacionPuestoEventual.id', Order.DESC)
      .getOne()
  }
}
