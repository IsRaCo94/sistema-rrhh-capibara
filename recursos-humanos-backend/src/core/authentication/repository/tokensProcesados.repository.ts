import { DataSource } from 'typeorm'

import { Injectable } from '@nestjs/common'
import { TokensProcesados } from '../entity/tokens-procesados.entity'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'
import { Order, Status } from 'src/common/constants'

@Injectable()
export class TokensProcesadosRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorIdYIdRefreshToken(hashToken: string, idRefreshToken: string) {
    return await this.dataSource
      .getRepository(TokensProcesados)
      .createQueryBuilder('tokensProcesados')
      .where('tokensProcesados.hashToken = :hashToken', { hashToken })
      .andWhere(`tokensProcesados.idRefreshToken = :idRefreshToken`, {
        idRefreshToken,
      })
      .getOne()
  }

  async registrarTokenRefrescado(tokenProcesado: Partial<TokensProcesados>) {
    return await this.dataSource
      .getRepository(TokensProcesados)
      .save(tokenProcesado)
  }

  async ListarTokensGenerados(paginacion: PaginacionQueryDto, accion: string) {
    const { limite, saltar } = paginacion
    const query = this.dataSource
      .getRepository(TokensProcesados)
      .createQueryBuilder('tokensProcesados')
      .where('tokensProcesados.accion = :accion', { accion })
    if (limite) {
      query.take(limite).skip(saltar)
    }
    query.orderBy('tokensProcesados.id', Order.DESC)
    return await query.getManyAndCount()
  }

  async buscarPorHash(hashToken: string) {
    return await this.dataSource
      .getRepository(TokensProcesados)
      .createQueryBuilder('tokensProcesados')
      .where('tokensProcesados.hashToken = :hashToken', { hashToken })
      .getOne()
  }

  async ActivarInactivarToken(
    hashToken: string,
    activar: boolean,
    usuarioAuditoria: string
  ) {
    return await this.dataSource.getRepository(TokensProcesados).update(
      { hashToken: hashToken },
      {
        estado: activar ? Status.ACTIVE : Status.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
        fechaModificacion: new Date(),
      }
    )
  }

  async revocar(hashToken: string, usuarioAuditoria: string) {
    return await this.dataSource.getRepository(TokensProcesados).update(
      { hashToken: hashToken },
      {
        estado: Status.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
        fechaModificacion: new Date(),
      }
    )
  }
}
