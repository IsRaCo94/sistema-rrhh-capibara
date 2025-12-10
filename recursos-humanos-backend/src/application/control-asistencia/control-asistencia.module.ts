import { Module, forwardRef } from '@nestjs/common'
import { AsignacionHorario } from './entity/asignacion-horario.entity'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AsignacionHorariosService } from './service/asignacion-horarios.service'
import { AsignacionHorarioRepository } from './repository/asignacion-horarios.repository'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'
import { RegistrosController } from './controller/registros.controller'
import { RegistroRepository } from './repository/registros.repository'
import { RegistroService } from './service/registros.service'
import { Registro } from './entity/registro.entity'
import { PeriodoController } from './controller/periodo.controller'
import { PeriodoRepository } from './repository/periodo.repository'
import { PeriodosService } from './service/periodo.service'
import { Periodo } from './entity/periodo.entity'
import { MarcacionController } from './controller/marcacion.controller'
import { MarcacionRepository } from './repository/marcacion.repository'
import { MarcacionService } from './service/marcacion.service'
import { Marcacion } from './entity/marcacion.entity'
import { BiometricoAgeticModule } from '../../core/external-services/biometrico/biometrico.module'
import { ZKTecoModule } from '../../core/external-services/zkteco/zkteco.module'
import { HorarioController } from './controller/horario.controller'
import { HorarioHoraService } from '../../common/lib/horario-hora/hora.service'
import { HorarioRepository } from './repository/horario.repository'
import { HorarioService } from './service/horario.service'
import { Horario } from './entity/horario.entity'
import { FeriadosController } from './controller/feriados.controller'
import { FeriadosRepository } from './repository/feriados.repository'
import { FeriadosService } from './service/feriados.service'
import { Feriados } from './entity/feriados.entity'
import { AsistenciaController } from './controller/asistencia.controller'
import { AsistenciaService } from './service/asistencia.service'
import { AsistenciaRepository } from './repository/asistencia.repository'
import { SolicitudSalidaRepository } from '../solicitud-salida/repository/solicitud-salida.repository'
import { SolicitudSalidaService } from '../solicitud-salida/service/solicitud-salida.service'
import { PermisoService } from '../solicitud-salida/service/permiso.service'
import { PermisoRepository } from '../solicitud-salida/repository/permiso.repository'
import { FechaCorteRepository } from './repository/fecha-corte.repository'
import { Asistencia } from './entity/asistencia.entity'
import { AsignacionHorariosController } from './controller/asignacion-horarios.controller'
import { DetalleSolicitudSalidaService } from '../solicitud-salida/service/detalle-solicitud-salida.service'
import { DetalleSolicitudSalidaRepository } from '../solicitud-salida/repository/detalle-solicitud-salida.repository'
import { FechaCorteService } from './service/fecha-corte.service'
import { FechaCorteController } from './controller/fecha-corte.controller'
import { FechaCorte } from './entity/fecha-corte.entity'
import { DetalleCompensacionService } from '../solicitud-salida/service/detalle-compensacion.service'
import { DetalleCompensacionRepository } from '../solicitud-salida/repository/detalle-compensacion.repository'
import { DocumentoService } from '../solicitud-salida/service/documento.service'
import { DocumentoRepository } from '../solicitud-salida/repository/documento.repository'
import { BiometricoService } from '../biometrico/services/biometrico.service'
import { BiometricoRepository } from '../biometrico/repository/biometrico.repository'
import { ExternalServicesModule } from '../../core/external-services/external.module'
import { FlujoService } from '../aprobacion/service/flujo.service'
import { FlujoRepository } from '../aprobacion/repository/flujo.repository'
import { EventoFlujoService } from '../aprobacion/service/evento-flujo.service'
import { EventoFlujoRepository } from '../aprobacion/repository/evento-flujo.repository'
import { ArchivoService } from '../../common/lib/archivo.service'
import { UsuarioSolicitudSalidaRepository } from '../solicitud-salida/repository/usuario-solicitud-salida.repository'
import { UsuarioSolicitudSalidaService } from '../solicitud-salida/service/usuario-solicitud-salida.service'
import { EstructuraOrganizacionalModule } from '../estructura-organizacional/estructura-organizacional.module'
import { AuthorizationModule } from '../../core/authorization/authorization.module'
import { ConfiguracionSistemaRepository } from '../configuracion-sistema/configuracion-sistema.repository'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { DepartamentoService } from '../ubicaciones/service/departamento.service'
import { DepartamentoRepository } from '../ubicaciones/repository/departamento.repository'
import { SancionModule } from '../sancion/sancion.module'
import { CasRepository } from '../ficha-personal/repositories/cas.repository'
import { ParametroRepository } from '../parametro/parametro.repository'
import { UnidadOrganizacionalRepository } from '../estructura-organizacional/repository/unidad-organizacional.repository'
import { SolicitudSalidaModule } from '../solicitud-salida/solicitud-salida.module'
import { MiAsistenciaResumenObservacionesService } from './lib/mi-asistencia-resumen-observaciones.service'
import { UsuarioModule } from '../../core/usuario/usuario.module'
import { AsignacionPuestoEventualRepository } from '../estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { AsignacionPuestoRepository } from '../estructura-organizacional/repository/asignacion-puesto.repository'
import { SaldoRepository } from '../solicitud-salida/repository/saldo.repository'
import { SincronizacionRepository } from './repository/sincronizacion.repository'
import { Sincronizacion } from './entity/sincronizacion.entity'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AsignacionHorario,
      Registro,
      Periodo,
      Marcacion,
      Horario,
      Feriados,
      Asistencia,
      FechaCorte,
      Sincronizacion,
    ]),
    BiometricoAgeticModule,
    ZKTecoModule,
    ExternalServicesModule,
    EstructuraOrganizacionalModule,
    AuthorizationModule,
    SancionModule,
    forwardRef(() => SolicitudSalidaModule),
    forwardRef(() => UsuarioModule),
  ],
  controllers: [
    AsignacionHorariosController,
    RegistrosController,
    PeriodoController,
    MarcacionController,
    HorarioController,
    FeriadosController,
    AsistenciaController,
    FechaCorteController,
  ],
  providers: [
    ArchivoService,
    AsignacionHorariosService,
    AsignacionHorarioRepository,
    RegistroService,
    RegistroRepository,
    PeriodosService,
    PeriodoRepository,
    MarcacionService,
    MarcacionRepository,
    HorarioService,
    HorarioRepository,
    HorarioHoraService,
    FeriadosService,
    FeriadosRepository,
    AsistenciaService,
    AsistenciaRepository,
    SincronizacionRepository,
    SolicitudSalidaRepository,
    SolicitudSalidaService,
    UsuarioSolicitudSalidaRepository,
    UsuarioSolicitudSalidaService,
    DetalleCompensacionService,
    DetalleCompensacionRepository,
    PermisoService,
    PermisoRepository,
    FechaCorteRepository,
    FechaCorteService,
    DetalleSolicitudSalidaService,
    DetalleSolicitudSalidaRepository,
    DocumentoService,
    DocumentoRepository,
    BiometricoService,
    BiometricoRepository,
    FlujoService,
    FlujoRepository,
    ConfiguracionSistemaRepository,
    EventoFlujoService,
    EventoFlujoRepository,
    UsuarioRolRepository,
    DepartamentoService,
    DepartamentoRepository,
    CasRepository,
    ParametroRepository,
    UsuarioRepository,
    UnidadOrganizacionalRepository,
    MiAsistenciaResumenObservacionesService,
    AsignacionPuestoEventualRepository,
    AsignacionPuestoRepository,
    SaldoRepository,
  ],
  exports: [
    AsistenciaService,
    AsistenciaRepository,
    FechaCorteService,
    FechaCorteRepository,
    AsignacionHorariosService,
    ConfiguracionSistemaRepository,
    FeriadosService,
    MiAsistenciaResumenObservacionesService,
  ],
})
export class ControlAsistenciaModule {}
