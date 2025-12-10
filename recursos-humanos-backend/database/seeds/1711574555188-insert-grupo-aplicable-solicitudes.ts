import { Parametro } from 'src/application/parametro/parametro.entity'
import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertGrupoAplicableSolicitudes1711574555188
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        codigo: 'CFS-N',
        nombre: 'NINGUNO',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion: 'Concepto falta sancion ninguno',
      },
      {
        codigo: 'CFS-AT',
        nombre: 'ATRASO',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion: 'Concepto falta sancion por atraso',
      },
      {
        codigo: 'CFS-AU',
        nombre: 'AUSENCIA',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion: 'Concepto falta sancion por ausencia',
      },
      {
        codigo: 'CFS-OM',
        nombre: 'OMISION_MARCADO',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion: 'Concepto falta sancion por omision',
      },
      {
        codigo: 'CFS-R',
        nombre: 'REINCIDENCIA',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion: 'Concepto falta sancion por reincidencia',
      },
      {
        codigo: 'CFS-AA',
        nombre: 'AUSENCIA_ATRASO_MAS_DE_N_MINUTOS',
        grupo: 'CONCEPTO-FALTAS-SANCIONES',
        descripcion:
          'Concepto falta sancion por ausencia por atraso de mas de n minutos',
      },
    ]
    const paises = items.map((item) => {
      return new Parametro({
        nombre: item.nombre,
        codigo: item.codigo,
        grupo: item.grupo,
        esModificable: false,
        descripcion: item.descripcion,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(paises)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
