import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { CitesRepository } from '../repository/cites.repository'
import { ActualizarCitesDto, CrearCitesDto } from '../dto/crear-cites.dto'
import { EntityManager } from 'typeorm'
import { TiposSolicitudesSalida } from '../../../common/constants'

@Injectable()
export class CitesService extends BaseService {
  constructor(
    @Inject(CitesRepository)
    private citesRepository: CitesRepository
  ) {
    super()
  }
  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.citesRepository.listar(paginacionQueryDto)
    return respuesta
  }

  async crear(
    citesDto: CrearCitesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.citesRepository.crear(citesDto, usuarioAuditoria, transaccion)
  }

  async actualizar(
    id: string,
    citeDto: ActualizarCitesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const cite = await this.citesRepository.obtenerPorId(id)
    if (!cite) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    await this.citesRepository.actualizar(
      id,
      citeDto,
      usuarioAuditoria,
      transaccion
    )
    return { id }
  }

  async obtenerPorId(id: string) {
    return await this.citesRepository.obtenerPorId(id)
  }
  async obtenerPorCite(cite: string) {
    return await this.citesRepository.obtenerPorCite(cite)
  }

  async obtenerPorTipoUltmaSecuencia(tipo: TiposSolicitudesSalida) {
    return await this.citesRepository.obtenerPorTipoUltmaSecuencia(tipo)
  }

  async obtenerUltimaSecuenciaPorTipoGestion(
    tipo: TiposSolicitudesSalida,
    gestion: number
  ) {
    const citeGestion = await this.citesRepository.obtenerCiteGestion(
      gestion,
      tipo
    )
    if (citeGestion.length > 0) {
      if (tipo === TiposSolicitudesSalida.OMISION_MARCADO)
        return await this.citesRepository.obtenerSecuenciaOmision()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA)
        return await this.citesRepository.obtenerSecuenciaSolicitudSalida()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA_MODIFICADA)
        return await this.citesRepository.obtenerSecuenciaSolicitudSalidaModificada()
    } else {
      if (tipo === TiposSolicitudesSalida.OMISION_MARCADO)
        return await this.citesRepository.restablecerSecuenciaOmision()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA)
        return await this.citesRepository.restablecerSecuenciaSolicitudSalida()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA_MODIFICADA)
        return await this.citesRepository.restablecerSecuenciaSolicitudSalidaModificada()
    }
  }
}
