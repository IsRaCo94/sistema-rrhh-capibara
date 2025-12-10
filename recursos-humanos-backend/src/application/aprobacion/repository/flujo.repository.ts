import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Flujo } from '../entity/flujo.entity'
import { CrearFlujoDto } from '../dto/flujo.dto'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import {
  EstadoDocumentoBandeja,
  EstadoSolicitudSalida,
  Order,
  ParticipacionFlujo,
} from '../../../common/constants'

@Injectable()
export class FlujoRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerFlujoPorIdSolicitudSalida(idSolicitudSalida: string) {
    return this.dataSource
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.tipoParticipacion',
        'flujo.estadoBandeja',
        'flujo.ordenParticipacion',
        'flujo.idSolicitudSalida',
        'flujo.idUsuarioRol',
        'flujo.estado',
      ])
      .where('flujo.idSolicitudSalida = :id', { id: idSolicitudSalida })
      .andWhere('flujo.estado = :estado', {
        estado: EstadoSolicitudSalida.REGISTRADO,
      })
      .orderBy('flujo.ordenParticipacion', Order.ASC)
      .getMany()
  }

  async obtenerFlujoPorSolicitudSalidaUsuarioRol(
    idSolicitudSalida: string,
    idUsuarioRol: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.tipoParticipacion',
        'flujo.ordenParticipacion',
        'flujo.fechaCreacion',
        'flujo.fechaModificacion',
      ])
      .where('flujo.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida: idSolicitudSalida,
      })
      .andWhere('flujo.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol: idUsuarioRol,
      })
      .orderBy('flujo.id', Order.DESC)
      .getOne()
  }

  async obtenerViaPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      // .getRepository(Flujo)
      .createQueryBuilder(Flujo, 'flujo')
      .select(['flujo.id', 'flujo.idUsuarioRol'])
      .where('flujo.estado=:estadoFlujo and flujo.idSolicitudSalida = :id', {
        id: idSolicitudSalida,
        estadoFlujo: 'REGISTRADO',
      })
      .andWhere('flujo.tipoParticipacion = :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.VIA,
      })
      .getOne()
  }
  async anularFlujo(
    idFlujo: string,
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    await (transaccion?.update ?? this.dataSource.manager.update)(
      Flujo,
      { id: idFlujo },
      {
        estado: 'ELIMINADO',
        usuarioModificacion: idUsuario,
        fechaModificacion: new Date(),
      }
    )
  }

  async crear(datos: CrearFlujoDto, transaction?: EntityManager) {
    const flujo = new Flujo({
      tipoParticipacion: datos.tipoParticipacion,
      ordenParticipacion: datos.ordenParticipacion,
      idSolicitudSalida: datos.idSolicitudSalida,
      estadoBandeja: datos.estadoBandeja,
      usuarioCreacion: datos.idUsuario,
      idUsuarioRol: datos.idUsuarioRol,
      ciclo: datos.ciclo,
      idRol: datos.idRol,
      idAsignacionPuesto: datos.idAsignacionPuesto,
      idAsignacionPuestoEventual: datos.idAsignacionPuestoEventual,
    })
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    ).save(flujo)
  }

  async obtenerDetalleSalidaPorSolicitud(idSolicitudSalida: string) {
    return await this.dataSource
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('flujo.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('flujo.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('flujo.solicitudSalida', 'solicitudSalida')
      .leftJoin('solicitudSalida.permiso', 'permiso')
      .select([
        'flujo.fechaCreacion',
        'flujo.tipoParticipacion',
        'flujo.ordenParticipacion',
        'flujo.fechaModificacion',
        'flujo.estadoBandeja',
        'flujo.id',
        'eventoFlujo',
        'permiso.nombre',
        'flujo.idUsuarioRol',
        'usuarioRol.idUsuario',
        'usuarioRol.estado',
        'usuario.idPersona',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.estado',
        'solicitudSalida.id',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuestoEventual.idPuestoEventual',
        'puestoEventual.id',
        'puestoEventual.nombre',
      ])
      .where('flujo.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida: idSolicitudSalida,
      })
      .andWhere('eventoFlujo.estado IS NOT NULL')
      .andWhere('flujo.tipoParticipacion != :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.PROPIETARIO,
      })
      //TODO: analizar se comento esta linea porque no traia el flujo completo
      // .andWhere('asignacionPuesto.estado=:estadoAsignacionPuesto', {
      //   estadoAsignacionPuesto: Status.ACTIVE,
      // })
      .orderBy('flujo.id', Order.DESC)
      .getMany()
  }

  async cambiarEstadoBandeja(
    idFlujo: string,
    estadoBandeja: EstadoDocumentoBandeja,
    usuarioAuditoria: string,
    idUsuarioRol?: string,
    transaccion?: EntityManager,
    idAsigancionPuesto?: string,
    idAsignacionPuestoEventual?: string
  ) {
    const nuevoFlujo: Partial<Flujo> = {
      estadoBandeja: estadoBandeja,
      usuarioModificacion: usuarioAuditoria,
      fechaModificacion: new Date(),
      idAsignacionPuesto: idAsigancionPuesto,
      idAsignacionPuestoEventual: idAsignacionPuestoEventual,
    }
    if (idUsuarioRol) {
      nuevoFlujo.idUsuarioRol = idUsuarioRol
    }
    const flujo: QueryDeepPartialEntity<Flujo> = new Flujo(nuevoFlujo)
    await (
      transaccion?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    ).update(idFlujo, flujo)
  }

  async cambiarEstadoParticipanteFlujo(
    idFlujo: string,
    estado: EstadoSolicitudSalida,
    transaction: EntityManager,
    usuarioAuditoria: string
  ) {
    const eventoFlujo: QueryDeepPartialEntity<Flujo> = new Flujo({
      estado: estado,
      usuarioModificacion: usuarioAuditoria,
      fechaModificacion: new Date(),
    })
    await transaction.getRepository(Flujo).update(idFlujo, eventoFlujo)
  }

  async cambiarMultiplesEstadosBandeja(
    idSolicitudSalida: string,
    estado: EstadoSolicitudSalida,
    estadoBandeja: EstadoDocumentoBandeja,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    return await (transaction
      .getRepository(Flujo)
      .createQueryBuilder()
      .update(Flujo)
      .set({
        estado: estado,
        estadoBandeja: estadoBandeja,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida: idSolicitudSalida,
      })
      .andWhere('estadoBandeja IS NOT NULL')
      .execute() ?? this.dataSource.getRepository(Flujo))
  }

  async crearFlujoCasGenerico(flujo: Flujo, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    ).save(flujo)
  }

  async obtenerFlujoCas(idCas: string) {
    return await this.dataSource
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.usuario', 'usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('flujo.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('flujo.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin('flujo.cas', 'cas')
      .select([
        'flujo.fechaCreacion',
        'flujo.tipoParticipacion',
        'flujo.ordenParticipacion',
        'flujo.fechaModificacion',
        'flujo.estadoBandeja',
        'flujo.id',
        'eventoFlujo.estado',
        'eventoFlujo.observacion',
        'flujo.idUsuarioRol',
        'usuarioRol.idUsuario',
        'usuario.idPersona',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'asignacionPuesto.id',
        'cas.id',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
      ])
      .where('flujo.idCas = :idCas', {
        idCas: idCas,
      })
      .andWhere('eventoFlujo.estado IS NOT NULL')
      .andWhere('flujo.tipoParticipacion != :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.PROPIETARIO,
      })
      .orderBy('flujo.id', Order.DESC)
      .getMany()
  }

  async obtenerParticipanteRRHH(
    idSolicitud: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .where('flujo.tipoParticipacion = :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.RECURSOS_HUMANOS,
      })
      .andWhere('flujo.idSolicitudSalida = :id', { id: idSolicitud })
      .andWhere('flujo.ciclo = :ciclo', { ciclo: ciclo })
      .orderBy('flujo.id', Order.DESC)
      .getOne()
  }

  async obtenerUltimoRegistroFlujoDeUnaSolicitud(
    idSolicitud: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .andWhere('flujo.idSolicitudSalida = :id', { id: idSolicitud })
      .orderBy('flujo.id', Order.DESC)
      .getOne()
  }

  async actualizarFlujo(flujo: Flujo, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    ).update({ id: flujo.id }, flujo)
  }

  async obtenerFlujoDeUnaSolicitud(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .where('flujo.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida: idSolicitudSalida,
      })
      .orderBy('flujo.id', Order.ASC)
      .getMany()
  }

  async obtenerIdUsuarioRolDeDelFlujoDeUnaSolicitud(idSolicitud: string) {
    return await this.dataSource
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .where('flujo.idSolicitudSalida = :idSolicitudSalida', {
        idSolicitudSalida: idSolicitud,
      })
      .andWhere('flujo.tipoParticipacion = :tipoParticipacion', {
        tipoParticipacion: ParticipacionFlujo.DE,
      })
      .orderBy('flujo.id', Order.ASC)
      .getOne()
  }

  async buscarPorId(idFlujo: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .andWhere('flujo.id = :id', { id: idFlujo })
      .orderBy('flujo.id', Order.DESC)
      .getOne()
  }

  async obtenerCicloMayorDeUnaSolicitud(
    idSolicitud: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .select(['flujo'])
      .andWhere('flujo.idSolicitudSalida = :id', { id: idSolicitud })
      .orderBy('flujo.ciclo', Order.DESC)
      .getOne()
  }

  async obtenerEventosFlujoDeUnCicloDeUnaSolicitud(
    idSolicitud: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .innerJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .where('flujo.idSolicitudSalida = :id', { id: idSolicitud })
      .andWhere('flujo.ciclo = :ciclo', { ciclo: ciclo })
      .orderBy('flujo.ciclo', Order.DESC)
      .getMany()
  }

  async obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
    idSolicitudSalida: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .select([
        'flujo.id',
        'flujo.tipoParticipacion',
        'flujo.estadoBandeja',
        'flujo.ordenParticipacion',
        'flujo.idSolicitudSalida',
        'flujo.idUsuarioRol',
        'flujo.estado',
        'flujo.idRol',
        'flujo.ciclo',
        'eventoFlujo',
        'usuarioRol',
      ])
      .where('flujo.idSolicitudSalida = :id', { id: idSolicitudSalida })
      .andWhere('flujo.estado = :estado', {
        estado: EstadoSolicitudSalida.REGISTRADO,
      })
      .andWhere('flujo.ciclo = :ciclo', {
        ciclo: ciclo,
      })
      .orderBy('flujo.ordenParticipacion', Order.ASC)
      .getMany()
  }

  async actualizarIdRolFlujo(
    idFlujo: string,
    idRol: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    ).update({ id: idFlujo }, { idRol: idRol })
  }

  async obtenerUltimoPuntoDondeSeQuedoElFlujo(
    idSolicitudSalida: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .select([
        'flujo.id',
        'flujo.tipoParticipacion',
        'flujo.estadoBandeja',
        'flujo.ordenParticipacion',
        'flujo.idSolicitudSalida',
        'flujo.idUsuarioRol',
        'flujo.estado',
        'eventoFlujo',
        'usuarioRol',
      ])
      .where('flujo.idSolicitudSalida = :id', { id: idSolicitudSalida })
      .andWhere('flujo.estado = :estado', {
        estado: EstadoSolicitudSalida.REGISTRADO,
      })
      .andWhere('flujo.estado = :estado', {
        estado: EstadoDocumentoBandeja.PENDIENTE,
      })
      .andWhere('flujo.ciclo = :ciclo', {
        ciclo: ciclo,
      })
      .andWhere('eventoFlujo.estado = :estado', {
        estado: EstadoSolicitudSalida.REGISTRADO,
      })
      .orderBy('flujo.id', Order.ASC)
      .getOne()
  }

  async obtenerCicloMayorDeUnCas(idCas: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .select(['flujo'])
      .andWhere('flujo.idCas = :id', { id: idCas })
      .orderBy('flujo.ciclo', Order.DESC)
      .getOne()
  }

  async obtenerFlujoDeUnCasDeUnCiclo(
    idCas: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .leftJoin('flujo.eventoFlujo', 'eventoFlujo')
      .leftJoin('flujo.usuarioRol', 'usuarioRol')
      .leftJoin('flujo.rol', 'rol')
      .select(['flujo', 'eventoFlujo', 'usuarioRol', 'rol'])
      .where('flujo.idCas = :id', { id: idCas })
      .andWhere('flujo.estado = :estado', {
        estado: EstadoSolicitudSalida.REGISTRADO,
      })
      .andWhere('flujo.ciclo = :ciclo', {
        ciclo: ciclo,
      })
      .orderBy('flujo.ordenParticipacion', Order.ASC)
      .getMany()
  }

  async obtenerEventosFlujoDeUnCicloDeUnCas(
    idCas: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder('flujo')
      .innerJoin('flujo.eventoFlujo', 'eventoFlujo')
      .select(['flujo', 'eventoFlujo'])
      .where('flujo.idCas = :id', { id: idCas })
      .andWhere('flujo.ciclo = :ciclo', { ciclo: ciclo })
      .orderBy('flujo.ciclo', Order.DESC)
      .getOne()
  }

  async actualizarEstadoMasivoFlujo(
    idsFlujo: string[],
    estado: EstadoDocumentoBandeja,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder()
      .update(Flujo)
      .set({
        estadoBandeja: estado,
        fechaModificacion: new Date(),
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id IN (:...ids)', { ids: idsFlujo })
      .execute()
  }

  async actualizarEstadoFlujoMasivo(
    idsFlujo: string[],
    estado: EstadoDocumentoBandeja,
    usuarioAuditoria: string,
    idUsuarioRolAccion: string,
    transaction?: EntityManager,
    idAsigancionPuesto?: string,
    idAsignacionPuestoEventual?: string
  ) {
    return await (
      transaction?.getRepository(Flujo) ?? this.dataSource.getRepository(Flujo)
    )
      .createQueryBuilder()
      .update(Flujo)
      .set({
        estadoBandeja: estado,
        fechaModificacion: new Date(),
        usuarioModificacion: usuarioAuditoria,
        idUsuarioRol: idUsuarioRolAccion,
        idAsignacionPuesto: idAsigancionPuesto ?? undefined,
        idAsignacionPuestoEventual: idAsignacionPuestoEventual ?? undefined,
      })
      .where('id IN (:...ids)', { ids: idsFlujo })
      .execute()
  }

  async observarFlujo(
    idsFlujo: string[],
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .update(Flujo)
      .where('id in (:...idsFlujo)', { idsFlujo })
      .set({
        estado: EstadoSolicitudSalida.OBSERVADO,
        estadoBandeja: EstadoDocumentoBandeja.PROCESADO,
        usuarioModificacion: usuarioAuditoria,
        fechaModificacion: new Date(),
      })
      .execute()
  }
}
