import { RolEnum } from '../../src/core/authorization/rol.enum'
import { Rol } from '../../src/core/authorization/entity/rol.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'

export class rol1611498173795 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        rol: RolEnum.ADMINISTRADOR,
        nombre: 'Administrador',
      },
      {
        rol: RolEnum.RECURSOS_HUMANOS,
        nombre: 'Recursos Humanos',
      },
      {
        rol: RolEnum.USUARIO,
        nombre: 'Usuario',
      },
      {
        rol: RolEnum.TECNICO,
        nombre: 'Técnico',
      },
      {
        rol: RolEnum.INMEDIATO_SUPERIOR,
        nombre: 'Inmediato Superior',
      },
      {
        rol: RolEnum.SUPERIOR_JERARQUICO,
        nombre: 'Superior Jerárquico',
      },
      {
        rol: RolEnum.CIUDADANIA_DIGITAL,
        nombre: 'Ciudadanía Digital',
      },
      {
        rol: RolEnum.REVISOR,
        nombre: 'Revisor',
      },
      {
        rol: RolEnum.DIRECTOR,
        nombre: 'Director',
      },
    ]
    const roles = items.map((item) => {
      return new Rol({
        rol: item.rol,
        nombre: item.nombre,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(roles)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
