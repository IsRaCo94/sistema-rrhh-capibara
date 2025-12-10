import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { CiteRepository } from '../repository/cite.repository'
import { ActualizarCitesDto, CrearCitesDto } from '../dto/crear-cites.dto'
import { EntityManager } from 'typeorm'
import { TiposSolicitudesSalida } from '../../../common/constants'

@Injectable()
export class CiteService extends BaseService {
  constructor(
    @Inject(CiteRepository)
    private citeRepository: CiteRepository
  ) {
    super()
  }
  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.citeRepository.listar(paginacionQueryDto)
  }

  async crear(
    citesDto: CrearCitesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.citeRepository.crear(citesDto, usuarioAuditoria, transaccion)
  }

  async actualizar(
    id: string,
    citeDto: ActualizarCitesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const cite = await this.citeRepository.obtenerPorId(id)
    if (!cite) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    await this.citeRepository.actualizar(
      id,
      citeDto,
      usuarioAuditoria,
      transaccion
    )
    return { id }
  }

  async obtenerPorId(id: string) {
    return await this.citeRepository.obtenerPorId(id)
  }

  async obtenerPorCite(cite: string) {
    return await this.citeRepository.obtenerPorCite(cite)
  }

  async obtenerPorTipoUltmaSecuencia(tipo: TiposSolicitudesSalida) {
    return await this.citeRepository.obtenerPorTipoUltmaSecuencia(tipo)
  }

  async obtenerUltimaSecuenciaPorTipoGestion(
    tipo: TiposSolicitudesSalida,
    gestion: number
  ) {
    const citeGestion = await this.citeRepository.obtenerCiteGestion(
      gestion,
      tipo
    )
    if (citeGestion) {
      if (tipo === TiposSolicitudesSalida.OMISION_MARCADO)
        return await this.citeRepository.obtenerSecuenciaOmision()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA)
        return await this.citeRepository.obtenerSecuenciaSolicitudSalida()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA_MODIFICADA)
        return await this.citeRepository.obtenerSecuenciaSolicitudSalidaModificada()
    } else {
      if (tipo === TiposSolicitudesSalida.OMISION_MARCADO)
        return await this.citeRepository.restablecerSecuenciaOmision()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA)
        return await this.citeRepository.restablecerSecuenciaSolicitudSalida()
      if (tipo === TiposSolicitudesSalida.SOLICITUD_SALIDA_MODIFICADA)
        return await this.citeRepository.restablecerSecuenciaSolicitudSalidaModificada()
    }
  }
}
