import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  Patch,
  Query,
  UploadedFiles,
  UseInterceptors,
  Delete,
} from '@nestjs/common'
import { SolicitudSalidaService } from '../service/solicitud-salida.service'
import {
  ParamIdDto,
  QuerySolicitudSalidaDto,
} from '../../../common/dto/params-id.dto'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import {
  CrearEditarAnulacionSolicitudDto,
  CrearSolicitudSalidaDto,
} from '../dto/crear-solicitud-salida.dto'
import {
  ActualizarOmisionRevisorDto,
  ActualizarSolicitudCumpleDto,
  ActualizarSolicitudSalidaDto,
  ActualizarSolicitudSalidaMasiva,
  CumpleSolicitudSalidaMasivo,
} from '../dto/actualizar-solictud-salida.dto'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { FiltrosPermisoDto } from '../dto/filtro-permisos.dto'
import { AnyFilesInterceptor } from '@nestjs/platform-express'
import {
  imageFileFilter,
  pdfFilter,
} from '../../../common/utils/file-upload.utils'
import {
  AccionesSolicitudSalida,
  TAMANO_MAX_MB_ADJUNTO,
  CANTIDAD_MAX_ADJUNTOS,
} from '../../../common/constants'
import { CrearEditarRespaldoSalidaDto } from '../dto/crear-respaldo-salida.dto'
import {
  ActualizarOmisionUsuarioDto,
  CrearSolicitudOmisionDto,
} from '../dto/solicitud-omision.dto.'
import { ObservarSolicitudSalidaDto } from '../dto/observar-solicitud-salida.dto'
import { FiltroRespaldosSalidaDto } from '../dto/filtro-respaldos-salida.dto'
import { RolEnum } from '../../../core/authorization/rol.enum'

@ApiTags('Solicitud de Salida')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('permisos')
export class SolicitudSalidaController extends BaseController {
  constructor(private solicitudSalidaService: SolicitudSalidaService) {
    super()
  }

  @ApiOperation({ summary: 'Listar solicitudes de salida por usuario' })
  @Get()
  async listarPorUsuario(
    @Req() req: Request,
    @Query() paginacionQueryDto: FiltrosPermisoDto
  ) {
    const idUsuario = this.getUser(req)
    const result = await this.solicitudSalidaService.listarPorUsuario(
      idUsuario,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @Get('observar-solicitudes')
  async observarSolicitud() {
    const resultado =
      await this.solicitudSalidaService.observarSolicitudesSalidasDeInterinatosComisionesExpirados()
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Listar solicitudes de salida por usuario' })
  @Get('respaldo-salida')
  async listarRespaldosSalida(
    @Req() req: Request,
    @Query() filtroRespaldoSalida: FiltroRespaldosSalidaDto
  ) {
    const result = await this.solicitudSalidaService.listarPorRespaldoSalida(
      filtroRespaldoSalida
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Listar solicitudes de salida derivados a usuario' })
  @Get('todos')
  async listarRegistrados(
    @Req() req: Request,
    @Query() paginacionQueryDto: FiltrosPermisoDto
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result =
      await this.solicitudSalidaService.listarRegistradosPorUsuario(
        idUsuario,
        rol,
        paginacionQueryDto
      )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary:
      'Listar solicitudes de salida aprobados por los parcipantes del flujo.',
  })
  @Get('aprobados')
  async listarAprobados(@Query() paginacionQueryDto: FiltrosPermisoDto) {
    const result = await this.solicitudSalidaService.listarAprobados(
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Obtener detalles de una solicitud de salida' })
  @Get('detalle/:id')
  async obtenerDetalleSolicitudSalida(
    @Req() req: Request,
    @Param() param: ParamIdDto
  ) {
    const { id: idPermiso } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result =
      await this.solicitudSalidaService.obtenerDetalleSolicitudSalida(
        idPermiso,
        usuarioAuditoria,
        rolToken
      )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Crear solicitud de salida' })
  @Post()
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async crear(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Req() req: Request,
    @Query() query: QuerySolicitudSalidaDto,
    @Body() crearSolicitudSalida: CrearSolicitudSalidaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const esEnvio = JSON.parse(crearSolicitudSalida.esEnvio)
    const esModificacion = query.esModificacion === 'true'
    const result = await this.solicitudSalidaService.crear(
      crearSolicitudSalida,
      adjuntos,
      usuarioAuditoria,
      esEnvio,
      rolToken,
      esModificacion
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Crear solicitud de anulación de una solicitud de salida',
  })
  @Post('/anulacion')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async crearAnulacion(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Req() req: Request,
    @Body() crearSolicitudSalida: CrearEditarAnulacionSolicitudDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.solicitudSalidaService.crearAnulacion(
      crearSolicitudSalida,
      adjuntos,
      rolToken,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Modificar solicitud de anulacion de una solciictud de salida',
  })
  @Patch('/anulacion/:id')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async actualizarAnulacion(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Param() params: ParamIdDto,
    @Req() req: Request,
    @Body() solicitudSalida: CrearEditarAnulacionSolicitudDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const { id: idSolicitudSalida } = params
    const result = await this.solicitudSalidaService.actualizarAnulacion(
      idSolicitudSalida,
      solicitudSalida,
      adjuntos,
      usuarioAuditoria,
      rolToken
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Crear respaldo de salida' })
  @Post('respaldo-salida')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async crearRespaldoSalida(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Req() req: Request,
    @Body() respaldoSalida: CrearEditarRespaldoSalidaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.solicitudSalidaService.crearRespaldoSalida(
      respaldoSalida,
      adjuntos,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  @ApiOperation({ summary: 'Actualizar solicitud de salida' })
  @Patch(':id')
  async actualizar(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Param() params: ParamIdDto,
    @Req() req: Request,
    @Body() solicitudSalida: ActualizarSolicitudSalidaDto
  ) {
    const { id: idSolicitudSalida } = params
    const rolToken = this.getRol(req)
    const usuarioAuditoria = this.getUser(req)
    const result = await this.solicitudSalidaService.actualizar(
      idSolicitudSalida,
      solicitudSalida,
      adjuntos,
      usuarioAuditoria,
      rolToken
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Activar estado' })
  @Patch('/:id/activacion')
  async activar(@Req() req: Request, @Param() params: ParamIdDto) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.solicitudSalidaService.activar(
      idPermiso,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Desactivar estado' })
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req: Request, @Param() params: ParamIdDto) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.solicitudSalidaService.inactivar(
      idPermiso,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Obtener cantidad de horas por tipo de permiso y usuario',
  })
  @Get('tipo-permiso/:idPermiso/horas')
  async obtenerHorasPorPermisoYTiempo(
    @Req() req: Request,
    @Param('idPermiso') idPermiso: string
  ) {
    const idUsuario = this.getUser(req)
    const resultado =
      await this.solicitudSalidaService.obtenerHorasPorPermisoYUsuario(
        idPermiso,
        idUsuario
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtener detalle compensacion',
  })
  @Get('detalle-compensacion/:usuario/:fecha')
  async obtenerCompensacionesOrdenadosPorFechaYUsusario(
    @Param('usuario') usuario: string,
    @Param('fecha') fechaFichaAsistencia: string
  ) {
    const resultado =
      await this.solicitudSalidaService.obtenerCompensacionesOrdenadosPorFecha(
        usuario,
        fechaFichaAsistencia
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Aprobar una solicitud de salida.' })
  @Post('aprobar/:id')
  async aprobar(@Req() req: Request, @Param() params: ParamIdDto) {
    const idUsuario = this.getUser(req)
    const { id } = params
    const rolToken = this.getRol(req)
    const resultado = await this.solicitudSalidaService.aprobar(
      id,
      idUsuario,
      rolToken
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Actualizar respaldo de salida.' })
  @Patch('respaldo-salida/:id')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async actualizarRespaldoSalida(
    @Param('id') id: string,
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Req() req: Request,
    @Body() respaldoDto: CrearEditarRespaldoSalidaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const resultado =
      await this.solicitudSalidaService.actualizarRespaldoSalida(
        id,
        respaldoDto,
        adjuntos,
        usuarioAuditoria
      )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Borrar solicitud de salida.' })
  @Delete(':id')
  async aplicarBajaLogica(@Req() req: Request, @Param('id') id: string) {
    const idUsuario = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.solicitudSalidaService.aplicarBajaLogica(
      id,
      idUsuario,
      rolToken
    )
    return this.successDelete(resultado)
  }

  @ApiOperation({
    summary: 'Lista todas las solicitudes de omision por usuario',
  })
  @Get('omision')
  async listarPorUsuarioOmisiones(
    @Req() req: Request,
    @Query() paginacionQueryDto: FiltrosPermisoDto
  ) {
    const idUsuario = this.getUser(req)
    const result = await this.solicitudSalidaService.listarPorUsuarioOmisiones(
      idUsuario,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Listar omisiones en bandejas de rrhh y revisor' })
  @Get('omision-revisor')
  async listarOmisiones(
    @Req() req: Request,
    @Query() paginacionQueryDto: FiltrosPermisoDto
  ) {
    const rolToken = this.getRol(req)
    const usuarioAuditoria = this.getUser(req)
    const result = await this.solicitudSalidaService.listarOmisionesRevisonRrhh(
      usuarioAuditoria,
      rolToken,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Crear omisión lado usuario' })
  @Post('omision')
  async crearOmision(
    @Req() req: Request,
    @Body() crearSolicitudSalida: CrearSolicitudOmisionDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.solicitudSalidaService.crearOmision(
      crearSolicitudSalida,
      usuarioAuditoria,
      rolToken
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Actualizar omisión lado usuario' })
  @Patch('omision/:id')
  async actualizarUsuarioOmision(
    @Req() req: Request,
    @Body() crearSolicitudSalida: ActualizarOmisionUsuarioDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.solicitudSalidaService.actualizarUsuarioOmision(
      crearSolicitudSalida,
      usuarioAuditoria,
      rolToken
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Actualizar omisión lado revisor' })
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: imageFileFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  @Patch('omision-revisor/:id')
  async actualizarRevisionOmision(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Param() params: ParamIdDto,
    @Req() req: Request,
    @Body() omision: ActualizarOmisionRevisorDto
  ) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const actualizarRevision =
      await this.solicitudSalidaService.actualizarRevisionOmision(
        idPermiso,
        omision,
        adjuntos,
        usuarioAuditoria,
        rolToken
      )
    return this.successUpdate(actualizarRevision)
  }

  @ApiOperation({ summary: 'Observar un permiso' })
  @Patch('observar/:id')
  async observarPermiso(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() omision: ActualizarOmisionRevisorDto
  ) {
    const { observacion } = omision
    const idUsuario = this.getUser(req)
    const resultado = await this.solicitudSalidaService.observarPermiso(
      id,
      observacion,
      idUsuario
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Rechazar una solicitud de salida como superior jerarquico.',
  })
  @Patch('rechazar/:id')
  async rechazarSolicitudSalidaSuperiorJerarquico(
    @Req() req: Request,
    @Param('id') id: string
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const resultado = await this.solicitudSalidaService.rechazarSolicitudSalida(
      id,
      idUsuario,
      rol
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Observar una solicitud de salida como inmediato superior.',
  })
  @Patch('observar/:id/solicitud-salida')
  async observarSolicitudSalidaInmediatoSuperior(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() observacion: ObservarSolicitudSalidaDto
  ) {
    const idUsuario = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.solicitudSalidaService.observarSolicitudSalida(
      id,
      observacion,
      idUsuario,
      rolToken
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'flujo de seguimiento de solicitudes ' })
  @Get('flujo/:id')
  async ObtenerflujoSolicitud(@Req() req: Request, @Param() param: ParamIdDto) {
    const idUsuario = this.getUser(req)
    const rolToken = this.getRol(req)
    const { id: idSolicitud } = param
    const result = this.solicitudSalidaService.obtenerflujoSolicitud(
      idUsuario,
      rolToken,
      idSolicitud
    )
    return result
  }

  @ApiOperation({ summary: 'Cumple Solicitud' })
  @Patch('cumple/:id')
  async cumplePermiso(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() omision: ActualizarSolicitudCumpleDto
  ) {
    const { observacion, cumple } = omision
    const idUsuario = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.solicitudSalidaService.consolidarCumple(
      id,
      cumple,
      idUsuario,
      rolToken,
      observacion
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Aprobacion masiva de solicitudes de salida' })
  @Post('aprobacion-masiva')
  async aprobacionSolicitudSalidaMasiva(
    @Req() req: Request,
    @Body() solicitudesSalida: ActualizarSolicitudSalidaMasiva
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const resultado =
      await this.solicitudSalidaService.actualizarEstadoSolicitudSalidaMasivo(
        idUsuario,
        rol,
        solicitudesSalida,
        AccionesSolicitudSalida.APROBAR
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Aprobacion masiva de solicitudes de salida' })
  @Post('rechazo-masivo')
  async rechazarSolicitudSalidaMasivo(
    @Req() req: Request,
    @Body() solicitudesSalida: ActualizarSolicitudSalidaMasiva
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const resultado =
      await this.solicitudSalidaService.actualizarEstadoSolicitudSalidaMasivo(
        idUsuario,
        rol,
        solicitudesSalida,
        AccionesSolicitudSalida.RECHAZAR
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Aprobacion masiva de solicitudes de salida' })
  @Post('observacion-masiva')
  async observarSolicitudSalidaMasivo(
    @Req() req: Request,
    @Body() solicitudesSalida: ActualizarSolicitudSalidaMasiva
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const resultado =
      await this.solicitudSalidaService.actualizarEstadoSolicitudSalidaMasivo(
        idUsuario,
        rol,
        solicitudesSalida,
        AccionesSolicitudSalida.OBSERVAR
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Aprobacion masiva de solicitudes de salida' })
  @Post('cumple-masivo')
  async consolidarSolicitudMasivaCumple(
    @Req() req: Request,
    @Body() solicitudesSalida: CumpleSolicitudSalidaMasivo
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const resultado =
      await this.solicitudSalidaService.consolidarSolicitudMasivaCumple(
        idUsuario,
        rol,
        solicitudesSalida
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'obtener cantidad de horas restantes del permiso ' })
  @Get('horas-solicitadas/:id')
  async cantidadHorasPorSolicitud(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('menosEstosIds') menosEstosIds?: string,
    @Query('mesSolicitud') mesSolicitud?: number
  ) {
    const idUsuario = this.getUser(req)
    const idPermiso = id
    const menosEstosIdsSolicitud = menosEstosIds
      ? menosEstosIds.split(',')
      : undefined
    const resultado =
      await this.solicitudSalidaService.cantidadHorasPorSolicitud(
        idUsuario,
        idPermiso,
        menosEstosIdsSolicitud,
        mesSolicitud
      )
    return resultado
  }

  @ApiOperation({ summary: 'obtenemos el ultimo flujo con el ultimo ciclo' })
  @Get(':id/obtener-participantes-ultimo-ciclo')
  async obtenerParticipantesUltimoCicloFlujo(
    @Req() req: Request,
    @Param('id') id: string
  ) {
    const idPermiso = id
    const rolToken = this.getRol(req)
    const usuarioAuditoria = this.getUser(req)
    if (rolToken === RolEnum.USUARIO) {
      await this.solicitudSalidaService.validarSiElUsuarioTieneAccesoAlaSolicitud(
        rolToken as RolEnum,
        usuarioAuditoria,
        idPermiso
      )
    }
    const resultado =
      await this.solicitudSalidaService.obtenerParticipantesDelUltimoSicloDeUnaSolitud(
        idPermiso
      )
    return resultado
  }

  @ApiOperation({ summary: 'obtenemos el ultimo flujo con el ultimo ciclo' })
  @Get(':id/flujo/flujo-esta-en-usuario')
  async obtenerParticipantesAccion(
    @Req() req: Request,
    @Param('id') id: string
  ) {
    const idPermiso = id
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.solicitudSalidaService.verSiElFlujoEstaEnElUsuario(
        idPermiso,
        usuarioAuditoria,
        rolToken
      )
    return resultado
  }

  @ApiOperation({
    summary: 'obtenemos el total de solicitudes en estado aprobado pendientes',
  })
  @Get('cantidad-aprobados')
  async obtenerCantidadSolicitudesPendientesAprobadas() {
    const result =
      await this.solicitudSalidaService.obtenerCantidadSolicitudesPendientesAprobadas()
    return this.success(result)
  }

  @ApiOperation({
    summary:
      'obtener el total de solicitudes en estado anulado o modificado pendientes',
  })
  @Get('cantidad-anulados-modificados')
  async obtenerCantidadSolicitudesPendientesAnuladasModificadas() {
    const result =
      await this.solicitudSalidaService.obtenerCantidadSolicitudesPendientesAnuladasModificadas()
    return this.success(result)
  }

  @ApiOperation({
    summary: 'cantidad de solicitudes de salida por usuario observadas',
  })
  @Get('cantidad-observadas/:tipo')
  async cantidadsolicitudesObservadas(
    @Req() req: Request,
    @Param('tipo') tipo: string
  ) {
    const idUsuario = this.getUser(req)
    const result =
      await this.solicitudSalidaService.cantidadsolicitudesObservadas(
        idUsuario,
        tipo
      )
    return this.success(result)
  }

  @ApiOperation({
    summary:
      'cantidad de solicitudes de salida derivadas inmediato supero, superior jerarquico y director',
  })
  @Get('cantidad-derivada')
  async cantidadsolicitudesDerivadas(@Req() req: Request) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result =
      await this.solicitudSalidaService.obtenerCantidadSolicitudesProcesar(
        idUsuario,
        rol
      )
    return this.success(result)
  }

  @ApiOperation({
    summary: 'Cantidad omisiones en bandejas de revisor rrhh usuario',
  })
  @Get('cantidad-omision-revisar/:rol')
  async obtenerCantidadOmisionesPorProcesar(
    @Req() req: Request,
    @Param('rol') tipoRol: string
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result =
      await this.solicitudSalidaService.obtenerCantidadOmisionesPorProcesar(
        idUsuario,
        rol,
        tipoRol
      )
    return this.success(result)
  }

  @ApiOperation({
    summary: 'Cantidad omisiones en bandejas de revisor rrhh usuario',
  })
  @Get('cantidad-notificacion-rol')
  async obtenerCantidadProcesarPorRoles(@Req() req: Request) {
    const idUsuario = this.getUser(req)
    const result =
      await this.solicitudSalidaService.obtenerCantidadProcesarPorRoles(
        idUsuario
      )
    return this.success(result)
  }

  @ApiOperation({ summary: 'obtener una solicitud de salidad por id' })
  @Get(':idPermiso')
  async obtenerSolicitudSalidaPorId(
    @Param('idPermiso') idPermiso: string,
    @Req() req: Request
  ) {
    const idUsuarioPeticion = this.getUser(req)
    const resultado =
      await this.solicitudSalidaService.obtenerSolicitudSalidaPorId(
        idPermiso,
        idUsuarioPeticion
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtener saldo de solicitudes anuales' })
  @Get('obtener-saldo-vacacion/:idPermiso')
  async obtenerSaldoDeSolicitudesAnuales(
    @Param('idPermiso') idPermiso: string,
    @Req() req: Request
  ) {
    const idUsuarioPeticion = this.getUser(req)
    const resultado =
      await this.solicitudSalidaService.obtenerSaldoRestanteVacacionDeUnUsuario(
        idPermiso,
        idUsuarioPeticion
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtener saldo con detalle' })
  @Get('saldos-detalle-permisos/:idPermiso')
  async obtenerSaldoDetalleRecursosHumanos(
    @Query('id') idUsuario: string,
    @Param('idPermiso') idPermiso: string
  ) {
    const resultado = await this.solicitudSalidaService.obtenerSaldoDetalle(
      idPermiso,
      idUsuario
    )
    return this.successList(resultado)
  }
}
