import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AsignacionPuestoEventualRepository } from '../../application/estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { ApplicationModule } from '../../application/application.module'
import { BiometricoRepository } from '../../application/biometrico/repository/biometrico.repository'
import { BiometricoService } from '../../application/biometrico/services/biometrico.service'
import { MarcacionRepository } from '../../application/control-asistencia/repository/marcacion.repository'
import { Entidad } from '../../application/estructura-organizacional/entity/entidad.entity'
import { EstructuraOrganizacionalModule } from '../../application/estructura-organizacional/estructura-organizacional.module'
import { AsignacionPuestoRepository } from '../../application/estructura-organizacional/repository/asignacion-puesto.repository'
import { EntidadRepository } from '../../application/estructura-organizacional/repository/entidad.repository'
import { AsignacionPuestoService } from '../../application/estructura-organizacional/service/asignacion-puesto.service'
import { FichaPersonalRepository } from '../../application/ficha-personal/repositories/ficha-personal.repository'
import { FichaPersonalService } from '../../application/ficha-personal/services/ficha-personal.service'
import { DocumentoRepository } from '../../application/solicitud-salida/repository/documento.repository'
import { DocumentoService } from '../../application/solicitud-salida/service/documento.service'
import { NivelesService } from '../../application/estructura-organizacional/service/niveles.service'
import { NivelRepository } from '../../application/estructura-organizacional/repository/nivel.repository'
import { ArchivoService } from '../../common/lib/archivo.service'
import { AuthorizationModule } from '../authorization/authorization.module'
import { Rol } from '../authorization/entity/rol.entity'
import { UsuarioRol } from '../authorization/entity/usuario-rol.entity'
import { RolRepository } from '../authorization/repository/rol.repository'
import { UsuarioRolRepository } from '../authorization/repository/usuario-rol.repository'
import { BiometricoAgeticModule } from '../external-services/biometrico/biometrico.module'
import { ZKTecoModule } from '../external-services/zkteco/zkteco.module'
import { AprobacionModule } from '../external-services/ciudadania-digital/aprobacion/aprobacion.module'
import { MensajeriaModule } from '../external-services/mensajeria/mensajeria.module'
import { VerificadorFirmaModule } from '../external-services/verificador-firma/verificador-firma.module'
import { UsuarioController } from './controller/usuario.controller'
import { Persona } from './entity/persona.entity'
import { Usuario } from './entity/usuario.entity'
import { PersonaRepository } from './repository/persona.repository'
import { UsuarioRepository } from './repository/usuario.repository'
import { UsuarioService } from './service/usuario.service'
import { FechaCorteRepository } from '../../application/control-asistencia/repository/fecha-corte.repository'
import { PuestoRepository } from '../../application/estructura-organizacional/repository/puesto.repository'
import { ParametroRepository } from '../../application/parametro/parametro.repository'
import { JwtService } from '@nestjs/jwt'
import { TokensProcesadosRepository } from '../authentication/repository/tokensProcesados.repository'

@Module({
  providers: [
    ArchivoService,
    UsuarioService,
    UsuarioRepository,
    PersonaRepository,
    UsuarioRolRepository,
    EntidadRepository,
    RolRepository,
    AsignacionPuestoRepository,
    MarcacionRepository,
    BiometricoService,
    BiometricoRepository,
    DocumentoService,
    DocumentoRepository,
    FichaPersonalService,
    FichaPersonalRepository,
    AsignacionPuestoService,
    AsignacionPuestoEventualRepository,
    FechaCorteRepository,
    NivelesService,
    NivelRepository,
    PuestoRepository,
    ParametroRepository,
    JwtService,
    TokensProcesadosRepository,
  ],
  exports: [UsuarioService, PersonaRepository],
  imports: [
    TypeOrmModule.forFeature([Usuario, Persona, UsuarioRol, Rol, Entidad]),
    MensajeriaModule,
    AprobacionModule,
    VerificadorFirmaModule,
    ConfigModule,
    AuthorizationModule,
    EstructuraOrganizacionalModule,
    ApplicationModule,
    BiometricoAgeticModule,
    ZKTecoModule,
  ],
  controllers: [UsuarioController],
})
export class UsuarioModule {}
