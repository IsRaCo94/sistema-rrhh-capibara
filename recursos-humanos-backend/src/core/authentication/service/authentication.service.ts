import { BaseService } from '../../../common/base/base-service'
import {
  Inject,
  Injectable,
  PreconditionFailedException,
  UnauthorizedException,
} from '@nestjs/common'
import { UsuarioService } from '../../usuario/service/usuario.service'
import { JwtService } from '@nestjs/jwt'
import { TextService } from '../../../common/lib/text.service'
import { RefreshTokensService } from './refreshTokens.service'
import { Status } from '../../../common/constants'
import { Configurations } from '../../../common/params'
import { Messages } from '../../../common/constants/response-messages'
import dayjs from 'dayjs'
import { MensajeriaService } from '../../external-services/mensajeria/mensajeria.service'
import { PersonaDto } from '../../usuario/dto/persona.dto'
import { ConfigService } from '@nestjs/config'
import { TemplateEmailService } from '../../../common/templates/templates-email.service'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import {
  AccionesTokensProcesados,
  activarInactivarTokenDto,
  CambioRolDto,
  GeneraTokenRolDto,
} from '../dto/index.dto'
import { criterioDuracion } from '../../../common/constants/generacion.token.rol'
import { ExternalServiceException } from '../../../common/exceptions/external-service.exception'
import { TokensProcesadosRepository } from '../repository/tokensProcesados.repository'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'
import { CryptoService } from './cifrarToken.service'
import { RolEnum } from 'src/core/authorization/rol.enum'

@Injectable()
export class AuthenticationService extends BaseService {
  // eslint-disable-next-line max-params
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly refreshTokensService: RefreshTokensService,
    private readonly mensajeriaService: MensajeriaService,
    private tokensProcesadosRepository: TokensProcesadosRepository,
    private readonly cryptoService: CryptoService,
    @Inject(ConfigService) private readonly configService: ConfigService
  ) {
    super()
  }

  private async verificarBloqueo(usuario) {
    if (usuario.intentos < Configurations.WRONG_LOGIN_LIMIT) {
      return false
    }

    if (usuario.fechaBloqueo) {
      return !(usuario.fechaBloqueo && dayjs().isAfter(usuario.fechaBloqueo))
    }

    const codigo = TextService.generateUuid()
    const fechaBloqueo = dayjs().add(
      Configurations.MINUTES_LOGIN_LOCK,
      'minute'
    )
    await this.usuarioService.actualizarDatosBloqueo(
      usuario.id,
      codigo,
      fechaBloqueo
    )

    const urlDesbloqueo = `${this.configService.get(
      'URL_FRONTEND'
    )}/desbloqueo?q=${codigo}`

    const template =
      TemplateEmailService.armarPlantillaBloqueoCuenta(urlDesbloqueo)

    await this.mensajeriaService
      .sendEmail(
        usuario.correoElectronico,
        Messages.SUBJECT_EMAIL_ACCOUNT_LOCKED,
        template
      )
      .catch((error) => {
        this.logger.error(
          'Error al enviar email en  servicio de mensajeria',
          error
        )
        throw new ExternalServiceException(
          'MENSAJERIA:CORREO: error al enviar al servicio de mensajeria'
        )
      })
    return true
  }

  async generarIntentoBloqueo(usuario: Usuario) {
    if (dayjs().isAfter(usuario.fechaBloqueo)) {
      await this.usuarioService.actualizarDatosBloqueo(usuario.id, null, null)
      await this.usuarioService.actualizarContadorBloqueos(usuario.id, 1)
      return
    }
    const intento = usuario.intentos + 1
    await this.usuarioService.actualizarContadorBloqueos(usuario.id, intento)
  }

  async validarUsuario(usuario: string, contrasena: string) {
    const respuesta = await this.usuarioService.buscarUsuario(usuario)

    if (!respuesta) {
      return null
    }

    if (respuesta?.usuarioRol.length === 0) {
      throw new UnauthorizedException(Messages.NO_PERMISSION_USER)
    }

    if (respuesta?.estado === Status.PENDING) {
      throw new UnauthorizedException(Messages.PENDING_USER)
    }

    if (respuesta?.estado === Status.INACTIVE) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    const verificacionBloqueo = await this.verificarBloqueo(respuesta)

    if (verificacionBloqueo) {
      throw new UnauthorizedException(Messages.USER_BLOCKED)
    }

    const pass = TextService.decodeBase64(contrasena)

    if (!(await TextService.compare(pass, respuesta.contrasena))) {
      await this.generarIntentoBloqueo(respuesta)
      throw new UnauthorizedException(Messages.INVALID_USER_CREDENTIALS)
    }

    if (respuesta.intentos > 0) {
      await this.usuarioService.actualizarContadorBloqueos(respuesta.id, 0)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol
        .filter((usuarioRol) => usuarioRol.estado === Status.ACTIVE)
        .map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async autenticar(user: PassportUser) {
    const usuario = await this.usuarioService.buscarUsuarioId(user.id)

    const rol = this.usuarioService.obtenerRolActual(usuario.roles, user.idRol)

    const payload: PayloadType = {
      id: user.id,
      roles: user.roles,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    const refreshToken = await this.refreshTokensService.create(user.id)

    const data = {
      access_token: this.jwtService.sign(payload),
      ...usuario,
      idRol: rol.idRol,
      rol: rol.rol,
    }
    return {
      refresh_token: { id: refreshToken.id },
      data,
    }
  }

  async cambiarRol(user: PassportUser, data: CambioRolDto) {
    const usuarioRol = {
      ...user,
      idRol: data.idRol,
    }

    return await this.autenticar(usuarioRol)
  }

  async validarUsuarioOidc(persona: PersonaDto) {
    const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)

    if (!respuesta) {
      return null
    }

    if (respuesta?.usuarioRol.length === 0) {
      throw new UnauthorizedException(Messages.NO_PERMISSION_USER)
    }

    const { persona: datosPersona } = respuesta

    if (respuesta.estado === Status.INACTIVE) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    if (
      datosPersona.nombres !== persona.nombres &&
      datosPersona.primerApellido !== persona.primerApellido &&
      datosPersona.segundoApellido !== persona.segundoApellido &&
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      await this.usuarioService.actualizarDatosPersona(persona)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async validarOCrearUsuarioOidc(persona: PersonaDto) {
    const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)
    if (!respuesta) {
      const nuevoUsuario =
        await this.usuarioService.crearUsuarioCiudadaniaDigital(persona)

      if (!nuevoUsuario) throw new UnauthorizedException(Messages.INVALID_USER)

      return {
        id: nuevoUsuario.id,
        roles: nuevoUsuario.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
      }
    }

    const { estado, persona: datosPersona, usuarioRol } = respuesta

    const tieneRolCiudadanoDigital = usuarioRol.some(
      (usuarioRol) =>
        usuarioRol.rol.rol === RolEnum.CIUDADANO_DIGITAL &&
        usuarioRol.estado === Status.ACTIVE
    )

    if (estado === Status.INACTIVE && !tieneRolCiudadanoDigital) {
      throw new UnauthorizedException(Messages.INACTIVE_USER)
    }

    if (estado !== Status.NEW_USER && tieneRolCiudadanoDigital) {
      throw new UnauthorizedException(Messages.DELETE_USER)
    }

    if (
      datosPersona.nombres !== persona.nombres &&
      datosPersona.primerApellido !== persona.primerApellido &&
      datosPersona.segundoApellido !== persona.segundoApellido &&
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      await this.usuarioService.actualizarDatosPersona(persona)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async autenticarOidc(user: PassportUser) {
    const usuario = await this.usuarioService.buscarUsuarioId(user.id)

    const rol = this.usuarioService.obtenerRolActual(usuario.roles, user.idRol)

    const payload: PayloadType = {
      id: user.id,
      roles: user.roles,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    const refreshToken = await this.refreshTokensService.create(user.id)

    const data = {
      access_token: this.jwtService.sign(payload),
    }
    return {
      refresh_token: { id: refreshToken.id },
      data,
    }
  }

  async CrearTokenConRol(data: GeneraTokenRolDto, usuarioAuditoria: string) {
    await this.validarDatosAlGenerarToken(data)

    const response = await this.usuarioService.buscarRolPorId(
      String(data.idrol)
    )
    if (!response) {
      throw new UnauthorizedException(`El rol no existe.`)
    }

    const rol = { idRol: response.id, rol: response.rol, roles: [response.rol] }

    const segundosEnDia = 60 * 60 * 24
    let segundosExpiracion: number

    switch (data.criterio) {
      case criterioDuracion.DIAS:
        segundosExpiracion = data.cantidad * segundosEnDia
        break
      case criterioDuracion.MESES:
        segundosExpiracion = data.cantidad * 30 * segundosEnDia
        break
      case criterioDuracion.ANOS:
        segundosExpiracion = data.cantidad * 365 * segundosEnDia
        break
      default:
        throw new UnauthorizedException(`Criterios no válidos`)
    }

    const tokenPlano = this.jwtService.sign(rol, {
      expiresIn: segundosExpiracion,
    })
    const infoToken: any = this.jwtService.decode(tokenPlano, {
      complete: true,
    })
    const signature = infoToken?.signature ?? null

    const tokenCifrado = this.cryptoService.encrypt(tokenPlano)

    await this.usuarioService.registrarTokenGenerado(
      tokenCifrado,
      signature,
      usuarioAuditoria
    )
    return { access_token: tokenPlano }
  }

  async listarTokensProcesador(
    paginacion: PaginacionQueryDto
  ): Promise<[any[], number]> {
    const [tokens, total] =
      await this.tokensProcesadosRepository.ListarTokensGenerados(
        paginacion,
        AccionesTokensProcesados.GENERARDO
      )

    const tokensConFechaValidez = tokens.map((tokenObj) => {
      try {
        // 1. Descifrar el token antes de decodificarlo
        const tokenDescifrado = this.cryptoService.decrypt(tokenObj.token)

        // 2. Decodificar el token descifrado
        const payload: any = this.jwtService.decode(tokenDescifrado)

        // 3. Obtener fecha de validez
        const fechaValidez = payload?.exp ? new Date(payload.exp * 1000) : null

        return {
          ...tokenObj,
          fechaValidez,
        }
      } catch (error) {
        return {
          ...tokenObj,
          fechaValidez: null,
        }
      }
    })

    return [tokensConFechaValidez, total]
  }

  async activarInactivarToken(
    hashToken: string,
    body: activarInactivarTokenDto,
    usuarioAuditoria: string
  ) {
    const token = await this.tokensProcesadosRepository.buscarPorHash(hashToken)
    if (!token) {
      throw new PreconditionFailedException('No existe ese token.')
    }

    return this.tokensProcesadosRepository.ActivarInactivarToken(
      hashToken,
      body.activar,
      usuarioAuditoria
    )
  }

  validarDatosAlGenerarToken(datos: GeneraTokenRolDto) {
    if (datos.idrol !== 7) {
      throw new PreconditionFailedException(
        'Soló se puede generar el Token para el rol de Ciudadania Digital'
      )
    }
    if (
      ![
        criterioDuracion.DIAS,
        criterioDuracion.MESES,
        criterioDuracion.ANOS,
      ].includes(datos.criterio)
    ) {
      throw new PreconditionFailedException(
        'Los criterios para la creación no son validos.'
      )
    }

    if (datos.criterio === criterioDuracion.ANOS && datos.cantidad !== 1) {
      throw new PreconditionFailedException(
        'Soló se Puede Generar El token con 1 año de vigencia.'
      )
    }
    if (
      datos.criterio === criterioDuracion.MESES &&
      (datos.cantidad > 12 || datos.cantidad < 1)
    ) {
      throw new PreconditionFailedException(
        'Solo se Puede Generar El Token de 1 a 12 meses de vigencia.'
      )
    }
    if (
      datos.criterio === criterioDuracion.DIAS &&
      (datos.cantidad > 365 || datos.cantidad < 1)
    ) {
      throw new PreconditionFailedException(
        'Solo se Puede Generar Token de 1 a 365 dias de vigencia.'
      )
    }
  }

  async obtenerTokenPorHash(hashToken: string) {
    const token = await this.tokensProcesadosRepository.buscarPorHash(hashToken)
    if (!token) {
      throw new PreconditionFailedException('No existe ese token.')
    }

    const tokenValido = this.cryptoService.decrypt(token.token)
    return tokenValido
  }
}
