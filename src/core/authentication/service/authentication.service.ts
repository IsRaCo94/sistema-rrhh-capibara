import { BaseService } from '../../../common/base'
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
import {
  AccionesTokensProcesados,
  Status,
  USUARIO_NORMAL,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { Configurations } from '../../../common/params'
import { Messages } from '../../../common/constants/response-messages'
import dayjs from 'dayjs'
import { MensajeriaService } from '../../external-services/mensajeria/mensajeria.service'
import { PersonaDto } from '../../usuario/dto/persona.dto'
import { ConfigService } from '@nestjs/config'
import { PersonaService } from '../../usuario/service/persona.service'
import { TemplateEmailService } from '../../../common/templates/templates-email.service'
import { Usuario } from '../../usuario/entity/usuario.entity'
import {
  CambioRolDto,
  GeneraTokenRolDto,
  activarInactivarTokenDto,
} from '../dto/index.dto'
import { EntidadService } from 'src/application/admin/entidades/service'
import {
  criterioDuracion,
  rolesValidosParaGeneracionDeToken,
} from 'src/common/constants/generacion.token.rol'
import { RolEnum } from 'src/core/authorization/rol.enum'
import { TokensProcesadosRepository } from '../repository/tokensProcesados.repository'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'
import { CryptoService } from './cifrarToken.service'

@Injectable()
export class AuthenticationService extends BaseService {
  // eslint-disable-next-line max-params
  constructor(
    private readonly personaService: PersonaService,
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly refreshTokensService: RefreshTokensService,
    private readonly mensajeriaService: MensajeriaService,
    private readonly entidadService: EntidadService,
    private tokensProcesadosRepository: TokensProcesadosRepository,
    private readonly cryptoService: CryptoService,
    @Inject(ConfigService) private readonly configService: ConfigService
  ) {
    super()
  }

  private async verificarBloqueo(usuario: Usuario) {
    if (usuario.intentos < Configurations.WRONG_LOGIN_LIMIT) {
      return false
    }

    if (usuario.fechaBloqueo) {
      return !(usuario.fechaBloqueo && dayjs().isAfter(usuario.fechaBloqueo))
    }

    // generar código y fecha de desbloqueo
    const codigo = TextService.generateUuid()
    const fechaBloqueo = dayjs().add(
      Configurations.MINUTES_LOGIN_LOCK,
      'minute'
    )
    await this.usuarioService.actualizarDatosBloqueo(
      usuario.id,
      codigo,
      fechaBloqueo.toDate()
    )
    // enviar código por email
    const urlDesbloqueo = `${this.configService.get(
      'URL_FRONTEND'
    )}/desbloqueo?q=${codigo}`

    const template =
      TemplateEmailService.armarPlantillaBloqueoCuenta(urlDesbloqueo)

    await this.mensajeriaService.sendEmail(
      usuario.correoElectronico ?? '',
      Messages.SUBJECT_EMAIL_ACCOUNT_LOCKED,
      template
    )
    return true
  }

  async generarIntentoBloqueo(usuario: Usuario) {
    if (dayjs().isAfter(usuario.fechaBloqueo)) {
      // restaurar datos bloqueo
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

    // verificar si la cuenta esta bloqueada
    const verificacionBloqueo = await this.verificarBloqueo(respuesta)

    if (verificacionBloqueo) {
      throw new UnauthorizedException(Messages.USER_BLOCKED)
    }

    const pass = TextService.decodeBase64(contrasena)

    if (!(await TextService.compare(pass, respuesta.contrasena))) {
      await this.generarIntentoBloqueo(respuesta)
      throw new UnauthorizedException(Messages.INVALID_USER_CREDENTIALS)
    }
    // si se logra autenticar con éxito => reiniciar contador de intentos a 0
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

    const token = this.jwtService.sign(payload)
    // construir respuesta
    const data = {
      access_token: token,
      ...usuario,
      idRol: rol.idRol,
      rol: rol.rol,
      //Todo: revisar si es necesario devolver la entidad
      //tipoEntidad: entidad?.tipoInstancia,
    }
    // crear refresh_token
    const refreshToken = await this.refreshTokensService.create(user.id)
    await this.refreshTokensService.registrarTokenRefrescado(
      token,
      refreshToken.id
    )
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

    // actualizar datos persona
    if (
      datosPersona.nombres !== persona.nombres ||
      datosPersona.primerApellido !== persona.primerApellido ||
      datosPersona.segundoApellido !== persona.segundoApellido ||
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      await this.usuarioService.actualizarDatosPersona(persona)
    }

    return {
      id: respuesta.id,
      roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
    }
  }

  async validarOCrearUsuarioOidc(
    persona: PersonaDto,
    datosUsuario: {
      correoElectronico: string
    }
  ) {
    const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)

    if (!respuesta) {
      // No existe persona, o no cuenta con un usuario - registrar

      const respPersona = await this.personaService.buscarPersonaPorCI(persona)

      if (!respPersona) {
        // No existe la persona en base de datos, crear registro completo de persona

        await this.usuarioService.crearConCiudadaniaV2(
          persona,
          datosUsuario,
          USUARIO_NORMAL
        )

        const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)

        if (!respuesta) {
          return null
        }

        return {
          id: respuesta.id,
          roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
        }
      }

      // Persona existe en base de datos, solo crear usuario
      if (respPersona.estado === Status.INACTIVE) {
        throw new UnauthorizedException(Messages.INACTIVE_PERSON)
      }

      // Actualizar datos persona
      if (
        respPersona.nombres !== persona.nombres ||
        respPersona.primerApellido !== persona.primerApellido ||
        respPersona.segundoApellido !== persona.segundoApellido ||
        respPersona.fechaNacimiento !== persona.fechaNacimiento
      ) {
        await this.usuarioService.actualizarDatosPersona(persona)
      }
      // Crear usuario y rol
      await this.usuarioService.crearConPersonaExistente(
        respPersona.id,
        respPersona.nroDocumento,
        datosUsuario,
        USUARIO_NORMAL
      )

      const respuesta = await this.usuarioService.buscarUsuarioPorCI(persona)

      if (!respuesta) {
        return null
      }

      return {
        id: respuesta.id,
        roles: respuesta.usuarioRol.map((usuarioRol) => usuarioRol.rol.rol),
      }
    }

    // Persona y usuario existen en BD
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
      throw new UnauthorizedException(Messages.CIUDADANO_ELIMINADO)
    }

    if (
      datosPersona.nombres !== persona.nombres ||
      datosPersona.primerApellido !== persona.primerApellido ||
      datosPersona.segundoApellido !== persona.segundoApellido ||
      datosPersona.fechaNacimiento !== persona.fechaNacimiento
    ) {
      // Actualizar datos de persona
      await this.usuarioService.actualizarDatosPersona(persona)
    }
    /// En caso de que el usuario haya sido registrado localmente, pero luego haya iniciado sesión con Ciudadanía
    if (!respuesta.ciudadaniaDigital) {
      await this.usuarioService.actualizarDatos(
        respuesta.id,
        {
          roles: respuesta.usuarioRol.map((value) => value.rol.id),
          ciudadaniaDigital: true,
        },
        USUARIO_SISTEMA
      )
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
    // crear refresh_token
    const refreshToken = await this.refreshTokensService.create(user.id)
    // construir respuesta
    const token = this.jwtService.sign(payload)
    const data = {
      access_token: this.jwtService.sign(payload),
    }
    await this.refreshTokensService.registrarTokenRefrescado(
      token,
      refreshToken.id
    )
    return {
      refresh_token: { id: refreshToken.id },
      data,
    }
  }

  /*
    Servicio ajeno a la autenticación principal.
    Solo genera tokens con rol específico para aprobar documentos de ciudadanía.
  */
  async CrearTokenConRol(usuarioAuditoria: string, data: GeneraTokenRolDto) {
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
    const infoToken = this.jwtService.decode(tokenPlano, { complete: true })
    const signature = infoToken?.signature ?? null

    const tokenCifrado = this.cryptoService.encrypt(tokenPlano)

    await this.usuarioService.registrarTokenGenerado(
      tokenCifrado,
      signature,
      usuarioAuditoria
    )
    return { access_token: tokenPlano }
  }

  async validarDatosAlGenerarToken(datos: GeneraTokenRolDto) {
    const rol = await this.usuarioService.buscarRolPorId(String(datos.idrol))

    if (!rol) {
      throw new UnauthorizedException(`El rol no existe.`)
    }
    if (!rolesValidosParaGeneracionDeToken.includes(rol.rol as RolEnum)) {
      throw new PreconditionFailedException('Rol no válido para generar token')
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

  async obtenerTokenPorHash(hashToken: string) {
    const token = await this.tokensProcesadosRepository.buscarPorHash(hashToken)
    if (!token) {
      throw new PreconditionFailedException('No existe ese token.')
    }

    const tokenValido = this.cryptoService.decrypt(token.token)
    return tokenValido
  }
}
