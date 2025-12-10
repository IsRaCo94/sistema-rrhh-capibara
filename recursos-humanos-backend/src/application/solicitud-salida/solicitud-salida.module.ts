import { forwardRef, Module } from '@nestjs/common'
import { SolicitudSalidaService } from './service/solicitud-salida.service'
import { SolicitudSalidaController } from './controller/solicitud-salida.controller'
import { TypeOrmModule } from '@nestjs/typeorm'
import { SolicitudSalida } from './entities/solicitud-salida.entity'
import { SolicitudSalidaRepository } from './repository/solicitud-salida.repository'
import { HorarioRepository } from '../control-asistencia/repository/horario.repository'
import { Documento } from './entities/documento.entity'
import { DocumentoService } from './service/documento.service'
import { DocumentoRepository } from './repository/documento.repository'
import { DetalleSolicitudSalidaService } from './service/detalle-solicitud-salida.service'
import { DetalleSolicitudSalidaRepository } from './repository/detalle-solicitud-salida.repository'
import { DetalleSolicitudSalida } from './entities/detalle-solicitud-salida.entity'
import { PermisoService } from './service/permiso.service'
import { PermisoRepository } from './repository/permiso.repository'
import { Permiso } from './entities/permiso.entity'
import { PermisoController } from './controller/permiso.controller'
import { DetalleCompensacionService } from './service/detalle-compensacion.service'
import { DetalleCompensacionRepository } from './repository/detalle-compensacion.repository'
import { FeriadosRepository } from '../control-asistencia/repository/feriados.repository'
import { FeriadosService } from '../control-asistencia/service/feriados.service'
import { FechaCorteService } from '../control-asistencia/service/fecha-corte.service'
import { FechaCorteRepository } from '../control-asistencia/repository/fecha-corte.repository'
import { HorarioService } from '../control-asistencia/service/horario.service'
import { DocumentoController } from './controller/documento.controller'
import { BiometricoModule } from '../biometrico/biometrico.module'
import { FlujoService } from '../aprobacion/service/flujo.service'
import { FlujoRepository } from '../aprobacion/repository/flujo.repository'
import { EventoFlujoService } from '../aprobacion/service/evento-flujo.service'
import { EventoFlujoRepository } from '../aprobacion/repository/evento-flujo.repository'
import { AprobacionModule } from '../../core/external-services/ciudadania-digital/aprobacion/aprobacion.module'
import { ArchivoService } from '../../common/lib/archivo.service'
import { UsuarioSolicitudSalidaService } from './service/usuario-solicitud-salida.service'
import { UsuarioSolicitudSalidaRepository } from './repository/usuario-solicitud-salida.repository'
import { EstructuraOrganizacionalModule } from '../estructura-organizacional/estructura-organizacional.module'
import { AuthorizationModule } from '../../core/authorization/authorization.module'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { ControlAsistenciaModule } from '../control-asistencia/control-asistencia.module'
import { ExternalServicesModule } from '../../core/external-services/external.module'
import { DepartamentoService } from '../ubicaciones/service/departamento.service'
import { DepartamentoRepository } from '../ubicaciones/repository/departamento.repository'
import { CasRepository } from '../ficha-personal/repositories/cas.repository'
import { JustificacionController } from './controller/justificacion.controller'
import { JustificacionService } from './service/justificacion.service'
import { JustificacionRepository } from './repository/justificacion.repository'
import { ParametroRepository } from '../parametro/parametro.repository'
import { ValidacionesSolicitudesSalidasService } from './lib/validaciones-solicitudes-salidas.service'
import { AsignacionPuestoRepository } from '../estructura-organizacional/repository/asignacion-puesto.repository'
import { AsignacionPuestoEventualRepository } from '../estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { UsuarioModule } from '../../core/usuario/usuario.module'
import { CitesRepository } from './repository/cites.repository'
import { CitesService } from './service/cites.service'
import { Cites } from './entities/cites.entity'
import { SaldoRepository } from './repository/saldo.repository'
import { PdfValidarService } from './lib/validacion-pdf-malicioso.service'
import { SaldoPermisosController } from './controller/saldo-permiso.controller'
import { SaldoPermisoService } from './service/saldo-permisos.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Documento,
      Permiso,
      SolicitudSalida,
      DetalleSolicitudSalida,
      Cites,
    ]),
    BiometricoModule,
    AprobacionModule,
    EstructuraOrganizacionalModule,
    ControlAsistenciaModule,
    AuthorizationModule,
    ExternalServicesModule,
    ControlAsistenciaModule,
    forwardRef(() => UsuarioModule),
  ],
  controllers: [
    DocumentoController,
    PermisoController,
    SolicitudSalidaController,
    JustificacionController,
    SaldoPermisosController,
  ],
  providers: [
    ArchivoService,
    PermisoService,
    PermisoRepository,
    SolicitudSalidaService,
    SolicitudSalidaRepository,
    UsuarioSolicitudSalidaService,
    UsuarioSolicitudSalidaRepository,
    HorarioRepository,
    HorarioService,
    DocumentoService,
    DocumentoRepository,
    DetalleSolicitudSalidaService,
    DetalleSolicitudSalidaRepository,
    DetalleCompensacionService,
    DetalleCompensacionRepository,
    FeriadosRepository,
    FeriadosService,
    FechaCorteService,
    FechaCorteRepository,
    FlujoService,
    FlujoRepository,
    EventoFlujoService,
    EventoFlujoRepository,
    UsuarioRepository,
    UsuarioRolRepository,
    DepartamentoService,
    DepartamentoRepository,
    CasRepository,
    JustificacionService,
    JustificacionRepository,
    ParametroRepository,
    ValidacionesSolicitudesSalidasService,
    PdfValidarService,
    AsignacionPuestoRepository,
    AsignacionPuestoEventualRepository,
    CitesRepository,
    CitesService,
    SaldoRepository,
    SaldoPermisoService,
  ],
  exports: [
    DocumentoService,
    DocumentoRepository,
    FlujoService,
    JustificacionService,
    SolicitudSalidaService,
    SolicitudSalidaRepository,
    ValidacionesSolicitudesSalidasService,
    PdfValidarService,
    DetalleSolicitudSalidaService,
    CitesService,
    CitesRepository,
    SaldoRepository,
    PermisoRepository,
  ],
})
export class SolicitudSalidaModule {}
