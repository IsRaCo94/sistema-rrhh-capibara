import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DataSource, EntityManager } from 'typeorm'
import { CrearMarcacionDto } from '../dto/marcacion.dto'
import { Marcacion } from '../entity/marcacion.entity'
import { Injectable } from '@nestjs/common'
import { DateService } from '../../../common/lib/date.service'
import { Order } from '../../../common/constants'
@Injectable()
export class MarcacionRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerUltimaMarcacion(transaction?: EntityManager) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .select([
        'marcacion.id',
        'marcacion.idUsuarioMarcacion',
        'marcacion.fecha',
        'marcacion.hora',
      ])
      .orderBy('marcacion.fecha', 'DESC')
      .getOne()
  }

  async obtenerMarcacionesDeUsuarioPorFechas(
    fechaInicio: string,
    fechaFin: string,
    idUsuarioMarcacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .select([
        'marcacion.id',
        'marcacion.idUsuarioMarcacion',
        'marcacion.fecha',
        'marcacion.hora',
      ])
      .where(
        'DATE(marcacion.fecha) >=:fechaInicio and DATE(marcacion.fecha) <=:fechaFin',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere('marcacion.idUsuarioMarcacion = :idUsuarioMarcacion', {
        idUsuarioMarcacion: idUsuarioMarcacion,
      })
      .getMany()
  }

  async obtenerMarcaciones(
    idUsuarioMarcacion: string,
    fecha: string,
    hora: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .leftJoinAndSelect('marcacion.registro', 'registro')
      .select([
        'marcacion.id',
        'marcacion.idUsuarioMarcacion',
        'marcacion.fecha',
        'marcacion.hora',
        'registro.id',
      ])
      .where('marcacion.idUsuarioMarcacion = :idUsuarioMarcacion', {
        idUsuarioMarcacion: idUsuarioMarcacion,
      })
      .andWhere('marcacion.fecha = :fecha', {
        fecha: fecha,
      })
      .andWhere('marcacion.hora = :hora', {
        hora: hora,
      })
      .getMany()
  }

  async obtenerMarcacionesPorFecha(fecha: string, transaction?: EntityManager) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .leftJoinAndSelect('marcacion.registro', 'registro')
      .select([
        'marcacion.id',
        'marcacion.idUsuarioMarcacion',
        'marcacion.fecha',
        'marcacion.hora',
        'marcacion.biometrico',
        'registro.id',
      ])
      .where('marcacion.fecha = :fecha', {
        fecha: fecha,
      })
      .getMany()
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .select([
        'marcacion.id',
        'marcacion.hora',
        'marcacion.idUsuarioMarcacion',
        'marcacion.biometrico ',
        'marcacion.fecha',
      ])
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(marcacion.codigo like :filtro or marcacion.nombre ilike :filtro or marcacion.descripcion ilike :filtro or marcacion.grupo ilike :filtro)',
        { filtro: `%${filtro}%` }
      )
    }
    return await query.getManyAndCount()
  }

  async obtenerMarcacionesPorAsistencia(
    idAsistencia: string,
    idUsuario: string
  ) {
    return await this.dataSource
      .getRepository(Marcacion)
      .createQueryBuilder('marcaciones')
      .leftJoinAndSelect('marcaciones.registro', 'registro')
      .leftJoinAndSelect('registro.asistencia', 'asistencia')
      .leftJoinAndSelect('marcaciones.biometrico', 'biometrico')
      .select([
        'marcaciones.idUsuarioMarcacion',
        'marcaciones.hora',
        'marcaciones.fecha',
        'marcaciones.hash',
        'registro.id',
        'registro.idAsistencia',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'biometrico.nombre',
        'biometrico.tipo',
      ])
      .where('asistencia.id = :idAsistencia', {
        idAsistencia: idAsistencia,
      })
      .andWhere('asistencia.idUsuario = :idUsuario', { idUsuario })
      .orderBy('marcaciones.hora', Order.ASC)
      .getMany()
  }

  async listarPorIdAsistencia(idAsistencia: string) {
    return await this.dataSource
      .getRepository(Marcacion)
      .createQueryBuilder('marcaciones')
      .leftJoinAndSelect('marcaciones.registro', 'registro')
      .leftJoinAndSelect('registro.asistencia', 'asistencia')
      .leftJoinAndSelect('marcaciones.biometrico', 'biometrico')
      .select([
        'marcaciones.idUsuarioMarcacion',
        'marcaciones.hora',
        'marcaciones.fecha',
        'marcaciones.hash',
        'registro.id',
        'registro.idAsistencia',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'biometrico.nombre',
        'biometrico.tipo',
      ])
      .where('asistencia.id = :idAsistencia', {
        idAsistencia: idAsistencia,
      })
      .orderBy('marcaciones.hora', Order.ASC)
      .getMany()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .select(['marcacion.id', 'marcacion.marcacion', 'marcacion.tabla'])
      .where('marcacion.grupo = :grupo', {
        grupo,
      })
      .getMany()
  }

  async crear(marcacionDto: CrearMarcacionDto, usuarioAuditoria: string) {
    const { hora, idUsuarioMarcacion } = marcacionDto
    const marcacion = new Marcacion()
    marcacion.idUsuarioMarcacion = idUsuarioMarcacion
    marcacion.fecha = DateService.obtenerFechaActualYYYYMMDD()
    marcacion.hora = hora
    marcacion.usuarioCreacion = usuarioAuditoria
    return await this.dataSource.getRepository(Marcacion).save(marcacion)
  }

  async crearMarcaciones(
    marcaciones: CrearMarcacionDto[],
    transaction?: EntityManager
  ): Promise<void> {
    const repository = transaction ? transaction : this.dataSource
    await repository
      .createQueryBuilder()
      .insert()
      .into(Marcacion)
      .values(marcaciones)
      .execute()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerMarcacionesPorBiometricoYFecha(
    idsBiometricos: string[],
    fecha: string
  ) {
    return await this.dataSource
      .getRepository(Marcacion)
      .createQueryBuilder('marcacion')
      .select([
        'marcacion.idUsuarioMarcacion',
        'marcacion.idBiometrico',
        'marcacion.fecha',
        'marcacion.hora',
        'marcacion.idUsuarioMarcacion || marcacion.idBiometrico || marcacion.fecha || marcacion.hora as marcacion_concatenacion',
      ])
      .where('marcacion.idBiometrico IN (:...idsBiometricos)', {
        idsBiometricos: idsBiometricos,
      })
      .andWhere('marcacion.fecha = :fecha', {
        fecha: fecha,
      })
      .orderBy('marcacion.id', Order.ASC)
      .getRawMany()
  }

  async eliminarMarcacionesPorFecha(
    fecha: string,
    idUsuarioMarcacion: string,
    transaccion?: EntityManager
  ) {
    const manager = transaccion ?? this.dataSource.manager

    await manager
      .createQueryBuilder()
      .delete()
      .from(Marcacion)
      .where('fecha = :fecha', { fecha })
      .andWhere('idUsuarioMarcacion = :idUsuarioMarcacion', {
        idUsuarioMarcacion,
      })
      .execute()
  }
}
