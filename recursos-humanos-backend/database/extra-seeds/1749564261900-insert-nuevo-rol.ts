import { RolEnum } from '../../src/core/authorization/rol.enum'
import { Rol } from '../../src/core/authorization/entity/rol.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'

export class InsertNuevoRo1749564261900 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        rol: RolEnum.CIUDADANO_DIGITAL,
        nombre: 'Ciudadano Digital',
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

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'CIUDADANO_DIGITAL', '/admin/home', 'read', 'frontend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/usuarios/:id/eliminacion', 'PATCH', 'backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
