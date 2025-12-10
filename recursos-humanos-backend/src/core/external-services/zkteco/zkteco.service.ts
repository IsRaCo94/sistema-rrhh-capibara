import { Injectable } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { catchError, lastValueFrom, throwError } from 'rxjs'
import {
  AsistenciaDto,
  ZKTecoDto,
  UsuarioDto,
  ZKTecoHuellaDto,
} from './dto/zkteco.dto'
import { UtilService } from './util'

@Injectable()
export class ZKTecoService {
  constructor(private httpService: HttpService) {}

  async verificarConexion(zkteco: ZKTecoDto) {
    const { ip } = zkteco
    try {
      zkteco.ip = UtilService.removerProtocoloHTTP(ip)
      const { data: respuesta } = await lastValueFrom(
        this.httpService.post('/login', { ...zkteco }, { timeout: 5000 }).pipe(
          catchError((error) => {
            return throwError(
              () => new Error(`Ocurrió un error de comunicación: ${error}`)
            )
          })
        )
      )
      return respuesta
    } catch (error) {
      throw new Error(`[ZKTeco ${ip}] ${error.message || error}`)
    }
  }

  async registrarUsuario(zkteco: ZKTecoDto, datos: UsuarioDto) {
    const { ip } = zkteco
    try {
      zkteco.ip = UtilService.removerProtocoloHTTP(ip)
      const cuerpo = { ...zkteco, datos: datos }
      const { data } = await lastValueFrom(
        this.httpService.post('/usuario/enrolar', { ...cuerpo }).pipe(
          catchError((error) => {
            return throwError(
              () => new Error(`Ocurrió un error de comunicación: ${error}`)
            )
          })
        )
      )
      return data
    } catch (error) {
      throw new Error(`[ZKTeco ${ip}] ${error.message || error}`)
    }
  }

  async obtenerUsuarios(zkteco: ZKTecoDto) {
    const { ip } = zkteco
    try {
      zkteco.ip = UtilService.removerProtocoloHTTP(ip)
      const { data: respuesta } = await lastValueFrom(
        this.httpService.post('/usuario', { ...zkteco }).pipe(
          catchError((error) => {
            return throwError(
              () => new Error(`Ocurrió un error de comunicación: ${error}`)
            )
          })
        )
      )
      return respuesta
    } catch (error) {
      throw new Error(`[ZKTeco ${ip}] ${error.message || error}`)
    }
  }

  async obtenerAsistencias(datos: AsistenciaDto) {
    const { ip } = datos
    try {
      datos.ip = UtilService.removerProtocoloHTTP(ip)
      const { data: respuesta } = await lastValueFrom(
        this.httpService.post('/asistencia', { ...datos }).pipe(
          catchError((error) => {
            return throwError(
              () => new Error(`Ocurrió un error de comunicación: ${error}`)
            )
          })
        )
      )

      return respuesta
    } catch (error) {
      throw new Error(`[ZKTeco ${ip}] ${error.message || error}`)
    }
  }

  async obtenerHuella(zkteco: ZKTecoHuellaDto) {
    const { ip } = zkteco
    try {
      zkteco.ip = UtilService.removerProtocoloHTTP(ip)
      const { data: respuesta } = await lastValueFrom(
        this.httpService.post('/usuario/huella', { ...zkteco }).pipe(
          catchError((error) => {
            return throwError(
              () => new Error(`Ocurrió un error de comunicación: ${error}`)
            )
          })
        )
      )
      return respuesta
    } catch (error) {
      throw new Error(`[ZKTeco ${ip}] ${error.message || error}`)
    }
  }
}
