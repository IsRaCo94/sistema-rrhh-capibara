import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { Rol } from 'src/core/authorization/entity/rol.entity'
import { RolEnum } from 'src/core/authorization/rol.enum'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertRolSincronizador1727299785482 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        rol: RolEnum.SINCRONIZADOR,
        nombre: 'Sincronizador',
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
