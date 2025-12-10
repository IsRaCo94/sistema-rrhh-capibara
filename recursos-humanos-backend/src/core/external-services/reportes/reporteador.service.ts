import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'
import {
  CuerpoReporteDto,
  CuerpoReportePersonalDto,
  CuerpoReporteRefrigerioDto,
  RegistroReporteAsistenciaDto,
  RegistroReporteBoletaDto,
  RegistroReporteRefrigerioDto,
} from '../../../application/reportes/dto/asistencias-reportes.dto'
import { CuerpoReporteFichaPersonalDto } from '../../../application/reportes/dto/fichaPesonal-reportes.dto'

@Injectable()
export class ReporteadorService {
  constructor(private httpService: HttpService) {}

  async generarReporteAsistencias(
    body:
      | CuerpoReporteDto<
          RegistroReporteAsistenciaDto | RegistroReporteBoletaDto
        >
      | CuerpoReporteRefrigerioDto<RegistroReporteRefrigerioDto>
      | CuerpoReporteFichaPersonalDto
      | CuerpoReportePersonalDto
  ) {
    const url = '/plantilla'
    try {
      const response = await this.httpService.post(url, body).toPromise()
      return response?.data
    } catch (error) {
      throw new ExternalServiceException('[REPORTEADOR]:', error)
    }
  }
}
