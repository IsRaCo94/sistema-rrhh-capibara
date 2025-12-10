import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { PassportModule } from '@nestjs/passport'
import { UsuarioModule } from '../usuario/usuario.module'
import { AuthenticationController } from './controller/authentication.controller'
import { RefreshTokensController } from './controller/refreshTokens.controller'
import { AuthenticationService } from './service/authentication.service'
import { JwtStrategy } from './strategies/jwt.strategy'
import { LocalStrategy } from './strategies/local.strategy'
import { buildOpenIdClient, OidcStrategy } from './strategies/oidc.strategy'
import { SessionSerializer } from './session.serializer'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UsuarioRepository } from '../usuario/repository/usuario.repository'

import { RefreshTokensRepository } from './repository/refreshTokens.repository'
import { RefreshTokensService } from './service/refreshTokens.service'
import { MensajeriaModule } from '../external-services/mensajeria/mensajeria.module'
import { PersonaService } from '../usuario/service/persona.service'
import { UsuarioRolRepository } from '../authorization/repository/usuario-rol.repository'
import { PersonaRepository } from '../usuario/repository/persona.repository'
import { RolRepository } from '../authorization/repository/rol.repository'
import { Persona } from '../usuario/entity/persona.entity'
import { Usuario } from '../usuario/entity/usuario.entity'
import { RefreshTokens } from './entity/refreshTokens.entity'
import { TokensProcesados } from './entity/tokens-procesados.entity'
import { UsuarioRol } from '../authorization/entity/usuario-rol.entity'
import { Rol } from '../authorization/entity/rol.entity'
import { Provider } from '@nestjs/common/interfaces/modules/provider.interface'
import { TokensProcesadosRepository } from './repository/tokensProcesados.repository'
import { CryptoService } from './service/cifrarToken.service'
import { Session } from './entity/session.entity'

const OidcStrategyFactory: Provider = {
  provide: 'OidcStrategy',
  useFactory: async (autenticacionService: AuthenticationService) => {
    const client = await buildOpenIdClient()

    if (!client) {
      return undefined
    }

    return new OidcStrategy(autenticacionService, client)
  },
  inject: [AuthenticationService],
}

@Module({
  imports: [
    PassportModule.register({ session: true, defaultStrategy: 'oidc' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRES_IN') },
      }),
    }),
    UsuarioModule,
    ConfigModule,
    TypeOrmModule.forFeature([
      Persona,
      Usuario,
      RefreshTokens,
      TokensProcesados,
      UsuarioRol,
      Rol,
      Session,
    ]),
    MensajeriaModule,
  ],
  controllers: [AuthenticationController, RefreshTokensController],
  providers: [
    AuthenticationService,
    PersonaService,
    RefreshTokensService,
    LocalStrategy,
    JwtStrategy,
    OidcStrategyFactory,
    SessionSerializer,
    RolRepository,
    PersonaRepository,
    UsuarioRepository,
    RefreshTokensRepository,
    UsuarioRolRepository,
    TokensProcesadosRepository,
    CryptoService,
  ],
  exports: [AuthenticationService],
})
export class AuthenticationModule {}
