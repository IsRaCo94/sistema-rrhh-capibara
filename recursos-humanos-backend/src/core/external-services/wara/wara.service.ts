import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { lastValueFrom } from 'rxjs'
import { EscalaSalarialSincroDto } from '../../../application/estructura-organizacional/dto/escala-salarial.dto'
import { GestionDto } from '../../../application/estructura-organizacional/dto/gestion.dto'
import { RegionalSincronizadoDto } from '../../../application/estructura-organizacional/dto/regional.dto'
import { BaseExternalService } from '../../../common/base/base-external-service'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'
import { PuestoSincronizadoDto } from '../../../application/estructura-organizacional/dto/puesto.dto'
import { NivelSincronizadoDto } from '../../../application/estructura-organizacional/dto/nivel.dto'
import { UnidadOrganizacionalSincronizadaDto } from '../../../application/estructura-organizacional/dto/unidad-organizacional.dto'

export interface OrganigramaVigente {
  gestion: GestionDto
  escalaSalarial: Array<EscalaSalarialSincroDto>
  regionales: RegionalSincronizadoDto[]
  unidadesOrganizacionales: UnidadOrganizacionalSincronizadaDto[]
  puestos: PuestoSincronizadoDto[]
  niveles: NivelSincronizadoDto[]
}

@Injectable()
export class WaraService extends BaseExternalService {
  constructor(private readonly httpService: HttpService) {
    super(httpService)
  }

  async obtenerOrganigramaVigente(): Promise<OrganigramaVigente> {
    try {
      const url = '/sincronizacion/gestion'
      const result = this.httpService.get(url)
      return (await lastValueFrom(result)).data.datos
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException('Error Con el Servicio Wara')
    }
  }

  async obtenerEntidad() {
    try {
      const url = '/sincronizacion/entidad'
      const result = this.httpService.get(url)
      return (await lastValueFrom(result)).data.datos
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException('Error Con el Servicio Wara')
    }
  }

  async obtenerVersionGestion(): Promise<GestionDto> {
    try {
      const url = '/sincronizacion/version-gestion'
      const result = this.httpService.get(url)
      const res = (await lastValueFrom(result)).data.datos
      const gestionDto = new GestionDto()
      gestionDto.id = res.id
      gestionDto.version = res.version
      gestionDto.tipo = res.tipo
      gestionDto.periodo = res.periodo
      return gestionDto
    } catch (error) {
      this.logger.error(error)
      throw new ExternalServiceException('Error Con el Servicio Wara')
    }
  }
}
