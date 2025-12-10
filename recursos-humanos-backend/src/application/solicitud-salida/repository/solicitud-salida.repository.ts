import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import {
  SolicitudSalida,
  SolicitudSalidaEstado,
} from '../entities/solicitud-salida.entity'
import {
  EstadoDocumentoBandeja,
  EstadoSolicitudSalida,
  Order,
  ParticipacionFlujo,
  Status,
  TipoAccionSolicitudSalida,
  TiposAsignacionPuesto,
  TiposDocumento,
} from '../../../common/constants'
import {
  CrearEditarAnulacionSolicitudDto,
  CrearSolicitudSalidaDto,
} from '../dto/crear-solicitud-salida.dto'
import { ActualizarSolicitudSalidaDto } from '../dto/actualizar-solictud-salida.dto'
import { FiltrosPermisoDto } from '../dto/filtro-permisos.dto'
import { CrearRespaldoSalidaDto } from '../dto/respaldo-salida.dto'
import { CrearSolicitudOmisionDto } from '../dto/solicitud-omision.dto.'
import { FlujoEstado } from '../../aprobacion/entity/evento-flujo.entity'
import { UsuarioSolicitudSalida } from '../entities/usuario-solicitud-salida.entity'
import { FiltroRespaldosSalidaDto } from '../dto/filtro-respaldos-salida.dto'
import { RolEnum } from 'src/core/authorization/rol.enum'
import { DateService } from 'src/common/lib/date.service'

@Injectable()
export class SolicitudSalidaRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerSolicitudesSalidaPorParticipacion(
    idsAsignacionPuesto: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .innerJoinAndSelect('solicitudSalida.flujo', 'flujo')
      .where('solicitudSalida.estado = :estado', {
        estado: EstadoSolicitudSalida.ENVIADO,
      })
      .andWhere('flujo.idAsignacionPuesto in (:...idsAsignacionPuesto)', {
        idsAsignacionPuesto,
      })
      .getMany()
  }

  async obtenerSolicitudesSalidaComision(
    idsSolicitudSalida: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .innerJoinAndSelect(
        'solicitudSalida.flujo',
        'flujo.estadoBandeja = :estadoBandeja',
        'flujo',
        {
          estadoBandeja: EstadoDocumentoBandeja.PENDIENTE,
        }
      )
      .where('solicitudSalida.id IN (:...idsSolicitudSalida)', {
        idsSolicitudSalida,
      })
      .getMany()
  }

  async obtenerSolicitudesSalidaInterinato(
    idsUsuariosRoles: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource

    const solicitudesSalida = await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .innerJoinAndSelect(
        'solicitudSalida.flujo',
        'flujo',
        'flujo.idUsuarioRol IN (:...idsUsuariosRoles)',
        {
          idsUsuariosRoles: idsUsuariosRoles,
        }
      )
      .select(['solicitudSalida.id'])
      .where('flujo.estadoBandeja IS NULL')
      .andWhere('solicitudSalida.estado = :estado', {
        estado: EstadoSolicitudSalida.ENVIADO,
      })
      .getMany()
    return solicitudesSalida
  }

  async obtenerSolicitudesSalidaPorIds(
    idsSolicitudesSalidas: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource

    const solicitudesSalida = await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .innerJoinAndSelect('solicitudSalida.flujo', 'flujo')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.estado',
        'flujo.id',
        'flujo.tipoParticipacion',
        'flujo.estadoBandeja',
        'flujo.idUsuarioRol',
      ])
      .where('solicitudSalida.id IN (:...ids)', {
        ids: idsSolicitudesSalidas,
      })
      .andWhere('flujo.tipoParticipacion = :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.PARA,
      })
      .getMany()
    return solicitudesSalida
  }

  async observarSolicitudesSalida(
    idsSolicitudSalida: string[],
    observacion: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .update(SolicitudSalida)
      .where('id in (:...idsSolicitudSalida)', {
        idsSolicitudSalida,
      })
      .set({
        estado: EstadoSolicitudSalida.OBSERVADO,
        observacion: observacion,
        fechaModificacion: new Date(),
      })
      .execute()
  }

  async aplicarBajaLogica(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return repository.getRepository(SolicitudSalida).update(idSolicitudSalida, {
      estado: EstadoSolicitudSalida.ELIMINADO,
      usuarioModificacion: usuarioAuditoria,
    })
  }

  async obtenerPorEstado(
    idUsuario: string,
    estado: EstadoSolicitudSalida,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', {
        idUsuario: idUsuario,
      })
      .select(['solicitudSalida.fechaCreacion'])
      .andWhere('solicitudSalida.estado = :estado', { estado: estado })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: true })
      .orderBy('solicitudSalida.id', Order.DESC)
    return await query.getMany()
  }

  async obtenerSolicitudSalidaPorId(
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .innerJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado not in (:...estadoReferencia)',
        { estadoReferencia: [EstadoSolicitudSalida.ELIMINADO] }
      )
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'flujo',
        'eventoFlujo',
        'justificacion.id',
        'justificacion.nombre',
        'solicitudReferencia.id',
      ])
      .where('solicitudSalida.id = :idSolicitudSalida', { idSolicitudSalida })
    return await query.getOne()
  }

  async listarDerivadosPorUsuarioAnulacionModificacion(
    idsUsuarioRol: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      solicitante,
      fechaSolicitud,
      fechaAprobado,
      cite,
      unidadOrganizacional,
      filtroEstado,
      checkVerTodo,
    } = paginacionQueryDto
    const estadosBandeja = [EstadoDocumentoBandeja.PENDIENTE]
    if (checkVerTodo) {
      estadosBandeja.push(EstadoDocumentoBandeja.PROCESADO)
    }
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoAsignacion',
        { estadoAsignacion: Status.ACTIVE }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estadoAsignacionEv',
        { estadoAsignacionEv: Status.ACTIVE }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoinAndSelect('solicitudSalida.flujo', 'flujo')
      .innerJoinAndSelect(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado not in (:...estadoReferencia)',
        {
          estadoReferencia: [
            EstadoSolicitudSalida.ELIMINADO,
            EstadoSolicitudSalida.REGISTRADO,
          ],
        }
      )
      .leftJoin('solicitudReferencia.permiso', 'permisoReferencia')
      .leftJoin('solicitudReferencia.justificacion', 'justificacionReferencia')
      .leftJoin(
        'solicitudReferencia.usuarioSolicitudSalida',
        'usuarioSolicitudReferencia'
      )
      .leftJoin('usuarioSolicitudReferencia.usuario', 'usuarioReferencia')
      .leftJoin('usuarioReferencia.persona', 'personaReferencia')
      .leftJoin(
        'usuarioReferencia.asignacionPuesto',
        'asignacionPuestoReferencia'
      )
      .leftJoin('asignacionPuestoReferencia.puesto', 'puestoReferencia')
      .leftJoin(
        'puestoReferencia.unidadOrganizacional',
        'unidadOrganizacionalReferencia'
      )
      .leftJoin(
        'usuarioReferencia.asignacionPuestoEventual',
        'asignacionPuestoEventualReferencia'
      )
      .leftJoin(
        'asignacionPuestoEventualReferencia.puestoEventual',
        'puestoEventualReferencia'
      )
      .leftJoin(
        'puestoEventualReferencia.unidadOrganizacional',
        'unidadOrganizacionalPEReferencia'
      )
      .leftJoinAndSelect(
        'solicitudReferencia.detallesSolicitudSalida',
        'detalleSolicitudReferencia'
      )
      .leftJoinAndSelect('solicitudReferencia.flujo', 'flujoReferencia')
      .leftJoin('solicitudReferencia.documentos', 'documentoReferencia')
      .select([
        'solicitudSalida',
        'usuarioSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'justificacion.id',
        'justificacion.nombre',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nombres',
        'persona.nroDocumento',
        'detalleSolicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'solicitudReferencia',
        'usuarioSolicitudReferencia',
        'permisoReferencia.id',
        'permisoReferencia.sigla',
        'permisoReferencia.nombre',
        'permisoReferencia.compensable',
        'permisoReferencia.porcentajeCompensable',
        'justificacionReferencia.id',
        'justificacionReferencia.nombre',
        'usuarioReferencia.id',
        'personaReferencia.primerApellido',
        'personaReferencia.segundoApellido',
        'personaReferencia.nombres',
        'asignacionPuestoReferencia.idPuesto',
        'puestoReferencia.idUnidadOrganizacional',
        'puestoReferencia.id',
        'puestoReferencia.nombre',
        'unidadOrganizacionalReferencia.id',
        'unidadOrganizacionalReferencia.nombre',
        'asignacionPuestoEventualReferencia.idPuestoEventual',
        'puestoEventualReferencia.idUnidadOrganizacional',
        'puestoEventualReferencia.nombre',
        'puestoEventualReferencia.id',
        'unidadOrganizacionalPEReferencia.id',
        'unidadOrganizacionalPEReferencia.nombre',
        'detalleSolicitudReferencia',
        'documentoReferencia.id',
        'documentoReferencia.nombre',
        'documentoReferencia.nombrePublico',
      ])
      .where('permiso.esOmision = false')
      .andWhere('flujoReferencia.estadoBandeja IN (:...estados)', {
        estados: estadosBandeja,
      })
      .andWhere('flujoReferencia.idUsuarioRol =:idsUsuarioRol', {
        idsUsuarioRol,
      })
      .andWhere('not solicitudSalida.estado IN (:...filtro)', {
        filtro: [
          EstadoSolicitudSalida.ELIMINADO,
          EstadoSolicitudSalida.REGISTRADO,
        ],
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')

    if (tipoPermiso && tipoPermiso.length > 0) {
      query.andWhere('(solicitudSalida.idPermiso IN (:...tipoPermiso))', {
        tipoPermiso,
      })
    }

    if (solicitante) {
      const nombreCompleto = solicitante.split(' ')
      if (nombreCompleto.length > 1) {
        query.andWhere(
          `(persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%' AND persona.segundoApellido ilike '%${nombreCompleto[2]}%') OR (persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%')`
        )
      } else {
        query.andWhere(
          '(persona.nombres ilike :nombre or persona.primerApellido ilike :nombre or persona.segundoApellido ilike :nombre)',
          { nombre: `%${solicitante}%` }
        )
      }
    }
    if (cite) {
      query.andWhere(
        '(solicitudSalida.cite ilike :filtro or solicitudReferencia.cite ilike :filtro)',
        {
          filtro: `%${cite}%`,
        }
      )
    }
    if (unidadOrganizacional) {
      query.andWhere(
        '(unidadOrganizacional.nombre ilike :unidad  OR unidadOrganizacionalPEReferencia.nombre ilike :unidad)',
        {
          unidad: `%${unidadOrganizacional}%`,
        }
      )
    }
    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud or DATE(solicitudReferencia.fechaCreacion) = :fechaSolicitud)',
        { fechaSolicitud }
      )
    }
    if (fechaAprobado) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado or DATE(solicitudReferencia.fechaAprobacion) = :fechaAprobado )',
        { fechaAprobado }
      )
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere(
        '(solicitudSalida.estado IN (:...filtroEstado) or solicitudReferencia.estado IN (:...filtroEstado))',
        {
          filtroEstado,
        }
      )
    }
    query.orderBy('solicitudReferencia.fechaModificacion', Order.DESC)
    query.addOrderBy('solicitudSalida.fechaModificacion', Order.DESC)
    query.take(limite).skip(saltar)
    return await query.getManyAndCount()
  }

  async listarDerivadosPorUsuario(
    idsUsuarioRol: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      solicitante,
      fechaSolicitud,
      fechaAprobado,
      cite,
      unidadOrganizacional,
      filtroEstado,
      checkVerTodo,
    } = paginacionQueryDto
    const estadosBandeja = [EstadoDocumentoBandeja.PENDIENTE]
    if (checkVerTodo) {
      estadosBandeja.push(EstadoDocumentoBandeja.PROCESADO)
    }
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoAsignacion',
        { estadoAsignacion: Status.ACTIVE }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estadoAsignacionEv',
        { estadoAsignacionEv: Status.ACTIVE }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoinAndSelect('solicitudSalida.flujo', 'flujo')
      .select([
        'solicitudSalida',
        'usuarioSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'justificacion.id',
        'justificacion.nombre',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nombres',
        'persona.nroDocumento',
        'detalleSolicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .take(limite)
      .skip(saltar)
      .where('permiso.esOmision = false')
      .andWhere('flujo.estadoBandeja IN (:...estados)', {
        estados: estadosBandeja,
      })
      .andWhere('flujo.idUsuarioRol = :idsUsuarioRol', {
        idsUsuarioRol,
      })
      .andWhere('not solicitudSalida.estado IN (:...filtro)', {
        filtro: [
          EstadoSolicitudSalida.ELIMINADO,
          EstadoSolicitudSalida.REGISTRADO,
        ],
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')
    if (tipoPermiso && tipoPermiso.length > 0) {
      query.andWhere('(solicitudSalida.idPermiso IN (:...tipoPermiso))', {
        tipoPermiso,
      })
    }

    if (solicitante) {
      const nombreCompleto = solicitante.split(' ')
      if (nombreCompleto.length > 1) {
        query.andWhere(
          `(persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%' AND persona.segundoApellido ilike '%${nombreCompleto[2]}%') OR (persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%')`
        )
      } else {
        query.andWhere(
          '(persona.nombres ilike :nombre or persona.primerApellido ilike :nombre or persona.segundoApellido ilike :nombre)',
          { nombre: `%${solicitante}%` }
        )
      }
    }
    if (cite) {
      query.andWhere('solicitudSalida.cite ilike :filtro', {
        filtro: `%${cite}%`,
      })
    }
    if (unidadOrganizacional) {
      query.andWhere('unidadOrganizacional.nombre ilike :unidad', {
        unidad: `%${unidadOrganizacional}%`,
      })
    }
    if (fechaSolicitud) {
      query.andWhere('DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud', {
        fechaSolicitud,
      })
    }
    if (fechaAprobado) {
      query.andWhere('DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado', {
        fechaAprobado,
      })
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere('solicitudSalida.estado IN (:...filtroEstado)', {
        filtroEstado,
      })
    }
    query.orderBy('solicitudSalida.fechaModificacion', Order.DESC)
    return await query.getManyAndCount()
  }

  async listar(paginacionQueryDto: FiltrosPermisoDto) {
    const {
      limite,
      saltar,
      tipoPermiso,
      solicitante,
      fechaSolicitud,
      estado,
      fechaAprobado,
    } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .select([
        'solicitudSalida.id',
        'solicitudSalida.motivo',
        'solicitudSalida.lugar',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.horasSolicitadas',
        'solicitudSalida.estado',

        'solicitudSalida.fechaCreacion',
        'solicitudSalida.metadata',
        'usuarioSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'usuario.id',
        'usuario.persona',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nombres',
        'detalleSolicitudSalida',
      ])
      .take(limite)
      .skip(saltar)
      .where('permiso.esOmision = false')
      .andWhere('solicitudSalida.estado != :estado', {
        estado: EstadoSolicitudSalida.ELIMINADO,
      })
      .orderBy('solicitudSalida.fechaCreacion', Order.DESC)
    if (estado) {
      query.andWhere('(solicitudSalida.estado = :estado)', { estado })
    }
    if (tipoPermiso && tipoPermiso.length > 0) {
      query.andWhere('(solicitudSalida.idPermiso IN (:...tipoPermiso))', {
        tipoPermiso,
      })
    }
    if (solicitante) {
      const nombreCompleto = solicitante.split(' ')
      if (nombreCompleto.length > 1) {
        query.andWhere(
          `(persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%' AND persona.segundoApellido ilike '%${nombreCompleto[2]}%') OR (persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%')`
        )
      } else {
        query.andWhere(
          '(persona.nombres ilike :nombre or persona.primerApellido ilike :nombre or persona.segundoApellido ilike :nombre)',
          { nombre: `%${solicitante}%` }
        )
      }
    }
    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud)',
        { fechaSolicitud, estado: EstadoSolicitudSalida.APROBADO }
      )
    }
    if (fechaAprobado) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaModificacion) = :fechaAprobado AND solicitudSalida.estado = :estado)',
        { fechaAprobado, estado: EstadoSolicitudSalida.APROBADO }
      )
    }
    return await query.getManyAndCount()
  }

  async listarAprobados(
    paginacionQueryDto: FiltrosPermisoDto,
    idUsuarioJefeUAFDirectoInterino: number | null
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      solicitante,
      fechaSolicitud,
      estado,
      fechaAprobado,
      cite,
      unidadOrganizacional,
      filtroEstado,
      checkVerTodo,
    } = paginacionQueryDto
    const estadosSolicitud = [EstadoSolicitudSalida.APROBADO]
    if (checkVerTodo) {
      estadosSolicitud.push(
        EstadoSolicitudSalida.CUMPLE,
        EstadoSolicitudSalida.NO_CUMPLE,
        EstadoSolicitudSalida.ANULADO
      )
    }
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('usuario.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .select([
        'solicitudSalida',
        'usuarioSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'justificacion.id',
        'justificacion.nombre',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nombres',
        'persona.nroDocumento',
        'detalleSolicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('permiso.esOmision = false')
      .andWhere('solicitudSalida.estado in (:...estado)', {
        estado: estadosSolicitud,
      })
      .andWhere('flujo.idRol = :idRol', {
        idRol: 2,
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')

    if (idUsuarioJefeUAFDirectoInterino) {
      let estadosSolicitud = [
        EstadoSolicitudSalida.APROBADO,
        EstadoSolicitudSalida.ENVIADO,
      ]

      if (checkVerTodo) {
        const estadosAdicionales = [
          EstadoSolicitudSalida.CUMPLE,
          EstadoSolicitudSalida.NO_CUMPLE,
          EstadoSolicitudSalida.ANULADO,
        ]
        estadosSolicitud = estadosSolicitud.concat(estadosAdicionales)
      }

      query.andWhere(
        '(solicitudSalida.usuarioCreacion = :idUsuario OR solicitudSalida.estado IN (:...estado))',
        {
          estado: estadosSolicitud,
          idUsuario: idUsuarioJefeUAFDirectoInterino,
        }
      )
    }

    if (estado) {
      query.andWhere('(solicitudSalida.estado = :estado)', { estado })
    }

    if (tipoPermiso && tipoPermiso.length > 0) {
      query.andWhere('(solicitudSalida.idPermiso IN (:...tipoPermiso))', {
        tipoPermiso,
      })
    }

    if (solicitante) {
      const nombreCompleto = solicitante.split(' ')
      if (nombreCompleto.length > 1) {
        query.andWhere(
          `(persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%' AND persona.segundoApellido ilike '%${nombreCompleto[2]}%') OR (persona.nombres ilike '%${nombreCompleto[0]}%' AND persona.primerApellido ilike '%${nombreCompleto[1]}%')`
        )
      } else {
        query.andWhere(
          '(persona.nombres ilike :nombre or persona.primerApellido ilike :nombre or persona.segundoApellido ilike :nombre)',
          { nombre: `%${solicitante}%` }
        )
      }
    }

    if (fechaSolicitud) {
      query.andWhere('DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud', {
        fechaSolicitud,
      })
    }

    if (fechaAprobado) {
      query.andWhere('DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado', {
        fechaAprobado,
      })
    }

    if (cite) {
      query.andWhere('solicitudSalida.cite ilike :filtro', {
        filtro: `%${cite}%`,
      })
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere('solicitudSalida.estado IN (:...filtroEstado)', {
        filtroEstado,
      })
    }

    if (unidadOrganizacional) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('unidadOrganizacional.nombre ilike :filtro', {
            filtro: `%${unidadOrganizacional}%`,
          })
          qb.orWhere('unidadOrganizacionalPE.nombre ilike :filtro', {
            filtro: `%${unidadOrganizacional}%`,
          })
        })
      )
    }
    query
      .orderBy('solicitudSalida.fechaModificacion', Order.DESC)
      .addOrderBy('solicitudSalida.cite', Order.DESC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async listarAprobadosJefeUAFDirectorInterino(
    idUsuario: number,
    verTodasSolicitudes: boolean
  ) {
    const estados: EstadoSolicitudSalida[] = [EstadoSolicitudSalida.ENVIADO]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .select(['solicitudSalida.id'])
      .where('solicitudSalida.usuarioCreacion = :idUsuario', {
        idUsuario: idUsuario,
      })
      .andWhere('solicitudSalida.idSolicitudReferencia IS NOT NULL')

    if (verTodasSolicitudes) {
      estados.push(
        EstadoSolicitudSalida.NO_CUMPLE,
        EstadoSolicitudSalida.CUMPLE
      )
    }

    query.andWhere('solicitudSalida.estado IN (:...estado)', {
      estado: estados,
    })

    return await query.getMany()
  }

  async listarAprobadosAnulacionModificacion(
    paginacionQueryDto: FiltrosPermisoDto,
    idsSolicitudesModificacionAnulacion: string[]
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      solicitante,
      fechaSolicitud,
      fechaAprobado,
      cite,
      unidadOrganizacional,
      filtroEstado,
      checkVerTodo,
    } = paginacionQueryDto
    const estadosSolicitud = [EstadoSolicitudSalida.APROBADO]
    if (checkVerTodo) {
      estadosSolicitud.push(
        EstadoSolicitudSalida.CUMPLE,
        EstadoSolicitudSalida.NO_CUMPLE
      )
    }
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('usuario.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .innerJoinAndSelect(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado NOT IN (:...estadoReferencia)',
        {
          estadoReferencia: [
            EstadoSolicitudSalida.ELIMINADO,
            EstadoSolicitudSalida.REGISTRADO,
          ],
        }
      )
      .leftJoin('solicitudReferencia.permiso', 'permisoReferencia')
      .leftJoin('solicitudReferencia.justificacion', 'justificacionReferencia')
      .leftJoin(
        'solicitudReferencia.usuarioSolicitudSalida',
        'usuarioSolicitudReferencia'
      )
      .leftJoin('usuarioSolicitudReferencia.usuario', 'usuarioReferencia')
      .leftJoin('usuarioReferencia.persona', 'personaReferencia')
      .leftJoin(
        'usuarioReferencia.asignacionPuesto',
        'asignacionPuestoReferencia'
      )
      .leftJoin('asignacionPuestoReferencia.puesto', 'puestoReferencia')
      .leftJoin(
        'puestoReferencia.unidadOrganizacional',
        'unidadOrganizacionalReferencia'
      )
      .leftJoin(
        'usuarioReferencia.asignacionPuestoEventual',
        'asignacionPuestoEventualReferencia'
      )
      .leftJoin(
        'asignacionPuestoEventualReferencia.puestoEventual',
        'puestoEventualReferencia'
      )
      .leftJoin(
        'puestoEventualReferencia.unidadOrganizacional',
        'unidadOrganizacionalPEReferencia'
      )
      .leftJoinAndSelect(
        'solicitudReferencia.detallesSolicitudSalida',
        'detalleSolicitudReferencia'
      )
      .leftJoin('solicitudReferencia.documentos', 'documentoReferencia')
      .select([
        'solicitudSalida',
        'usuarioSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'justificacion.id',
        'justificacion.nombre',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nombres',
        'detalleSolicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'solicitudReferencia',
        'usuarioSolicitudReferencia',
        'permisoReferencia.id',
        'permisoReferencia.sigla',
        'permisoReferencia.nombre',
        'permisoReferencia.compensable',
        'permisoReferencia.porcentajeCompensable',
        'justificacionReferencia.id',
        'justificacionReferencia.nombre',
        'usuarioReferencia.id',
        'personaReferencia.primerApellido',
        'personaReferencia.segundoApellido',
        'personaReferencia.nombres',
        'asignacionPuestoReferencia.idPuesto',
        'puestoReferencia.idUnidadOrganizacional',
        'puestoReferencia.id',
        'puestoReferencia.nombre',
        'unidadOrganizacionalReferencia.id',
        'unidadOrganizacionalReferencia.nombre',
        'asignacionPuestoEventualReferencia.idPuestoEventual',
        'puestoEventualReferencia.idUnidadOrganizacional',
        'puestoEventualReferencia.nombre',
        'puestoEventualReferencia.id',
        'unidadOrganizacionalPEReferencia.id',
        'unidadOrganizacionalPEReferencia.nombre',
        'detalleSolicitudReferencia',
        'documentoReferencia.id',
        'documentoReferencia.nombre',
        'documentoReferencia.nombrePublico',
      ])
      .where('permiso.esOmision = false')
      .andWhere('flujo.idRol = :idRol', {
        idRol: 2,
      })
      .andWhere('solicitudSalida.idSolicitudReferencia IS NULL')

    if (idsSolicitudesModificacionAnulacion.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('solicitudReferencia.estado IN (:...estado)', {
            estado: estadosSolicitud,
          }).orWhere('solicitudReferencia.id IN (:...ids)', {
            ids: idsSolicitudesModificacionAnulacion,
          })
        })
      )
    } else {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('solicitudReferencia.estado IN (:...estado)', {
            estado: estadosSolicitud,
          })
        })
      )
    }

    if (tipoPermiso && tipoPermiso.length > 0) {
      query.andWhere(
        '(solicitudSalida.idPermiso IN (:...tipoPermiso) OR solicitudReferencia.idPermiso IN (:...tipoPermiso))',
        {
          tipoPermiso,
        }
      )
    }

    if (solicitante) {
      const nombreCompleto = solicitante.split(' ')
      if (nombreCompleto.length > 1) {
        query.andWhere(
          `(persona.nombres ILIKE '%${nombreCompleto[0]}%' AND persona.primerApellido ILIKE '%${nombreCompleto[1]}%' AND persona.segundoApellido ILIKE '%${nombreCompleto[2]}%') OR (persona.nombres ILIKE '%${nombreCompleto[0]}%' AND persona.primerApellido ILIKE '%${nombreCompleto[1]}%')`
        )
      } else {
        query.andWhere(
          '(persona.nombres ILIKE :nombre or persona.primerApellido ILIKE :nombre or persona.segundoApellido ILIKE :nombre)',
          { nombre: `%${solicitante}%` }
        )
      }
    }

    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud OR DATE(solicitudReferencia.fechaCreacion) = :fechaSolicitud)',
        { fechaSolicitud }
      )
    }

    if (fechaAprobado) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado OR DATE(solicitudReferencia.fechaAprobacion) = :fechaAprobado)',
        { fechaAprobado }
      )
    }

    if (cite) {
      query.andWhere(
        '(solicitudSalida.cite ILIKE :filtro OR solicitudReferencia.cite ILIKE :filtro)',
        {
          filtro: `%${cite}%`,
        }
      )
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere(
        '(solicitudSalida.estado IN (:...filtroEstado) OR solicitudReferencia.estado IN (:...filtroEstado))',
        {
          filtroEstado,
        }
      )
    }

    if (unidadOrganizacional) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(
            '(unidadOrganizacional.nombre ILIKE :filtro or unidadOrganizacionalReferencia.nombre ILIKE :filtro)',
            {
              filtro: `%${unidadOrganizacional}%`,
            }
          )
          qb.orWhere(
            '(unidadOrganizacionalPE.nombre ILIKE :filtro or unidadOrganizacionalPEReferencia.nombre ILIKE :filtro)',
            {
              filtro: `%${unidadOrganizacional}%`,
            }
          )
        })
      )
    }
    query
      .orderBy('solicitudReferencia.fechaModificacion', Order.DESC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async listarPorUsuario(
    idUsuario: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      fechaSolicitud,
      fechaAprobado,
      estado,
      cite,
      filtroEstado,
    } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .innerJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.usuario', 'usuarioRolFlujo')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado not in (:...estadoReferencia)',
        { estadoReferencia: [EstadoSolicitudSalida.ELIMINADO] }
      )
      .select([
        'solicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'flujo',
        'eventoFlujo',
        'usuarioRol.id',
        'usuarioRol.idUsuario',
        'justificacion.id',
        'justificacion.nombre',
        'solicitudReferencia.id',
      ])
      .where('usuario.id = :idUsuario', { idUsuario: idUsuario })
      .andWhere('solicitudSalida.idSolicitudReferencia is null')
      .andWhere('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere(`flujo.estado = '${EstadoSolicitudSalida.REGISTRADO}'`)
      .andWhere('permiso.esRespaldoSalida = :esRespaldoSalida', {
        esRespaldoSalida: false,
      })
    if (estado && estado?.length > 0) {
      query.andWhere('solicitudSalida.estado IN (:...estado)', { estado })
    }

    if (tipoPermiso && tipoPermiso?.length > 0) {
      query.andWhere('solicitudSalida.idPermiso IN (:...tipoPermiso)', {
        tipoPermiso,
      })
    }

    if (fechaAprobado) {
      query.andWhere('DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado', {
        fechaAprobado,
      })
    }

    if (fechaSolicitud) {
      query.andWhere(
        'DATE(detalleSolicitudSalida.fechaCreacion) = :fechaSolicitud',
        {
          fechaSolicitud,
        }
      )
    }

    if (cite) {
      query.andWhere('solicitudSalida.cite ilike :cite', {
        cite: `%${cite}%`,
      })
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere('solicitudSalida.estado IN (:...filtroEstado)', {
        filtroEstado,
      })
    }
    query
      .orderBy('solicitudSalida.fechaModificacion', Order.DESC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async listarPorUsuarioAnulacionModificacion(
    idUsuario: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      tipoPermiso,
      fechaSolicitud,
      fechaAprobado,
      estado,
      cite,
      filtroEstado,
    } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .innerJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.usuario', 'usuarioRolFlujo')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .innerJoin(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado not in (:...estadoReferencia)',
        { estadoReferencia: [EstadoSolicitudSalida.ELIMINADO] }
      )
      .leftJoin('solicitudReferencia.permiso', 'permisoReferencia')
      .leftJoin('solicitudReferencia.justificacion', 'justificacionReferencia')
      .leftJoin('solicitudReferencia.documentos', 'documentoReferencia')
      .innerJoin('solicitudReferencia.flujo', 'flujoReferencia')
      .leftJoin('flujoReferencia.eventoFlujo', 'eventoFlujoReferencia')
      .leftJoin('flujoReferencia.usuarioRol', 'usuarioRolReferencia')
      .select([
        'solicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'flujo',
        'eventoFlujo',
        'usuarioRol.id',
        'usuarioRol.idUsuario',
        'justificacion.id',
        'justificacion.nombre',
        'solicitudReferencia',
        'permisoReferencia.id',
        'permisoReferencia.sigla',
        'permisoReferencia.nombre',
        'permisoReferencia.compensable',
        'permisoReferencia.porcentajeCompensable',
        'justificacionReferencia.id',
        'justificacionReferencia.nombre',
        'documentoReferencia.id',
        'documentoReferencia.nombre',
        'documentoReferencia.nombrePublico',
        'flujoReferencia',
        'eventoFlujoReferencia',
        'usuarioRolReferencia.id',
        'usuarioRolReferencia.idUsuario',
      ])
      .where('usuario.id = :idUsuario', { idUsuario: idUsuario })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere(`flujo.estado = '${EstadoSolicitudSalida.REGISTRADO}'`)
      .andWhere('permiso.esRespaldoSalida = :esRespaldoSalida', {
        esRespaldoSalida: false,
      })
    if (estado && estado?.length > 0) {
      query.andWhere(
        '(solicitudSalida.estado IN (:...estado) OR solicitudReferencia.estado IN (:...estado))',
        { estado }
      )
    }

    if (tipoPermiso && tipoPermiso?.length > 0) {
      query.andWhere(
        '(solicitudSalida.idPermiso IN (:...tipoPermiso) OR solicitudReferencia.idPermiso IN (:...tipoPermiso))',
        {
          tipoPermiso,
        }
      )
    }

    if (fechaAprobado) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaAprobacion) = :fechaAprobado OR DATE(solicitudReferencia.fechaAprobacion) = :fechaAprobado))',
        {
          fechaAprobado,
        }
      )
    }

    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(detalleSolicitudSalida.fechaCreacion) = :fechaSolicitud)',
        {
          fechaSolicitud,
        }
      )
    }

    if (cite) {
      query.andWhere(
        '(solicitudSalida.cite ILIKE :cite OR solicitudReferencia.cite ILIKE :cite)',
        { cite: `%${cite}%` }
      )
    }

    if (filtroEstado && filtroEstado.length > 0) {
      query.andWhere(
        '(solicitudSalida.estado IN (:...filtroEstado) OR solicitudReferencia.estado IN (:...filtroEstado))',
        {
          filtroEstado,
        }
      )
    }
    query
      .orderBy('solicitudReferencia.fechaModificacion', Order.DESC)
      .take(limite)
      .skip(saltar)
    return await query.getManyAndCount()
  }

  async listarPorUsuarioOmisiones(
    idUsuario: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      fechaModificacion,
      fechaSolicitud,
      fechaOmision,
      cite,
    } = paginacionQueryDto

    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .select([
        'solicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.adjunto',
        'permiso.motivo',
        'permiso.lugar',
        'permiso.esOmision',
        'usuarioSolicitudSalida.idUsuario',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.estado',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'asignacionPuestoEventual.estado',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.estado',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('solicitudSalida.estado != :estadoSolicictud ', {
        estadoSolicictud: EstadoSolicitudSalida.ELIMINADO,
      })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: true })
      .andWhere('usuario.id = :idUsuario', { idUsuario })
      .orderBy('solicitudSalida.fechaCreacion', Order.DESC)
      .take(limite)
      .skip(saltar)

    if (fechaModificacion) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaModificacion) = :fechaModificacion)',
        {
          fechaModificacion,
        }
      )
    }
    if (fechaOmision) {
      query.andWhere('(DATE(solicitudSalida.fecha_inicio) = :fechaOmision)', {
        fechaOmision,
      })
    }
    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud)',
        {
          fechaSolicitud,
        }
      )
    }
    if (cite) {
      query.andWhere('solicitudSalida.cite = :cite', {
        cite,
      })
    }
    return await query.getManyAndCount()
  }

  async listarOmisionesRevisonRrhh(
    idUsuarioRol: string,
    rolToken: string,
    paginacionQueryDto: FiltrosPermisoDto
  ) {
    const {
      limite,
      saltar,
      fechaModificacion,
      solicitante,
      fechaSolicitud,
      fechaOmision,
      cite,
      unidadOrganizacional,
      checkVerTodo,
    } = paginacionQueryDto
    const estadosVisibles: EstadoSolicitudSalida[] = []

    if (rolToken === RolEnum.REVISOR) {
      estadosVisibles.push(EstadoSolicitudSalida.ENVIADO)
      if (checkVerTodo) {
        estadosVisibles.push(EstadoSolicitudSalida.APROBADO)
      }
    }
    if (rolToken === RolEnum.RECURSOS_HUMANOS) {
      estadosVisibles.push(EstadoSolicitudSalida.APROBADO)
    }
    if (checkVerTodo) {
      estadosVisibles.push(
        EstadoSolicitudSalida.OBSERVADO,
        EstadoSolicitudSalida.CUMPLE,
        EstadoSolicitudSalida.NO_CUMPLE
      )
    }

    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .select([
        'solicitudSalida',
        'documento.id',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.adjunto',
        'permiso.motivo',
        'permiso.lugar',
        'permiso.esOmision',
        'usuarioSolicitudSalida.idUsuario',
        'usuario.id',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.estado',
        'puesto.idUnidadOrganizacional',
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'asignacionPuestoEventual.estado',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.nombre',
        'puestoEventual.estado',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('solicitudSalida.estado IN(:...estadoSolicictud)', {
        estadoSolicictud: estadosVisibles,
      })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: true })
      .orderBy('solicitudSalida.fechaCreacion', Order.DESC)
      .take(limite)
      .skip(saltar)

    if (checkVerTodo) {
      query.andWhere('flujo.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
    }
    if (fechaModificacion) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaModificacion) = :fechaModificacion)',
        {
          fechaModificacion,
        }
      )
    }
    if (fechaOmision) {
      query.andWhere('(DATE(solicitudSalida.fecha_inicio) = :fechaOmision)', {
        fechaOmision,
      })
    }
    if (fechaSolicitud) {
      query.andWhere(
        '(DATE(solicitudSalida.fechaCreacion) = :fechaSolicitud)',
        {
          fechaSolicitud,
        }
      )
    }
    if (cite) {
      query.andWhere('solicitudSalida.cite = :cite', {
        cite,
      })
    }
    if (solicitante) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('persona.nombres ilike :solicitante', {
            solicitante: `%${solicitante}%`,
          })
          qb.orWhere('persona.primerApellido ilike :solicitante', {
            solicitante: `%${solicitante}%`,
          })
          qb.orWhere('persona.segundoApellido ilike :solicitante', {
            solicitante: `%${solicitante}%`,
          })
        })
      )
    }
    if (unidadOrganizacional) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('unidadOrganizacional.nombre ilike :filtro', {
            filtro: `%${unidadOrganizacional}%`,
          })
          qb.orWhere('unidadOrganizacionalPE.nombre ilike :filtro', {
            filtro: `%${unidadOrganizacional}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listarPorRespaldoSalida(
    idRespaldoSalida: string,
    filtroRespaldoSalida: FiltroRespaldosSalidaDto
  ) {
    const {
      limite,
      saltar,
      idsFuncionarios,
      cite,
      fechaDocumento,
      fechaFin,
      fechaInicio,
    } = filtroRespaldoSalida

    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.documentos', 'documento')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.fechaCreacion',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.diaCompleto',
        'solicitudSalida.observacion',
        'solicitudSalida.cite',
        'solicitudSalida.metadata',
        'justificacion.id',
        'justificacion.nombre',
        'documento.nombre',
        'documento.nombrePublico',
        'usuarioSolicitudSalida',
        'usuario.idPersona',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('permiso.id = :idPermiso', {
        idPermiso: idRespaldoSalida,
      })
      .andWhere('solicitudSalida.estado != :estado', {
        estado: EstadoSolicitudSalida.ELIMINADO,
      })
      .orderBy('solicitudSalida.fechaCreacion', Order.DESC)
      .take(limite)
      .skip(saltar)

    if (idsFuncionarios) {
      query.andWhere('usuario.id in (:...idsFuncionarios)', {
        idsFuncionarios,
      })
    }

    if (cite) {
      query.andWhere('solicitudSalida.cite ILIKE :cite', {
        cite: `%${cite}%`,
      })
    }

    if (fechaDocumento) {
      const fechaForamateada = `${fechaDocumento}T04:00:00.000Z`
      query.andWhere('solicitudSalida.metadata ::jsonb @> :fechaDocumento', {
        fechaDocumento: JSON.stringify({ fechaDocumento: fechaForamateada }),
      })
    }

    if (fechaInicio) {
      query.andWhere('solicitudSalida.fechaInicio = :fechaInicio', {
        fechaInicio,
      })
    }

    if (fechaFin) {
      query.andWhere('solicitudSalida.fechaFin = :fechaFin', {
        fechaFin,
      })
    }

    return await query.getManyAndCount()
  }

  async obtenerDetallePorSolicitudSalida(idSolicitudSalid: string) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoinAndSelect(
        'solicitudSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoinAndSelect(
        'solicitudSalida.detallesCompensacion',
        'detallesCompensacion'
      )
      .leftJoinAndSelect('solicitudSalida.documentos', 'documento')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.estado',
        'solicitudSalida.metadata',
        'solicitudSalida.tipoAccion',
        'solicitudSalida.turnoPeriodo',
        'documento.nombre',
        'documento.nombrePublico',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'detalleSolicitudSalida.horaInicio',
        'detalleSolicitudSalida.horaFin',
        'detalleSolicitudSalida.turnoPeriodo',
        'detallesCompensacion.horasACompensar',
        'detallesCompensacion.fechaCompensacion',
        'detallesCompensacion.horaInicio',
        'detallesCompensacion.horaFin',
      ])
      .where('solicitudSalida.id = :idSolicitudSalid', { idSolicitudSalid })
      .andWhere('(documento.tipo = :tipo OR documento.tipo IS NULL)', {
        tipo: TiposDocumento.ADJUNTO,
      })
      .orderBy('detallesCompensacion.fechaCompensacion', Order.DESC)
    return await query.getOne()
  }

  async obtenerSolicitudSalidaEnFecha(
    idUsuario: string[],
    fechasAsistencia: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.cite',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.estado',
        'solicitudSalida.horasDinamicas',
        'solicitudSalida.arrayHorasDinamicas',
        'solicitudSalida.motivo',
        'solicitudSalida.lugar',

        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'permiso.conGoceHaberes',
        'usuarioSolicitudSalida.idUsuario',
      ])
      .where('usuarioSolicitudSalida.idUsuario in (:...idUsuario)', {
        idUsuario,
      })
      .andWhere(
        '(solicitudSalida.fechaInicio in (:...fechasAsistencia) or solicitudSalida.fechaFin in (:...fechasAsistencia))',
        {
          fechasAsistencia,
        }
      )
      .andWhere('solicitudSalida.estado in (:...estado)', {
        estado: [
          EstadoSolicitudSalida.CUMPLE,
          EstadoSolicitudSalida.ENVIADO,
          EstadoSolicitudSalida.APROBADO,
          EstadoSolicitudSalida.ACEPTADO,
        ],
      })

    return await query.getMany()
  }

  async obtenerSolicitudSalidaPorFechaRRHH(
    idUsuario: string[],
    fechasAsistencia: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ? transaction : this.dataSource
    const query = repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.cite',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.estado',
        'solicitudSalida.horasDinamicas',
        'solicitudSalida.arrayHorasDinamicas',
        'solicitudSalida.motivo',
        'solicitudSalida.lugar',
        'solicitudSalida.tipoAccion',
        'solicitudSalida.idSolicitudReferencia',
        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'permiso.conGoceHaberes',
        'usuarioSolicitudSalida.idUsuario',
      ])
      .where('usuarioSolicitudSalida.idUsuario in (:...idUsuario)', {
        idUsuario,
      })
      .andWhere(
        '(:fechasAsistencia BETWEEN solicitudSalida.fechaInicio AND solicitudSalida.fechaFin)',
        {
          fechasAsistencia,
        }
      )
      .andWhere('solicitudSalida.estado in (:...estado)', {
        estado: [
          EstadoSolicitudSalida.CUMPLE,
          EstadoSolicitudSalida.ENVIADO,
          EstadoSolicitudSalida.APROBADO,
          EstadoSolicitudSalida.ACEPTADO,
        ],
      })
      .andWhere(
        '(solicitudSalida.tipoAccion  != :tipoAccion or solicitudSalida.tipoAccion is null)',
        {
          tipoAccion: TipoAccionSolicitudSalida.ANULACION,
        }
      )

    return await query.getMany()
  }

  async buscarPorId(id: string, transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoinAndSelect('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida',
        'permiso.nombre',
        'permiso.compensable',
        'permiso.esOmision',
        'permiso.esRespaldoSalida',
        'permiso.sigla',
      ])
      .where({ id: id })
      .getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    crearSolocitudSalida: CrearSolicitudSalidaDto | Partial<SolicitudSalida>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const solicitudSalida = new SolicitudSalida({
      ...crearSolocitudSalida,
      usuarioCreacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    ).save(solicitudSalida)
  }

  async crearOmision(
    crearSolicitudOmision: CrearSolicitudOmisionDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const solicitudSalida = new SolicitudSalida({
      ...crearSolicitudOmision,

      diaCompleto: false,
      usuarioCreacion: usuarioAuditoria,
    })
    return await (
      transaction?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    ).save(solicitudSalida)
  }

  async crearRespaldoSalida(
    crearSolocitudSalida: CrearRespaldoSalidaDto,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const solicitudSalida = new SolicitudSalida({
      ...crearSolocitudSalida,
      usuarioCreacion: idUsuario,
    })

    return await (
      transaction?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    ).save(solicitudSalida)
  }

  async actualizar(
    id: string,
    solicitudSalida: Partial<ActualizarSolicitudSalidaDto>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    delete solicitudSalida.participantesFlujo
    delete solicitudSalida.esEnvio
    const repository = transaction ? transaction : this.dataSource
    return await repository
      .getRepository(SolicitudSalida)
      .update(id, { ...solicitudSalida, usuarioModificacion: usuarioAuditoria })
  }

  async actualizarEstadoMasivo(
    idsSolicitudSalida: string[],
    estado: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder()
      .update(SolicitudSalida)
      .set({ estado: estado, usuarioModificacion: usuarioAuditoria })
      .where('id IN (:...ids)', { ids: idsSolicitudSalida })
      .execute()
  }

  async actualizarAnulacion(
    id: string,
    solicitudSalida: CrearEditarAnulacionSolicitudDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const solicitud: Partial<SolicitudSalida> = {
      justificacionAnulacion: solicitudSalida.justificacionAnulacion,
      usuarioModificacion: usuarioAuditoria,
    }
    const repository = transaction ? transaction : this.dataSource
    return await repository.getRepository(SolicitudSalida).update(id, solicitud)
  }

  async obtenerCompensacionesOrdenadosPorFecha(
    idUsuario: string,
    fecha: string
  ) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.detallesCompensacion', 'detallesCompensacion')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select([
        'solicitudSalida.id',
        'detalleCompensacion.id',
        'detalleCompensacion.fechaCompensacion',
        'detalleCompensacion.horaInicio',
        'detalleCompensacion.horaInicioMarcado',
        'detalleCompensacion.horaFin',
        'detalleCompensacion.horaFinMarcado',
        'detalleCompensacion.minutosDeAtraso',
      ])
      .where({ estado: EstadoSolicitudSalida.APROBADO })
      .andWhere('usuarioSolicitudSalida.idUsuario = :usuario', { idUsuario })
      .andWhere('detalleCompensacion.fechaCompensacion = :fecha', {
        fecha,
      })
      .getOne()
  }

  async obtenerHorasPorPermisoYUsuario(
    idPermiso: string,
    idUsuario: string,
    rango: {
      fechaInicio: Date
      fechaFin: Date
    },
    menosEstosIdsSolicitud?: string[]
  ) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .select([
        'SUM(solicitudSalida.horasSolicitadas) total_horas',
        'usuario.id',
        'solicitudSalida.idPermiso',
      ])
      .where('solicitudSalida.idPermiso = :idPermiso', {
        idPermiso,
      })
      .andWhere('usuario.id = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.estado in (:...estado)', {
        estado: [
          EstadoSolicitudSalida.CUMPLE,
          EstadoSolicitudSalida.APROBADO,
          EstadoSolicitudSalida.ENVIADO,
        ],
      })
      .andWhere(`solicitudSalida.fechaInicio BETWEEN :inicio AND :fin`, {
        inicio: rango.fechaInicio,
        fin: rango.fechaFin,
      })
    if (menosEstosIdsSolicitud && menosEstosIdsSolicitud.length > 0) {
      query.andWhere('solicitudSalida.id NOT IN (:...menosEstosIds)', {
        menosEstosIds: menosEstosIdsSolicitud,
      })
    }
    query.groupBy('solicitudSalida.idPermiso, usuario.id')
    return await query.getRawOne()
  }

  async totalAtrasosPermisoUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.detallesSolicitudSalida',
        'detallesSolicitudSalida'
      )
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .select(['solicitudSalida.id', 'detallesSolicitudSalida.minutosDeAtraso'])
      .where({ estado: Status.ACTIVE })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', {
        idUsuario: idUsuario,
      })
      .andWhere(
        `detallesSolicitudSalida.fechaSolicitudSalida BETWEEN :fechaInicio AND :fechaFin`,
        { fechaInicio, fechaFin }
      )
      .getMany()
  }

  async totalAtrasosCompensacionUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string
  ) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.detallesCompensacion', 'detallesCompensacion')
      .leftJoinAndSelect(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoinAndSelect('usuarioSolicitudSalida.usuario', 'usuario')
      .select([
        'solicitudSalida.id',
        'compensacion.id',
        'detalleCompensacion.minutosDeAtraso',
      ])
      .where({ estado: Status.ACTIVE })
      .andWhere('usuarioSolicitudSalida.idUsuario  = :usuario', {
        usuario: idUsuario,
      })
      .andWhere(
        'detalleCompensacion.fechaCompensacion BETWEEN :fechaInicio AND :fechaFin ',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .getMany()
  }

  async eliminarRespaldoSalida(id: string, transaction: EntityManager) {
    return await (
      transaction?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    ).delete(id)
  }

  async obtenerFlujoPorIdSolicitudSalida(
    idSolicitud: string,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .select(['solicitudSalida.id', 'flujo.id'])
      .where('solicitudSalida.id = :idSolicitud', { idSolicitud })
    return query.getOne()
  }

  async obtenerParticipanteFlujoPorIdSolicitudSalidaTipoParticipacion(
    idSolicitud: string,
    ciclo: number,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .select(['solicitudSalida.id', 'flujo'])
      .where('solicitudSalida.id = :idSolicitud', { idSolicitud })
      .andWhere('flujo.ciclo = :ciclo', { ciclo: ciclo })
      .andWhere('flujo.tipoParticipacion IN (:...tiposParticipacion)', {
        tiposParticipacion: [
          ParticipacionFlujo.VIA,
          ParticipacionFlujo.PARA,
          ParticipacionFlujo.RECURSOS_HUMANOS,
        ],
      })
      .andWhere('flujo.estado = :estado', {
        estado: FlujoEstado.REGISTRADO,
      })
      .getOne()
  }

  async obtenerBoletasSalida() {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .select([
        'solicitudSalida.id',
        'permiso.nombre',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.metadata',
        'usuarioSolicitudSalida.id',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
      ])
      .where('solicitudSalida.estado = :estado', {
        estado: SolicitudSalidaEstado.APROBADO,
      })
      .getMany()
  }

  async obtenerCantidadPermisosPorTipo(
    idUsuario: string,
    idPermiso: string,
    fechaCorteInicio: string,
    fechaCorteFin: string,
    menosEstosIdsSolicitud?: string[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoinAndSelect(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.idPermiso = :idPermiso', { idPermiso })
      .andWhere(
        'solicitudSalida.fechaInicio between :fechaCorteInicio and :fechaCorteFin',
        { idPermiso, fechaCorteInicio, fechaCorteFin }
      )
      .andWhere('solicitudSalida.estado IN (:...estado)', {
        estado: [
          SolicitudSalidaEstado.CUMPLE,
          SolicitudSalidaEstado.ENVIADO,
          SolicitudSalidaEstado.APROBADO,
          SolicitudSalidaEstado.ENVIADO_RRHH,
        ],
      })
    if (menosEstosIdsSolicitud && menosEstosIdsSolicitud.length > 0) {
      query.andWhere('solicitudSalida.id NOT IN (:...menosEstosIds)', {
        menosEstosIds: menosEstosIdsSolicitud,
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerSolicitudSalidaPorCite(cite: string, ultimoCiclo?: number) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.detallesSolicitudSalida',
        'detallesSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .leftJoin(
        'flujo.eventoFlujo',
        'eventoFlujo',
        'eventoFlujo.estado = :estado',
        {
          estado: FlujoEstado.APROBADO,
        }
      )
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('flujo.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('flujo.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual',
        'puestoEventual.tipoPuesto = :tipoPuesto',
        {
          tipoPuesto: TiposAsignacionPuesto.CONSULTORIA,
        }
      )
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.cite',
        'solicitudSalida.fechaCreacion',
        'solicitudSalida.motivo',
        'solicitudSalida.observacion',
        'solicitudSalida.horaMarcadoOmision',
        'solicitudSalida.arrayHorasDinamicas',
        'solicitudSalida.horasDinamicas',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.turnoPeriodo',
        'solicitudSalida.estado',
        'solicitudSalida.fechaAprobacion',
        'usuarioSolicitudSalida.id',
        'usuarioSolicitudSalida.idUsuario',
        'usuarioSolicitudSalida.idSolicitudSalida',
        'detallesSolicitudSalida.id',
        'detallesSolicitudSalida.fechaSolicitudSalida',
        'detallesSolicitudSalida.horaInicio',
        'detallesSolicitudSalida.horaFin',
        'detallesSolicitudSalida.turnoPeriodo',
        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
        'permiso.esRespaldoSalida',
        'permiso.esOmision',

        'justificacion.id',
        'justificacion.nombre',

        'flujo.id',
        'flujo.fechaCreacion',
        'flujo.fechaModificacion',
        'flujo.tipoParticipacion',
        'flujo.idUsuarioRol',
        'usuarioRol.id',
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.idPersona',

        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',

        'asignacionPuesto.idPuesto',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.fechaCreacion',
        'asignacionPuesto.fechaModificacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',

        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.fechaCreacion',
        'asignacionPuestoEventual.fechaModificacion',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',

        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',

        'eventoFlujo.id',
        'eventoFlujo.estado',
        'eventoFlujo.fechaModificacion',
      ])
      .where('solicitudSalida.cite = :cite', { cite })
      .andWhere('detallesSolicitudSalida.estado = :estado ', {
        estado: Status.ACTIVE,
      })
    if (ultimoCiclo) {
      query.andWhere('flujo.ciclo = :ciclo', { ciclo: ultimoCiclo })
    }
    query.orderBy('flujo.ordenParticipacion', Order.ASC)
    return await query.getOne()
  }

  async buscarCite(cite: string) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select(['solicitudSalida.id', 'permiso'])
      .where('solicitudSalida.cite = :cite', { cite })
      .andWhere('solicitudSalida.estado != :estado', {
        estado: EstadoSolicitudSalida.ELIMINADO,
      })
      .getOne()
  }

  async obtenerDetalleSolicitudPorCite(cite: string) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoinAndSelect('asignacionesHorarios.horario', 'horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .select([
        'solicitudSalida.id',
        'usuarioSolicitudSalida.id',
        'usuario.id',
        'asignacionesHorarios.id',
        'horario.id',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.nombre',
        'periodos',
      ])
      .where('solicitudSalida.cite = :cite', { cite })
      .andWhere('solicitudSalida.estado != :estado', {
        estado: EstadoSolicitudSalida.ELIMINADO,
      })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('asignacionesHorarios.estado = :estadoAH', {
        estadoAH: Status.ACTIVE,
      })
      .getOne()
  }

  async obtenerSolicitudeDeSalidaPorIdYIdUsuario(
    idSolicitud: string,
    idUsuario: string
  ) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select(['solicitudSalida'])
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.id = :idSolicitud ', { idSolicitud })
      .getOne()
  }

  async obtenerIdUsuarioPorIdSolicitud(
    idSolicitud: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    )
      .createQueryBuilder('usuarioSolicitudSalida')
      .select(['usuarioSolicitudSalida'])
      .andWhere('usuarioSolicitudSalida.idSolicitudSalida = :idSolicitud ', {
        idSolicitud,
      })
      .getOne()
  }

  async obtenerSolicitudSalidaPorNombrePermisoUsuario(
    idUsuario: string,
    nombrePermiso: string,
    fechaInicio?: string,
    fechaFin?: string
  ) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin(
        'solicitudSalida.detallesSolicitudSalida',
        'detallesSolicitudSalida'
      )
      .leftJoin('solicitudSalida.detallesCompensacion', 'detallesCompensacion')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.fechaAprobacion',
        'detallesSolicitudSalida.id',
        'detallesSolicitudSalida.fechaSolicitudSalida',
        'detallesSolicitudSalida.horaInicio',
        'detallesSolicitudSalida.horaFin',

        'detallesCompensacion.id',
        'detallesCompensacion.fechaCompensacion',
        'detallesCompensacion.horaInicio',
        'detallesCompensacion.horaFin',
        'detallesCompensacion.horasACompensar',
      ])
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.estado = :estado', {
        estado: SolicitudSalidaEstado.CUMPLE,
      })
      .andWhere('permiso.nombre = :nombre', {
        nombre: nombrePermiso,
      })
    if (fechaInicio && fechaFin) {
      query.andWhere(
        'detallesSolicitudSalida.fechaSolicitudSalida BETWEEN :fechaInicio AND :fechaFin',
        { fechaInicio, fechaFin }
      )
    }
    return await query.getMany()
  }

  async obtenerCantidadHorasPorPermisosSolicitas(
    idUsuario: string,
    idPermiso: string,
    fechaCorteInicio: string,
    fechaCorteFin: string,
    menosEstosIdsSolicitud?: string[]
  ) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select('SUM(solicitudSalida.horasSolicitadas)', 'horasSolicitadas')
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.idPermiso = :idPermiso', { idPermiso })
      .andWhere('solicitudSalida.estado IN (:...estado)', {
        estado: [
          SolicitudSalidaEstado.CUMPLE,
          SolicitudSalidaEstado.ENVIADO,
          SolicitudSalidaEstado.APROBADO,
          SolicitudSalidaEstado.ENVIADO_RRHH,
        ],
      })
      .andWhere(
        'solicitudSalida.fechaInicio between :fechaCorteInicio and :fechaCorteFin',
        { idPermiso, fechaCorteInicio, fechaCorteFin }
      )
      .andWhere(
        '(solicitudSalida.tipoAccion IS NULL OR solicitudSalida.tipoAccion = :modificado)',
        {
          modificado: TipoAccionSolicitudSalida.MODIFICACION,
        }
      )
    if (menosEstosIdsSolicitud && menosEstosIdsSolicitud.length > 0) {
      query.andWhere('solicitudSalida.id NOT IN (:...menosEstosIds)', {
        menosEstosIds: menosEstosIdsSolicitud,
      })
    }
    return await query.getRawOne()
  }

  async obtenerSolicitudesEnElRangoDeFechasDeUnUsuario(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string,
    transaccion?: EntityManager,
    menosEstosIdsSolicitud?: string[]
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select(['solicitudSalida', 'permiso'])
      .where('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere(
        '((solicitudSalida.fechaInicio between :fechaInicio and :fechaFin) or (solicitudSalida.fechaInicio < :fechaInicio))',
        {
          fechaInicio,
          fechaFin,
        }
      )
    if (menosEstosIdsSolicitud) {
      query.andWhere('solicitudSalida.id NOT IN (:...menosEstosIds)', {
        menosEstosIds: menosEstosIdsSolicitud,
      })
    }
    query
      .andWhere(
        '((solicitudSalida.fechaFin between :fechaInicio and :fechaFin) or (solicitudSalida.fechaFin > :fechaFin))',
        {
          fechaInicio,
          fechaFin,
        }
      )
      .andWhere('solicitudSalida.estado NOT IN (:...estado)', {
        estado: [
          SolicitudSalidaEstado.ELIMINADO,
          SolicitudSalidaEstado.ANULADO,
          SolicitudSalidaEstado.RECHAZADO,
          SolicitudSalidaEstado.NO_CUMPLE,
        ],
      })
      .andWhere('solicitudSalida.tipoAccion !=:estadoAccionAnulacion', {
        estadoAccionAnulacion: TipoAccionSolicitudSalida.ANULACION,
      })

    return await query.getManyAndCount()
  }

  async obtenerSolicitudesEnElRangoDeFechas(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string,
    transaccion?: EntityManager,
    menosEstosIdsSolicitud?: string[]
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select(['solicitudSalida', 'permiso'])
      .where('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.estado IN (:...estado)', {
        estado: [
          SolicitudSalidaEstado.CUMPLE,
          SolicitudSalidaEstado.ENVIADO,
          SolicitudSalidaEstado.APROBADO,
        ],
      })
      .andWhere('solicitudSalida.tipoAccion is null')
      .andWhere(
        `((solicitudSalida.fechaInicio between :fechaInicio and :fechaFin) 
        or
        (solicitudSalida.fechaFin between :fechaInicio and :fechaFin))`,
        {
          fechaInicio,
          fechaFin,
        }
      )
    if (menosEstosIdsSolicitud) {
      query.andWhere('solicitudSalida.id NOT IN (:...menosEstosIds)', {
        menosEstosIds: menosEstosIdsSolicitud,
      })
    }
    return await query.getManyAndCount()
  }

  async buscarUsuarioporCite(cite: string) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select(['solicitudSalida.id', 'usuarioSolicitudSalida.idUsuario'])
      .where('solicitudSalida.cite = :cite', { cite })
      .getOne()
  }

  async obtenerSolicitudesDeUnaSolicitudReferancia(
    idSolicitudReferencia: string
  ) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select(['solicitudSalida'])
      .andWhere('solicitudSalida.idSolicitudReferencia = :idReferencia', {
        idReferencia: idSolicitudReferencia,
      })
    return await query.getMany()
  }

  async obtenerCantidadSolicitudesPendientesAprobadas() {
    const estadosSolicitud = [EstadoSolicitudSalida.APROBADO]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.flujo', 'flujo')

      .where('permiso.esOmision = false')
      .andWhere('solicitudSalida.estado in (:...estado)', {
        estado: estadosSolicitud,
      })
      .andWhere('flujo.idRol=:idRol', {
        idRol: 2,
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')
    return await query.getCount()
  }

  async obtenerCantidadSolicitudesPendientesAnuladasModificadas() {
    const estadosSolicitud = [EstadoSolicitudSalida.APROBADO]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.flujo', 'flujo')
      .innerJoinAndSelect(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia',
        'solicitudReferencia.estado not in (:...estadoReferencia)',
        {
          estadoReferencia: [
            EstadoSolicitudSalida.ELIMINADO,
            EstadoSolicitudSalida.REGISTRADO,
            EstadoSolicitudSalida.ENVIADO,
          ],
        }
      )

      .where('permiso.esOmision = false')
      .andWhere('solicitudReferencia.estado in (:...estado)', {
        estado: estadosSolicitud,
      })
      .andWhere('flujo.idRol = :idRol', {
        idRol: 2,
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')
    return await query.getCount()
  }

  async canidadsolicitudesObservadas(idUsuario: string, esSolicitud: boolean) {
    const estadosSolicitud = [EstadoSolicitudSalida.OBSERVADO]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .select(['solicitudSalida'])
      .where('usuario.id = :idUsuario', { idUsuario: idUsuario })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere('permiso.esRespaldoSalida = :esRespaldoSalida', {
        esRespaldoSalida: false,
      })
      .andWhere('solicitudSalida.estado in (:...estadosSolicitud)', {
        estadosSolicitud,
      })
    if (esSolicitud)
      query.andWhere('solicitudSalida.idSolicitudReferencia is not null')
    else query.andWhere('solicitudSalida.idSolicitudReferencia is null')

    return await query.getCount()
  }

  async obtenerSolicitudesSalidaPorFechaYUsuario(
    idUsuario: string,
    fecha: string
  ) {
    return await this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.cite',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.estado',
        'solicitudSalida.horasDinamicas',
        'solicitudSalida.arrayHorasDinamicas',
        'solicitudSalida.motivo',
        'solicitudSalida.lugar',

        'permiso.id',
        'permiso.nombre',
        'permiso.sigla',
      ])
      .where('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere(
        ':fecha between solicitudSalida.fechaInicio and solicitudSalida.fechaFin',
        {
          fecha,
        }
      )

      .andWhere('solicitudSalida.estado IN (:...estado)', {
        estado: [
          EstadoSolicitudSalida.CUMPLE,
          EstadoSolicitudSalida.APROBADO,
          EstadoSolicitudSalida.ENVIADO,
        ],
      })
      .getMany()
  }

  async obtenerSolictudDerivadosModificado(idsUsuarioRol: string) {
    const estadosBandeja = [EstadoDocumentoBandeja.PENDIENTE]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .innerJoinAndSelect(
        'solicitudSalida.solicitudReferencia',
        'solicitudReferencia'
      )
      .leftJoinAndSelect('solicitudReferencia.flujo', 'flujoReferencia')
      .select(['solicitudSalida.estado', 'solicitudReferencia.estado'])
      .where('permiso.esOmision = false')
      .andWhere('flujoReferencia.estadoBandeja IN (:...estados)', {
        estados: estadosBandeja,
      })
      .andWhere('flujoReferencia.idUsuarioRol =:idsUsuarioRol', {
        idsUsuarioRol,
      })
      .andWhere('solicitudSalida.idSolicitudReferencia is null')
      .andWhere('solicitudReferencia.estado IN (:...estadoRef)', {
        estadoRef: [
          EstadoSolicitudSalida.ENVIADO,
          EstadoSolicitudSalida.ACEPTADO,
        ],
      })

    return await query.getCount()
  }

  async obtenerSolictudDerivados(idsUsuarioRol: string) {
    const estadosBandeja = [EstadoDocumentoBandeja.PENDIENTE]
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')

      .leftJoinAndSelect('solicitudSalida.flujo', 'flujo')
      .select(['solicitudSalida'])
      .where('permiso.esOmision = false')
      .andWhere('flujo.estadoBandeja IN (:...estados)', {
        estados: estadosBandeja,
      })
      .andWhere('flujo.idUsuarioRol = :idsUsuarioRol', {
        idsUsuarioRol,
      })
      .andWhere('solicitudSalida.estado IN (:...filtro)', {
        filtro: [EstadoSolicitudSalida.ENVIADO, EstadoSolicitudSalida.ACEPTADO],
      })
    query.andWhere('solicitudSalida.idSolicitudReferencia is null')
    query.orderBy('solicitudSalida.fechaModificacion', Order.DESC)
    return await query.getCount()
  }

  async obtenerCantidadOmisioneProcesar(
    estado: EstadoSolicitudSalida,
    idUsuario?: string
  ) {
    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .select(['solicitudSalida.id', 'solicitudSalida.estado', 'permiso.id'])
      .where('solicitudSalida.estado = :estado', {
        estado: estado,
      })
      .andWhere('permiso.esOmision = :esOmision', { esOmision: true })
    if (idUsuario) {
      query.andWhere('usuario.id = :idUsuario', { idUsuario })
    }
    return await query.getCount()
  }

  async obtenerSolicitudesRangoFechas(
    idUsuario: string,
    fechaInicio: string,
    fechaFin: string,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(SolicitudSalida) ??
      this.dataSource.getRepository(SolicitudSalida)
    )
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .select([
        'solicitudSalida.id',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.horaInicio',
        'solicitudSalida.horaFin',
        'solicitudSalida.horasSolicitadas',
        'solicitudSalida.estado',
        'solicitudSalida.esPagoRefrigerio',
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.esOmision',
        'permiso.esRespaldoSalida',
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.esDescontableRefrigerio',
      ])
      .where('permiso.esOmision = :esOmision', { esOmision: false })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.estado = :estado', {
        estado: EstadoSolicitudSalida.CUMPLE,
      })
      .andWhere('solicitudSalida.tipoAccion is null')
      .andWhere(
        `((solicitudSalida.fechaInicio between :fechaInicio and :fechaFin) 
        or
        (solicitudSalida.fechaFin between :fechaInicio and :fechaFin))`,
        {
          fechaInicio,
          fechaFin,
        }
      )
      .orderBy('solicitudSalida.fechaInicio', Order.DESC)
    return await query.getMany()
  }

  async obtenerCantidadSolicitudesPorUsuarioMes(
    idUsuario: string,
    idPermiso: string
  ) {
    const gestion = DateService.obtenerGestionActual()
    const mes = DateService.obtenerMesActual()

    const query = this.dataSource
      .getRepository(SolicitudSalida)
      .createQueryBuilder('solicitudSalida')
      .leftJoin(
        'solicitudSalida.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .select([
        'usuarioSolicitudSalida.idUsuario',
        'solicitudSalida.id',
        'solicitudSalida.fechaInicio',
        'solicitudSalida.fechaFin',
        'solicitudSalida.fechaCreacion',
      ])
      .where('EXTRACT(MONTH FROM solicitudSalida.fechaCreacion) = :mes', {
        mes,
      })
      .andWhere('EXTRACT(YEAR FROM solicitudSalida.fechaCreacion) = :gestion', {
        gestion,
      })
      .andWhere('usuarioSolicitudSalida.idUsuario = :idUsuario', { idUsuario })
      .andWhere('solicitudSalida.idPermiso = :idPermiso', { idPermiso })
      .andWhere('solicitudSalida.estado NOT IN (:...estados)', {
        estados: [
          EstadoSolicitudSalida.RECHAZADO,
          EstadoSolicitudSalida.ANULADO,
          EstadoSolicitudSalida.NO_CUMPLE,
        ],
      })

    return await query.getCount()
  }
}
