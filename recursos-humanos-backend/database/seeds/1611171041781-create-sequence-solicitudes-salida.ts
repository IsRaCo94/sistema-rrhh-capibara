import { MigrationInterface, QueryRunner } from 'typeorm'
import { SecuenciasCites } from '../../src/common/constants'
export class createSequenceCitesSolicitudesSalida1611171041781
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Secuencia para cites de solicitudes de salidas
    await queryRunner.query(`
      CREATE SEQUENCE IF NOT EXISTS ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ss_seq START WITH ${SecuenciasCites.SS} INCREMENT BY 1;
      ALTER SEQUENCE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ss_seq RESTART WITH ${SecuenciasCites.SS};
      `)

    // Secuencia para cites de solicitudes de salidas modificadas
    await queryRunner.query(`
      CREATE SEQUENCE IF NOT EXISTS ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ssm_seq START WITH ${SecuenciasCites.SSM} INCREMENT BY 1;
      ALTER SEQUENCE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_ssm_seq RESTART WITH ${SecuenciasCites.SSM};
      `)

    // Secuencia para cites de omisiones de marcado
    await queryRunner.query(`
      CREATE SEQUENCE IF NOT EXISTS ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_om_seq START WITH ${SecuenciasCites.OM} INCREMENT BY 1;
      ALTER SEQUENCE ${process.env.DB_SCHEMA_SOLICITUDES_SALIDAS}.solicitudes_salidas_cite_om_seq RESTART WITH ${SecuenciasCites.OM};
      `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
