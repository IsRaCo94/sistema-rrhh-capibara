import { MigrationInterface, QueryRunner } from 'typeorm'

export class deleteModuleFaltasSanciones1745502206889
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.modulos a WHERE url LIKE '/admin/sanciones/falta-sancion-configuracion';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/admin/sanciones/busqueda-usuario' AND v3 = 'frontend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/admin/sanciones/falta-sancion-configuracion' AND v3 = 'frontend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/admin/sanciones/:id' AND v3 = 'frontend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/admin/sanciones/mis-sanciones' AND v3 = 'frontend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones/concepto-faltas-sanciones' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones/:id' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones/:id/activacion' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones/:id/inactivacion' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/faltas-sanciones/lista-todos' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones-asistencias/:id' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones/busqueda-usuario' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones/detalle/:id' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones/:id' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones/listar/todos' AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule a WHERE v1 LIKE '/api/sanciones/masivo' AND v3 = 'backend';
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
