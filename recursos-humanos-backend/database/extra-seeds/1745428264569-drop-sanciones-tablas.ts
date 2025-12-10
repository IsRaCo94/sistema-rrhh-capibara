import { MigrationInterface, QueryRunner } from 'typeorm'

export class DropSancionesTablas1745415458302 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.sanciones_sanciones CASCADE;
    `)

    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.sanciones_compensaciones CASCADE;
    `)

    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.sanciones_permisos CASCADE;
    `)

    await queryRunner.query(`
      DROP TABLE IF EXISTS ${process.env.DB_SCHEMA_ASISTENCIAS}.sanciones_asistencias CASCADE;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {
    // Aquí podrías reconstruir la tabla si quieres soportar rollback
  }
}
