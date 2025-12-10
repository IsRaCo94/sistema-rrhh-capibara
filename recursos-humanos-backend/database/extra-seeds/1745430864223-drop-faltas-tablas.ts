import { MigrationInterface, QueryRunner } from 'typeorm'

export class DropFaltasTablas1745430864223 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.faltas_sanciones_funcionarios CASCADE;
    `)

    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.sanciones CASCADE;
    `)

    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.faltas_sanciones CASCADE;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {
    // Aquí podrías reconstruir la tabla si quieres soportar rollback
  }
}
