import { Injectable } from '@nestjs/common'
import {
  EstadoDocumentos,
  Status,
  TiposDocumento,
} from '../../../common/constants'
import { DataSource, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Documento, DocumentoEstado } from '../entities/documento.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { FiltroListaReportePersona } from '../../../application/reportes/dto/personal.dto'
import { FiltrosListaReportesBoletas } from '../../../application/control-asistencia/dto/asistencia.dto'

@Injectable()
export class DocumentoRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    documento: Partial<Documento>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nuevoDocumento = new Documento(documento)
    nuevoDocumento.usuarioCreacion = usuarioAuditoria
    const repository = transaction
      ? transaction.getRepository(Documento)
      : this.dataSource.getRepository(Documento)
    return await repository.save(nuevoDocumento)
  }

  async actualizar(
    id: string,
    documento: Partial<Documento>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const nuevoDocumento: QueryDeepPartialEntity<Documento> = new Documento({
      ...documento,
      usuarioModificacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(Documento) ??
      this.dataSource.getRepository(Documento)
    ).update(id, nuevoDocumento)
  }

  async obtenerPorUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .leftJoinAndSelect('documento.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where('documento.idUsuario = :idUsuario', { idUsuario })
      .andWhere('documento.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Documento) ??
      this.dataSource.getRepository(Documento)
    )
      .createQueryBuilder('documento')
      .where('documento.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida,
      })
      .getOne()
  }

  async obtenerDocumentosPorIdSolicitudSalida(idSolicitudSalida: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida,
      })
      .getMany()
  }

  async obtenerDocumentosPorIdDatoLaboral(idDatoLaboral: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idDatoLaboral = :idDatoLaboral', {
        idDatoLaboral,
      })
      .getMany()
  }

  async obtenerPorNombre(nombre: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.nombre = :nombre', { nombre })
      .getOne()
  }

  async obtenerPorRequestUuid(requestUuid: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.requestUuid = :requestUuid', { requestUuid })
      .getOne()
  }

  async obtenerPorIdEntidad(idEntidad: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idEntidad = :idEntidad', { idEntidad })
      .getOne()
  }

  async obtenerReportesBoletasSalida(filtros: FiltrosListaReportesBoletas) {
    const { limite, saltar } = filtros
    const query = await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .select([
        'documento.id',
        'documento.nombre',
        'documento.estado',
        'documento.fechaCreacion',
        'documento.metadatos',
      ])
      .where('documento.estado in (:...estado)', {
        estado: [DocumentoEstado.CREADO],
      })
      .andWhere('documento.tipo=:tipo', {
        tipo: TiposDocumento.REPORTE_BOLETAS_SALIDA,
      })
      .orderBy('documento.id', 'DESC')
      .take(limite)
      .skip(saltar)
      .getManyAndCount()
    return query
  }

  async obtenerReporte(
    tipoReporte: string,
    filtros: FiltroListaReportePersona
  ) {
    const { limite, saltar } = filtros
    const query = await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .select([
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'documento.estado',
      ])
      .where('documento.tipo = :tipoReporte', {
        tipoReporte,
      })
      .orderBy('documento.fechaCreacion', 'DESC')
      .take(limite)
      .skip(saltar)
      .getManyAndCount()
    return query
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where({ id: id })
      .getOne()
  }

  async buscarPorFechaCorte(idFechaCorte: string) {
    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idFechaCorte = :idFechaCorte', { idFechaCorte })
    return await query.getOne()
  }

  async buscarPorFechaCorteEstadoCerrado(
    idFechaCorte: string,
    tipoReporte: string
  ) {
    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idFechaCorte = :idFechaCorte', { idFechaCorte })
      .andWhere('documento.estado = :estado', {
        estado: DocumentoEstado.CERRADO,
      })
      .andWhere('documento.tipoReporte = :tipoReporteDoc', {
        tipoReporteDoc: tipoReporte,
      })
    return await query.getMany()
  }

  async verificarFechaCorteExistente(
    idFechaCorte: string,
    tipoReporte: string
  ) {
    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idFechaCorte = :idFechaCorte', { idFechaCorte })
      .andWhere('documento.tipoReporte = :tipoReporte', { tipoReporte })
    return await query.getOne()
  }

  async buscarPorTipoReporte(
    idFechaCorte: string,
    filtro: FiltroReporteAsistenciaDto
  ) {
    const { tipoFuncionario } = filtro
    const query = this.dataSource
      .getRepository(Documento)
      .createQueryBuilder('documento')
      .where('documento.idFechaCorte = :idFechaCorte', { idFechaCorte })
    if (tipoFuncionario) {
      query.andWhere('documento.tipoReporte in (:...tipoFuncionario)', {
        tipoFuncionario,
      })
    }
    return await query.getOne()
  }

  async eliminar(idDocumento: string, transaction?: EntityManager) {
    const eliminar = transaction
      ? transaction.getRepository(Documento).delete(idDocumento)
      : this.dataSource.getRepository(Documento).delete(idDocumento)
    return await eliminar
  }

  async eliminarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    const repository = transaction
      ? transaction.getRepository(Documento)
      : this.dataSource.getRepository(Documento)
    return await repository.delete({ idSolicitudSalida })
  }

  async buscarUsuarioPorId(idUsuario: string) {
    const usuarios = await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
      ])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
    return usuarios
  }

  async buscarPorIdGestionReporte(
    idGestion: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(Documento) ??
      this.dataSource.getRepository(Documento)
    )
      .createQueryBuilder('documento')
      .where('documento.idGestion = :idGestion', { idGestion })
      .andWhere('documento.estado != :estadoDocumento', {
        estadoDocumento: EstadoDocumentos.INACTIVO,
      })
      .getMany()
  }
}
