import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { EventoFlujo } from '../entity/evento-flujo.entity'
import {
  CrearEventoFlujoDto,
  CrearEventoFlujoGenericoDto,
} from '../dto/evento-flujo.dto'
import { BaseRepository } from '../../../common/base/base-repository'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { EstadoSolicitudSalida } from '../../../common/constants'
import { Messages } from '../../../common/constants/response-messages'

@Injectable()
export class EventoFlujoRepository extends BaseRepository<EventoFlujo> {
  constructor(protected dataSource: DataSource) {
    super(EventoFlujo.name, dataSource, EventoFlujo)
  }

  async observarPorIds(ids: number[]) {
    await this.dataSource
      .getRepository(EventoFlujo)
      .createQueryBuilder('eventoFlujo')
      .where('id IN (:...ids)', { ids: ids })
      .update(EventoFlujo)
      .set({
        estado: EstadoSolicitudSalida.OBSERVADO,
        observacion: Messages.INTERIM_ASSIGN_EXPIRED,
        fechaModificacion: new Date(),
      })
      .execute()
  }

  async crear(
    datos: CrearEventoFlujoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const eventoFlujo = new EventoFlujo({
      idFlujo: datos.idFlujo,
      ordenParticipacion: datos.ordenParticipacion,
      usuarioCreacion: usuarioAuditoria,
      observacion: datos.observacion ?? null,
    })
    return await (
      transaction?.getRepository(EventoFlujo) ??
      this.dataSource.getRepository(EventoFlujo)
    ).save(eventoFlujo)
  }

  async cambiarEstado(
    idEventoFlujo: string,
    estado: EstadoSolicitudSalida,
    usuarioAuditoria: string,
    observacion?: string | null,
    transaction?: EntityManager
  ) {
    const eventoFlujo: QueryDeepPartialEntity<EventoFlujo> = new EventoFlujo({
      estado: estado,
      usuarioModificacion: usuarioAuditoria,
      observacion: observacion,
      fechaModificacion: new Date(),
    })
    await (
      transaction?.getRepository(EventoFlujo) ??
      this.dataSource.getRepository(EventoFlujo)
    ).update(idEventoFlujo, eventoFlujo)
  }

  async crearEventoFlujoGenerico(
    datos: CrearEventoFlujoGenericoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const eventoFlujo = new EventoFlujo({
      idFlujo: datos.idFlujo,
      ordenParticipacion: datos.ordenParticipacion,
      usuarioCreacion: usuarioAuditoria,
      observacion: datos.observacion ? datos.observacion : null,
      estado: datos.estado ? datos.estado : undefined,
    })
    return await (
      transaction?.getRepository(EventoFlujo) ??
      this.dataSource.getRepository(EventoFlujo)
    ).save(eventoFlujo)
  }

  async actualizarEventoFlujo(
    eventoFlujo: EventoFlujo,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(EventoFlujo) ??
      this.dataSource.getRepository(EventoFlujo)
    ).update({ id: eventoFlujo.id }, eventoFlujo)
  }

  async insertarEventosFlujo(
    datos: EventoFlujo[],
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(EventoFlujo) ??
      this.dataSource.getRepository(EventoFlujo)
    )
      .createQueryBuilder()
      .insert()
      .into(EventoFlujo)
      .values(datos)
      .execute()
  }

  async actualizarEstadoMasivoEventoFlujo(
    idsEventoFlujo: string[],
    estado: EstadoSolicitudSalida,
    observacion?: string,
    transaction?: EntityManager
  ) {
    const observar = observacion ?? null
    const repository = transaction ?? this.dataSource
    return await repository
      .createQueryBuilder()
      .update(EventoFlujo)
      .set({ estado: estado, observacion: observar })
      .where('id IN (:...ids)', {
        ids: idsEventoFlujo,
      })
      .execute()
  }

  async observarEventosFlujo(
    idsFlujo: string[],
    observacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(EventoFlujo)
      .createQueryBuilder('eventoFlujo')
      .update(EventoFlujo)
      .where('idFlujo in (:...idsFlujo)', { idsFlujo })
      .set({
        estado: EstadoSolicitudSalida.OBSERVADO,
        observacion,
        fechaModificacion: new Date(),
      })
      .execute()
  }
}
