import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { Issuer } from 'openid-client'
import { CookieService } from '../../../common/lib/cookie.service'
import { BaseController } from '../../../common/base/base-controller'
import { LocalAuthGuard } from '../guards/local-auth.guard'
import { OidcAuthGuard } from '../guards/oidc-auth.guard'
import { AuthenticationService } from '../service/authentication.service'
import { RefreshTokensService } from '../service/refreshTokens.service'
import { JwtAuthGuard } from '../guards/jwt-auth.guard'
import { ConfigService } from '@nestjs/config'
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import {
  activarInactivarTokenDto,
  CambioRolDto,
  GeneraTokenRolDto,
  ParamhashToken,
} from '../dto/index.dto'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'

@ApiTags('Autenticación')
@Controller()
export class AuthenticationController extends BaseController {
  // eslint-disable-next-line max-params
  constructor(
    private autenticacionService: AuthenticationService,
    private refreshTokensService: RefreshTokensService,
    @Inject(ConfigService) private configService: ConfigService
  ) {
    super()
  }

  @UseGuards(LocalAuthGuard)
  @Post('auth')
  async login(@Req() req: Request, @Res() res: Response) {
    if (!req.user) {
      throw new BadRequestException(
        `Es necesario que este autenticado para consumir este recurso.`
      )
    }
    const result = await this.autenticacionService.autenticar(req.user)

    this.logger.info(`Usuario: ${result.data.id} ingresó al sistema`)
    const refreshToken = result.refresh_token.id
    return res
      .cookie(
        this.configService.get('REFRESH_TOKEN_NAME') || '',
        refreshToken,
        CookieService.makeConfig(this.configService)
      )
      .status(200)
      .send({ finalizado: true, mensaje: 'ok', datos: result.data })
  }

  @UseGuards(JwtAuthGuard)
  @Patch('cambiarRol')
  async changeRol(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CambioRolDto
  ) {
    if (!req.user) {
      throw new BadRequestException(
        `Es necesario que este autenticado para consumir este recurso.`
      )
    }
    const result = await this.autenticacionService.cambiarRol(req.user, body)

    const refreshToken = result.refresh_token.id
    return res
      .cookie(
        this.configService.get('REFRESH_TOKEN_NAME') || '',
        refreshToken,
        CookieService.makeConfig(this.configService)
      )
      .status(200)
      .send({ finalizado: true, mensaje: 'ok', datos: result.data })
  }

  @UseGuards(OidcAuthGuard)
  @Get('ciudadania-auth')
  async loginCiudadania() {
    //
  }

  @UseGuards(OidcAuthGuard)
  @Get('ciudadania-autorizar')
  async loginCiudadaniaCallback(@Req() req: Request, @Res() res: Response) {
    if (!req.user) {
      return res.status(200).json({})
    }
    const user = req.user
    if (user.error) {
      return await this.logoutCiudadania(req, res, user.error)
    }
    try {
      const result = await this.autenticacionService.autenticarOidc(req.user)
      const refreshToken = result.refresh_token.id

      return res
        .cookie(
          this.configService.get('REFRESH_TOKEN_NAME') || '',
          refreshToken,
          CookieService.makeConfig(this.configService)
        )
        .status(200)
        .json({
          access_token: result.data.access_token,
        })
    } catch (error) {
      this.logger.error('[ciudadania-autorizar] Error en autenticación ', error)
      await this.logoutCiudadania(req, res, error.message)
    }
  }

  @ApiOperation({ summary: 'API para logout digital' })
  @ApiBearerAuth()
  @Get('logout')
  async salirCiudadania(@Req() req: Request, @Res() res: Response) {
    await this.logoutCiudadania(req, res)
  }

  async logoutCiudadania(
    @Req() req: Request,
    @Res() res: Response,
    mensaje = ''
  ) {
    const jid = req.cookies.jid || ''
    if (jid) {
      await this.refreshTokensService.removeByid(jid)
    }

    const idToken =
      req.user?.tokenSet?.id_token ||
      req.user?.idToken ||
      req.session?.passport?.user?.idToken ||
      null

    req.session.destroy(() => ({}))
    
    res.clearCookie('connect.sid')
    res.clearCookie('jid', jid)
    const idUsuario = req.headers.authorization
      ? JSON.parse(
          Buffer.from(
            `${req.headers.authorization}`.split('.')[1],
            'base64'
          ).toString()
        ).id
      : null

    this.logger.info('authentication', {
      mensaje: 'Salió del sistema',
      metadata: { usuario: idUsuario },
    })

    try {
      const issuer = await Issuer.discover(
        this.configService.get('OIDC_ISSUER') || ''
      )
      const urlEndSession = issuer.metadata.end_session_endpoint

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const urlResponse = new URL(urlEndSession!)

      urlResponse.searchParams.append(
        'post_logout_redirect_uri',
        this.configService.get('OIDC_POST_LOGOUT_REDIRECT_URI') ?? ''
      )

      if (idToken) {
        urlResponse.searchParams.append('id_token_hint', idToken)
      }

      urlResponse.searchParams.append('mensaje', mensaje)

      return res.status(200).json({
        url: urlResponse.toString(),
      })
    } catch (error) {
      // Si no hay conexión con ciudadanía digital, simplemente retornar success
      return res.status(200).json({
        finalizado: true,
        mensaje: 'Sesión cerrada correctamente',
      })
    }
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Post('generar-token-rol')
  async generarTokenConRol(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: GeneraTokenRolDto
  ) {
    if (!req.user) {
      throw new BadRequestException(
        `Es necesario que este autenticado para consumir este recurso.`
      )
    }
    const usuarioAuditoria = this.getUser(req)
    const result = await this.autenticacionService.CrearTokenConRol(
      body,
      usuarioAuditoria
    )
    return res.status(200).json(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('tokens')
  async listarTokensGenerados(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.autenticacionService.listarTokensProcesador(
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('activar-inactivar/tokens/:hash')
  async cambiarEstadoToken(
    @Param() params: ParamhashToken,
    @Req() req: Request,
    @Body() body: activarInactivarTokenDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const { hash: hashToken } = params
    const result = await this.autenticacionService.activarInactivarToken(
      hashToken,
      body,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @ApiOperation({
    summary: 'Obtener token por parámetro Hash',
  })
  @ApiParam({
    name: 'hash',
    type: String,
    required: true,
    description: 'Hash del token',
  })
  @Get('obtener/token/:hash')
  async obtenerTokenPorHash(@Param('hash') hash: string) {
    const result = await this.autenticacionService.obtenerTokenPorHash(hash)
    return this.success(result)
  }
}
