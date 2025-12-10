import { Usuario } from '../../src/core/usuario/entity/usuario.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { TextService } from '../../src/common/lib/text.service'
import {
  OrigenRegistro,
  Status,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import dayjs from 'dayjs'
import { Persona } from '../../src/core/usuario/entity/persona.entity'
import { administradores } from '../datos/administradores'

export class usuario1611171041790 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const DEFAULT_PASS = '123'
    const pass = await TextService.encrypt(DEFAULT_PASS)

    for (const administrador of administradores) {
      const persona = new Persona({
        fechaNacimiento: dayjs(
          administrador.persona.fechaNacimiento,
          'YYYY-MM-DD'
        ).toDate(),
        genero: administrador.persona.genero,
        nombres: administrador.persona.nombres,
        nroDocumento: administrador.persona.nroDocumento,
        primerApellido: administrador.persona.primerApellido,
        segundoApellido: administrador.persona.segundoApellido,
        tipoDocumento: administrador.persona.tipoDocumento,
        estado: Status.ACTIVE,
        transaccion: OrigenRegistro.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      const { id: idPersona } = await queryRunner.manager.save(persona)
      const usuario = new Usuario({
        ciudadaniaDigital: true,
        contrasena: pass,
        intentos: 0,
        usuario: administrador.nombreUsuario,
        correoElectronico: administrador.correoElectronicoInstitucional,
        idPersona: idPersona,
        estado: Status.ACTIVE,
        transaccion: OrigenRegistro.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(usuario)
    }
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
