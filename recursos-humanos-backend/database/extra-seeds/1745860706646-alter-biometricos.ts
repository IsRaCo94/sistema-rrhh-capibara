import { MigrationInterface, QueryRunner } from 'typeorm'

export class alterBiometricos1745860706646 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos DROP CONSTRAINT IF EXISTS "CHK_c17c7990008cd1af4555a2a7a8";
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ADD CONSTRAINT CHK_c17c7990008cd1af4555a2a7a8 CHECK (_estado::text = ANY (ARRAY['ACTIVO'::text, 'INACTIVO'::text, 'ELIMINADO'::text]));
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
