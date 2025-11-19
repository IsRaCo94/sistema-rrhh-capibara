import { MigrationInterface, QueryRunner } from 'typeorm'

export class CrearTablaDocumentos1757447165368 implements MigrationInterface {
  name = 'CrearTablaDocumentos1757447165368'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${process.env.DB_SCHEMA_USUARIOS}"."documentos" (
        "id" BIGSERIAL PRIMARY KEY,
        "nombre" VARCHAR NOT NULL,
        "nombre_publico" VARCHAR NOT NULL,
        "tipo" VARCHAR NOT NULL,
        "id_usuario" BIGINT NULL,
        "_estado" VARCHAR DEFAULT 'ACTIVO',
        "_transaccion" VARCHAR DEFAULT 'ACTIVO',
        "_usuario_creacion" BIGINT NULL,
        "_fecha_creacion" TIMESTAMP DEFAULT now(),
        "_usuario_modificacion" BIGINT NULL,
        "_fecha_modificacion" TIMESTAMP DEFAULT now(),
        CONSTRAINT chk_documento_estado CHECK (_estado IN ('ACTIVO', 'INACTIVO'))
      );
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS "${process.env.DB_SCHEMA_USUARIOS}"."documentos";
    `)
  }
}
