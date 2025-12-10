import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AprobacionModule } from '../../core/external-services/ciudadania-digital/aprobacion/aprobacion.module'
import { DocumentoRepository } from '../solicitud-salida/repository/documento.repository'
import { DocumentoService } from '../solicitud-salida/service/documento.service'
import { EstudiosAcademicosController } from './controller/estudios-academicos.controller'
import { ExperienciaLaboralController } from './controller/experiencia-laboral.controller'
import { FichaPersonalController } from './controller/ficha-personal.controller'
import { EstudiosAcademicos } from './entities/estudios-academicos.entity'
import { FichaPersonal } from './entities/ficha-personal.entity'
import { EstudiosAcademicosRepository } from './repositories/estudios-academicos.repository'
import { ExperienciaLaboralRepository } from './repositories/experiencia-laboral.repository'
import { FichaPersonalRepository } from './repositories/ficha-personal.repository'
import { EstudiosAcademicosService } from './services/estudios-academicos.service'
import { ExperienciaLaboralService } from './services/experiencia-laboral.service'
import { FichaPersonalService } from './services/ficha-personal.service'
import { ArchivoService } from '../../common/lib/archivo.service'
import { CasController } from './controller/cas.controller'
import { DatoLaboralController } from './controller/dato-laboral.controller'
import { CasService } from './services/cas.service'
import { CasRepository } from './repositories/cas.repository'
import { DatoLaboralService } from './services/dato-laboral.service'
import { DatosLaboralesRepository } from './repositories/datos-laborales.repository'
import { Cas } from './entities/cas.entity'
import { ExperienciaLaboral } from './entities/experiencia-laboral.entity'
import { DatoLaboral } from './entities/dato-laboral.entity'
import { VerificadorFirmaModule } from '../../core/external-services/verificador-firma/verificador-firma.module'
import { FlujoService } from '../aprobacion/service/flujo.service'
import { FlujoRepository } from '../aprobacion/repository/flujo.repository'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { EventoFlujoService } from '../aprobacion/service/evento-flujo.service'
import { SolicitudSalidaRepository } from '../solicitud-salida/repository/solicitud-salida.repository'
import { EventoFlujoRepository } from '../aprobacion/repository/evento-flujo.repository'
import { FechaCorteRepository } from '../control-asistencia/repository/fecha-corte.repository'
import { AsignacionPuestoEventualRepository } from '../estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { AsignacionPuestoRepository } from '../estructura-organizacional/repository/asignacion-puesto.repository'
import { CitesService } from '../solicitud-salida/service/cites.service'
import { CitesRepository } from '../solicitud-salida/repository/cites.repository'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'

@Module({
  imports: [
    VerificadorFirmaModule,
    AprobacionModule,
    TypeOrmModule.forFeature([
      FichaPersonal,
      EstudiosAcademicos,
      Cas,
      ExperienciaLaboral,
      DatoLaboral,
    ]),
  ],
  controllers: [
    FichaPersonalController,
    EstudiosAcademicosController,
    ExperienciaLaboralController,
    CasController,
    DatoLaboralController,
  ],
  providers: [
    ArchivoService,
    FichaPersonalService,
    FichaPersonalRepository,
    EstudiosAcademicosService,
    EstudiosAcademicosRepository,
    ExperienciaLaboralService,
    ExperienciaLaboralRepository,
    DocumentoService,
    DocumentoRepository,
    CasService,
    CasRepository,
    DatoLaboralService,
    DatosLaboralesRepository,
    FlujoService,
    FlujoRepository,
    UsuarioRolRepository,
    EventoFlujoService,
    EventoFlujoRepository,
    SolicitudSalidaRepository,
    FechaCorteRepository,
    AsignacionPuestoEventualRepository,
    AsignacionPuestoRepository,
    CitesService,
    CitesRepository,
    UsuarioRepository,
  ],
  exports: [
    FichaPersonalService,
    CasService,
    EstudiosAcademicosService,
    DatoLaboralService,
    ExperienciaLaboralService,
    DatosLaboralesRepository,
  ],
})
export class FichaPersonalModule {}
