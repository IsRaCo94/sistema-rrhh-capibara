import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { GestionController } from './controller/gestion.controller'
import {
  AsignacionPuestoEventual,
  Entidad,
  EscalaSalarial,
  Gestion,
  Puesto,
  PuestoEventual,
  Regional,
} from './entity'
import { AsignacionPuesto } from './entity/asignacion-puesto.entity'
import { UnidadOrganizacional } from './entity/unidad-organizacional.entity'
import { AsignacionPuestoRepository } from './repository/asignacion-puesto.repository'
import { EntidadRepository } from './repository/entidad.repository'
import { EscalaSalarialRepository } from './repository/escala-salarial.repository'
import { GestionRepository } from './repository/gestion.repository'
import { PuestoRepository } from './repository/puesto.repository'
import { UnidadOrganizacionalRepository } from './repository/unidad-organizacional.repository'
import { AsignacionPuestoService } from './service/asignacion-puesto.service'
import { EntidadService } from './service/entidad.service'
import { EscalaSalarialService } from './service/escala-salarial.service'
import { GestionService } from './service/gestion.service'
import { PuestoService } from './service/puesto.service'
import { UnidadOrganizacionalService } from './service/unidad-organizacional.service'
import { ExternalServicesModule } from '../../core/external-services/external.module'
import { RegionalRepository } from './repository/regional.repository'
import { RegionalService } from './service/regional.service'
import { AsignacionPuestoController } from './controller/asignacion-puesto.controller'
import { EntidadController } from './controller/entidad.controller'
import { ArchivoService } from '../../common/lib/archivo.service'
import { DocumentoService } from '../solicitud-salida/service/documento.service'
import { DocumentoRepository } from '../solicitud-salida/repository/documento.repository'
import { PuestoEventualService } from './service/puesto-eventual.service'
import { PuestoEventualRepository } from './repository/puesto-eventual.repository'
import { AsignacionPuestoEventualRepository } from './repository/asignacion-puesto-eventual.repository'
import { AsignacionPuestoEventualService } from './service/asignacion-puesto-eventual.service'
import { AsignacionPuestoEventualController } from './controller/asignacion-puesto-eventual.controller'
import { NivelRepository } from './repository/nivel.repository'
import { NivelesService } from './service/niveles.service'
import { Nivel } from './entity/nivel.entity'
import { UnidadOrganizacionalController } from './controller/unidad-organizacional.controller'
import { FechaCorteRepository } from '../control-asistencia/repository/fecha-corte.repository'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { RolRepository } from '../../core/authorization/repository/rol.repository'
import { PermisoEspecialService } from './service/permiso-especial.service'
import { PermisoEspecialController } from './controller/permiso-especial.controller'
import { FlujoPermisoEspecial } from './entity/permiso-especial.entity'
import { PermisoEspecialRepository } from './repository/permiso-especial.repository'
import { EscalaSalarialController } from './controller/escala-salarial.controller'
@Module({
  controllers: [
    GestionController,
    AsignacionPuestoController,
    AsignacionPuestoEventualController,
    EntidadController,
    UnidadOrganizacionalController,
    PermisoEspecialController,
    EscalaSalarialController,
  ],
  providers: [
    UnidadOrganizacionalService,
    UnidadOrganizacionalRepository,
    AsignacionPuestoService,
    AsignacionPuestoRepository,
    EntidadService,
    EntidadRepository,
    EscalaSalarialService,
    EscalaSalarialRepository,
    GestionService,
    GestionRepository,
    PuestoService,
    PuestoRepository,
    RegionalService,
    RegionalRepository,
    ArchivoService,
    DocumentoService,
    DocumentoRepository,
    PuestoEventualService,
    PuestoEventualRepository,
    AsignacionPuestoEventualService,
    AsignacionPuestoEventualRepository,
    NivelRepository,
    NivelesService,
    FechaCorteRepository,
    UsuarioRolRepository,
    RolRepository,
    PermisoEspecialService,
    PermisoEspecialRepository,
  ],
  imports: [
    TypeOrmModule.forFeature([
      Entidad,
      EscalaSalarial,
      Gestion,
      Puesto,
      UnidadOrganizacional,
      AsignacionPuesto,
      Regional,
      PuestoEventual,
      AsignacionPuestoEventual,
      Nivel,
      FlujoPermisoEspecial,
    ]),
    ExternalServicesModule,
  ],
  exports: [
    AsignacionPuestoService,
    AsignacionPuestoEventualService,
    UnidadOrganizacionalService,
    PermisoEspecialService,
    EntidadService,
  ],
})
export class EstructuraOrganizacionalModule {}
