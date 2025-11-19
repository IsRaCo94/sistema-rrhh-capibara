import { UnauthorizedException } from '@nestjs/common'
import { RolesSinUsuario, Status } from '../../../common/constants'
import { DataSource } from 'typeorm'
import { Usuario } from 'src/core/usuario/entity/usuario.entity'
import { LoggerService, SQLLogger } from 'src/core/logger'
import { UsuarioRol } from '../entity/usuario-rol.entity'
import { Rol } from '../entity/rol.entity'
import { Persona } from 'src/core/usuario/entity/persona.entity'
import { RefreshTokens } from 'src/core/authentication/entity/refreshTokens.entity'
import { TokensProcesados } from 'src/core/authentication/entity/tokens-procesados.entity'
import { JwtService } from '@nestjs/jwt'

export class UsuarioGuard {
  private static dataSource: DataSource
  private static logger = new LoggerService()
  private static jwtService = new JwtService()
  static async initializeDataSource() {
    if (!UsuarioGuard.dataSource) {
      UsuarioGuard.dataSource = new DataSource({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        schema: process.env.DB_SCHEMA,
        synchronize: false,
        logger: new SQLLogger({
          logger: LoggerService.getInstance(),
          level: {
            query: true,

            error: true,
          },
        }),
        entities: [
          Usuario,
          UsuarioRol,
          Rol,
          Persona,
          RefreshTokens,
          TokensProcesados,
        ], // Agrega la entidad Usuario al DataSource
      })

      await UsuarioGuard.dataSource.initialize()
    }
  }

  static async VerificarUsuarioActivo(idUsuario: string) {
    await UsuarioGuard.initializeDataSource()
    const usuario = await UsuarioGuard.dataSource.manager.findOne(Usuario, {
      where: { id: idUsuario },
    })

    if (!usuario) {
      throw new UnauthorizedException('Usuario no valido')
    }

    if (
      usuario.estado !== Status.ACTIVE &&
      usuario.estado !== Status.NEW_USER
    ) {
      throw new UnauthorizedException('Su cuenta ha sido desactivada')
    }
  }

  static async isTokenRevoked(idRefreshToken: string) {
    await UsuarioGuard.initializeDataSource()
    const revokedToken = await UsuarioGuard.dataSource
      .getRepository(RefreshTokens)
      .createQueryBuilder('refreshTokens')
      .where(`(id = :id)`, {
        id: idRefreshToken,
      })
      .getOne()
    if (revokedToken) {
      return revokedToken.isRevoked
    }
    return false
  }

  static async isAccessTokenRevoked(hash: string) {
    await UsuarioGuard.initializeDataSource()
    const revokedToken = await UsuarioGuard.dataSource
      .getRepository(TokensProcesados)
      .createQueryBuilder('tokensProcesados')
      .where('tokensProcesados.hashToken = :hashToken', {
        hashToken: hash,
      })
      .getOne()
    if (revokedToken) {
      return revokedToken.estado === Status.ACTIVE ? false : true
    }
    return false
  }

  static async ValidarTokenEsteActivo(token: any, idRefreshToken: string) {
    const payload = this.jwtService.decode(token, { complete: true })
    if (RolesSinUsuario.includes(payload.payload.rol)) {
      //vemos si en la info del token esta un rol sin usuario
      await UsuarioGuard.initializeDataSource()
      const tokenActivo = await UsuarioGuard.dataSource
        .getRepository(TokensProcesados)
        .createQueryBuilder('tokensProcesados')
        .where('tokensProcesados.hashToken = :hashToken', {
          hashToken: payload.signature,
        })
        .andWhere('tokensProcesados.estado = :estado', {
          estado: Status.ACTIVE,
        })
        .getOne()
      if (!tokenActivo) {
        throw new UnauthorizedException(
          'Su token no es valido o ha sido desactivado'
        )
      }
    } else {
      // Si refresh token revocado
      if (idRefreshToken) {
        const isTokenRevoked = await UsuarioGuard.isTokenRevoked(idRefreshToken)
        if (isTokenRevoked) {
          throw new UnauthorizedException('Token ha sido revocado')
        }
      }
      // Si access token revocado
      const isAccessTokenRevoked = await UsuarioGuard.isAccessTokenRevoked(
        payload.signature
      )
      if (isAccessTokenRevoked) {
        throw new UnauthorizedException('Token ha sido revocado')
      }
    }
  }
}
