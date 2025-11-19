import { TokenDto } from '../dto/index.dto'
import { BaseService } from '../../../common/base'
import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import dayjs from 'dayjs'
import { ConfigService } from '@nestjs/config'

import { RefreshTokensRepository } from '../repository/refreshTokens.repository'
import { UsuarioService } from '../../usuario/service/usuario.service'

import { Cron } from '@nestjs/schedule'

import dotenv from 'dotenv'
import { Messages } from '../../../common/constants/response-messages'
import { TextService } from '../../../common/lib/text.service'
import { CantidadAccessTokenGenerados } from 'src/common/constants'
import { TokensProcesadosRepository } from '../repository/tokensProcesados.repository'
import { TokensProcesados } from '../entity/tokens-procesados.entity'
import { AccionesTokensProcesados, USUARIO_SISTEMA } from 'src/common/constants'

dotenv.config()

@Injectable()
export class RefreshTokensService extends BaseService {
  constructor(
    @Inject(RefreshTokensRepository)
    private refreshTokensRepository: RefreshTokensRepository,
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly tokensProcesadosRepository: TokensProcesadosRepository
  ) {
    super()
  }

  create(grantId: string) {
    const ttl = parseInt(
      this.configService.get('REFRESH_TOKEN_EXPIRES_IN') || '3600000',
      10
    )
    const currentDate = new Date()
    return this.refreshTokensRepository.crear({
      id: TextService.generateNanoId(),
      grantId,
      iat: currentDate,
      expiresAt: new Date(currentDate.getTime() + ttl),
      isRevoked: false,
      data: {},
    })
  }

  async createAccessToken(refreshTokenId: string, datos: TokenDto) {
    const refreshToken =
      await this.refreshTokensRepository.findById(refreshTokenId)

    if (!refreshToken) {
      throw new NotFoundException(Messages.EXCEPTION_REFRESH_TOKEN_NOT_FOUND)
    }

    if (!dayjs().isBefore(dayjs(refreshToken.expiresAt))) {
      throw new UnauthorizedException(Messages.EXCEPTION_REFRESH_TOKEN_EXPIRED)
    }

    if (refreshToken.isRevoked) {
      throw new UnauthorizedException(Messages.EXCEPTION_TOKEN_REVOKED)
    }

    if (refreshToken.numberOfUses >= CantidadAccessTokenGenerados()) {
      throw new UnauthorizedException(
        Messages.EXCEPTION_REFRESH_TOKEN_COUNT_EXCEEDED
      )
    }

    // usuario
    const usuario = await this.usuarioService.buscarUsuarioId(
      refreshToken.grantId
    )

    const roles = usuario.roles.map((rol) => rol.rol)

    try {
      this.jwtService.verify(datos.token, {
        secret: this.configService.get('JWT_SECRET'),
      })
    } catch (err) {
      if (err.name === 'JsonWebTokenError') {
        this.logger.error(err)
        // handle expired token
        throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
      }
    }
    await this.validarTokenNoSeProcesoAnteriormente(datos.token, refreshTokenId)
    const decode = this.jwtService.decode(datos.token)

    if (!decode) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    const rol = this.usuarioService.obtenerRolActual(
      usuario.roles,
      decode['idRol']
    )

    const payload: PayloadType = {
      id: usuario.id,
      roles,
      idRol: rol.idRol,
      rol: rol.rol,
    }
    const token = this.jwtService.sign(payload)
    const data = {
      access_token: token,
      ...usuario,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    const rft = parseInt(
      this.configService.get('REFRESH_TOKEN_ROTATE_IN') || '0',
      10
    )
    await this.registrarTokenRefrescado(datos.token, refreshTokenId)
    // crear rotación de refresh token
    const sigueVigente = dayjs(refreshToken.expiresAt).diff(dayjs()) < rft

    refreshToken.numberOfUses += 1
    await this.refreshTokensRepository.crear(refreshToken)

    if (!sigueVigente) {
      return {
        data,
        refresh_token: null,
      }
    }

    const newRefreshToken = await this.create(refreshToken.grantId)
    return {
      data,
      refresh_token: { id: newRefreshToken.id },
    }
  }

  async removeByid(id: string) {
    const refreshToken = await this.refreshTokensRepository.findById(id)
    if (!refreshToken) {
      return {}
    }
    return this.refreshTokensRepository.eliminar(refreshToken.id)
  }

  @Cron(process.env.REFRESH_TOKEN_REVISIONS || '0')
  eliminarCaducos() {
    return this.refreshTokensRepository.eliminarTokensCaducos()
  }

  async validarTokenNoSeProcesoAnteriormente(
    token: string,
    refreshTokenId: string
  ) {
    const infoToken = this.jwtService.decode(token, { complete: true })
    if (!infoToken.signature) {
      throw new UnauthorizedException('El formato del token no es válido.')
    }
    const tokenProcesado =
      await this.tokensProcesadosRepository.buscarPorIdYIdRefreshToken(
        infoToken.signature,
        refreshTokenId
      )
    if (tokenProcesado) {
      throw new UnauthorizedException('El token ya ha sido procesado.')
    }
  }

  async registrarTokenRefrescado(token: string, refreshTokenId: string) {
    const infoToken = this.jwtService.decode(token, { complete: true })
    if (!infoToken.signature) {
      throw new UnauthorizedException('Formato de token no valido')
    }
    const tokenRefrescado = new TokensProcesados({
      accion: AccionesTokensProcesados.REFRESH,
      usuarioCreacion: USUARIO_SISTEMA,
      fechaCreacion: new Date(),
      hashToken: infoToken.signature,
      idRefreshToken: refreshTokenId,
      contador: 1,
      token: token,
    })

    await this.tokensProcesadosRepository.registrarTokenRefrescado(
      tokenRefrescado
    )
  }

  async revocarToken(idRefreshToken: string, token: string, idUsuario: string) {
    const payload = this.jwtService.decode(token, { complete: true })
    if (payload) {
      const hash = payload.signature
      await this.tokensProcesadosRepository.revocar(hash, idUsuario)
    }
    return await this.refreshTokensRepository.revocar(idRefreshToken)
  }
}
