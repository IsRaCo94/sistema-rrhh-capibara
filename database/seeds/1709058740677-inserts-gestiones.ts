import { Gestion } from 'src/application/admin/gestion/entity'
import { TipoEntidad, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { DateService } from 'src/common/lib/date.service'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class InsertsGestiones1709058740677 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        version: 1,
        periodo: DateService.obtenerGestionActual(),
      },
    ]

    const gestiones = items.map((item) => {
      return new Gestion({
        version: item.version,
        periodo: String(item.periodo),
        transaccion: Transaccion.SEMILLA,
        tipo: TipoEntidad.NACIONAL,
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(gestiones)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
