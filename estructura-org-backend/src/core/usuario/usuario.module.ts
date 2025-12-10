import { Module, forwardRef } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UsuarioService } from './service/usuario.service'
import { UsuarioController } from './controller/usuario.controller'
import { MensajeriaModule } from '../external-services/mensajeria/mensajeria.module'
import { ConfigModule } from '@nestjs/config'
import { AuthorizationModule } from '../authorization/authorization.module'
import { IopModule } from '../external-services/iop/iop.module'
import { RolRepository } from '../authorization/repository/rol.repository'
import { UsuarioRepository } from './repository/usuario.repository'
import { PersonaRepository } from './repository/persona.repository'
import { UsuarioRolRepository } from '../authorization/repository/usuario-rol.repository'
import { Usuario } from './entity/usuario.entity'
import { Persona } from './entity/persona.entity'
import { UsuarioRol } from '../authorization/entity/usuario-rol.entity'
import { Rol } from '../authorization/entity/rol.entity'
import { EntidadModule } from 'src/application/admin/entidades/entidad.module'
import { JwtService } from '@nestjs/jwt'
import { TokensProcesadosRepository } from '../authentication/repository/tokensProcesados.repository'
import { ArchivoService } from 'src/common/lib/archivo.service'
import { DocumentosModule } from 'src/application/admin/documentos/documentos.module'

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, Persona, UsuarioRol, Rol]),
    MensajeriaModule,
    IopModule,
    ConfigModule,
    AuthorizationModule,
    EntidadModule,
    forwardRef(() => DocumentosModule), // 👈 aquí va el módulo, no en providers
  ],
  providers: [
    UsuarioService,
    UsuarioRepository,
    PersonaRepository,
    UsuarioRolRepository,
    RolRepository,
    JwtService,
    TokensProcesadosRepository,
    ArchivoService,
  ],
  exports: [UsuarioService],
  controllers: [UsuarioController],
})
export class UsuarioModule {}
