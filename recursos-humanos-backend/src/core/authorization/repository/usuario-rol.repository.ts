import { UsuarioRol } from '../entity/usuario-rol.entity'
import { DataSource, EntityManager } from 'typeorm'
import { Usuario } from '../../usuario/entity/usuario.entity'
import { Rol } from '../entity/rol.entity'
import { Order, Roles, Status } from '../../../common/constants'
import { Injectable } from '@nestjs/common'
import { RolEnum } from '../rol.enum'

@Injectable()
export class UsuarioRolRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerRolPorRol(rol: string) {
    return await this.dataSource
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .select(['rol'])
      .where('rol.rol = :rol', { rol: rol })
      .getOne()
  }

  async obtenerRolesPorUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuarioRol.id_usuario = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getMany()
  }

  async obtenerUsuarioRolPorUsuarioYRol(idUsuario: string, rol: RolEnum) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select('usuarioRol')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol: rol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerUsuarioRolPorUsuario(idsUsuario: string[], roles: string[]) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select('usuarioRol', 'rol')
      .where('usuarioRol.idUsuario in (:...idsUsuario)', { idsUsuario })
      .andWhere('rol.rol in (:...roles)', { roles })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getMany()
  }

  async obtenerUsuariosRolesPorUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select('usuarioRol.id')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('rol.rol not in (:...rol)', { rol: [Roles.USUARIO] })
      .getMany()
  }

  async obtenerUsuarioRolPorIdUsuarioNombreRol(
    idUsuario: string,
    rol: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol.id', 'rol'])
      .where('usuarioRol.id_usuario = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerUsuarioRolPorIdNombreRol(
    idUsuarioRol: string,
    rol: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol.id', 'rol'])
      .where('usuarioRol.id = :idUsuarioRol', { idUsuarioRol })
      .andWhere('rol.rol = :rol', { rol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async activar(
    idUsuario: string,
    roles: string[],
    usuarioActualizacion: string
  ) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: Status.ACTIVE,
        usuarioModificacion: usuarioActualizacion,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .execute()
  }

  async inactivar(
    idUsuario: string,
    roles: string[],
    usuarioActualizacion: string
  ) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: Status.INACTIVE,
        usuarioModificacion: usuarioActualizacion,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .execute()
  }

  async crear(
    idUsuario: string,
    roles: string[],
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const usuarioRoles: UsuarioRol[] = roles.map((idRol: string) => {
      const usuario = new Usuario()
      usuario.id = idUsuario

      const rol = new Rol()
      rol.id = idRol

      const usuarioRol = new UsuarioRol()
      usuarioRol.usuario = usuario
      usuarioRol.rol = rol
      usuarioRol.usuarioCreacion = usuarioAuditoria

      return usuarioRol
    })

    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    ).save(usuarioRoles)
  }

  async crearUsuarioRol(
    idUsuario: string,
    idrol: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const usuario = new Usuario()
    usuario.id = idUsuario

    const rol = new Rol()
    rol.id = idrol

    const usuarioRol = new UsuarioRol()
    usuarioRol.usuario = usuario
    usuarioRol.rol = rol
    usuarioRol.usuarioCreacion = usuarioAuditoria

    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    ).save(usuarioRol)
  }

  async buscarPorId(idUsuarioRol: string, transaccion?: EntityManager) {
    return await (
      transaccion?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .select(['usuarioRol'])
      .where('usuarioRol.id = :idUsuarioRol', { idUsuarioRol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerUsuarioRolPorRolYIdUsuario(
    idUsuario: string,
    rol: RolEnum,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select('usuarioRol')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol: rol })
      .orderBy('usuarioRol.id', Order.ASC)
      .getOne()
  }

  async activarIdUsuarioRol(idUsuarioRol: string, transaccion?: EntityManager) {
    return await (
      transaccion?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({ estado: Status.ACTIVE })
      .where('id = :id', { id: idUsuarioRol })
      .execute()
  }

  async inactivarIdUsuarioRol(
    idUsuarioRol: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({ estado: Status.INACTIVE })
      .where('id = :id', { id: idUsuarioRol })
      .execute()
  }

  async obtenerTodosLosRolesDeUnUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuarioRol.id_usuario = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado =:estado', { estado: Status.ACTIVE })
      .orderBy('usuarioRol.id', Order.ASC)
      .getMany()
  }

  async obtenerArrayUsuarioRolPorRolYIdUsuario(
    idUsuario: string,
    rol: RolEnum
  ) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select('usuarioRol')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol: rol })
      .orderBy('usuarioRol.id', Order.ASC)
      .getMany()
  }

  async inactivarRolesDeUnUsuario(
    idsUsuarioRolesQueNoseInactivaran: string[],
    idUsuario: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({ estado: Status.INACTIVE, usuarioModificacion: usuarioAuditoria })
      .where('id NOT IN (:...idsQueNoSeInactivaran)', {
        idsQueNoSeInactivaran: idsUsuarioRolesQueNoseInactivaran,
      })
      .andWhere('idUsuario = :idUsuario', { idUsuario: idUsuario })
      .execute()
  }

  async inactivarUsuariosRolPorIds(
    idsUsuariRol: string[],
    usuarioAuditoria: string,
    transaccion: EntityManager
  ) {
    const repository = transaccion ?? this.dataSource
    return await repository
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: Status.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id in (:...idsUsuariRol)', {
        idsUsuariRol,
      })
      .execute()
  }

  async obtenerUsuariosConRolAdministrador(transaction?: EntityManager) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .innerJoin('usuarioRol.rol', 'rol')
      .innerJoin('usuarioRol.usuario', 'usuario')
      .where('usuario.estado = :estadoUsuario', {
        estadoUsuario: Status.ACTIVE,
      })
      .andWhere('rol.rol = :rolAdmin', { rolAdmin: RolEnum.ADMINISTRADOR })
      .andWhere('rol.estado = :rolEstado', { rolEstado: Status.ACTIVE })
      .andWhere('usuarioRol.estado = :usuarioRolEstado', {
        usuarioRolEstado: Status.ACTIVE,
      })
      .getMany()
  }

  async obtenerUsuarioRolPorUsuarioRol(idUsuario: string, rol: RolEnum) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol.id', 'rol.id', 'rol.rol'])
      .where('usuarioRol.id_usuario = :idUsuario', { idUsuario })
      .andWhere('rol = :rol', { rol: rol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerUsuariosRolesPorRoles(roles: RolEnum[]) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol.id', 'usuarioRol.idUsuario', 'rol.id', 'rol.rol'])
      .where('rol IN (:...roles)', { roles: roles })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getMany()
  }
}
