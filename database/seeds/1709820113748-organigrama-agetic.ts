import { UnidadOrganizacional } from 'src/application/admin/unidad-organizacional/entity'
import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { TextService } from 'src/common/lib/text.service'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class OrganigramaAgetic1709820113748 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        id: 1,
        nombre: 'DIRECCIÓN GENERAL EJECUTIVA',
        sigla: 'DGE',
        idOrganismoPadre: null,
        padre: undefined,
        idNivel: '1',
      },
    ]

    const unidadesOrganizacionales = items.map((item) => {
      return new UnidadOrganizacional({
        nombre: item.nombre,
        sigla: item.sigla,
        idOrganismoPadre: item.idOrganismoPadre,
        estado: Status.ACTIVE,
        usuarioCreacion: USUARIO_SISTEMA,
        transaccion: Transaccion.SEMILLA,
        padre: item.padre,
        idRegional: '1',
        idGestion: '1',
        idNivel: item.idNivel,
        uuid: TextService.generateUuid(),
      })
    })
    await queryRunner.manager.save(unidadesOrganizacionales)
  }

  //eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
