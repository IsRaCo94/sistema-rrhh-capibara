import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { ReadStream } from 'fs'
import { UtilService } from '../../../common/lib/util.service'
import FormData from 'form-data'
import { lastValueFrom } from 'rxjs'
import { map } from 'rxjs/operators'
import { CarboneInterface } from './interfaces/carbone.interface'
import { RespaldoSolicitudSalidadType } from '../../../application/solicitud-salida/dto/respaldo-solicitud-salida.dto'
import { ReporteRefrigeriosConsolidado } from '../../../application/reportes/dto/refrigerios-reportes.dto'
import { ReportesBoletasSalida } from '../../../application/reportes/dto/solicitudes-salidas.dto'
import {
  ReporteAsitenciasGeneralConsolidado,
  ReporteMiAsistencia,
} from '../../../application/reportes/dto/asistencias-reportes.dto'
import { ReporteEstructuraOrganizacionalConsolidado } from '../../../application/reportes/dto/estructura-organizacional-reporte.dto'
import { ReportePersonal } from '../../../application/reportes/dto/personal.dto'

@Injectable()
export class CarboneService {
  private mimeType = UtilService.getMimeType('pdf')
  constructor(private httpService: HttpService) {}

  async generarReportePdf(
    contenido: CarboneInterface<
      | RespaldoSolicitudSalidadType
      | ReporteRefrigeriosConsolidado
      | ReportesBoletasSalida
      | ReporteAsitenciasGeneralConsolidado
      | ReporteMiAsistencia
    >
  ) {
    const { datosARenderizar, plantilla } = contenido
    try {
      const archivoBase64 = await this.renderizarBase64(
        datosARenderizar,
        plantilla
      )
      return `${this.mimeType}${archivoBase64}`
    } catch (error) {
      throw new Error(`[Servicio de reportes]: ${error?.message || error}`)
    }
  }

  async generarReporte(
    contenido: CarboneInterface<
      | RespaldoSolicitudSalidadType
      | ReporteRefrigeriosConsolidado
      | ReportesBoletasSalida
      | ReporteAsitenciasGeneralConsolidado
      | ReporteMiAsistencia
      | ReporteEstructuraOrganizacionalConsolidado
      | ReportePersonal
    >,
    formato: 'pdf' | 'xlsx' | 'docx' | 'odt' | 'csv' | 'ods'
  ) {
    const { datosARenderizar, plantilla } = contenido
    const mimeType = UtilService.getMimeType(formato)
    try {
      const archivoBase64 = await this.renderizarBase64(
        datosARenderizar,
        plantilla,
        formato
      )
      return `${mimeType}${archivoBase64}`
    } catch (error) {
      throw new Error(`[Servicio de reportes]: ${error?.message || error}`)
    }
  }

  private async renderizarBase64(
    datos: any,
    plantilla: ReadStream,
    formato = 'pdf'
  ) {
    try {
      const options = {
        convertTo:
          formato === 'csv'
            ? {
                formatName: 'csv',
                formatOptions: {
                  fieldSeparator: ',',
                  textDelimiter: '"',
                  characterSet: '76',
                },
              }
            : formato,
      }
      const formData = new FormData()
      formData.append('template', plantilla)
      formData.append('data', JSON.stringify(datos))
      formData.append('options', JSON.stringify(options))
      formData.append('formatters', JSON.stringify({}))

      const urlRenderServicioCarbone = '/render'
      const response = await lastValueFrom(
        this.httpService
          .post(urlRenderServicioCarbone, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            responseType: 'stream',
            timeout: 120000,
          })
          .pipe(map((response) => response.data))
      )

      const buffers: Uint8Array[] = []

      return await new Promise((resolve, reject) => {
        response.on('error', (error: Error) => {
          reject(error)
        })

        response.on('data', (data: Uint8Array) => {
          buffers.push(data)
        })

        response.on('end', () => {
          const buffer = Buffer.concat(buffers)
          resolve(buffer.toString('base64'))
        })
      })
    } catch (error) {
      throw new Error(`[Servicio de reportes]: ${error?.message || error}`)
    } finally {
      plantilla.close()
    }
  }
}
