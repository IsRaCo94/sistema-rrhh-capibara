import { MigrationInterface, QueryRunner } from 'typeorm'

export class DeleteCasbinPerfilTecnico1729779429804
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule WHERE v0 = 'TECNICO' AND v1 ='/api/usuarios/perfil';
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
