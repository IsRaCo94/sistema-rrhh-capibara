import { Nivel } from 'src/application/admin/niveles/entities/nivel.entity'
import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { TextService } from 'src/common/lib/text.service'
import { DeepPartial, MigrationInterface, QueryRunner } from 'typeorm'

export class Niveles1709058740678 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items: DeepPartial<Nivel>[] = [
      {
        nombre: 'NIVEL EJECUTIVO',
        grado: 1,
      },
      {
        nombre: 'NIVEL APOYO OPERATIVO',
        grado: 2,
      },
      {
        nombre: 'NIVEL SUSTANTIVO OPERATIVO',
        grado: 3,
      },
    ]
    const niveles = items.map((item) => {
      return new Nivel({
        idGestion: '1',
        nombre: item.nombre,
        grado: item.grado,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
        uuid: TextService.generateUuid(),
      })
    })
    await queryRunner.manager.save(niveles)
  }
  //eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
