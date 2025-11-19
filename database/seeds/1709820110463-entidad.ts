import { Entidad } from 'src/application/admin/entidades/entity'
import { Regional } from 'src/application/admin/regionales/entity'
import { USUARIO_SISTEMA } from 'src/common/constants'
import { REGIONAL_CENTRAL } from 'src/application/admin/regionales/constant'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { TextService } from 'src/common/lib/text.service'

export class Entidad1709820110463 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const entidad = await queryRunner.manager.save(
      new Entidad({
        nombre:
          'Agencia De Gobierno Electrónico y Tecnologías de Información y Comunicación',
        sigla: 'AGETIC',
        correoElectronico: 'agectic@agetic.gob.bo',
        telefono: '(+591 2) 2184026',
        nit: '800149001',
        codigoEntidad: '1241',
        direccion:
          'Sopocachi Calle Pedro Salazar N° 631, esquina Andrés Muñoz. Edificio del Fondo Nacional de Desarrollo Regional (FNDR) Pisos 3, 4 y 5',
        transaccion: 'SEEDS',
        estado: 'ACTIVO',
        usuarioCreacion: USUARIO_SISTEMA,
        organismo: 'TESORO GENERAL DE LA NACION',
        codigoOrganismo: '111',
        fuente: 'TRANSFERENCIA T.G.N',
        codigoFuente: '41',
      })
    )
    //Todo se crea la primera regional para signacion posterior de las unidades organizacionales
    await queryRunner.manager.save(
      new Regional({
        nombre: REGIONAL_CENTRAL.nombre,
        sigla: REGIONAL_CENTRAL.sigla,
        color: REGIONAL_CENTRAL.color,
        estado: 'ACTIVO',
        idGestion: entidad.id,
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
        uuid: TextService.generateUuid(),
      })
    )
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
