import { MigrationInterface, QueryRunner } from 'typeorm'

export class DeleteAsistenciasDuplicadas1748895748628
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      WITH asistencias_duplicadas AS (
        SELECT 
          a.id,
          a.id_usuario,
          a.fecha,
          ROW_NUMBER() OVER (
            PARTITION BY a.id_usuario, a.fecha 
            ORDER BY a.id
          ) AS fila
        FROM 
          ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias a
        LEFT JOIN 
          ${process.env.DB_SCHEMA_ASISTENCIAS}.registros r 
        ON r.id_asistencia = a.id
        WHERE r.id IS NULL
      )
      DELETE FROM ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias
      WHERE id IN (
        SELECT id FROM asistencias_duplicadas WHERE fila > 1
      );
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_ASISTENCIAS}.registros 
      WHERE id_asistencia = 10758;
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_ASISTENCIAS}.asistencias 
      WHERE id = 10758;
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {
    // Esta eliminación no se puede revertir (datos borrados), así que solo dejamos un comentario
  }
}
