import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DataSource } from 'typeorm'
import { CreatePeriodosDto } from '../dto/periodos.dto'
import { Periodo } from '../entity/periodo.entity'
import { Injectable } from '@nestjs/common'
import { UpdatePeriodosDto } from '../dto/periodos.dto'

@Injectable()
export class PeriodoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Periodo)
      .createQueryBuilder('periodos')
      .where({ id: id })
      .getOne()
  }

  async actualizar(
    id: string,
    periodosDto: UpdatePeriodosDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Periodo> = new Periodo({
      ...periodosDto,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dataSource
      .getRepository(Periodo)
      .update(id, datosActualizar)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Periodo)
      .createQueryBuilder('periodo')
      .select(['periodo.id', 'periodo.periodos', 'periodo.tabla'])
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(periodo.codigo LIKE :filtro or periodo.nombre ILIKE :filtro or periodo.descripcion ILIKE :filtro or periodo.grupo ILIKE :filtro)',
        { filtro: `%${filtro}%` }
      )
    }
    return await query.getManyAndCount()
  }
  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = await this.dataSource
      .getRepository(Periodo)
      .createQueryBuilder('periodo')
      .select(['periodo.id', 'periodo.periodos', 'periodo.tabla'])
      .orderBy('periodo.id', 'ASC')
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(periodo.descripcion ILIKE :filtro or periodo.nombre ILIKE :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(Periodo)
      .createQueryBuilder('periodo')

      .select(['periodo.id', 'periodo.periodos', 'periodo.tabla'])
      .where('periodo.grupo = :grupo', {
        grupo,
      })
      .getMany()
  }

  async crear(periodosDto: CreatePeriodosDto, usuarioAuditoria: string) {
    const {
      horaEntrada,
      horaSalida,
      entradaMaxima,
      entradaMinima,
      salidaMaxima,
      salidaMinima,
    } = periodosDto
    const periodo = new Periodo({
      horaEntrada: horaEntrada,
      entradaMaxima: entradaMaxima,
      entradaMinima: entradaMinima,
      horaSalida: horaSalida,
      salidaMaxima: salidaMaxima,
      salidaMinima: salidaMinima,
      usuarioCreacion: usuarioAuditoria,
    })
    return await this.dataSource.getRepository(Periodo).save(periodo)
  }
}
