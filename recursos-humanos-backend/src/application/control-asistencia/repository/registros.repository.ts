import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DataSource, EntityManager } from 'typeorm'
import { CreateRegistroDto } from '../dto/registro.dto'
import { Registro } from '../entity/registro.entity'
import { Injectable } from '@nestjs/common'

@Injectable()
export class RegistroRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerPorMarcacionAsistencia(
    idMarcacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .where('registro.idMarcacion = :idMarcacion', {
        idMarcacion: idMarcacion,
      })
      .getOne()
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .select([
        'registro.id',
        'registro.fecha',
        'tabla.id',
        'tabla.hora',
        'tabla.dispositivo',
        'tabla.ubicacion',
      ])
      .innerJoin('registro.tablas', 'tabla')
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(registro.codigo like :filtro or registro.nombre ilike :filtro or registro.descripcion ilike :filtro or registro.grupo ilike :filtro)',
        { filtro: `%${filtro}%` }
      )
    }
    return await query.getManyAndCount()
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = await this.dataSource
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .select([
        'registro.id',
        'registro.fecha',
        'tabla.id',
        'tabla.hora',
        'tabla.dispositivo',
        'tabla.ubicacion',
      ])
      .innerJoin('registro.tablas', 'tabla')
      .orderBy('registro.id', 'ASC')
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(registro.descripcion ilike :filtro or registro.nombre ilike :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(Registro)
      .createQueryBuilder('registro')

      .select([
        'registro.id',
        'registro.fecha',
        'tabla.id',
        'tabla.hora',
        'tabla.dispositivo',
        'tabla.ubicacion',
      ])
      .innerJoin('registro.tablas', 'tabla')
      .where('registro.grupo = :grupo', {
        grupo,
      })
      .getMany()
  }

  async crear(
    registroDto: CreateRegistroDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const registro = new Registro({
      idAsistencia: registroDto.idAsistencia,
      idMarcacion: registroDto.idMarcacion,
      usuarioCreacion: usuarioAuditoria,
    })
    const repository = transaction ? transaction : this.dataSource
    return await repository.getRepository(Registro).save(registro)
  }

  async crearRegistros(registros: Registro[]): Promise<void> {
    await this.dataSource
      .createQueryBuilder()
      .insert()
      .into(Registro)
      .values(registros)
      .execute()
  }

  async obtenerMarcacionesPorAsistencia(idAsistencia: string) {
    return await this.dataSource
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .leftJoin('registro.marcacion', 'marcacion')
      .select([
        'registro.id',
        'marcacion.idUsuarioMarcacion',
        'marcacion.hora',
        'marcacion.fecha',
        'marcacion.hash',
      ])
      .where('registro.idAsistencia = :idAsistencia', {
        idAsistencia,
      })
      .getMany()
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .where({ id: id })
      .getOne()
  }

  async eliminarRegistro(id: string) {
    return await this.dataSource.getRepository(Registro).delete(id)
  }

  async eliminarPorIdAsistencia(
    idAsistencia: string,
    transaccion?: EntityManager
  ) {
    const repository = transaccion ? transaccion : this.dataSource
    return await repository
      .getRepository(Registro)
      .createQueryBuilder('registro')
      .innerJoinAndSelect('registro.asistencia', 'asistencia')
      .delete()
      .from(Registro)
      .where('asistencia.id = :idAsistencia', { idAsistencia })
      .execute()
  }
}
