import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertModulo1755887045086 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.modulos (label, url, nombre, propiedades, id_modulo, _estado, _transaccion, _usuario_creacion)
      VALUES (
        'Saldo de Vacaciones', 
        '/admin/reportes/saldo-vacaciones', 
        'saldo-vacaciones', 
        '{
          "icono": "beach_access",
          "descripcion": "Consulta y gestión del saldo de vacaciones",
          "orden": 6 
        }'::jsonb,
        39,
        '${Status.ACTIVE}',
        '${Transaccion.SEMILLA}',
        '${USUARIO_SISTEMA}'
      );
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype,v0,v1,v2,v3)
      VALUES ('p','RECURSOS_HUMANOS','/admin/reportes/saldo-vacaciones','read|update|create|delete','frontend');
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/vacaciones-pdf', 'POST', 'backend');    
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/consolidado-saldo-vacaciones', 'POST', 'backend');    
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/reporte/saldo-vacaciones', 'GET', 'backend');    
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
