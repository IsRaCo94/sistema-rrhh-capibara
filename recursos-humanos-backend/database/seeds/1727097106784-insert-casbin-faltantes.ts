import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertCasbinFaltantes1727097106784 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'DIRECTOR', '/admin/gestion-asistencias/asistencias', 'read', 'frontend', NULL, '', NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/permisos/tipos-de-permisos', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'SUPERIOR_JERARQUICO', '/api/permisos/tipos-de-permisos', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'DIRECTOR', '/api/permisos/tipos-de-permisos', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'INMEDIATO_SUPERIOR', '/api/permisos/detalle/:idPermiso', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'SUPERIOR_JERARQUICO', '/api/permisos/detalle/:idPermiso', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'DIRECTOR', '/api/permisos/detalle/:idPermiso', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/permisos/flujo/:idsolicitud', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'REVISOR', '/api/permisos/flujo/:idsolicitud', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'DIRECTOR', '/api/permisos/flujo/:idsolicitud', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'REVISOR', '/api/parametros/adjuntos', 'GET', 'backend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'DIRECTOR', '/api/reporte/asistencia-pdf', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule WHERE v1 = '/admin/asistencia/mi-asistencia' AND v0 = 'DIRECTOR';
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'DIRECTOR', '/api/asistencias', 'GET', 'backend', NULL, NULL, NULL);
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule(ptype, v0, v1, v2, v3, v4, v5, v6) 
      VALUES('p', 'DIRECTOR', '/api/usuarios/listar-nombres', 'GET', 'backend', NULL, NULL, NULL);
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
