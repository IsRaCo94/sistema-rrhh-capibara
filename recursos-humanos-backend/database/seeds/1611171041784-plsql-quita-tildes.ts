import { MigrationInterface, QueryRunner } from 'typeorm'
export class plsqlQuitaTildes1611171041784 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS unaccent;`)
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm;`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
