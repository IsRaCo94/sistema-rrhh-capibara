import {
  ConfiguracionPeriodoHorarioLaboral,
  Status,
  Transaccion,
} from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinHorarios1760358624600 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_USUARIOS}.casbin_rule 
      (ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES ('p', 'RECURSOS_HUMANOS', '/api/horarios/obtener-horario/:id', 'GET', 'backend', NULL, NULL, NULL)
    `)

    await queryRunner.query(`
      INSERT INTO ${process.env.DB_SCHEMA_ASISTENCIAS}.configuraciones
      ( "_estado", 
        "_transaccion", 
        "_usuario_creacion", 
        "_fecha_creacion", 
        "_usuario_modificacion", 
        "_fecha_modificacion", 
        definicion, 
        descripcion, 
        configuracion_default
      )
      VALUES (
        '${Status.ACTIVE}', 
        '${Transaccion.SEMILLA}', 
        1, 
        NOW(), 
        NULL, 
        NOW(), 
        '${ConfiguracionPeriodoHorarioLaboral.CANTIDAD_PERIODOS_HORARIO}', 
        'Configuración para el horario laboral', 
        '2');
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  public async down(): Promise<void> {}
}
