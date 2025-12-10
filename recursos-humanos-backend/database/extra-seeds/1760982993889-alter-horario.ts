import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm'

export class AddHoraCorteHorario1760982993889 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      `${process.env.DB_SCHEMA_ASISTENCIAS}.horarios`,
      new TableColumn({
        name: 'hora_corte',
        type: 'varchar',
        length: '5',
        isNullable: true,
        default: "'12:30'",
      })
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
