import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Cas, CasEstados } from '../entities/cas.entity'
import { CrearEditarCasDto } from '../dto/cas.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { EstadosCas } from '../../../common/constants'
import { RolEnum } from '../../../core/authorization/rol.enum'

@Injectable()
export class CasRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    casDto: CrearEditarCasDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const cas = new Cas({
      ...casDto,
      usuarioCreacion: usuarioAuditoria,
      estado: casDto.estado ? casDto.estado : CasEstados.REGISTRADO,
    })
    return await (
      transaction?.getRepository(Cas) ?? this.dataSource.getRepository(Cas)
    ).save(cas)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: PaginacionQueryDto,
    rol?: string
  ) {
    const { limite, saltar } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Cas)
      .createQueryBuilder('cas')
      .leftJoin('cas.documento', 'documento')
      .leftJoin('cas.flujo', 'flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select([
        'cas.id',
        'cas.numero_cas',
        'cas.anios',
        'cas.meses',
        'cas.dias',
        'cas.estado',
        'cas.fechaEmision',
        'documento.nombre',
        'documento.nombrePublico',
        'flujo.id',
        'eventoFlujo.id',
        'eventoFlujo.estado',
        'eventoFlujo.observacion',
      ])
      .where('cas.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
    if (rol && rol === RolEnum.RECURSOS_HUMANOS) {
      query.andWhere('cas.estado IN (:...estados)', {
        estados: [
          EstadosCas.ENVIADO,
          EstadosCas.APROBADO,
          EstadosCas.OBSERVADO,
        ],
      })
    }
    query
      .andWhere('cas.estado != :estado', {
        estado: EstadosCas.ELIMINADO,
      })
      .take(limite)
      .skip(saltar)
      .orderBy('cas.id', 'ASC')
    return await query.getManyAndCount()
  }

  async obtenerCasParaCalculoVacaciones(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(Cas)
      .createQueryBuilder('cas')
      .select([
        'cas.id',
        'cas.numero_cas',
        'cas.anios',
        'cas.meses',
        'cas.dias',
        'cas.estado',
        'cas.fechaEmision',
        'cas.fechaAprobado',
      ])
      .where('cas.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })

      .andWhere('cas.estado = :estado', {
        estado: EstadosCas.APROBADO,
      })
      .orderBy('cas.id', 'DESC')
    return await query.getOne()
  }

  async editarCas(idCas: string, cas: Cas, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Cas) ?? this.dataSource.getRepository(Cas)
    ).update(idCas, cas)
  }

  async buscarPorId(id: string, transaction?: EntityManager) {
    const enti =
      transaction?.getRepository(Cas) ?? this.dataSource.getRepository(Cas)
    return await enti
      .createQueryBuilder('cas')
      .where({ id: id })
      .andWhere('cas.estado != :estado', {
        estado: EstadosCas.ELIMINADO,
      })
      .getOne()
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string, rol?: string) {
    const query = this.dataSource
      .getRepository(Cas)
      .createQueryBuilder('cas')
      .leftJoin('cas.documento', 'documento')
      .select([
        'cas.id',
        'cas.numero_cas',
        'cas.anios',
        'cas.meses',
        'cas.dias',
        'cas.estado',
        'cas.fechaEmision',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('cas.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
    if (rol && rol === RolEnum.RECURSOS_HUMANOS) {
      query.andWhere('cas.estado IN (:...estados)', {
        estados: [
          EstadosCas.ENVIADO,
          EstadosCas.APROBADO,
          EstadosCas.OBSERVADO,
        ],
      })
    }
    query
      .andWhere('cas.estado != :estado', {
        estado: EstadosCas.ELIMINADO,
      })
      .orderBy('cas.id', 'ASC')
    return await query.getManyAndCount()
  }

  async listarCasConEstadoEnviado() {
    const query = this.dataSource
      .getRepository(Cas)
      .createQueryBuilder('cas')
      .select(['cas.id'])
      .where('cas.estado = :estado', {
        estado: EstadosCas.ENVIADO,
      })
    return await query.getManyAndCount()
  }

  async listarCasConEstadoEnviadoPorUsuario(idUsuario: string) {
    const query = this.dataSource
      .getRepository(Cas)
      .createQueryBuilder('cas')
      .leftJoin('cas.fichaPersonal', 'fichaPersonal')
      .leftJoin('fichaPersonal.persona', 'persona')
      .leftJoin('persona.usuarios', 'usuarios')
      .select(['cas'])
      .where('cas.estado = :estado', {
        estado: EstadosCas.OBSERVADO,
      })
      .andWhere('usuarios.id = :idUsuario', { idUsuario })
    return await query.getCount()
  }
}
