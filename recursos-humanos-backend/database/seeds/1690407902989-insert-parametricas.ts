import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

import { paises as listaPaises } from 'database/datos/paises'
import { Parametro } from '../../src/application/parametro/parametro.entity'

export class insertPaises1690407902989 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const paises = listaPaises.map((pais) => {
      return new Parametro({
        nombre: pais.nombre,
        codigo: 'ALPHA-2-' + pais.codigo,
        grupo: 'PAIS',
        esModificable: false,
        descripcion: pais.continente,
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
