import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm'

export class CreateTokensProcesados1754061298247 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: `${process.env.DB_SCHEMA_USUARIOS}.tokens_procesados`,
        columns: [
          {
            name: 'id',
            type: 'bigint',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'token', type: 'text', isNullable: false },
          { name: 'contador', type: 'int', isNullable: false },
          { name: 'hash_token', type: 'text', isNullable: false },
          { name: 'accion', type: 'varchar', length: '255', isNullable: false },
          {
            name: 'id_refresh_token',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: '_estado',
            type: 'varchar',
            length: '30',
            isNullable: false,
          },
          {
            name: '_transaccion',
            type: 'varchar',
            length: '30',
            isNullable: false,
          },
          {
            name: '_usuario_creacion',
            type: 'bigint',
            isNullable: false,
          },
          {
            name: '_fecha_creacion',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: '_usuario_modificacion',
            type: 'bigint',
            isNullable: true,
          },
          {
            name: '_fecha_modificacion',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      })
    )

    await queryRunner.createForeignKey(
      `${process.env.DB_SCHEMA_USUARIOS}.tokens_procesados`,
      new TableForeignKey({
        columnNames: ['id_refresh_token'],
        referencedTableName: `${process.env.DB_SCHEMA_USUARIOS}.refresh_tokens`,
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      })
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(
      `${process.env.DB_SCHEMA_USUARIOS}.tokens_procesados`
    )
  }
}
