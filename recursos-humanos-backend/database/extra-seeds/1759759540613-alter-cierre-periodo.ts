import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm'

export class AddTipoAsignacionToFechasCortes1759759540613
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "${process.env.DB_SCHEMA_PARAMETRICAS}"."tipo_asignacion_enum" AS ENUM ('ITEM', 'CONSULTORIA')
    `)

    await queryRunner.addColumn(
      `${process.env.DB_SCHEMA_PARAMETRICAS}.fechas_cortes`,
      new TableColumn({
        name: 'tipo_asignacion',
        type: 'enum',
        enum: ['ITEM', 'CONSULTORIA'],
        enumName: 'tipo_asignacion_enum',
        isNullable: false,
        default: `'ITEM'`,
      })
    )
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner) {}
}
