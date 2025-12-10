import { Inject, Injectable } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { RegionalRepository } from '../repository/regional.repository'
import { FiltrosRegionalDto } from '../dto/filtro-regional.dto'

@Injectable()
export class RegionalService extends BaseService {
  constructor(
    @Inject(RegionalRepository)
    private regionalRepositorio: RegionalRepository
  ) {
    super()
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosRegionalDto) {
    const result = await this.regionalRepositorio.listar(
      idGestion,
      paginacionQueryDto
    )
    return result
  }
}
