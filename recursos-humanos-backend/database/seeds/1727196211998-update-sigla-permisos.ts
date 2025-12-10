import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateSiglaPermisos1727196211998 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET sigla = 'PPCGH', nombre = 'CON GOCE DE HABER' WHERE sigla = 'P.P.G.H';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET sigla = 'LC' , nombre = 'LICENCIA CON COMPENSACIÓN' WHERE sigla = 'L'
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET sigla = 'LSGH' , nombre = 'LICENCIA SIN GOCE DE HABER' WHERE sigla = 'LM';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET nombre = 'RESPALDO DE SALIDAS' WHERE sigla = 'RS';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET sigla = 'PO' WHERE sigla = 'P.O.';
    `)

    await queryRunner.query(`
      UPDATE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.permisos SET sigla = 'PPSGH', nombre = 'SIN GOCE DE HABER'  WHERE sigla = 'P.P.S.G.H';
    `)
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
