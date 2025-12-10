import { Injectable } from '@nestjs/common'
import { AsignacionPuesto } from '../../../application/estructura-organizacional/entity/asignacion-puesto.entity'
import {
  AsignacionPuestoEstado,
  TiposAdicionalesAsignacionPuesto,
  Status,
  TiposAsignacionPuesto,
  Order,
} from '../../../common/constants'
import { DataSource, EntityManager } from 'typeorm'
import {
  AsignacionPuestoEventual,
  Gestion,
  UnidadOrganizacional,
} from '../entity'
import { Rol } from '../../../core/authorization/entity/rol.entity'
import { RolEnum } from '../../../core/authorization/rol.enum'

@Injectable()
export class AsignacionPuestoRepository {
  constructor(private dataSource: DataSource) {}

  async crearActualizarAsignacionPuesto(
    asignacionPuestoDto: Partial<AsignacionPuesto>,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    const asignacionPuesto = new AsignacionPuesto({
      ...asignacionPuestoDto,
    })
    return await repo.save(asignacionPuesto)
  }

  async removerAsignacionPuesto(
    id: string,
    usuarioActualizacion: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return repo.update(id, {
      estado: Status.INACTIVE,
      usuarioModificacion: usuarioActualizacion,
    })
  }

  async obtenerAsignacionPuestoSuperiorJerarquicoRRHHPorIdUsuario(
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect(
        'asignacionPuesto.puesto',
        'puesto',
        'puesto.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'puesto.unidadOrganizacional',
        'unidadOrganizacional',
        'unidadOrganizacional.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuesto',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'gestion.estado',
      ])
      .where('asignacionPuesto.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.idUsuario = :idUsuario', { idUsuario })
      .andWhere(
        'unidadOrganizacional.esUnidadRecursosHumanos = :esUnidadRecursosHumanos',
        { esUnidadRecursosHumanos: true }
      )
      .orderBy('asignacionPuesto.id', Order.DESC)
      .getOne()
  }

  async obtenerAsignacionPuestoPorIdUsuario(
    idUsuario: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect(
        'asignacionPuesto.puesto',
        'puesto',
        'puesto.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'puesto.unidadOrganizacional',
        'unidadOrganizacional',
        'unidadOrganizacional.estado = :estadoUnidad',
        { estadoUnidad: Status.ACTIVE }
      )
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuesto',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'gestion.estado',
      ])
      .where('asignacionPuesto.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.idUsuario = :idUsuario', { idUsuario })
      .orderBy('asignacionPuesto.id', Order.DESC)
      .getOne()
  }

  async obtenerAsignacionPorId(
    id: string,
    estado: string,
    transaction?: EntityManager
  ) {
    const repo = transaction ?? this.dataSource

    return await repo
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('asignacionPuesto.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['asignacionPuesto', 'usuario.id', 'usuarioRol.id', 'rol.id'])
      .where('asignacionPuesto.id=:id', { id })
      .andWhere('asignacionPuesto.estado=:estado', { estado })
      .getOne()
  }

  async obtenerAsignacionPuestoPorIDyRol(
    id: string,
    roles: RolEnum[],
    transaction?: EntityManager
  ) {
    const repo = transaction ?? this.dataSource

    return await repo
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .innerJoin('asignacionPuesto.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .select(['asignacionPuesto', 'usuario.id', 'usuarioRol.id', 'rol'])
      .where('asignacionPuesto.id = :id', { id })
      .andWhere('asignacionPuesto.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('rol.rol in (:...roles)', { roles: roles })
      .getOne()
  }

  async cambiarEstadoAsignacionPuesto(
    id: string,
    usuarioActualizacion: string,
    estado: string,
    fechaInicio?: Date | null,
    fechaFin?: Date | null,
    transaccion?: EntityManager
  ) {
    const asignacionPuesto = new AsignacionPuesto()
    asignacionPuesto.id = id
    asignacionPuesto.estado = estado
    asignacionPuesto.usuarioModificacion = usuarioActualizacion
    if (fechaFin) {
      asignacionPuesto.fechaFin = fechaFin
    }
    if (fechaInicio) {
      asignacionPuesto.fechaInicio = fechaInicio
    }
    return await (
      transaccion?.getRepository(AsignacionPuesto) ??
      this.dataSource.getRepository(AsignacionPuesto)
    ).save(asignacionPuesto)
  }

  async obtenerPuestoEventualUnidadOrganizacionalPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(AsignacionPuestoEventual) ??
      this.dataSource.getRepository(AsignacionPuestoEventual)
    )
      .createQueryBuilder('asignacionPuestoEventual')
      .leftJoinAndSelect('asignacionPuestoEventual.usuario', 'usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacional'
      )
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado=:estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuestoEventual.estado',
        'usuario.estado',
        'usuarioRol.id',
        'usuarioRol.estado',
        'rol.rol',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puestoEventual.nombre',
        'puestoEventual.idUnidadOrganizacional',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.idNivel',
      ])
      .where('asignacionPuestoEventual.idUsuario = :id', {
        id: idUsuario,
      })
      .andWhere('usuarioRol.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('asignacionPuestoEventual.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .orderBy('asignacionPuestoEventual.id', Order.DESC)
      .getOne()
  }

  async obtenerPuestoItemPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(AsignacionPuesto) ??
      this.dataSource.getRepository(AsignacionPuesto)
    )
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.idUnidadComision',
        'usuario.estado',
        'usuarioRol.id',
        'usuarioRol.estado',
        'rol.rol',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'puesto.idUnidadOrganizacional',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.idNivel',
      ])
      .where('asignacionPuesto.idUsuario = :id', {
        id: idUsuario,
      })
      .andWhere('asignacionPuesto.tipoAsignacion in (:...tipoAsignacion)', {
        tipoAsignacion: [TiposAsignacionPuesto.ITEM],
      })
      .andWhere('usuarioRol.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado IN (:...estadoAsignacion)', {
        estadoAsignacion: [Status.ACTIVE, Status.AUSENTE],
      })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: Status.ACTIVE,
      })
      .orderBy('asignacionPuesto.id', Order.DESC)
      .getOne()
  }

  async obtenerPuestoPorRol(idUsuario: string, idUsuarioRol: string) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect(
        'asignacionPuesto.usuarioRol',
        'usuarioRolAsignacion',
        'usuarioRolAsignacion.estado = :estadoUsuarioRol',
        { estadoUsuarioRol: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estadoGestion',
        { estadoGestion: Status.ACTIVE }
      )
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.idUnidadComision',
        'usuario.estado',
        'usuarioRol.estado',
        'usuarioRol.id',
        'rol.rol',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'puesto.idUnidadOrganizacional',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.idNivel',
      ])
      .where('asignacionPuesto.idUsuario = :id', {
        id: idUsuario,
      })
      .andWhere('asignacionPuesto.tipoAsignacion in (:...tipoAsignacion)', {
        tipoAsignacion: [TiposAsignacionPuesto.ITEM],
      })
      .andWhere('usuarioRol.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .andWhere('usuarioRolAsignacion.id = :idUsuarioRol', { idUsuarioRol })
      .getOne()
  }

  async listarPermisoEpecialPara() {
    return await this.dataSource
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .select(['rol.id', 'rol.rol', 'rol.nombre'])
      .where('rol.estado=:estadoRol', { estadoRol: 'ACTIVO' })
      .andWhere('rol.id in (:...idRoles)', { idRoles: [5, 6, 9] })
      .orderBy('rol.id', 'ASC')
      .getMany()
  }

  async obtenerAsignacionPuestoPorUsuariosYRoles(
    idUsuarioRol: string[],
    idUsuarios: string[] = []
  ) {
    const query = this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado=:estadoRol',
        { estadoRol: 'ACTIVO' }
      )
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .innerJoinAndSelect('unidadOrganizacional.gestion', 'gestion')
      .leftJoinAndSelect('usuarioRol.rol', 'rol', 'rol.id = usuarioRol.idRol')
      .select([
        'asignacionPuesto.estado',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.nivel',
        'usuarioRol.id',
        'rol.id',
        'rol.rol',
        'asignacionPuesto.idUsuarioRol',
      ])
      .where('asignacionPuesto.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .andWhere('usuario.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: Status.ACTIVE,
      })
      .andWhere('gestion.estado = :estadoGestion', {
        estadoGestion: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.tipoAsignacion = :tipoAsignacion', {
        tipoAsignacion: TiposAsignacionPuesto.ITEM,
      })
    if (idUsuarios.length > 0) {
      query.andWhere('asignacionPuesto.idUsuario IN (:...idUsuarios)', {
        idUsuarios,
      })
    }
    query.andWhere('usuarioRol.id in (:...idUsuarioRol)', {
      idUsuarioRol,
    })
    return await query.getMany()
  }

  async obtenerAsignacionPuestoPorUsuarioRol(idsUsuarioRol: string[]) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'asignacionPuesto.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado=:estadoUsuarioRol',
        { estadoUsuarioRol: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estadoGestion',
        {
          estadoGestion: Status.ACTIVE,
        }
      )
      .leftJoinAndSelect('usuarioRol.rol', 'rol', 'usuarioRol.idRol=rol.id')
      .select([
        'asignacionPuesto.estado',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.nivel',
        'usuarioRol.id',
        'rol.id',
        'rol.rol',
        'asignacionPuesto.idUsuarioRol',
      ])
      .where('asignacionPuesto.idUsuarioRol IN (:...idsUsuarioRol)', {
        idsUsuarioRol,
      })
      .andWhere('usuario.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estadoAsignacion', {
        estadoAsignacion: Status.ACTIVE,
      })
      .getMany()
  }

  async obtenerAsignacionPuestoUnidadOrganizacionalParaSuperiorJerarquicoRRHH(
    idUsuario: number[],
    idUnidadOrganizacional: string
  ) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.gestion', 'gestion')
      .leftJoinAndSelect('asignacionPuesto.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.nivel',
        'usuario.id',
        'usuarioRol.id',
        'rol.rol',
      ])
      .where('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('gestion.estado = :estadoGestion', {
        estadoGestion: Status.ACTIVE,
      })
      .andWhere('usuario.id IN (:...idUsuario)', { idUsuario: idUsuario })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('usuarioRol.estado = :estadoUsuarioRol', {
        estadoUsuarioRol: Status.ACTIVE,
      })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: AsignacionPuestoEstado.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estadoAsignacionPuesto', {
        estadoAsignacionPuesto: AsignacionPuestoEstado.ACTIVE,
      })
      .andWhere('rol.estado = :estadoRol', {
        estadoRol: Status.ACTIVE,
      })
      .orderBy('persona.nombres', Order.ASC)
      .getMany()
  }

  async obtenerAsignacionPuestoUnidadOrganizacional(
    idUsuario: string,
    idUnidadOrganizacional: string,
    roles: string[]
  ) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .innerJoinAndSelect('unidadOrganizacional.gestion', 'gestion')
      .leftJoinAndSelect('asignacionPuesto.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'puesto.nombre',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.nivel',
        'usuario.id',
        'usuarioRol.id',
        'rol.rol',
      ])
      .where('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('gestion.estado = :estadoGestion', {
        estadoGestion: Status.ACTIVE,
      })
      .andWhere('usuario.id not in (:...idUsuario)', { idUsuario: [idUsuario] })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('usuarioRol.estado = :estadoUsuarioRol', {
        estadoUsuarioRol: Status.ACTIVE,
      })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: AsignacionPuestoEstado.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estadoAsignacionPuesto', {
        estadoAsignacionPuesto: AsignacionPuestoEstado.ACTIVE,
      })
      .andWhere('rol.estado = :estadoRol', {
        estadoRol: Status.ACTIVE,
      })
      .andWhere('rol.rol in (:...roles)', {
        roles,
      })
      .getMany()
  }

  async obtenerAsignacionPorUnidad(
    idUnidadOrganizacional: string,
    idRol: string
  ) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'usuario.id',
        'persona.nombres',
        'usuarioRol.id',
        'rol.rol',
      ])
      .where('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('usuarioRol.estado = :estadoUsuarioRol', {
        estadoUsuarioRol: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estadoAsignacionPuesto', {
        estadoAsignacionPuesto: AsignacionPuestoEstado.ACTIVE,
      })
      .andWhere('rol.estado = :estadoRol', {
        estadoRol: Status.ACTIVE,
      })
      .andWhere('rol.id =:idRol', {
        idRol,
      })
      .andWhere('rol.rol !=:rol', {
        rol: RolEnum.USUARIO,
      })
      .getOne()
  }

  async buscarAsignacionPuestoPorNroItem(
    nroItem: number,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoin('escalaSalarial.gestion', 'gestion')
      .select(['asignacionPuesto.id', 'gestion.id'])
      .where('asignacionPuesto.nroItem = :nroItem', { nroItem })
      .andWhere('puesto.estado = :estadoPuesto', {
        estadoPuesto: Status.ACTIVE,
      })
      .andWhere('asignacionPuesto.estado = :estado', { estado: Status.ACTIVE })
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('gestion.id')
          .from(Gestion, 'gestion')
          .where('gestion.estado = :estado', { estado: Status.ACTIVE })
          .getQuery()
        return 'gestion.id = ' + subQuery
      })
      .getOne()
  }

  async obtenerInterinosComisionesActivos(
    fecha: string,
    tiposPuesto: string[],
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .leftJoin(
        'asignacionPuesto.puesto',
        'puesto',
        'puesto.estado = :estadoPuesto',
        {
          estadoPuesto: Status.ACTIVE,
        }
      )
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.idUsuario',
        'asignacionPuesto.idUsuarioRol',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.fechaInicio',
        'asignacionPuesto.fechaFin',
        'asignacionPuesto.idAsignacionOriginal',
      ])
      .where(
        '(asignacionPuesto.estado = :estado and asignacionPuesto.fechaFin <= :fecha)',
        {
          estado: Status.ACTIVE,
          fecha,
        }
      )
      .andWhere('asignacionPuesto.asignacion   IN (:...tiposPuesto)', {
        tiposPuesto: tiposPuesto,
      })
      .getMany()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerHistoricoAsignacionPuestoDeUnPuesto(
    idPuesto: string,
    tiposAsignacionAdicional: TiposAdicionalesAsignacionPuesto[]
  ) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('asignacionPuesto.usuarioRol', 'usuarioRolAsignacion')
      .leftJoinAndSelect('usuarioRolAsignacion.rol', 'rolAsignacion')
      .select([
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.asignacion',
        'asignacionPuesto.fechaInicio',
        'asignacionPuesto.fechaFin',
        'usuarioRolAsignacion',
        'usuario.id',
        'persona.telefono',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'rolAsignacion.id',
        'rolAsignacion.rol',
      ])
      .where('asignacionPuesto.idPuesto = :idPuesto', {
        idPuesto: idPuesto,
      })
      .andWhere(
        'asignacionPuesto.asignacion in (:...tiposAsignacionAdicional)',
        {
          tiposAsignacionAdicional,
        }
      )
      .orderBy('asignacionPuesto.fechaInicio', 'DESC')
      .getMany()
  }

  async listarUnidadesAscendentes(idUnidad: string) {
    const ancestro = await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .where('unidadOrganizacional.id=:id', { id: idUnidad })
      .getOne()
    if (ancestro) {
      const result = await this.dataSource
        .getTreeRepository(UnidadOrganizacional)
        .findAncestors(ancestro)
      return result
    }
  }

  async verificarAsignacionPuestoInactivo(idUsuario: string) {
    return await this.dataSource
      .getRepository(AsignacionPuesto)
      .createQueryBuilder('asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .select(['asignacionPuesto'])
      .where('asignacionPuesto.idUsuario = :idUsuario', { idUsuario })
      .andWhere('asignacionPuesto.estado = :estadoAP', {
        estadoAP: Status.ACTIVE,
      })
      .andWhere('puesto.estado = :estado', { estado: Status.INACTIVE })
      .getOne()
  }

  async inactivarAsignacionPuestos(
    idPuesto: string,
    usuarioAuditoria: string,
    transaccion: EntityManager
  ) {
    const repository = transaccion ?? this.dataSource
    return await repository
      .getRepository(AsignacionPuesto)
      .createQueryBuilder()
      .update(AsignacionPuesto)
      .set({
        estado: Status.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idPuesto =:idPuesto', {
        idPuesto,
      })
      .execute()
  }

  async obtenerAsignacionetoPuestoYUsuarioRolPorIdPuesto(
    idPuesto: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .innerJoin('asignacionPuesto.usuarioRol', 'usuarioRol')
      .leftJoin('usuarioRol.rol', 'rol')
      .select(['asignacionPuesto', 'usuarioRol', 'rol'])
      .where('asignacionPuesto.idPuesto = :idPuesto', {
        idPuesto,
      })
      .getMany()
  }

  async inactivarAsignacionesPuestoDeGestionId(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .update(AsignacionPuesto)
      .set({ estado: 'INACTIVO' })
      .where(
        'gestiones.asignaciones_puestos.id_puesto IN (SELECT p.id FROM gestiones.puestos p ' +
          'INNER JOIN gestiones.unidades_organizacionales uo ON p.id_unidad_organizacional = uo.id ' +
          'INNER JOIN gestiones.gestiones g ON uo.id_gestion = g.id ' +
          'WHERE g.id != :idGestion)',
        { idGestion }
      )
      .execute()
  }

  async obtenerInterinatosDePuestoDirector(
    idPuesto: string,
    tiposPuesto: string[],
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(AsignacionPuesto)
      : this.dataSource.getRepository(AsignacionPuesto)

    return await repo
      .createQueryBuilder('asignacionPuesto')
      .leftJoin(
        'asignacionPuesto.puesto',
        'puesto',
        'puesto.estado = :estadoPuesto',
        { estadoPuesto: Status.ACTIVE }
      )
      .where('asignacionPuesto.idPuesto = :idPuesto', { idPuesto })
      .andWhere('asignacionPuesto.asignacion IN (:...tiposPuesto)', {
        tiposPuesto,
      })
      .orderBy('asignacionPuesto.fechaCreacion', Order.DESC)
      .limit(1)
      .getOne()
  }
}
