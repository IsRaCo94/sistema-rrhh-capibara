import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { DataSource, EntityManager } from 'typeorm'
import {
  CreateAsistenciaDto,
  ModificarHoarioDeAsistenciaDto,
  UpdateAsistenciaDto,
} from '../dto/asistencia.dto'
import { Asistencia } from '../entity/asistencia.entity'
import { Injectable } from '@nestjs/common'
import { FiltroAsistenciaDto } from '../dto/asistencia.dto'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { DateService } from '../../../common/lib/date.service'
import { Order, Status } from '../../../common/constants'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { LoggerService } from 'src/core/logger/logger.service'
@Injectable()
export class AsistenciaRepository {
  protected logger: LoggerService

  constructor(private dataSource: DataSource) {
    this.logger = LoggerService.getInstance()
  }

  async obtenerAsistenciasPorId(
    idAsistencias: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoinAndSelect('asistencia.usuario', 'usuario')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('asistencia.registro', 'registro')
      .leftJoinAndSelect('registro.marcacion', 'marcacion')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionHorario')
      .select([
        'asistencia',
        'horario.id',
        'horario.nombre',
        'horario.cantidadPeriodos',
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'periodos.incluirMinutosTolerancia',
        'usuario.id',
        'usuario.idDepartamento',
        'asignacionHorario',
        'registro.id',
        'marcacion.hora',
      ])
    query.where('asistencia.id in (:...idAsistencias)', {
      idAsistencias,
    })
    query
      .orderBy('periodos.id', Order.ASC)
      .addOrderBy('marcacion.hora', Order.ASC)
    return await query.getMany()
  }

  async obtenerUsuarioPorIdAsistencia(
    idAsistencia: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.usuario', 'usuario')
      .select(['asistencia.id', 'usuario.id'])
    query.where('asistencia.id = :id', {
      id: idAsistencia,
    })
    return await query.getOne()
  }

  async obtenerAsistenciasPorFechas(
    fechaInicio: string,
    fechaFin: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoinAndSelect('asistencia.usuario', 'usuario')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('asistencia.registro', 'registro')
      .leftJoinAndSelect('registro.marcacion', 'marcacion')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionHorario')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.idUsuario',
        'asistencia.idHorario',
        'horario.nombre',
        'horario.cantidadPeriodos',
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'periodos.incluirMinutosTolerancia',
        'usuario.id',
        'usuario.idDepartamento',
        'asignacionHorario',
        'registro.id',
        'marcacion.hora',
      ])
    query.where('asistencia.fecha between :fechaInicio and :fechaFin', {
      fechaInicio,
      fechaFin,
    })
    query.andWhere('asignacionHorario.estado = :estado', {
      estado: Status.ACTIVE,
    })
    if (idsUsuarios && idsUsuarios.length > 0) {
      query.where('usuario.id in (:...idsUsuarios)', {
        idsUsuarios,
      })
    }
    query.orderBy('periodos.id', Order.ASC).addOrderBy('registro.id', Order.ASC)
    return await query.getMany()
  }

  async obtenerAsistenciasPorRangoFechas(
    fechaInicio: string,
    fechaFin: string,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.usuario', 'usuario')
      .select(['asistencia.id', 'asistencia.idUsuario', 'asistencia.fecha'])
      .where(
        'DATE(asistencia.fecha) >=:fechaInicio and DATE(asistencia.fecha) <=:fechaFin',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere('usuario.id =:idUsuario', {
        idUsuario,
      })
      .getMany()
  }

  async actualizarDatosAsistencia(
    idAsistencia: string,
    datosActualizar: QueryDeepPartialEntity<Asistencia>,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(Asistencia)
      .update(idAsistencia, datosActualizar)
  }

  async actualizarMultiplesAsistencias(
    asistencias: Asistencia[],
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository.getRepository(Asistencia).save(asistencias)
  }

  async actualizar(
    id: string,
    asistenciaDto: UpdateAsistenciaDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Asistencia> = new Asistencia({
      entradaPrimerPeriodo: asistenciaDto.salidaPrimerPeriodo,
      entradaSegundoPeriodo: asistenciaDto.entradaSegundoPeriodo,
      salidaPrimerPeriodo: asistenciaDto.salidaPrimerPeriodo,
      salidaSegundoPeriodo: asistenciaDto.salidaSegundoPeriodo,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dataSource
      .getRepository(Asistencia)
      .update(id, datosActualizar)
  }

  async listar(
    filtroQueryDto: FiltroAsistenciaDto,
    transaction?: EntityManager,
    idUsuario?: string,
    idsUsuarios?: string[]
  ) {
    const {
      fechaDesde,
      fechaHasta,
      usuarios,
      tipoSolicitudSalida,
      limite,
      saltar,
    } = filtroQueryDto
    const repository = transaction ? transaction : this.dataSource

    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoinAndSelect('asistencia.usuario', 'usuario')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionHorario')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('puestoEventual.escalaSalarial', 'escalaSalarialPE')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
        'asistencia.minutosSalidaTempranaPrimerPeriodo',
        'asistencia.minutosSalidaTempranaSegundoPeriodo',
        'asistencia.arrayObservacionEntradaPrimerPeriodo',
        'asistencia.arrayObservacionEntradaSegundoPeriodo',
        'asistencia.arrayObservacionSalidaPrimerPeriodo',
        'asistencia.arrayObservacionSalidaSegundoPeriodo',
        'asistencia.solicitudesSalida',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .orderBy('asistencia.fecha', Order.DESC)
      .addOrderBy('persona.nombres', Order.ASC)

    if (idUsuario) {
      query.andWhere('usuario.id = :idUsuario', { idUsuario })
    }

    if (fechaDesde && fechaHasta) {
      query.andWhere('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
    }

    if (usuarios && !usuarios.includes('1-T')) {
      query.andWhere('usuario.id IN (:...usuarios)', {
        usuarios: usuarios,
      })
    }

    if (tipoSolicitudSalida) {
      query.andWhere('asistencia.solicitudesSalida ::jsonb @> :tipoSolicitud', {
        tipoSolicitud: JSON.stringify([{ tipoSolicitud: tipoSolicitudSalida }]),
      })
    }

    if (idsUsuarios) {
      query.andWhere('usuario.id IN (:...idsUsuarios)', {
        idsUsuarios,
      })
    }

    if (limite > 0 && saltar >= 0) {
      query.take(limite).skip(saltar)
    }

    return await query.getManyAndCount()
  }

  async buscarFichasDeAsistenciasIguales(
    idUsuario: string | null,
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoinAndSelect('asistencia.usuario', 'usuario')
      .select('asistencia.id')
      .where('asistencia.fecha = :fecha', { fecha: fecha })
    if (idUsuario) {
      query.andWhere('usuario.id = :id', { id: idUsuario })
    }

    return await query.getMany()
  }

  async buscarFichaDeAsistencia(
    idUsuario: string | null,
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .innerJoin('asistencia.usuario', 'usuario')
      .innerJoin('asistencia.horario', 'horario')
      .select(['asistencia.id', 'horario.id'])
      .where('asistencia.fecha = :fecha', { fecha: fecha })
      .andWhere('usuario.id = :id', { id: idUsuario })
    const resultado = await query.getOne()
    return resultado
  }

  async buscarFichaAsistenciaPorIdsUsuariosYFecha(
    idsUsuarios: string[],
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .innerJoin('asistencia.usuario', 'usuario')
      .innerJoin('asistencia.horario', 'horario')
      .select(['asistencia.id', 'horario.id', 'usuario.id'])
      .where('asistencia.fecha = :fecha', { fecha: fecha })
      .andWhere('usuario.id IN (:...ids)', { ids: idsUsuarios })
    return await query.getRawMany()
  }

  async crear(
    asistenciaDto: CreateAsistenciaDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const {
      fecha,
      idHorario,
      entradaPrimerPeriodo,
      salidaPrimerPeriodo,
      entradaSegundoPeriodo,
      salidaSegundoPeriodo,
      observacionSalidaPrimerPeriodo,
      observacionSalidaSegundoPeriodo,
      idUsuario,
      idFechaCorte,
    } = asistenciaDto
    const asistencia = new Asistencia()
    asistencia.idUsuario = Number(idUsuario)
    asistencia.fecha = fecha
    asistencia.idHorario = idHorario
    asistencia.entradaPrimerPeriodo = entradaPrimerPeriodo
    asistencia.salidaPrimerPeriodo = salidaPrimerPeriodo
    asistencia.entradaSegundoPeriodo = entradaSegundoPeriodo
    asistencia.salidaSegundoPeriodo = salidaSegundoPeriodo
    asistencia.observacionSalidaPrimerPeriodo = observacionSalidaPrimerPeriodo
    asistencia.observacionSalidaSegundoPeriodo = observacionSalidaSegundoPeriodo
    asistencia.idFechaCorte = idFechaCorte
    asistencia.minutosDeAtrasoPrimerPeriodo = 0
    asistencia.minutosDeAtrasoSegundoPeriodo = 0
    asistencia.minutosSalidaTempranaPrimerPeriodo = 0
    asistencia.minutosSalidaTempranaSegundoPeriodo = 0
    asistencia.dia = DateService.obtenerNombreDia(fecha)
    asistencia.usuarioCreacion = usuarioAuditoria

    try {
      const result = await repository.getRepository(Asistencia).save(asistencia)
      return {
        exito: true,
        mensaje: 'Asistencia registrada correctamente',
        data: result,
      }
    } catch (error) {
      if (error.code === '23505') {
        this.logger.warn(
          `Ya existe una ficha de asistencia para el usuario ${idUsuario} en la fecha ${fecha}`
        )
        return {
          exito: false,

          mensaje: `Ya existe una ficha de asistencia para el usuario ${idUsuario} en la fecha ${fecha}`,
        }
      }

      this.logger.error('Error al registrar la asistencia', error.stack)
      return {
        exito: false,
        mensaje: 'Error al registrar la asistencia',
        error: error.message,
      }
    }
  }

  async totalAtrasosUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .select([
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
      ])
      .where('asistencia.usuario = :idUsuario', { idUsuario })
      .andWhere('asistencia.fecha BETWEEN :fechaInicio AND :fechaFin', {
        fechaFin,
        fechaInicio,
      })
      .getMany()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async listarParaReporteRefrigerio(
    filtroQueryDto: FiltroReporteAsistenciaDto
  ) {
    const { fechaDesde, fechaHasta, usuarios } = filtroQueryDto
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asistencia', 'asistencia')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionHorario')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('persona.fichaPersonal', 'fichaPersonal')
      .leftJoinAndSelect('fichaPersonal.datosLaborales', 'datosLaborales')
      .select([
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'asistencia.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'usuario.id',
        'usuario.idDepartamento',
        'asignacionPuesto.id',
        'asignacionPuesto.nroItem',
        'puesto.id',
        'asistencia.fecha',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.dia',
        'asistencia.mereceRefrigerio',
        'fichaPersonal.id',
        'datosLaborales.id',
        'datosLaborales.nroPrograma',
        'asistencia',
        'fichaPersonal',
        'datosLaborales',
      ])
      .where('asistencia.fecha between :fechaInicio and :fechaFin', {
        fechaInicio: fechaDesde,
        fechaFin: fechaHasta,
      })
      .andWhere('usuario.estado = :estadoUsuario', {
        estadoUsuario: Status.ACTIVE,
      })
    if (usuarios && !usuarios.includes('-1')) {
      query.andWhere('usuario.id IN (:...usuarios)', { usuarios })
    }
    query
      .orderBy('asistencia.fecha', Order.DESC)
      .addOrderBy('persona.primerApellido', Order.ASC)
      .addOrderBy('datosLaborales.fechaCreacion', Order.DESC)
    return await query.getMany()
  }

  async obtenerMinutosAtrasoPorUsuarioFechaCorte(
    idUsuario: number[],
    fechaDesde: string,
    fechaHasta: string
  ) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .select([
        'SUM(asistencia.minutosDeAtrasoPrimerPeriodo) as minutosDeAtrasoPrimerPeriodo',
        'SUM(asistencia.minutosDeAtrasoSegundoPeriodo) as minutosDeAtrasoSegundoPeriodo',
      ])
      .where('asistencia.usuario in (:...idUsuario)', { idUsuario })
      .andWhere('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
      .getRawOne()
  }

  async obtenerAsistenciasPorUsuarioFechaCorte(
    idUsuario: number,
    fechaDesde: string,
    fechaHasta: string
  ) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
        'asistencia.fechaCorte',
        'asistencia.arrayObservacionEntradaPrimerPeriodo',
        'asistencia.arrayObservacionEntradaSegundoPeriodo',
        'asistencia.arrayObservacionSalidaPrimerPeriodo',
        'asistencia.arrayObservacionSalidaSegundoPeriodo',
        'asistencia.solicitudesSalida',

        'horario.id',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
      ])
      .where('asistencia.usuario = :idUsuario', { idUsuario })
      .andWhere('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
      .orderBy('asistencia.fecha', Order.DESC)
      .getMany()
  }

  async listarAsistenciasPorIdUsuario(
    idUsuario: number,
    filtroAsistencia: FiltroAsistenciaDto,
    fechaInicial?: string,
    fechaFinal?: string,
    transaccion?: EntityManager
  ) {
    const repository = transaccion ? transaccion : this.dataSource
    const { limite, saltar, tipoSolicitudSalida } = filtroAsistencia
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .leftJoin('asistencia.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
        'asistencia.minutosSalidaTempranaPrimerPeriodo',
        'asistencia.minutosSalidaTempranaSegundoPeriodo',
        'asistencia.arrayObservacionEntradaPrimerPeriodo',
        'asistencia.arrayObservacionEntradaSegundoPeriodo',
        'asistencia.arrayObservacionSalidaPrimerPeriodo',
        'asistencia.arrayObservacionSalidaSegundoPeriodo',
        'asistencia.solicitudesSalida',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .where('asistencia.usuario = :idUsuario', { idUsuario })
      .orderBy('asistencia.fecha', Order.DESC)

    if (limite > 0 && saltar >= 0) {
      query.take(limite).skip(saltar)
    }
    if (fechaInicial && fechaFinal) {
      query.andWhere('asistencia.fecha BETWEEN :fechaInicial AND :fechaFinal', {
        fechaInicial,
        fechaFinal,
      })
    }
    if (tipoSolicitudSalida) {
      query.andWhere('asistencia.solicitudesSalida ::jsonb @> :tipoSolicitud', {
        tipoSolicitud: JSON.stringify([{ tipoSolicitud: tipoSolicitudSalida }]),
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerHorarioPorCiteSolicitudSalida(cite: string, fecha: string) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
      ])
      .where('asistencia.solicitudesSalida ::jsonb @> :cite', {
        cite: JSON.stringify([{ cite }]),
      })
      .andWhere('asistencia.fecha = :fecha', {
        fecha,
      })
      .orderBy('periodos.id', Order.DESC)
      .getOne()
  }

  async ObtenerAsistenciaDeUnaFechaDeUnUsuario(
    fecha: string,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoinAndSelect('asistencia.usuario', 'usuario')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionHorario')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('puestoEventual.escalaSalarial', 'escalaSalarialPE')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoinAndSelect(
        'usuarioSolicitudSalida.solicitudesSalida',
        'solicitudesSalida'
      )

      .leftJoinAndSelect(
        'solicitudesSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida',
        'detalleSolicitudSalida.fechaSolicitudSalida = asistencia.fecha'
      )
      .leftJoinAndSelect(
        'solicitudesSalida.detallesCompensacion',
        'detallesCompensacion'
      )
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
        'horario.nombre',
        'horario.modalidad',
        'horario.id',
        'asistencia.dia',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'usuarioSolicitudSalida.id',
        'solicitudesSalida.id',
        'detalleSolicitudSalida.id',
        'detalleSolicitudSalida.minutosDeAtraso',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'detallesCompensacion.id',
        'detallesCompensacion.minutosDeAtraso',
        'detallesCompensacion.fechaCompensacion',
        'asignacionHorario.id',
        'asignacionPuesto.id',
        'puesto.id',
        'escalaSalarial.id',
        'escalaSalarial.cargo',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'escalaSalarialPE.id',
        'escalaSalarialPE.cargo',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .orderBy('asistencia.fecha', Order.DESC)
      .addOrderBy('persona.nombres', Order.ASC)
      .andWhere('usuario.id = :idUsuario', { idUsuario })
      .andWhere('asistencia.fecha = :fecha', {
        fecha,
      })
    return await query.getOne()
  }

  async obtenerHorarioPorIdUsuarioFecha(idUsuario: number, fecha: string) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asistencia.id',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
      ])
      .where('asistencia.usuario = :idUsuario', { idUsuario })
      .andWhere('asistencia.fecha = :fecha', { fecha })
      .orderBy('periodos.id', Order.DESC)
      .getOne()
  }

  async obtenerAsistenciasPorFecha(
    fechaDesde: string,
    fechaHasta: string,
    idsUsuarios?: string[]
  ) {
    const query = this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'asistencia.entradaPrimerPeriodo',
        'asistencia.salidaPrimerPeriodo',
        'asistencia.entradaSegundoPeriodo',
        'asistencia.salidaSegundoPeriodo',
        'asistencia.observacionEntradaPrimerPeriodo',
        'asistencia.observacionEntradaSegundoPeriodo',
        'asistencia.observacionSalidaPrimerPeriodo',
        'asistencia.observacionSalidaSegundoPeriodo',
        'asistencia.minutosDeAtrasoPrimerPeriodo',
        'asistencia.minutosDeAtrasoSegundoPeriodo',
        'asistencia.fechaCorte',
        'asistencia.arrayObservacionEntradaPrimerPeriodo',
        'asistencia.arrayObservacionEntradaSegundoPeriodo',
        'asistencia.arrayObservacionSalidaPrimerPeriodo',
        'asistencia.arrayObservacionSalidaSegundoPeriodo',
        'asistencia.solicitudesSalida',
        'asistencia.idUsuario',

        'horario.id',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
      ])
      .where('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
      .orderBy('asistencia.fecha', Order.DESC)

    if (idsUsuarios) {
      query.andWhere('asistencia.usuario IN (:...idsUsuarios)', {
        idsUsuarios,
      })
    }

    return await query.getMany()
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .where({ id: id })
      .getOne()
  }

  async eliminarAsistencia(id: string, transaccion?: EntityManager) {
    const repository = transaccion ? transaccion : this.dataSource
    return await repository.getRepository(Asistencia).delete(id)
  }

  async obtenerHorarioPorUsuarioSolicitudSalida(
    idUsuario: string,
    fecha: string
  ) {
    return await this.dataSource
      .getRepository(Asistencia)
      .createQueryBuilder('asistencia')
      .leftJoin('asistencia.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asistencia.id',
        'asistencia.fecha',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
      ])
      .where('asistencia.idUsuario = :idUsuario', {
        idUsuario,
      })
      .andWhere('asistencia.fecha = :fecha', {
        fecha,
      })
      .orderBy('periodos.id', Order.DESC)
      .getOne()
  }

  async crearFichaMasivo(
    asistencias: Partial<Asistencia>[],
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository.getRepository(Asistencia).save(asistencias)
  }

  async actualizarHorarioAsistencia(
    id: string,
    actualizarAsistenciaDto: ModificarHoarioDeAsistenciaDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Asistencia> = new Asistencia({
      idHorario: actualizarAsistenciaDto.idHorario,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dataSource
      .getRepository(Asistencia)
      .update(id, datosActualizar)
  }
}
