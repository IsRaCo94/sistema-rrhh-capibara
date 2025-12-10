import { Inject, Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { BaseService } from '../../../common/base/base-service'
import {
  ActualizarDetalleCompensacionDto,
  DetalleCompensacionDto,
} from '../dto/detalle-compensacion.dto'
import { DetalleCompensacionRepository } from '../repository/detalle-compensacion.repository'

@Injectable()
export class DetalleCompensacionService extends BaseService {
  constructor(
    @Inject(DetalleCompensacionRepository)
    private detalleCompensacionRepository: DetalleCompensacionRepository
  ) {
    super()
  }

  async crear(
    detalleCompensacion: DetalleCompensacionDto,
    usuarioCreacion: string,
    transaction?: EntityManager
  ) {
    const resultado = await this.detalleCompensacionRepository.crear(
      detalleCompensacion,
      usuarioCreacion,
      transaction
    )
    return resultado
  }

  async usuarioConCompensacion(
    idUsuario: string,
    fechaCompensacion: string,
    transaction?: EntityManager
  ) {
    return await this.detalleCompensacionRepository.usuarioConCompensacion(
      idUsuario,
      fechaCompensacion,
      transaction
    )
  }

  async actualizarDetallesCompensacion(
    id: string,
    detalleCompensacion: ActualizarDetalleCompensacionDto,
    transaction?: EntityManager
  ) {
    return await this.detalleCompensacionRepository.actualizarDetallesCompensacion(
      id,
      detalleCompensacion,
      transaction
    )
  }

  async obtenerCompensacionEnHorario(
    fechaInicio: Date,
    fechaFin: Date,
    horaInicio: string,
    horaFin: string,
    idUsuario: string,
    menosEstosIds?: string[]
  ) {
    const resultado =
      await this.detalleCompensacionRepository.obtenerCompensacionEnHorario(
        fechaInicio,
        fechaFin,
        horaInicio,
        horaFin,
        idUsuario,
        menosEstosIds
      )
    return resultado
  }

  async obtenerCompensacionEnFecha(
    idUsuario: string[],
    fecha: string[],
    transaction?: EntityManager
  ) {
    const resultado =
      await this.detalleCompensacionRepository.obtenerCompensacionEnFecha(
        fecha,
        idUsuario,
        transaction
      )
    return resultado
  }

  async obtenerDetalleCompensacion(
    idSolicitudSalida: string,
    fechaCompensacion: string,
    horaInicio: string,
    horaFin: string,
    transaction?: EntityManager
  ) {
    const resultado =
      await this.detalleCompensacionRepository.obtenerDetalleCompensacion(
        idSolicitudSalida,
        fechaCompensacion,
        horaInicio,
        horaFin,
        transaction
      )
    return resultado
  }

  async obtenerCompensacionesEnRango(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    this.logger.info('obtenerCompensacionesssssssssssssssssssssssssssssssss')
    const resultado =
      await this.detalleCompensacionRepository.obtenerCompensacionesEnRango(
        idUsuario,
        fechaInicio,
        fechaFin
      )
    return resultado
  }
}
