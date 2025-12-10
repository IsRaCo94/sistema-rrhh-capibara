import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { CreatePeriodosDto } from '../dto/periodos.dto'
import { UpdatePeriodosDto } from '../dto/periodos.dto'
import { BaseService } from '../../../common/base/base-service'
import { PeriodoRepository } from '../repository/periodo.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'

@Injectable()
export class PeriodosService extends BaseService {
  constructor(
    @Inject(PeriodoRepository)
    private periodoRepository: PeriodoRepository
  ) {
    super()
  }

  async crear(periodosDto: CreatePeriodosDto, usuarioAuditoria: string) {
    return await this.periodoRepository.crear(periodosDto, usuarioAuditoria)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.periodoRepository.listar(paginacionQueryDto)
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.periodoRepository.listarTodos(paginacionQueryDto)
  }

  async listarPorGrupo(grupo: string) {
    return await this.periodoRepository.listarPorGrupo(grupo)
  }

  async actualizarDatos(
    id: string,
    periodosDto: UpdatePeriodosDto,
    usuarioAuditoria: string
  ) {
    const periodos = await this.periodoRepository.buscarPorId(id)
    if (!periodos) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    await this.periodoRepository.actualizar(id, periodosDto, usuarioAuditoria)
    return { id }
  }
}
