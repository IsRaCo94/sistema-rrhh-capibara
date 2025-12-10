import { MigrationInterface, QueryRunner } from 'typeorm'
import { Logger } from '@nestjs/common'

export class AddEnumTipoMovimiento1748526819399 implements MigrationInterface {
  private readonly logger = new Logger(AddEnumTipoMovimiento1748526819399.name)

  public async up(queryRunner: QueryRunner): Promise<void> {
    try {
      await queryRunner.query('COMMIT')

      await queryRunner.query(`
        ALTER TYPE "tipos_movimientos_enum" 
        ADD VALUE IF NOT EXISTS 'CAMBIO_NUMERO_ITEM'
      `)

      await queryRunner.query(`
        ALTER TYPE "tipos_movimientos_enum" 
        ADD VALUE IF NOT EXISTS 'CAMBIO_ESTRUCTURA_CARGOS'
      `)

      await queryRunner.query(`
        ALTER TYPE "tipos_movimientos_enum" 
        ADD VALUE IF NOT EXISTS 'CAMBIO_DENOMINACION_PUESTOS'
      `)

      await queryRunner.query(`
        ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
        DROP CONSTRAINT IF EXISTS datos_laborales_tipo_movimiento_check;
      `)

      await queryRunner.query(`
        ALTER TABLE ${process.env.DB_SCHEMA_DOCUMENTOS}.datos_laborales
        ADD CONSTRAINT datos_laborales_tipo_movimiento_check
        CHECK (
          tipo_movimiento IN (
            'INCORPORACION',
            'CAMBIO_ITEM',
            'COMISION',
            'INTERINATO',
            'DESVINCULACION',
            'REGISTRO_CONTRATO',
            'ADENDA',
            'RESCISION_CONTRATO',
            'CAMBIO_NUMERO_ITEM',
            'CAMBIO_ESTRUCTURA_CARGOS',
            'CAMBIO_DENOMINACION_PUESTOS'
          )
        );
      `)
    } catch (error) {
      this.logger.error('Error al modificar ENUM:', error.message)
      throw error
    } finally {
      await queryRunner.query('BEGIN')
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {
    this.logger.warn(
      'Reversión no implementada: Eliminación de valores ENUM requiere recrear el tipo'
    )
  }
}
