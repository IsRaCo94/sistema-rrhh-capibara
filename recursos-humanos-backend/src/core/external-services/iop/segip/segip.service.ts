import { Injectable } from '@nestjs/common'
import { map } from 'rxjs/operators'
import { ExternalServiceException } from '../../../../common/exceptions/external-service.exception'
import dayjs from 'dayjs'
import { HttpService } from '@nestjs/axios'
import { firstValueFrom } from 'rxjs'
import { BaseExternalService } from '../../../../common/base/base-external-service'
import { VerificarUsuarioSegipDto } from '../../../../core/usuario/dto/usuario.dto'

enum CodigoResSegipEnum {
  NO_PROCESADO = '0',
  NO_ENCONTRADO = '1',
  ENCONTRADO = '2',
  MULTIPLICIDAD = '3',
  OBSERVADO = '4',
}

enum EstadosDatosEnum {
  NO_CORRESPONDE = 0,
}

@Injectable()
export class SegipService extends BaseExternalService {
  constructor(private readonly httpService: HttpService) {
    super(httpService)
  }

  /**
   * @title Contrastación
   * @description Método para verificar si la información de una persona coincide con un registro en el SEGIP
   * @param datosPersona Objeto de datos con la información de la persona
   * @param retornarPrimerError Bandera para retornar solo el primer error en contrastación
   */
  async contrastar(
    datosPersona: VerificarUsuarioSegipDto,
    retornarPrimerError = true
  ) {
    try {
      const urlContrastacion = encodeURI(`/personas/contrastacion`)

      const respuesta = await firstValueFrom(
        await this.httpService
          .get(urlContrastacion, {
            params: {
              tipo_persona: 1,
              lista_campo: JSON.stringify(this.armarDatosPersona(datosPersona)),
            },
          })
          .pipe(map((response) => response.data))
      )

      const resultado = respuesta.ConsultaDatoPersonaContrastacionResult

      if (!resultado) {
        return Promise.reject(
          Error('SEGIP: Error de conexión con el servicio.')
        )
      }

      if (
        resultado.CodigoRespuesta !== CodigoResSegipEnum.ENCONTRADO &&
        [
          CodigoResSegipEnum.NO_PROCESADO,
          CodigoResSegipEnum.NO_ENCONTRADO,
          CodigoResSegipEnum.MULTIPLICIDAD,
          CodigoResSegipEnum.OBSERVADO,
        ].includes(resultado.CodigoRespuesta)
      ) {
        return this.armarRespuesta(false, resultado.DescripcionRespuesta)
      }

      const datosRespuesta = JSON.parse(resultado.ContrastacionEnFormatoJson)
      const observaciones = this.procesarRespuesta(
        datosRespuesta,
        retornarPrimerError
      )

      const exito = observaciones.length === 0
      const mensaje = exito
        ? resultado.DescripcionRespuesta
        : `No coincide ${observaciones.join(', ')}`

      return this.armarRespuesta(exito, mensaje)
    } catch (error) {
      this.logger.error(`SEGIP: ${error}`)
      throw new ExternalServiceException(
        'SEGIP: Ocurrió un problema al contrastar los datos de la persona.'
      )
    }
  }

  armarDatosPersona(datosPersona: VerificarUsuarioSegipDto) {
    const datosCampos = {
      Complemento: '',
      NumeroDocumento: datosPersona.nroDocumento,
      Nombres: datosPersona.nombres,
      PrimerApellido: datosPersona.primerApellido || '--',
      SegundoApellido: datosPersona.segundoApellido || '--',
      FechaNacimiento: dayjs(datosPersona.fechaNacimiento).format('DD/MM/YYYY'),
    }
    if (datosPersona.nroDocumento.includes('-')) {
      datosCampos.NumeroDocumento =
        datosPersona.nroDocumento.split('-').shift() ?? ''
      datosCampos.Complemento = datosPersona.nroDocumento.split('-').pop() ?? ''
    }
    return datosCampos
  }

  procesarRespuesta(respuesta, retornarPrimerError) {
    const datosIncorrectos: Array<string> = []
    if (respuesta?.NumeroDocumento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Número de documento')
    }
    if (respuesta?.Complemento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Complemento')
    }
    if (respuesta?.Nombres === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Nombre(s)')
    }
    if (respuesta?.PrimerApellido === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Primer Apellido')
    }
    if (respuesta?.SegundoApellido === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Segundo Apellido')
    }
    if (respuesta?.FechaNacimiento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Fecha de Nacimiento')
    }
    if (datosIncorrectos.length > 0) {
      return retornarPrimerError ? [datosIncorrectos[0]] : datosIncorrectos
    }
    return []
  }

  armarRespuesta(
    exito: boolean,
    mensaje: string
  ): { finalizado: boolean; mensaje: string } {
    return {
      finalizado: exito,
      mensaje: `SEGIP: ${mensaje}`,
    }
  }
}
