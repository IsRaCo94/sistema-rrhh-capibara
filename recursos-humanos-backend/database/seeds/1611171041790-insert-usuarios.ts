import { Usuario } from '../../src/core/usuario/entity/usuario.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { TextService } from '../../src/common/lib/text.service'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { Persona } from '../../src/core/usuario/entity/persona.entity'
import { DateService } from '../../src/common/lib/date.service'
import { FichaPersonal } from '../../src/application/ficha-personal/entities/ficha-personal.entity'
import { administradores } from 'database/datos/administradores'

export class usuario1611171041790 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const DEFAULT_PASS = '123'
    const pass = await TextService.encrypt(DEFAULT_PASS)

    for (const administrador of administradores) {
      const persona = new Persona({
        fechaNacimiento: DateService.obtenerFormatoYYYYMMDD(
          administrador.persona.fechaNacimiento
        ),
        genero: administrador.persona.genero,
        nombres: administrador.persona.nombres,
        nroDocumento: administrador.persona.nroDocumento,
        primerApellido: administrador.persona.primerApellido,
        segundoApellido: administrador.persona.segundoApellido,
        tipoDocumento: administrador.persona.tipoDocumento,
        correoElectronicoPersonal:
          administrador.persona.correoElectronicoPersonal,
        telefono: administrador.persona.telefono,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })

      const { id: idPersona } = await queryRunner.manager.save(persona)

      const usuario = new Usuario({
        ciudadaniaDigital: false,
        contrasena: pass,
        intentos: 0,
        nombreUsuario: administrador.nombreUsuario,
        correoElectronicoInstitucional:
          administrador.correoElectronicoInstitucional,
        idPersona: idPersona,
        idDepartamento: administrador.idDepartamento,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(usuario)

      const fichaPersonal = new FichaPersonal({
        idPersona: idPersona,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })

      await queryRunner.manager.save(fichaPersonal)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
