import { Injectable } from '@nestjs/common'
import {
  DataSource,
  EntityManager,
  LessThan,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm'
import {
  Order,
  Status,
  TipoCorte,
  TiposAsignacionPuesto,
} from '../../../common/constants'
import { FechaCorte, FechaCorteEstado } from '../entity/fecha-corte.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  ActualizarFechaCorteDto,
  ActualizarPeriodoDto,
  CrearPeriodoDto,
} from '../dto/fecha-corte.dto'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import {
  Documento,
  DocumentoEstado,
} from '../../../application/solicitud-salida/entities/documento.entity'
import { FiltrosListaReportesAsistencia } from '../dto/asistencia.dto'

@Injectable()
export class FechaCorteRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerFechaCorteEnCurso(
    tipoCorte?: string,
    transaccion?: EntityManager
  ) {
    const repository = transaccion ? transaccion : this.dataSource
    const resultado = repository
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
      ])
      .where('_estado = :estado', { estado: Status.IN_PROGRESS })
      .orderBy('fechaCorte.id', Order.DESC)

    if (tipoCorte) {
      resultado.andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte })
    }

    return await resultado.getOne()
  }

  async obtenerFechaCorteEnCursoPorFecha(
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
      ])
      .where('_estado = :estado', { estado: Status.IN_PROGRESS })
      .andWhere('fechaCorte.tipo = :tipoCorte', {
        tipoCorte: TipoCorte.ASISTENCIA,
      })
      .andWhere(
        '((:fecha BETWEEN fechaCorte.fechaInicial AND fechaCorte.fechaFinal) or (fechaCorte.fechaInicial <= :fecha and fechaCorte.fechaFinal IS NULL))',
        { fecha }
      )
      .getOne()
  }

  async obtenerFechaCorteSinReporte(
    fecha: string,
    tipoAsignacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
      ])
      .where('_estado in (:...estado)', {
        estado: [Status.IN_PROGRESS, Status.FINISHED],
      })
      .andWhere('fechaCorte.tipo = :tipoCorte', {
        tipoCorte: TipoCorte.ASISTENCIA,
      })
      .andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion: tipoAsignacion,
      })
      .andWhere(
        '((:fecha BETWEEN fechaCorte.fechaInicial AND fechaCorte.fechaFinal) or (fechaCorte.fechaInicial <= :fecha and fechaCorte.fechaFinal IS NULL))',
        { fecha }
      )
      .getOne()
  }

  async obtenerFechasCortes(
    paginacionQueryDto: PaginacionQueryDto,
    tipoCorte: TipoCorte
  ) {
    const { limite, saltar, filtro, tipoAsignacion } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
        'fechaCorte.estado',
      ])
      .where('fechaCorte.tipo = :tipoCorte', { tipoCorte })
      .orderBy('fechaCorte.mes', Order.ASC)
      .take(limite)
      .skip(saltar)

    if (filtro) {
      const gestion = Number(filtro)
      query.andWhere('(fechaCorte.gestion = :gestion)', {
        gestion: gestion,
      })
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }

    return await query.getMany()
  }

  async obtenerTodosPeriodos(tipo: TipoCorte, idsFechasCorte: string[]) {
    const query = this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .leftJoinAndSelect('fechaCorte.documento', 'documento')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
        'fechaCorte.estado',
      ])
      .where(`fechaCorte.estado IN (:...estados) `, {
        estados: [
          FechaCorteEstado.IN_PROGRES,
          FechaCorteEstado.FINISHED,
          FechaCorteEstado.CLOSED,
        ],
      })
      .andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte: tipo })
    if (idsFechasCorte.length > 0) {
      query.andWhere('fechaCorte.id not in (:...idsFechasCorte)', {
        idsFechasCorte,
      })
    }
    query.orderBy('fechaCorte.mes', Order.ASC)
    return await query.getMany()
  }

  async listarPeriodos(
    tipo: TipoCorte,
    estados?: Status[],
    gestion?: number,
    tipoAsignacion?: string
  ) {
    const estadosArray: Status[] = [
      FechaCorteEstado.IN_PROGRES,
      FechaCorteEstado.FINISHED,
      FechaCorteEstado.CLOSED,
    ]
    if (estados && estados.length > 0) {
      estadosArray.push(...estados)
    }
    const query = this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
        'fechaCorte.estado',
      ])
      .where(`fechaCorte.estado IN (:...estados) `, {
        estados: estadosArray,
      })
      .andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte: tipo })
      .orderBy('fechaCorte.mes', Order.ASC)
    if (gestion) {
      query.andWhere('fechaCorte.gestion = :gestion', { gestion })
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }
    return await query.getMany()
  }

  async listarPeriodosAsistencia(tipo: TipoCorte) {
    const query = this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
        'fechaCorte.estado',
      ])
      .where(`fechaCorte.estado not in (:...estados) `, {
        estados: [FechaCorteEstado.PENDING],
      })
      .andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte: tipo })
      .orderBy('fechaCorte.gestion', Order.ASC)
      .addOrderBy('fechaCorte.mes', Order.ASC)
    return await query.getMany()
  }

  async obtenerGestiones(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro, tipoAsignacion } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select('fechaCorte.gestion', 'gestion')
      .addSelect('COUNT(*)', 'cantidad_de_meses')
    if (filtro) {
      query.where('fechaCorte.tipo = :tipoCorte', { tipoCorte: filtro })
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }
    query
      .groupBy('fechaCorte.gestion')
      .orderBy('fechaCorte.gestion', Order.DESC)
      .take(limite)
      .skip(saltar)
    return query.getRawMany()
  }

  async obtenerIdsFechaCorte(gestion: number) {
    return await this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select(['fechaCorte.id as id'])
      .where(`fechaCorte.gestion = :gestion`, { gestion })
      .andWhere(`fechaCorte.estado in (:...estado)`, {
        estado: [FechaCorteEstado.IN_PROGRES, FechaCorteEstado.CLOSED],
      })
      .getRawMany()
  }

  async actualizarFechaCorte(
    id: string,
    fechaCorteDto: ActualizarFechaCorteDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const datosActualizar: QueryDeepPartialEntity<FechaCorte> = new FechaCorte({
      ...fechaCorteDto,
      usuarioModificacion: usuarioAuditoria,
    })
    return await (transaction
      ? transaction.getRepository(FechaCorte).update(id, datosActualizar)
      : this.dataSource.getRepository(FechaCorte).update(id, datosActualizar))
  }

  async obtenerUltimoRegistro({
    gestion,
    estado,
    tipoCorte,
    tipoAsignacion,
    transaction,
  }: {
    gestion?: number | null
    estado?: string | null
    tipoCorte: string
    tipoAsignacion?: string
    transaction?: EntityManager
  }) {
    const repository = transaction ? transaction : this.dataSource
    const query = await repository
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select(['id', 'mes', 'gestion', 'fecha_final'])
      .where('fechaCorte.tipo = :tipoCorte', { tipoCorte })

    if (gestion && estado) {
      query.where({
        gestion: LessThan(gestion),
      })
      query.andWhere('fechaCorte.estado = :estado', { estado: estado })
    } else {
      if (gestion) {
        query.andWhere('fechaCorte.gestion = :gestion', { gestion: gestion })
      }
      if (estado) {
        query.andWhere('fechaCorte.estado = :estado', { estado: estado })
      }
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }
    query.orderBy('fechaCorte.fecha_final', Order.DESC)
    return query.getRawOne()
  }

  async obtenerPeriodoPorFecha(fecha: string, tipoCorte: string) {
    const query = await this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .where({
        fechaFinal: MoreThanOrEqual(fecha),
      })
      .andWhere({
        fechaInicial: LessThanOrEqual(fecha),
      })
      .andWhere({ tipo: tipoCorte })
    return query.getOne()
  }

  async crearPeriodos(
    periodosDto: CrearPeriodoDto[],
    tipo: TipoCorte,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const periodosNuevos = periodosDto.map((periodo) => {
      const fechaCorte = new FechaCorte({
        fechaInicial: periodo.fechaInicial,
        fechaFinal: periodo.fechaFinal,
        mes: periodo.mes,
        gestion: periodo.gestion,
        tipo: tipo,
        estado: periodo.estado,
        usuarioCreacion: usuarioAuditoria,
        tipoAsignacion: periodo.tipoAsignacion
          ? (periodo.tipoAsignacion as TiposAsignacionPuesto)
          : TiposAsignacionPuesto.ITEM,
      })
      return fechaCorte
    })

    return await repository.getRepository(FechaCorte).save(periodosNuevos)
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .where('fechaCorte.id = :id', { id })
      .getOne()
  }

  async actualizarPeriodos(
    periodosDto: ActualizarPeriodoDto[],
    usuarioAuditoria: string
  ) {
    const periodosNuevos = periodosDto.map((periodo) => {
      const fechaCorte = new FechaCorte({
        id: periodo.id,
        fechaInicial: periodo.fechaInicial,
        fechaFinal: periodo.fechaFinal,
        usuarioModificacion: usuarioAuditoria,
      })
      return fechaCorte
    })

    return Promise.all(
      periodosNuevos.map(
        async (periodo) =>
          await this.dataSource
            .getRepository(FechaCorte)
            .update(periodo.id, periodo)
      )
    )
  }

  async obtenerPeriodoDocumentoRelacionados(tipoCorte: string) {
    const query = await this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .leftJoinAndSelect('fechaCorte.documento', 'documento')
      .where('fechaCorte.tipo = :tipoCorte', { tipoCorte })
      .andWhere('fechaCorte.estado IN (:...estados)', {
        estados: [
          FechaCorteEstado.CLOSED,
          FechaCorteEstado.IN_PROGRES,
          FechaCorteEstado.PENDING,
          FechaCorteEstado.FINISHED,
        ],
      })
      .andWhere('documento.estado IN (:...estado)', {
        estado: [
          DocumentoEstado.CREADO,
          DocumentoEstado.SOLICITADO,
          DocumentoEstado.APROBADO_CD,
          DocumentoEstado.CERRADO,
          DocumentoEstado.SOLICITADO,
        ],
      })
      .select([
        'fechaCorte.id',
        'fechaCorte.mes',
        'fechaCorte.estado',
        'fechaCorte.gestion',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'documento.id',
        'documento.estado',
        'documento.nombre',
        'documento.fechaCreacion',
        'documento.fechaModificacion',
        'documento.tipoReporte',
      ])
      .orderBy('fechaCorte.gestion', Order.DESC)
      .addOrderBy('fechaCorte.mes', Order.DESC)
      .addOrderBy('fechaCorte.id', Order.DESC)
      .getMany()
    return query
  }

  async obtenerDocumentosAsistencia(
    filtros: FiltrosListaReportesAsistencia,
    tipoCorte: string
  ) {
    const { limite, saltar } = filtros
    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .leftJoinAndSelect('documento.fechaCorte', 'fechaCorte')
      .where('fechaCorte.tipo = :tipoCorte', { tipoCorte })
      .andWhere('fechaCorte.estado IN (:...estados)', {
        estados: [
          FechaCorteEstado.CLOSED,
          FechaCorteEstado.IN_PROGRES,
          FechaCorteEstado.PENDING,
          FechaCorteEstado.FINISHED,
        ],
      })
      .andWhere('documento.estado IN (:...estado)', {
        estado: [
          DocumentoEstado.CREADO,
          DocumentoEstado.SOLICITADO,
          DocumentoEstado.APROBADO_CD,
          DocumentoEstado.CERRADO,
          DocumentoEstado.SOLICITADO,
          DocumentoEstado.APROBADO_CD,
        ],
      })
      .select([
        'fechaCorte.id',
        'fechaCorte.mes',
        'fechaCorte.estado',
        'fechaCorte.gestion',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'documento.id',
        'documento.estado',
        'documento.nombre',
        'documento.fechaCreacion',
        'documento.fechaModificacion',
        'documento.tipoReporte',
        'documento.transactionCode',
      ])
      .orderBy('fechaCorte.gestion', Order.DESC)
      .addOrderBy('fechaCorte.mes', Order.DESC)
      .addOrderBy('fechaCorte.id', Order.DESC)
      .addOrderBy('documento.id', Order.DESC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async obtenerPeriodoEnCurso() {
    return await this.dataSource
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
        'fechaCorte.mes',
        'fechaCorte.gestion',
      ])
      .where(`fechaCorte.estado = :estado`, { estado: Status.IN_PROGRESS })
      .andWhere(`fechaCorte.tipo = :tipoCorte`, {
        tipoCorte: TipoCorte.ASISTENCIA,
      })
      .orderBy('fechaCorte.id', Order.DESC)
      .getOne()
  }

  async obtenerFechaCortePorFechaActual(
    fechaActual: string,
    tipoCorte?: string,
    gestion?: number,
    transaction?: EntityManager,
    tipoAsignacion?: string
  ) {
    const repo = transaction ? transaction : this.dataSource
    const query = repo
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .where(
        ':fechaActual BETWEEN fechaCorte.fechaInicial AND fechaCorte.fechaFinal',
        {
          fechaActual,
        }
      )
    if (tipoCorte) {
      query.andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte })
    }
    if (gestion) {
      query.andWhere('fechaCorte.gestion = :gestion', { gestion })
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }
    return await query.getMany()
  }

  async obtenerFechaCortePorFechaActualSinGestion(
    fechaActual: string,
    tipoCorte?: string,
    transaction?: EntityManager
  ) {
    const repo = transaction ? transaction : this.dataSource
    const query = repo
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .where(
        ':fechaActual BETWEEN fechaCorte.fechaInicial AND fechaCorte.fechaFinal',
        {
          fechaActual,
        }
      )
    if (tipoCorte) {
      query.andWhere('fechaCorte.tipo = :tipoCorte', { tipoCorte })
    }
    return await query.getMany()
  }

  async obtenerFechasCortesPorTipoCorteOGestion(
    tipoCorte: string,
    gestion?: number,
    tipoAsignacion?: string,
    transaction?: EntityManager
  ) {
    const repo = transaction ? transaction : this.dataSource
    const query = repo
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .where('fechaCorte.tipo = :tipoCorte', { tipoCorte })
    if (gestion) {
      query.andWhere('fechaCorte.gestion = :gestion', { gestion })
    }
    if (tipoAsignacion) {
      query.andWhere('fechaCorte.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion,
      })
    }
    query.orderBy('fechaCorte.mes', Order.ASC)

    return await query.getMany()
  }

  async actualizarEstadoFechasCortes(
    ids: string[],
    estado: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction ? transaction : this.dataSource
    return await repo
      .getRepository(FechaCorte)
      .createQueryBuilder()
      .update(FechaCorte)
      .set({ estado, usuarioModificacion: usuarioAuditoria })
      .where('id IN (:...ids)', { ids })
      .execute()
  }

  async obtenerFechaCorte(fecha: string, transaccion?: EntityManager) {
    const repo = transaccion ? transaccion : this.dataSource

    const query = repo
      .getRepository(FechaCorte)
      .createQueryBuilder('fechaCorte')
      .select([
        'fechaCorte.id',
        'fechaCorte.fechaInicial',
        'fechaCorte.fechaFinal',
      ])
      .where('_estado = :estado', { estado: Status.IN_PROGRESS })
      .andWhere('fechaCorte.tipo = :tipoCorte', {
        tipoCorte: TipoCorte.ASISTENCIA,
      })
      .andWhere(
        ':fecha BETWEEN fechaCorte.fechaInicial AND fechaCorte.fechaFinal',
        { fecha }
      )
    return await query.getOne()
  }
}
