import { Inject, Injectable } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { EscalaSalarialRepository } from '../repository/escala-salarial.repository'

@Injectable()
export class EscalaSalarialService extends BaseService {
  public escalaSalarialRepositoryRef: EscalaSalarialRepository
  constructor(
    @Inject(EscalaSalarialRepository)
    private escalaSalarialRepository: EscalaSalarialRepository
  ) {
    super()
  }

  async obtenerEscalasSalarialesPorGestion(idGestion: string) {
    return await this.escalaSalarialRepository.obtenerEscalasSalarialesPorGestion(
      idGestion
    )
  }
}
