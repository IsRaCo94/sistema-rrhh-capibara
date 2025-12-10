import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateUsuarioRol1727992391104 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.usuarios_roles SET _estado = 'ACTIVO' WHERE id = 1 AND _transaccion = 'SEMILLA';
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
