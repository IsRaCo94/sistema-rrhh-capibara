import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterBiometricos1743010685365 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE tipos_biometricos_enum AS ENUM ('AGETIC','ZKTECO');
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos 
      ADD COLUMN IF NOT EXISTS tipo tipos_biometricos_enum 
      CHECK (tipo IN ('AGETIC','ZKTECO'));
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos SET tipo = 'AGETIC';
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN url TYPE VARCHAR(100);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN modelo TYPE VARCHAR(30);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN usuario DROP NOT NULL;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN modelo TYPE VARCHAR(30);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN contrasenia TYPE VARCHAR(200);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ALTER COLUMN ubicacion TYPE VARCHAR(200);
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos ADD COLUMN IF NOT EXISTS puerto INTEGER NOT NULL DEFAULT 0;
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos SET url = REGEXP_REPLACE(url, ':5000', ''), puerto = 5000;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
