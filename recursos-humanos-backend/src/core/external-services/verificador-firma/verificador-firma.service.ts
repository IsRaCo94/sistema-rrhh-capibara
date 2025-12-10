import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'
import { Base64Dto } from './types'

@Injectable()
export class VerificadorFirmaService {
  constructor(private httpService: HttpService) {}

  async verificarFirma(body: Base64Dto) {
    const url = '/pdf/firma/base64/'
    try {
      const response = await this.httpService.post(url, body).toPromise()
      return response?.data
    } catch (error) {
      throw new ExternalServiceException(`[VERIFICADOR_FIRMA]: ${error}`)
    }
  }
}
