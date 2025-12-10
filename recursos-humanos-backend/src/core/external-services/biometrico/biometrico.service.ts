import {
  HttpException,
  HttpStatus,
  Injectable,
  PreconditionFailedException,
} from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { DateService } from '../../../common/lib/date.service'
import {
  UsuarioDto,
  UsuarioBiometricoDto,
  UsuarioDatoBiometricoDto,
  UsuarioHuellaDto,
  UsuarioDtov2,
} from './dto/usuario.dto'
import { catchError, lastValueFrom, map, throwError, timeout } from 'rxjs'
import { Messages } from '../../../common/constants/response-messages'

@Injectable()
export class BiometricoAgeticService {
  logger: any
  constructor(private httpService: HttpService) {}

  async obtenerMarcacionesPorUsuario(idUsuario: string, ip: string) {
    const fechaInicio = DateService.obtenerFechaActualConMinutosRestados(6)
    const fechaFin = DateService.obtenerFechaActualConMinutosRestados(1)
    const url = `${ip}/v1/obtenerMarcacionesDeUsuarioRangoFechas/${fechaInicio}/${fechaFin}/${idUsuario}`
    try {
      const response = await this.httpService.get(url).toPromise()
      return {
        finalizado: true,
        mensaje: null,
        datos: response?.data,
      }
    } catch (error) {
      return {
        finalizado: false,
        mensaje: error.message,
        datos: [],
      }
    }
  }

  async obtenerMarcacionesPorFechas(
    ipBiometrico: string,
    puerto: number,
    fechaInicio: string,
    fechaFin: string
  ) {
    const ipPuerto = ipBiometrico + ':' + puerto
    const OBTENER_MARCACION_TODOS_USUARIOS = 0
    const url = `${ipPuerto}/v1/obtenerMarcacionesDeUsuarioRangoFechas/${fechaInicio}/${fechaFin}/${OBTENER_MARCACION_TODOS_USUARIOS}`

    try {
      const response = await this.httpService.get(url).toPromise()
      return {
        finalizado: true,
        mensaje: null,
        datos: response?.data,
      }
    } catch (error) {
      return {
        finalizado: false,
        mensaje: error.message,
        datos: [],
      }
    }
  }

  async verificarUsuario(
    usuario: UsuarioDto,
    auth: UsuarioDatoBiometricoDto
  ): Promise<boolean> {
    try {
      const ipPuerto = this.obtenerIpPuerto(auth)
      const url = `${ipPuerto}/personal`
      const token = await this.obtenerTokenAutenticacion(auth)
      if (!token)
        throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }

      const response = await lastValueFrom(
        this.httpService.get(url, { headers }).pipe(
          catchError((error) => {
            return throwError(
              () =>
                new Error(
                  `Ocurrió un error en la comunicación con el biométrico: ${error}`
                )
            )
          })
        )
      )
      if (response && response.data) {
        const usuarios = response.data
        const estaRegistrado = usuarios.find(
          (usuarioBiometrico: UsuarioBiometricoDto) =>
            usuarioBiometrico.idUsuario ===
              Number(usuario.id_usuario_al_marcar) &&
            usuarioBiometrico.nombre === usuario.usuario
        )

        return !!estaRegistrado
      } else {
        throw new Error(
          'No se pudo obtener el registro de usuarios del biométrico.'
        )
      }
    } catch (error) {
      throw new Error(error.message || error)
    }
  }

  //TO DO: Recuperar usuario contraseña del biometrico de la base.
  //UsuarioDatoBiometricoDto
  async obtenerTokenAutenticacion(
    auth: UsuarioDatoBiometricoDto
  ): Promise<string> {
    try {
      const headers = {
        'Content-Type': 'application/json',
      }
      const ipPuerto = this.obtenerIpPuerto(auth)
      const url = `${ipPuerto}/auth`

      const { data } = await lastValueFrom(
        this.httpService.post(url, { ...auth.login }, { headers })
      )

      if (!data) throw new Error(Messages.FINGERPRINT_CONNECTION_ERROR)

      if (data && data.access_token) {
        return data.access_token
      } else {
        throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)
      }
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new HttpException(
        // Messages.FINGERPRINT_CONNECTION_ERROR,
        error,
        HttpStatus.SERVICE_UNAVAILABLE
      )
    }
  }

  // TODO: Mejorar manejo de excepciones, evitar anidar errores
  async obtenerTokenAutenticacionOnline(
    auth: UsuarioDatoBiometricoDto
  ): Promise<string> {
    try {
      const headers = {
        'Content-Type': 'application/json',
      }

      const { url, puerto } = auth
      const ipPuerto = url + ':' + puerto
      const urlAuth = `${ipPuerto}/auth`

      const response = await lastValueFrom(
        this.httpService.post(urlAuth, auth.login, { headers }).pipe(
          timeout(500),
          map((resp) => {
            return resp
          }),
          catchError((error) => {
            this.logger.error(
              `${Messages.FINGERPRINT_CONNECTION_ERROR}: ${error}`
            )
            return throwError(
              () => new Error(Messages.FINGERPRINT_CONNECTION_ERROR)
            )
          })
        )
      ).catch((error) => {
        this.logger.error(`${auth.url}: ${error}`)
        // Handle the error here
      })
      if (!response) throw new Error(Messages.FINGERPRINT_CONNECTION_ERROR)

      if (response && response.data && response.data.access_token) {
        return response.data.access_token
      } else {
        throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)
      }
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)
    }
  }

  async crearUsuario(usuario: UsuarioDto, auth: UsuarioDatoBiometricoDto) {
    try {
      const ipPuerto = this.obtenerIpPuerto(auth)
      const url = `${ipPuerto}/v1/registrarUsuario`
      const estaRegistrado = await this.verificarUsuario(usuario, auth)

      if (!estaRegistrado) {
        await lastValueFrom(
          this.httpService.post(url, {
            usuario: usuario.usuario,
            id_usuario_al_marcar: usuario.id_usuario_al_marcar,
          })
        )
      }
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(Messages.FINGERPRINT_CONNECTION_ERROR)
    }
  }

  async solicitarHuellaParaRegistro(
    idUsuario: string,
    auth: UsuarioDatoBiometricoDto
  ) {
    const token = await this.obtenerTokenAutenticacion(auth)
    if (!token) throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

    const ipPuerto = this.obtenerIpPuerto(auth)
    const url = `${ipPuerto}/huellas`

    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }
      return await lastValueFrom(
        this.httpService.post(url, { id: idUsuario }, { headers })
      )
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(error)
    }
  }

  async borrarHuella(idUsuario: string, auth: UsuarioDatoBiometricoDto) {
    const url = auth.url
    const token = await this.obtenerTokenAutenticacion(auth)
    if (!token) throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

    const borrarHuella = `${url}/personal/${idUsuario}/huellas`
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }
      const response = await lastValueFrom(
        this.httpService.delete(borrarHuella, { headers })
      )

      return response
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(error)
    }
  }

  async borrarHuellaYUsuario(
    idUsuario: string,
    auth: UsuarioDatoBiometricoDto
  ) {
    try {
      const token = await this.obtenerTokenAutenticacion(auth)
      if (!token)
        throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

      const ipPuerto = this.obtenerIpPuerto(auth)
      const url = `${ipPuerto}/personalhuella/${idUsuario}/huellas`

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }
      const { data } = await lastValueFrom(
        this.httpService.delete(url, { headers })
      )
      return data
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(error)
    }
  }

  async sincronizarHuellas(
    userHuella: UsuarioHuellaDto[],
    auth: UsuarioDatoBiometricoDto
  ) {
    const ipPuerto = this.obtenerIpPuerto(auth)
    const token = await this.obtenerTokenAutenticacion(auth)
    if (!token) throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

    const url = `${ipPuerto}/sincronizar/ejecutar`

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }
    const data = { datos: userHuella }
    const response = await lastValueFrom(
      this.httpService.post(url, data, { headers })
    )

    return response?.data
  }

  async obtenerHuellaUsuario(
    idUsuario: string,
    auth: UsuarioDatoBiometricoDto
  ) {
    const ipPuerto = this.obtenerIpPuerto(auth)
    const token = await this.obtenerTokenAutenticacion(auth)
    if (!token) throw new Error(Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION)

    const url = `${ipPuerto}/huellas`

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }
    const data = { id: idUsuario }
    const response = await lastValueFrom(
      this.httpService.request({
        method: 'GET',
        url,
        data,
        headers,
        validateStatus: (status) =>
          (status >= 200 && status < 300) || status === 404,
      })
    )
    return response?.data
  }

  async verificarHuellas(
    idsUsuarios: UsuarioDtov2[],
    auth: UsuarioDatoBiometricoDto
  ) {
    const ipPuerto = this.obtenerIpPuerto(auth)
    const token = await this.obtenerTokenAutenticacion(auth)
    if (!token)
      throw new PreconditionFailedException(
        Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION
      )
    const url = `${ipPuerto}/sincronizar/verificar`

    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }

      const data = { datos: idsUsuarios }
      const response = await lastValueFrom(
        this.httpService.post(url, data, { headers })
      )
      return response?.data
    } catch (error) {
      this.logger.error(`${auth.url}: ${error}`)
      throw new Error(error)
    }
  }

  obtenerIpPuerto(datos: UsuarioDatoBiometricoDto) {
    const { url, puerto } = datos
    if (
      url === undefined ||
      url === null ||
      puerto === undefined ||
      puerto === null
    ) {
      throw new Error(
        '[AGETIC] Los datos para la obtención del token están incompletos.'
      )
    } else {
      return url + ':' + puerto
    }
  }
}
