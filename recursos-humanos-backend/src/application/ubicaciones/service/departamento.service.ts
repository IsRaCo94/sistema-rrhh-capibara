import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DepartamentoRepository } from '../repository/departamento.repository'
import { Injectable } from '@nestjs/common'

@Injectable()
export class DepartamentoService {
  constructor(private departamentoRepository: DepartamentoRepository) {}
  async listar(paginacionQueryDto: PaginacionQueryDto) {
    try {
      return await this.departamentoRepository.listar(paginacionQueryDto)
    } catch (error) {
      throw new Error(error)
    }
  }
  async listarTodos() {
    try {
      return await this.departamentoRepository.listarTodos()
    } catch (error) {
      throw new Error(error)
    }
  }
}
