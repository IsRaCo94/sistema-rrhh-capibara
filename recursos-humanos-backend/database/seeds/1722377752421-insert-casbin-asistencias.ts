import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinAsistencias1722377752421
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'SUPERIOR_JERARQUICO', '/admin/gestion-asistencias/asistencias', 'read', 'frontend', NULL, '', NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'INMEDIATO_SUPERIOR', '/admin/gestion-asistencias/asistencias', 'read', 'frontend', NULL, '', NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/asistencias/unidad-organizacional/inmediato-superior', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule 
      SET ptype='p', v0='INMEDIATO_SUPERIOR', v1='/api/usuarios/listar-nombres', v2='GET', v3='backend', v4=NULL, v5=NULL, v6=NULL WHERE id=125;
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'SUPERIOR_JERARQUICO', '/api/usuarios/listar-nombres', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule WHERE v1 = '/admin/asistencia/mi-asistencia' AND v0 = 'INMEDIATO_SUPERIOR';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule WHERE v1 = '/admin/asistencia/mi-asistencia' AND v0 = 'SUPERIOR_JERARQUICO';
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/asistencias', 'GET|POST|PATCH|DELETE', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'SUPERIOR_JERARQUICO', '/api/asistencias', 'GET|POST|PATCH|DELETE', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/asistencias/resumen-general', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/reporte/asistencia-pdf', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'SUPERIOR_JERARQUICO', '/api/reporte/asistencia-pdf', 'GET', 'backend', NULL, NULL, NULL);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
