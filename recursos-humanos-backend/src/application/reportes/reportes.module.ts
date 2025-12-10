import { forwardRef, Module } from '@nestjs/common'
import { ReporteController } from './controller/reporte.controller'
import { ControlAsistenciaModule } from '../control-asistencia/control-asistencia.module'
import { ExternalServicesModule } from '../../core/external-services/external.module'
import { ReporteService } from './services/reporte.service'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'
import { SancionModule } from '../sancion/sancion.module'
import { SolicitudSalidaModule } from '../solicitud-salida/solicitud-salida.module'
import { ArchivoService } from '../../common/lib/archivo.service'
import { UsuarioSolicitudSalidaService } from '../solicitud-salida/service/usuario-solicitud-salida.service'
import { UsuarioSolicitudSalidaRepository } from '../solicitud-salida/repository/usuario-solicitud-salida.repository'
import { UnidadOrganizacionalRepository } from '../estructura-organizacional/repository/unidad-organizacional.repository'
import { ParametroService } from '../parametro/parametro.service'
import { ParametroRepository } from '../parametro/parametro.repository'
import { ReporteRefrigerioService } from './services/reporte-refrigerio.service'
import { CasService } from '../ficha-personal/services/cas.service'
import { FichaPersonalService } from '../ficha-personal/services/ficha-personal.service'
import { EstudiosAcademicosService } from '../ficha-personal/services/estudios-academicos.service'
import { ExperienciaLaboralService } from '../ficha-personal/services/experiencia-laboral.service'
import { ReporteFichaPersonalService } from './services/reporte-ficha-personal.service'
import { CasRepository } from '../ficha-personal/repositories/cas.repository'
import { FichaPersonalRepository } from '../ficha-personal/repositories/ficha-personal.repository'
import { EstudiosAcademicosRepository } from '../ficha-personal/repositories/estudios-academicos.repository'
import { ExperienciaLaboralRepository } from '../ficha-personal/repositories/experiencia-laboral.repository'
import { DatoLaboralService } from '../ficha-personal/services/dato-laboral.service'
import { DatosLaboralesRepository } from '../ficha-personal/repositories/datos-laborales.repository'
import { PersonaRepository } from '../../core/usuario/repository/persona.repository'
import { AsistenciaRepository } from '../control-asistencia/repository/asistencia.repository'
import { UsuarioModule } from '../../core/usuario/usuario.module'
import { EstructuraOrganizacionalModule } from '../estructura-organizacional/estructura-organizacional.module'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { ReporteEstructuraOrganizacionalService } from './services/reporte-estructura-organizacional.service'
import { GestionRepository } from '../estructura-organizacional/repository/gestion.repository'
import { ReportePersonalService } from './services/reporte-personal.service'
import { PuestoRepository } from '../estructura-organizacional/repository/puesto.repository'
import { PuestoService } from '../estructura-organizacional/service/puesto.service'
import { AsignacionPuestoRepository } from '../estructura-organizacional/repository/asignacion-puesto.repository'

@Module({
  imports: [
    ControlAsistenciaModule,
    ExternalServicesModule,
    SancionModule,
    SolicitudSalidaModule,
    forwardRef(() => UsuarioModule),
    EstructuraOrganizacionalModule,
  ],
  controllers: [ReporteController],
  providers: [
    ArchivoService,
    ReporteService,
    ReporteRefrigerioService,
    ReporteFichaPersonalService,
    ReportePersonalService,
    UsuarioRepository,
    PersonaRepository,
    UsuarioSolicitudSalidaService,
    UsuarioSolicitudSalidaRepository,
    UnidadOrganizacionalRepository,
    ParametroService,
    ParametroRepository,
    DatoLaboralService,
    DatosLaboralesRepository,
    CasService,
    CasRepository,
    EstudiosAcademicosService,
    EstudiosAcademicosRepository,
    ExperienciaLaboralService,
    ExperienciaLaboralRepository,
    FichaPersonalService,
    FichaPersonalRepository,
    AsistenciaRepository,
    UsuarioRolRepository,
    ReporteEstructuraOrganizacionalService,
    GestionRepository,
    PuestoService,
    PuestoRepository,
    AsignacionPuestoRepository,
  ],
})
export class ReporteModule {}
