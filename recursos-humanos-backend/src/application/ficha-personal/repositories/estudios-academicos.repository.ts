import { Injectable } from '@nestjs/common'
import { Status, TipoEstudioAcademico } from '../../../common/constants'
import { DataSource, EntityManager } from 'typeorm'
import { CrearEditarEstudioAcademicoDto } from '../dto/estudios-academicos.dto'
import {
  EstudioAcademicoEstado,
  EstudiosAcademicos,
} from '../entities/estudios-academicos.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@Injectable()
export class EstudiosAcademicosRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crearEstudiosAcademicos(
    estudiosAcademicosDto: CrearEditarEstudioAcademicoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const estudiosAcademicos = new EstudiosAcademicos({
      ...estudiosAcademicosDto,
      usuarioCreacion: usuarioAuditoria,
      estado: Status.ACTIVE,
    })
    return await (
      transaction?.getRepository(EstudiosAcademicos) ??
      this.dataSource.getRepository(EstudiosAcademicos)
    ).save(estudiosAcademicos)
  }

  async editarEstudiosAcademicos(
    idEstudioAcademico: string,
    estudiosAcademicos: EstudiosAcademicos,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(EstudiosAcademicos) ??
      this.dataSource.getRepository(EstudiosAcademicos)
    ).update(idEstudioAcademico, estudiosAcademicos)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    tipo: TipoEstudioAcademico,
    paginacionQueryDto: PaginacionQueryDto
  ) {
    const { limite, saltar } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(EstudiosAcademicos)
      .createQueryBuilder('estudiosAcademicos')
      .leftJoin('estudiosAcademicos.documento', 'documento')
      .select([
        'estudiosAcademicos.id',
        'estudiosAcademicos.tipo',
        'estudiosAcademicos.areaEstudio',
        'estudiosAcademicos.fechaEmision',
        'estudiosAcademicos.institucion',
        'estudiosAcademicos.areaEstudio',
        'estudiosAcademicos.nivel',
        'estudiosAcademicos.otro',
        'estudiosAcademicos.horasAcademicas',
        'estudiosAcademicos.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('estudiosAcademicos.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('estudiosAcademicos.tipo = :tipo', { tipo: tipo })

    query
      .take(limite)
      .skip(saltar)
      .orderBy('estudiosAcademicos.fechaEmision', 'ASC')
    return await query.getManyAndCount()
  }

  async buscarPorIdSoloEstudio(id: string) {
    return await this.dataSource
      .getRepository(EstudiosAcademicos)
      .createQueryBuilder('estudioAcademico')
      .where({ id: id })
      .getOne()
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(EstudiosAcademicos)
      .createQueryBuilder('estudioAcademico')
      .leftJoinAndSelect('estudioAcademico.documento', 'documento')
      .where({ id: id })
      .getOne()
  }

  async listarPorFichaPersonalReporte(
    idFichaPersonal: string,
    tipo: TipoEstudioAcademico
  ) {
    const query = this.dataSource
      .getRepository(EstudiosAcademicos)
      .createQueryBuilder('estudiosAcademicos')
      .leftJoin('estudiosAcademicos.documento', 'documento')
      .select([
        'estudiosAcademicos.id',
        'estudiosAcademicos.tipo',
        'estudiosAcademicos.areaEstudio',
        'estudiosAcademicos.fechaEmision',
        'estudiosAcademicos.institucion',
        'estudiosAcademicos.areaEstudio',
        'estudiosAcademicos.nivel',
        'estudiosAcademicos.otro',
        'estudiosAcademicos.horasAcademicas',
        'estudiosAcademicos.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('estudiosAcademicos.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('estudiosAcademicos.tipo = :tipo', { tipo: tipo })
      .andWhere('estudiosAcademicos.estado = :estado', {
        estado: EstudioAcademicoEstado.ACTIVE,
      })
      .orderBy('estudiosAcademicos.fechaEmision', 'ASC')
    return await query.getManyAndCount()
  }

  async eliminarEstudioAcademico(
    idEstudioAcademico: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(EstudiosAcademicos) ??
      this.dataSource.getRepository(EstudiosAcademicos)
    ).delete(idEstudioAcademico)
  }
}
