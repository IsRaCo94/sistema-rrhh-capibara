import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { Status } from '../../../common/constants'
import { JustificacionRepository } from '../repository/justificacion.repository'
import {
  ActualizarJustificacionDto,
  CrearTipoJustificacionDto,
} from '../dto/crear-tipo-justificacion.dto'
import { FiltrosJustificacionDto } from '../dto/flitro-justificaciones.dto'

@Injectable()
export class JustificacionService extends BaseService {
  constructor(
    @Inject(JustificacionRepository)
    private justificacionRepository: JustificacionRepository
  ) {
    super()
  }
  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.justificacionRepository.listar(
      paginacionQueryDto
    )
    return respuesta
  }

  async crear(
    tipoJustificacionDto: CrearTipoJustificacionDto,
    usuarioAuditoria: string
  ) {
    try {
      const ultimaJustificacion =
        await this.justificacionRepository.obtenerUltimaIdJustificacion()
      let id = 1
      if (ultimaJustificacion) {
        id = parseInt(ultimaJustificacion.id) + 1
      }
      tipoJustificacionDto.id = id.toString()
      tipoJustificacionDto.esEditable = true
      const justificacion = await this.justificacionRepository.crear(
        tipoJustificacionDto,
        usuarioAuditoria
      )
      return justificacion
    } catch (error) {
      if (error instanceof PreconditionFailedException) {
        throw new NotFoundException(error.message)
      } else {
        throw new Error(error)
      }
    }
  }

  async actualizar(
    id: string,
    justificacionDto: ActualizarJustificacionDto,
    usuarioAuditoria: string
  ) {
    const tipoJustificacion = await this.justificacionRepository.obtenerPorId(
      id
    )
    if (!tipoJustificacion) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    let justificacion = new ActualizarJustificacionDto()
    if (tipoJustificacion.esEditable) {
      const { descripcion, esDescontableRefrigerio } = justificacionDto
      justificacion.descripcion = descripcion
      justificacion.esDescontableRefrigerio = esDescontableRefrigerio
    } else {
      justificacion = { ...justificacionDto }
    }
    await this.justificacionRepository.actualizar(
      id,
      justificacion,
      usuarioAuditoria
    )
    return { id }
  }

  async activar(idJustificacion: string, usuarioAuditoria: string) {
    const tipoJustificacion = await this.justificacionRepository.obtenerPorId(
      idJustificacion
    )
    if (!tipoJustificacion) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const tipoJustificacionDto = new CrearTipoJustificacionDto()
    tipoJustificacionDto.estado = Status.ACTIVE
    await this.justificacionRepository.actualizar(
      idJustificacion,
      tipoJustificacionDto,
      usuarioAuditoria
    )
    return { id: idJustificacion, estado: tipoJustificacionDto.estado }
  }

  async inactivar(idJustificacion: string, usuarioAuditoria: string) {
    const tipoJustificacion = await this.justificacionRepository.obtenerPorId(
      idJustificacion
    )
    if (!tipoJustificacion) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const tipoJustificacionDto = new CrearTipoJustificacionDto()
    tipoJustificacionDto.estado = Status.INACTIVE
    await this.justificacionRepository.actualizar(
      idJustificacion,
      tipoJustificacionDto,
      usuarioAuditoria
    )
    return { id: idJustificacion, estado: tipoJustificacionDto.estado }
  }
  async obtenerPorId(id: string) {
    return await this.justificacionRepository.obtenerPorId(id)
  }

  async listarTodos(filtroJustificaciones: FiltrosJustificacionDto) {
    const respuesta = await this.justificacionRepository.listarTodos(
      filtroJustificaciones
    )
    return respuesta
  }

  async obtenerJustificaciones() {
    return await this.justificacionRepository.obtenerJustificaciones()
  }
}
