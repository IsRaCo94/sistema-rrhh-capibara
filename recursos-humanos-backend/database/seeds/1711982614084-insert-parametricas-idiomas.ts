import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

import { Parametro } from '../../src/application/parametro/parametro.entity'
import { idiomas as arrayIdiomas } from 'database/datos/idiomas'

export class insertIdiomas1690407902989 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const idiomas = arrayIdiomas.map((idioma) => {
      return new Parametro({
        nombre: idioma.nombre,
        codigo: 'IDIOMA-' + idioma.codigo.toUpperCase(),
        grupo: 'IDIOMAS',
        esModificable: false,
        descripcion: idioma.nombre,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(idiomas)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
