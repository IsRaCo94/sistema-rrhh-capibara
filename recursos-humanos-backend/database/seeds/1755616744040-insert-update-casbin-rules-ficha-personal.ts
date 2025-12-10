import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertUpdateCasbinRulesFichaPersonal1755616744040
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      SET v1 = '/api/estudios-academicos/activarDesactivar/:id', v2 = 'PATCH'
      WHERE v0 = 'USUARIO'
        AND v1 = '/api/estudios-academicos/activarDesctivar/:id'
        AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      WHERE v0 = 'RECURSOS_HUMANOS'
        AND v1 = '/api/estudios-academicos/activarDesctivar/:id'
        AND v3 = 'backend';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      SET v1 = '/api/experiencia-labroral/activarDesactivar/:id', v2 = 'PATCH'
      WHERE v0 = 'USUARIO'
        AND v1 = '/api/experiencia-labroral/activarDesctivar/:id'
        AND v3 = 'backend';
    `)

    await queryRunner.query(`
      DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule
      WHERE v0 = 'RECURSOS_HUMANOS'
        AND v1 = '/api/experiencia-labroral/activarDesctivar/:id'
        AND v3 = 'backend'; 
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      SET es_puesto_anterior = true WHERE _estado = 'HISTORICO';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      SET _estado = 'ACTIVO';
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      DROP CONSTRAINT IF EXISTS "CHK_7030b6263053a8829614b984f2";
    `)

    await queryRunner.query(`
      ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
      ADD CONSTRAINT CHK_7030b6263053a8829614b984f2
      CHECK (_estado IN ('ACTIVO', 'INACTIVO'));
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule (ptype, v0, v1, v2, v3)
      VALUES('p', 'RECURSOS_HUMANOS', '/api/dato-laboral/activarDesactivar/:id', 'PATCH', 'backend');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
