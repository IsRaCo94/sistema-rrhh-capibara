import { Injectable } from '@nestjs/common'
import { Status } from '../../../common/constants'
import { DataSource, EntityManager } from 'typeorm'
import { CrearExperienciaLaboralDto } from '../dto/experiencia-laboral.dto'
import {
  ExperienciaLaboral,
  ExperienciaLaboralEstado,
} from '../entities/experiencia-laboral.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@Injectable()
export class ExperienciaLaboralRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    experienciaLaboralDto: CrearExperienciaLaboralDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const experienciaLaboral = new ExperienciaLaboral({
      ...experienciaLaboralDto,
      usuarioCreacion: usuarioAuditoria,
      estado: Status.ACTIVE,
    })
    return await (
      transaction?.getRepository(ExperienciaLaboral) ??
      this.dataSource.getRepository(ExperienciaLaboral)
    ).save(experienciaLaboral)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: PaginacionQueryDto
  ) {
    const { limite, saltar } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(ExperienciaLaboral)
      .createQueryBuilder('experienciaLaboral')
      .leftJoin('experienciaLaboral.documento', 'documento')
      .select([
        'experienciaLaboral.id',
        'experienciaLaboral.pais',
        'experienciaLaboral.entidad',
        'experienciaLaboral.cargo',
        'experienciaLaboral.fechaInicio',
        'experienciaLaboral.fechaFin',
        'experienciaLaboral.tipoEntidad',
        'experienciaLaboral.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('experienciaLaboral.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })

    query
      .take(limite)
      .skip(saltar)
      .orderBy('experienciaLaboral.fechaInicio', 'ASC')
    return await query.getManyAndCount()
  }

  async editarExperienciaLaboral(
    idExperienciaLaboral: string,
    experienciaLaboral: ExperienciaLaboral,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(ExperienciaLaboral) ??
      this.dataSource.getRepository(ExperienciaLaboral)
    ).update(idExperienciaLaboral, experienciaLaboral)
  }

  async buscarPorIdSoloExperiencia(id: string) {
    return await this.dataSource
      .getRepository(ExperienciaLaboral)
      .createQueryBuilder('experienciaLaboral')
      .where({ id: id })
      .getOne()
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(ExperienciaLaboral)
      .createQueryBuilder('experienciaLaboral')
      .leftJoinAndSelect('experienciaLaboral.documento', 'documento')
      .where({ id: id })
      .getOne()
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(ExperienciaLaboral)
      .createQueryBuilder('experienciaLaboral')
      .leftJoin('experienciaLaboral.documento', 'documento')
      .select([
        'experienciaLaboral.id',
        'experienciaLaboral.pais',
        'experienciaLaboral.entidad',
        'experienciaLaboral.cargo',
        'experienciaLaboral.fechaInicio',
        'experienciaLaboral.fechaFin',
        'experienciaLaboral.tipoEntidad',
        'experienciaLaboral.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('experienciaLaboral.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('experienciaLaboral.estado = :estado', {
        estado: ExperienciaLaboralEstado.ACTIVE,
      })
      .orderBy('experienciaLaboral.id', 'DESC')
    return await query.getManyAndCount()
  }
  async eliminarExperienciaLaboral(
    idExperienciaLaboral: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(ExperienciaLaboral) ??
      this.dataSource.getRepository(ExperienciaLaboral)
    ).delete(idExperienciaLaboral)
  }
}
