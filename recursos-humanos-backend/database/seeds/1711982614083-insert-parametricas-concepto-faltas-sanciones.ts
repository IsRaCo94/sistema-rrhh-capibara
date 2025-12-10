import { Parametro } from 'src/application/parametro/parametro.entity'
import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertParametricasConceptoFaltasSanciones1711982614083
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        codigo: 'SP-ITEM',
        nombre: 'ÍTEM',
        grupo: 'SOLICITANTE-PERMISO',
        descripcion: 'Personal de ítem es solicitante de permiso',
      },
      {
        codigo: 'SP-CONSULTORIA',
        nombre: 'CONSULTORÍA',
        grupo: 'SOLICITANTE-PERMISO',
        descripcion: 'Personal de consultoría es solicitante de permiso',
      },
      {
        codigo: 'SP-TODOS',
        nombre: 'TODOS',
        grupo: 'SOLICITANTE-PERMISO',
        descripcion: 'Todos son solicitantes de permiso',
      },
      {
        codigo: 'SP-RECURSOS_HUMANOS',
        nombre: 'RECURSOS_HUMANOS',
        grupo: 'SOLICITANTE-PERMISO',
        descripcion: 'Recursos humanos es solicitante de permiso',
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
