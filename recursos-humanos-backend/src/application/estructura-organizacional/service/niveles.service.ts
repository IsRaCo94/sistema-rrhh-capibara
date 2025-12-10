import { Inject, Injectable } from '@nestjs/common'
import { NivelRepository } from '../repository/nivel.repository'
import { FiltrosNivelDto } from '../dto/filtro-nivel.dto'
import { BaseService } from '../../../common/base/base-service'

@Injectable()
export class NivelesService extends BaseService {
  constructor(
    @Inject(NivelRepository)
    private nivelRepositorio: NivelRepository
  ) {
    super()
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosNivelDto) {
    const result = await this.nivelRepositorio.listar(
      idGestion,
      paginacionQueryDto
    )
    return result
  }

  async obtenerGradoPorId(id: string) {
    return await this.nivelRepositorio.obtenerGradoPorId(id)
  }
}
