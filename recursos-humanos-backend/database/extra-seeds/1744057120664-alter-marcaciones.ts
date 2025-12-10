import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlterMarcaciones1744057120664 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones ADD COLUMN IF NOT EXISTS id_biometrico BIGINT;
    `)

    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones
      SET
        id_biometrico = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos
          WHERE
            nombre ILIKE '%fndr%'
          ORDER BY
            id
          LIMIT 1
        )
      WHERE
        id_biometrico IS NULL;
    `)

    await queryRunner.query(`
      UPDATE
        ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones
      SET
        id_biometrico = (
          SELECT
            id
          FROM
            ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos
          ORDER BY
            id
          LIMIT 1
        )
      WHERE
        id_biometrico IS NULL;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones ALTER COLUMN id_biometrico SET NOT NULL;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones DROP COLUMN IF EXISTS biometrico;
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_ASISTENCIAS}.marcaciones
      ADD CONSTRAINT FK_6e9225c85ca697556cd4757f364
      FOREIGN KEY (id_biometrico)
      REFERENCES ${process.env.DB_SCHEMA_ASISTENCIAS}.biometricos(id);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
