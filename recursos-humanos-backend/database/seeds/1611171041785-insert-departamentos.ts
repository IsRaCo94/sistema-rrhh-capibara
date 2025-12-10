import { Departamento } from 'src/application/ubicaciones/entity/departamento.entity'
import { Status, Transaccion, USUARIO_SISTEMA } from 'src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertDepartamentos1611171041785 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        id: '1',
        nombre: 'Chuquisaca',
      },

      {
        id: '2',
        nombre: 'La Paz',
      },

      {
        id: '3',
        nombre: 'Cochabamba',
      },

      {
        id: '4',
        nombre: 'Oruro',
      },

      {
        id: '5',
        nombre: 'Potosí',
      },

      {
        id: '6',
        nombre: 'Tarija',
      },
      {
        id: '7',
        nombre: 'Santa Cruz',
      },
      {
        id: '8',
        nombre: 'Beni',
      },
      {
        id: '9',
        nombre: 'Pando',
      },
      {
        id: '11',
        nombre: 'Internacional',
      },
    ]

    for (const item of items) {
      const departamento = new Departamento({
        id: Number(item.id),
        nombre: item.nombre,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(departamento)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
