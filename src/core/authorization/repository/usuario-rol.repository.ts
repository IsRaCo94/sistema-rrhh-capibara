import { UsuarioRol } from '../entity/usuario-rol.entity'
import { DataSource, EntityManager } from 'typeorm'
import { Usuario } from '../../usuario/entity/usuario.entity'
import { Rol } from '../entity/rol.entity'
import { Status } from '../../../common/constants'
import { Injectable } from '@nestjs/common'
import { RolEnum } from '../rol.enum'

@Injectable()
export class UsuarioRolRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerRolesPorUsuario(idUsuario: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuarioRol.id_usuario = :idUsuario', { idUsuario })
      .getMany()
  }

  async activar(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: Status.ACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .execute()
  }

  async inactivar(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UsuarioRol) ??
      this.dataSource.getRepository(UsuarioRol)
    )
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: Status.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .execute()
  }

  async crear(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const usuarioRoles = roles.map((idRol) => {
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
}
