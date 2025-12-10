import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { UsuarioSolicitudSalida } from '../entities/usuario-solicitud-salida.entity'
import {
  SolicitudSalida,
  SolicitudSalidaEstado,
} from '../entities/solicitud-salida.entity'
import { FiltroBoletasSalidaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { Status } from '../../../common/constants'

@Injectable()
export class UsuarioSolicitudSalidaRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    idUsuario: string,
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const usuarioSolicitudSalida = new UsuarioSolicitudSalida({
      idUsuario: idUsuario,
      idSolicitudSalida: idSolicitudSalida,
      usuarioCreacion: usuarioAuditoria,
    })

    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    ).save(usuarioSolicitudSalida)
  }

  async listarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    ).find({ where: { idSolicitudSalida: idSolicitudSalida } })
  }

  async obtenerBoletasSalida(filtroQueryDto: FiltroBoletasSalidaDto) {
    const { fechaDesde, fechaHasta, usuarios, unidadOrganizacional } =
      filtroQueryDto
    const query = this.dataSource
      .getRepository(UsuarioSolicitudSalida)
      .createQueryBuilder('usuarioSolicitudSalida')
      .leftJoin('usuarioSolicitudSalida.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('usuarioSolicitudSalida.solicitudesSalida', 'solicitudSalida')

      .leftJoin('solicitudSalida.justificacion', 'justificacion')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .leftJoin(
        'solicitudSalida.detallesSolicitudSalida',
        'detallesSolicitudSalida'
      )
      .leftJoinAndMapOne(
        'solicitudSalida.solicitudReferencia',
        SolicitudSalida,
        'solicitudReferencia',
        'solicitudSalida.idSolicitudReferencia = solicitudReferencia.id'
      )
      .leftJoin(
        'solicitudReferencia.detallesSolicitudSalida',
        'detalleSolicitudReferencia'
      )
      .leftJoin('solicitudReferencia.permiso', 'permisoReferencia')
      .leftJoin('solicitudReferencia.justificacion', 'justificacionReferencia')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAsignacion',
        {
          estadoAsignacion: Status.ACTIVE,
        }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAsignacionEventual',
        {
          estadoAsignacionEventual: Status.ACTIVE,
        }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin(
        'puesto.unidadOrganizacional',
        'unidadOrganizacional',
        unidadOrganizacional && !unidadOrganizacional.includes('-1')
          ? 'unidadOrganizacional.id IN (:...idUnidadOrganizacional)'
          : undefined,
        { idUnidadOrganizacional: unidadOrganizacional }
      )
      .leftJoin(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual',
        unidadOrganizacional && !unidadOrganizacional.includes('-1')
          ? 'unidadOrganizacionalEventual.id IN (:...idUnidadOrganizacional)'
          : undefined,
        { idUnidadOrganizacional: unidadOrganizacional }
      )
      .select([
        'solicitudSalida.id as id',
        'solicitudSalida.fechaInicio as fechaInicio',
        'solicitudSalida.fechaFin as fechaFin',
        "solicitudSalida.metadata ->> 'fechaDocumento' as fechaDocumento",
        'solicitudSalida.cite as cite',
        'solicitudSalida.horaInicio as horaInicio',
        'solicitudSalida.horaFin as horaFin',
        'solicitudSalida.observacion as observacion',
        'solicitudSalida.fechaAprobacion as fechaAprobacion',
        'solicitudSalida.estado',
        'solicitudSalida.tipoAccion as "tipoAccion"',
        'solicitudSalida.horasDinamicas as horasDinamicas',
        'solicitudSalida.idSolicitudReferencia as "idSolicitudReferencia"',

        'solicitudReferencia.fechaInicio as "fechaInicioReferencia"',
        'solicitudReferencia.fechaFin as "fechaFinReferencia"',
        "solicitudReferencia.metadata ->> 'fechaDocumentoReferencia' fechaDocumentoReferencia",
        'solicitudReferencia.cite as "citeReferencia"',
        'solicitudReferencia.horaInicio as "horaInicioReferencia"',
        'solicitudReferencia.horaFin as "horaFinReferencia"',
        'solicitudReferencia.observacion as "observacionReferencia"',
        'solicitudReferencia.fechaAprobacion as "fechaAprobacionReferencia"',
        'solicitudReferencia.estado as "estadoReferencia"',
        'solicitudReferencia.horasDinamicas as "horasDinamicasReferencia"',

        'detallesSolicitudSalida.id',
        'detallesSolicitudSalida.fechaSolicitudSalida as fechaSolicitudDetalle',
        'detallesSolicitudSalida.horaInicio as horaInicioDetalle',
        'detallesSolicitudSalida.horaFin as horaFinDetalle',

        'detalleSolicitudReferencia.id',
        'detalleSolicitudReferencia.fechaSolicitudSalida as "fechaSolicitudDetalleReferencia"',
        'detalleSolicitudReferencia.horaInicio as "horaInicioDetalleReferencia"',
        'detalleSolicitudReferencia.horaFin as "horaFinDetalleReferencia"',

        'permiso.nombre as nombrePermiso',
        'permisoReferencia.nombre as "nombrePermisoReferencia"',

        'persona.nombres as nombres',
        'persona.primerApellido as "primerApellido"',
        'persona.segundoApellido as "segundoApellido"',
        'persona.nroDocumento as nroDocumento',
        'unidadOrganizacional.nombre as unidadOrganizacional',
        'unidadOrganizacionalEventual.nombre as "unidadOrganizacionalEventual"',
        'justificacion.id',
        'justificacion.nombre as nombreJustificacion',
        'justificacionReferencia.id as idJustificacionReferencia',
        'justificacionReferencia.nombre as "nombreJustificacionReferencia"',
        'usuario.id',
        'asignacionPuesto.tipoAsignacion as tipoAsignacion',
        'asignacionPuesto.asignacion as asignacion',
      ])
      .where(
        'solicitudSalida.fechaCreacion BETWEEN :fechaDesde AND :fechaHasta',
        {
          fechaDesde,
          fechaHasta,
        }
      )
      .andWhere('solicitudSalida.estado IN (:...estados)', {
        estados: [
          SolicitudSalidaEstado.CUMPLE,
          SolicitudSalidaEstado.NO_CUMPLE,
        ],
      })

    if (usuarios && !usuarios.includes('-1')) {
      query.andWhere('usuario.id IN (:...usuarios)', { usuarios })
    }

    query.orderBy('persona.primerApellido', 'ASC')
    query.addOrderBy('persona.segundoApellido', 'ASC')
    query.addOrderBy('persona.nombres', 'ASC')
    query.addOrderBy('solicitudSalida.fechaInicio', 'ASC')
    return query.getRawMany()
  }

  async eliminarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    ).delete({ idSolicitudSalida: idSolicitudSalida })
  }

  async eliminarPorIdSolicitudSalidaYIdUsuario(
    idSolicitudSalida: string,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    ).delete({ idSolicitudSalida: idSolicitudSalida, idUsuario: idUsuario })
  }

  async listarPorIdsSolicitudSalida(
    idsSolicitudSalida: string[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    )
      .createQueryBuilder('usuarioSolicitud')
      .select(['usuarioSolicitud'])
      .where('usuarioSolicitud.idSolicitudSalida in (:...idsSolicitudSalida)', {
        idsSolicitudSalida,
      })
    return await query.getMany()
  }

  async crearUsuarioSolicitudMasivo(
    usuariosSolicitud: UsuarioSolicitudSalida[],
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    )
      .createQueryBuilder()
      .insert()
      .into(UsuarioSolicitudSalida)
      .values(usuariosSolicitud)
      .execute()
  }

  async eliminarUsuarioSolicitudPorId(
    idUsuarioSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    ).delete({ id: idUsuarioSolicitudSalida })
  }

  async obtenerUsuariosSolicitudPorId(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    const query = (
      transaction?.getRepository(UsuarioSolicitudSalida) ??
      this.dataSource.getRepository(UsuarioSolicitudSalida)
    )
      .createQueryBuilder('usuarioSolicitud')
      .select(['usuarioSolicitud'])
      .where('usuarioSolicitud.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida,
      })

    return await query.getMany()
  }
}
