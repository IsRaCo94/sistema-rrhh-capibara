import { Inject } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { EventoFlujoRepository } from '../repository/evento-flujo.repository'
import { EntityManager } from 'typeorm'
import {
  CrearEventoFlujoDto,
  CrearEventoFlujoGenericoDto,
} from '../dto/evento-flujo.dto'
import { EstadoSolicitudSalida } from '../../../common/constants'
import { EventoFlujo } from '../entity/evento-flujo.entity'

export class EventoFlujoService extends BaseService {
  constructor(
    @Inject(EventoFlujoRepository)
    private eventoFlujoRepository: EventoFlujoRepository
  ) {
    super()
  }

  async observarPorIds(ids: number[]) {
    return await this.eventoFlujoRepository.observarPorIds(ids)
  }

  async crear(
    eventoFlujo: CrearEventoFlujoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.crear(
      eventoFlujo,
      usuarioAuditoria,
      transaction
    )
  }

  async cambiarEstado(
    idEventoFlujo: string,
    estado: EstadoSolicitudSalida,
    usuarioAuditoria: string,
    observacion?: string | null,
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.cambiarEstado(
      idEventoFlujo,
      estado,
      usuarioAuditoria,
      observacion,
      transaction
    )
  }

  async crearEventoFlujoCasGenerico(
    eventoFlujo: CrearEventoFlujoGenericoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.crearEventoFlujoGenerico(
      eventoFlujo,
      usuarioAuditoria,
      transaction
    )
  }

  async insertEventoFlujoMasivo(
    eventoFlujo: EventoFlujo[],
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.insertarEventosFlujo(
      eventoFlujo,
      transaction
    )
  }

  async actualizarEstadoMasivoEventoFlujo(
    idsEventoFlujo: string[],
    estado: EstadoSolicitudSalida,
    observacion?: string,
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.actualizarEstadoMasivoEventoFlujo(
      idsEventoFlujo,
      estado,
      observacion,
      transaction
    )
  }

  async actualizarEventoFlujo(
    eventoFlujoAActualizar: CrearEventoFlujoGenericoDto,
    transaction?: EntityManager
  ) {
    const eventoFlujo = new EventoFlujo({
      id: eventoFlujoAActualizar.id,
      idFlujo: eventoFlujoAActualizar.idFlujo,
      observacion: eventoFlujoAActualizar.observacion,
      ordenParticipacion: eventoFlujoAActualizar.ordenParticipacion,
      estado: eventoFlujoAActualizar.estado,
    })
    return await this.eventoFlujoRepository.actualizarEventoFlujo(
      eventoFlujo,
      transaction
    )
  }

  async observarEventoFlujo(
    idsFlujo: string[],
    observacion: string,
    transaction?: EntityManager
  ) {
    return await this.eventoFlujoRepository.observarEventosFlujo(
      idsFlujo,
      observacion,
      transaction
    )
  }
}
