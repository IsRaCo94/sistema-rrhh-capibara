import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { PaginacionQueryDto } from '../../common/dto/paginacion-query.dto'
import {
  ConfiguracionEstado,
  ConfiguracionSistema,
} from './configuracion-sistema.entity'
import { UpdateConfiguracionSistemaDto } from './dto/update-configuracion-sistema.dto'

@Injectable()
export class ConfiguracionSistemaRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(ConfiguracionSistema)
      .createQueryBuilder('asignacionHorario')
      .where({ id: id })
      .getOne()
  }

  async obtenerPorDefinicion(definicion: string, transaction?: EntityManager) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(ConfiguracionSistema)
      .createQueryBuilder('configuracionSistema')
      .where({ definicion })
      .getOne()
  }

  async actualizar(
    id: string,
    asignacionHorarioDto: UpdateConfiguracionSistemaDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<ConfiguracionSistema> =
      new ConfiguracionSistema({
        ...asignacionHorarioDto,
        usuarioModificacion: usuarioAuditoria,
      })
    return await this.dataSource
      .getRepository(ConfiguracionSistema)
      .update(id, datosActualizar)
  }

  async obtieneConfiguracionSistema(definicion: string) {
    const query = this.dataSource
      .getRepository(ConfiguracionSistema)
      .createQueryBuilder('configuraciones')
      .select([
        'configuraciones.id',
        'configuraciones.definicion',
        'configuraciones.descripcion',
        'configuraciones.configuracionDefault',
      ])
      .where('configuraciones.definicion = :definicion', {
        definicion: definicion,
      })
      .andWhere('configuraciones.estado = :estado', {
        estado: ConfiguracionEstado.ACTIVE,
      })

    return await query.getManyAndCount()
  }
  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(ConfiguracionSistema)
      .createQueryBuilder('asignacionHorario')
      .select([
        'confi.id',
        'asignacionHorario.lunes',
        'asignacionHorario.martes',
        'asignacionHorario.miercoles',
        'asignacionHorario.jueves',
        'asignacionHorario.viernes',
        'asignacionHorario.sabado',
        'asignacionHorario.domingo',
        'asignacionHorario.respaldo',
        'asignacionHorario.gestion',
      ])
      .orderBy('asignacionHorario.id', 'ASC')
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(asignacionHorario.descripcion ilike :filtro or asignacionHorario.nombre ilike :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }
  async asignarUsuario(id: string, idConfiguracionSistema: string) {
    return await this.dataSource
      .createQueryBuilder()
      .update(ConfiguracionSistema)
      .set({ id: id })
      .where('id = :idConfiguracionSistema', {
        idConfiguracionSistema: idConfiguracionSistema,
      })
      .execute()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(ConfiguracionSistema)
      .createQueryBuilder('asignacionHorario')

      .select([
        'asignacionHorario.id',
        'asignacionHorario.lunes',
        'asignacionHorario.martes',
        'asignacionHorario.miercoles',
        'asignacionHorario.jueves',
        'asignacionHorario.viernes',
        'asignacionHorario.sabado',
        'asignacionHorario.domingo',
        'asignacionHorario.respaldo',
        'asignacionHorario.gestion',
      ])
      .where('asignacionHorario.grupo = :grupo', {
        grupo,
      })
      .getMany()
  }
}
