import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DataSource } from 'typeorm'
import { Departamento } from '../entity/departamento.entity'
import { Order } from '../../../common/constants'
import { Injectable } from '@nestjs/common'

@Injectable()
export class DepartamentoRepository {
  constructor(private datasource: DataSource) {}

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar } = paginacionQueryDto
    const query = this.datasource
      .getRepository(Departamento)
      .createQueryBuilder('departamento')
      .select(['departamento.id', 'departamento.nombre'])
      .orderBy('departamento.id', Order.ASC)
      .take(limite)
      .skip(saltar)

    return await query.getManyAndCount()
  }

  async listarTodos() {
    const query = this.datasource
      .getRepository(Departamento)
      .createQueryBuilder('departamento')
      .select(['departamento.id', 'departamento.nombre'])
      .orderBy('departamento.id', Order.ASC)
    return await query.getManyAndCount()
  }
}
