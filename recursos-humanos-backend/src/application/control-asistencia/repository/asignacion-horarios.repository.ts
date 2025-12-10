import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Brackets, DataSource, EntityManager, In, Not } from 'typeorm'
import { CreateAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { AsignacionHorario } from '../entity/asignacion-horario.entity'
import { Injectable } from '@nestjs/common'
import { UpdateAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { Horario } from '../entity/horario.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { Order, Status } from '../../../common/constants'
import { UnidadOrganizacional } from '../../estructura-organizacional/entity/unidad-organizacional.entity'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { DateService } from '../../../common/lib/date.service'
import { FiltrosHorarioDto } from '../dto/filtro-asignacion-horarios'
@Injectable()
export class AsignacionHorarioRepository {
  constructor(
    private dataSource: DataSource,
    private usuarioRepository: UsuarioRepository
  ) {}

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .where({ id: id })
      .getOne()
  }

  async inactivarAsignacionesPorIdsHorario(ids: string[]) {
    const userRepository = this.dataSource.getRepository(Horario)
    return await userRepository
      .createQueryBuilder()
      .update(Horario)
      .set({ estado: Status.INACTIVE })
      .where('idHorario IN (:...ids)', { ids: ids })
      .andWhere('estado = :estado', { estado: Status.ACTIVE })
      .execute()
  }

  async actualizar(
    id: string,
    asignacionHorarioDto: UpdateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<AsignacionHorario> =
      new AsignacionHorario({
        lunes: asignacionHorarioDto.lunes,
        martes: asignacionHorarioDto.martes,
        miercoles: asignacionHorarioDto.miercoles,
        jueves: asignacionHorarioDto.jueves,
        viernes: asignacionHorarioDto.viernes,
        sabado: asignacionHorarioDto.sabado,
        domingo: asignacionHorarioDto.domingo,
        prioritario: asignacionHorarioDto.prioritario,
        idHorarios: asignacionHorarioDto.horarioid,
        estado: asignacionHorarioDto.estado,
        usuarioModificacion: usuarioAuditoria,
      })
    return await this.dataSource
      .getRepository(AsignacionHorario)
      .update(id, datosActualizar)
  }

  async obtenerUsuariosConHorarioNoVigente(
    fecha: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .leftJoin('asignacionHorario.horario', 'horario')
      .select([
        'asignacionHorario.id',
        'asignacionHorario.estado',
        'asignacionHorario.usuarioModificacion',
        'horario.nombre',
      ])
      .where('asignacionHorario.estado = :activo', { activo: 'ACTIVO' })
      .andWhere('(horario.fechaFin < :dia)', {
        dia: fecha,
      })
      .getMany()
  }

  async obtenerUsuariosConHorarioAsignado(
    fechaActual: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .leftJoin('asignacionHorario.horario', 'horario')
      .select('asignacionHorario.idUsuarios')
      .where('asignacionHorario.estado = :activo', { activo: 'ACTIVO' })
      .andWhere(
        `(
          (horario.fechaInicio <= :fechaActual AND horario.fechaFin >= :fechaActual) OR 
          (horario.fechaInicio <= :fechaActual AND horario.fechaFin is null)
        )`,
        {
          fechaActual: fechaActual,
        }
      )
    if (idsUsuarios && idsUsuarios.length > 0) {
      query.andWhere('asignacionHorario.idUsuarios IN (:...idsUsuarios)', {
        idsUsuarios,
      })
    }
    query.orderBy('asignacionHorario.idUsuarios', Order.ASC)
    return await query.getMany()
  }

  async listar(paginacionQueryDto: FiltrosHorarioDto) {
    const {
      limite,
      saltar,
      funcionario,
      asignacion,
      idunidadOrganizacional,
      idhorario,
      estado,
    } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .leftJoin('asignacionHorario.usuario', 'usuario')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoActivo OR asignacionPuesto.estado = :estadoAusente',
        { estadoActivo: Status.ACTIVE, estadoAusente: Status.AUSENTE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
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
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('asignacionHorario.horario', 'horario')
      .leftJoin('horario.periodos', 'periodos')
      .select([
        'asignacionHorario.id',
        'asignacionHorario.lunes',
        'asignacionHorario.martes',
        'asignacionHorario.miercoles',
        'asignacionHorario.jueves',
        'asignacionHorario.viernes',
        'asignacionHorario.sabado',
        'asignacionHorario.domingo',
        'asignacionHorario.prioritario',
        'asignacionHorario.estado',
        'usuario.id',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'puestoEventual.estado',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'horario.id',
        'horario.nombre',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.horaSalida',
      ])
      .where('(puesto.estado = :estado or puestoEventual.estado = :estado)', {
        estado: Status.ACTIVE,
      })
    if (!estado) {
      query.andWhere('asignacionHorario.estado = :estadoAsignacionHorario', {
        estadoAsignacionHorario: Status.ACTIVE,
      })
    } else {
      query.andWhere('asignacionHorario.estado = :estadoAsignacionHorario', {
        estadoAsignacionHorario: estado,
      })
    }

    if (funcionario) {
      query.andWhere(
        '(persona.nombres ilike :filtroNombre or persona.primerApellido ilike :filtroNombre or persona.segundoApellido ilike :filtroNombre)',
        {
          filtroNombre: `%${funcionario}%`,
        }
      )
    }
    if (idhorario && idhorario.length > 0) {
      query.andWhere('(horario.id IN (:...filtroHorario))', {
        filtroHorario: idhorario,
      })
    }
    if (idunidadOrganizacional) {
      query.andWhere(
        '(unidadOrganizacional.id = :filtroUnidad  OR unidadOrganizacionalPE.id = :filtroUnidad)',
        {
          filtroUnidad: idunidadOrganizacional,
        }
      )
    }
    if (asignacion) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(
            'asignacionPuesto.tipoAsignacion ilike :filtroAsignacion',
            {
              filtroAsignacion: `%${asignacion}%`,
            }
          )
          qb.orWhere('puestoEventual.tipoPuesto ilike :filtroAsignacion', {
            filtroAsignacion: `%${asignacion}%`,
          })
        })
      )
    }
    query
      .orderBy('persona.nombres', Order.ASC)
      .setParameter('estado', Status.ACTIVE)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(AsignacionHorario)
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
        'asignacionHorario.prioritario',
      ])
      .where('asignacionHorario.grupo = :grupo', {
        grupo,
      })
      .orderBy('asignacionHorario.id', 'DESC')
      .getMany()
  }

  async crear(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    const {
      lunes,
      martes,
      miercoles,
      jueves,
      viernes,
      sabado,
      domingo,
      horarioid,
      usuariosid,
      usuariosExcluidos,
      prioritario,
    } = asignacionHorarioDto

    const horario = await this.dataSource
      .getRepository(Horario)
      .findOne({ where: { id: horarioid } })

    const asignacionHorarios = await Promise.all(
      usuariosid.map(async (usuarioId) => {
        if (usuariosExcluidos.includes(usuarioId)) {
          return null
        }

        const usuario = await this.dataSource
          .getRepository(Usuario)
          .findOne({ where: { id: usuarioId } })

        if (usuario !== null && horario !== null) {
          const asignacionHorario = new AsignacionHorario({
            lunes: lunes,
            martes: martes,
            miercoles: miercoles,
            jueves: jueves,
            viernes: viernes,
            sabado: sabado,
            domingo: domingo,
            prioritario: prioritario,
            horario: horario,
            usuarioCreacion: usuarioAuditoria,
          })
          return await this.dataSource
            .getRepository(AsignacionHorario)
            .save(asignacionHorario)
        }
        return null
      })
    )
    return asignacionHorarios.filter(
      (asignacionHorario) => asignacionHorario !== null
    )
  }

  async crearConOrganizacion(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    const {
      lunes,
      martes,
      miercoles,
      jueves,
      viernes,
      sabado,
      domingo,
      horarioid,
      prioritario,
    } = asignacionHorarioDto

    const horario = await this.dataSource
      .getRepository(Horario)
      .findOne({ where: { id: horarioid } })

    const usuarios = await this.dataSource.getRepository(Usuario).find({
      relations: [
        'asignacionPuesto',
        'asignacionPuesto.puesto',
        'puesto.unidadOrganizacional',
      ],
    })

    const asignacionHorarios = await Promise.all(
      usuarios.map(async (usuario) => {
        if (horario !== null) {
          const asignacionHorario = new AsignacionHorario()
          asignacionHorario.lunes = lunes
          asignacionHorario.martes = martes
          asignacionHorario.miercoles = miercoles
          asignacionHorario.jueves = jueves
          asignacionHorario.viernes = viernes
          asignacionHorario.sabado = sabado
          asignacionHorario.domingo = domingo
          asignacionHorario.prioritario = prioritario
          asignacionHorario.horario = horario
          asignacionHorario.usuario = usuario
          asignacionHorario.usuarioCreacion = usuarioAuditoria
          return await this.dataSource
            .getRepository(AsignacionHorario)
            .save(asignacionHorario)
        }
        return asignacionHorarios
      })
    )
    return asignacionHorarios.filter(
      (asignacionHorario) => asignacionHorario !== null
    )
  }

  async destinatariosExistentes(
    idDestinatarios: string[],
    idHorario: string,
    transaction: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .leftJoinAndSelect('asignacionHorario.usuario', 'usuario')
      .where('usuario.id IN (:...idDestinatarios)', { idDestinatarios })
      .andWhere('asignacionHorario.horario.id = :idHorario', { idHorario })
      .andWhere('asignacionHorario.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .getManyAndCount()
  }

  async organizacion(id: string, transaction: EntityManager) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(UnidadOrganizacional)
      .findOne({ where: { id } })
  }

  async usuario(id: string, transaction: EntityManager) {
    const repository = transaction ?? this.dataSource
    const respuesta = await repository
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .where({
        id: id,
      })
      .getOne()
    return respuesta
  }

  async horario(horarioid, transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(Horario)
      .findOne({ where: { id: horarioid } })
  }

  async usuariosOrganizacion(
    id,
    usuariosExcluidos,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository.getRepository(Usuario).find({
      relations: {
        asignacionPuesto: {
          puesto: {
            unidadOrganizacional: true,
          },
        },
      },
      where: {
        asignacionPuesto: {
          puesto: {
            unidadOrganizacional: {
              id: id,
            },
          },
        },
        id: Not(In(usuariosExcluidos)),
      },
    })
  }

  async guardarAsignacion(asignacionHorario, transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(AsignacionHorario)
      .save(asignacionHorario)
  }

  async buscarTodos() {
    const asignaciones = await this.dataSource
      .getRepository(AsignacionHorario)
      .find()
    return asignaciones
  }

  async buscarPorFiltro(filtro: string): Promise<AsignacionHorario[]> {
    const query = this.dataSource
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .leftJoin('asignacionHorario.usuario', 'usuarios')
      .leftJoin('usuarios.persona', 'persona')
      .leftJoin('usuarios.organizacion', 'organizacion')
      .leftJoin('asignacionHorario.horario', 'horario')
    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('organizacion.sigla ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.descripcion ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.nombre ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    return await query.getMany()
  }

  async obtenerAsignacionDeUsuario(
    fecha: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('persona.fichaPersonal', 'fichaPersonal')
      .leftJoinAndSelect('fichaPersonal.datosLaborales', 'datosLaborales')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoinAndSelect('asignacionesHorarios.horario', 'horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .select([
        'usuario.id',
        'asignacionesHorarios',
        'horario.id',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.nombre',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where(
        `(
          (horario.fechaInicio <= :dia AND horario.fechaFin >= :dia) OR 
          (horario.fechaInicio <= :dia AND horario.fechaFin IS NULL)
        )`,
        {
          dia: fecha,
        }
      )
      .andWhere(
        '(datosLaborales.fechaDesvinculacion >= :dia  OR datosLaborales.fechaDesvinculacion IS NULL)',
        {
          dia: fecha,
        }
      )
      .andWhere(
        `asignacionesHorarios.${DateService.obtenerNombreDia(
          fecha
        ).toLowerCase()} = true`
      )
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('asignacionesHorarios.estado = :estadoAH', {
        estadoAH: Status.ACTIVE,
      })

    if (idsUsuarios && idsUsuarios.length > 0) {
      query.andWhere('usuario.id in (:...idsUsuarios)', { idsUsuarios })
    }
    query.orderBy('usuario.id', Order.DESC)
    return await query.getMany()
  }

  async obtenerAsignacionMaxima(
    idUsuario: number,
    fechaActual: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const query = await repository
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoin('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoin('asignacionesHorarios.horario', 'horario')
      .where(
        '(horario.fechaInicio <= :fechaActual AND horario.fechaFin >= :fechaActual) OR (horario.fechaInicio <= :fechaActual )',
        {
          fechaActual,
        }
      )
      .andWhere('asignacionesHorarios._estado = :estado', {
        estado: Status.ACTIVE,
      })
      .select([
        'usuario.id',
        'MAX(asignacionesHorarios.prioritario)',
        'horario.id',
      ])
      .groupBy('usuario.id')
      .addGroupBy('asignacionesHorarios.prioritario')
      .addGroupBy('horario.id')
      .having('usuario.id = :idUsuario', { idUsuario })
      .orderBy('max', Order.DESC)
      .getRawOne()
    return query
  }

  async obtenerHorarioPrincipal(transaction?: EntityManager) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .where('horario.esPrincipal = :esPrincipal', { esPrincipal: true })
    return await query.getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerAsignaconPorIdUsuarioEIdHorario(
    idUsuario: string,
    idHorario: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(AsignacionHorario)
      .createQueryBuilder('asignacionHorario')
      .innerJoin('asignacionHorario.horario', 'horario')
      .innerJoin('asignacionHorario.usuario', 'usuario')
      .where('horario.id = :idHorario', {
        idHorario,
      })
      .andWhere('usuario.id = :idUsuario', {
        idUsuario,
      })
      .select(['asignacionHorario'])

    return await query.getOne()
  }

  async guardarAsignacionDefecto(
    asignacionHorario: Partial<AsignacionHorario>,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(AsignacionHorario)
      .save(asignacionHorario)
  }
}
