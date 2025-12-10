import { MigrationInterface, QueryRunner } from 'typeorm'
import { Usuario } from 'src/core/usuario/entity/usuario.entity'
import { Persona } from 'src/core/usuario/entity/persona.entity'
import { UsuarioRol } from 'src/core/authorization/entity/usuario-rol.entity'
import {
    Status,
    TipoDocumento,
    USUARIO_SISTEMA,
} from 'src/common/constants'
import { TextService } from 'src/common/lib/text.service'

export class UsuarioSincronizador1733425200000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Buscar el rol SINCRONIZADOR
        const rol = await queryRunner.query(
            `SELECT id FROM ${process.env.DB_SCHEMA_USUARIOS}.rol WHERE rol = 'SINCRONIZADOR' LIMIT 1`
        )

        if (!rol || rol.length === 0) {
            throw new Error('No se encontró el rol SINCRONIZADOR')
        }

        const idRol = rol[0].id

        // Crear persona para el usuario sincronizador
        const persona = new Persona()
        persona.nombres = 'Sistema'
        persona.primerApellido = 'Sincronizador'
        persona.segundoApellido = 'WARA'
        persona.nroDocumento = '99999999'
        persona.tipoDocumento = TipoDocumento.CI
        persona.estado = Status.ACTIVE
        persona.usuarioCreacion = USUARIO_SISTEMA

        const personaCreada = await queryRunner.manager.save(persona)

        // Crear usuario sincronizador
        const usuario = new Usuario()
        usuario.usuario = 'sincronizador'
        usuario.contrasena = await TextService.encrypt('Sincronizador@2024')
        usuario.estado = Status.ACTIVE
        usuario.usuarioCreacion = USUARIO_SISTEMA
        usuario.persona = personaCreada

        const usuarioCreado = await queryRunner.manager.save(usuario)

        // Asignar rol SINCRONIZADOR al usuario
        const usuarioRol = new UsuarioRol()
        usuarioRol.idUsuario = usuarioCreado.id
        usuarioRol.idRol = idRol
        usuarioRol.estado = Status.ACTIVE
        usuarioRol.usuarioCreacion = USUARIO_SISTEMA

        await queryRunner.manager.save(usuarioRol)
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar usuario sincronizador
        await queryRunner.query(
            `DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.usuario WHERE usuario = 'sincronizador'`
        )
        await queryRunner.query(
            `DELETE FROM ${process.env.DB_SCHEMA_USUARIOS}.persona WHERE nro_documento = '99999999'`
        )
    }
}
