import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ReporteService } from '../services/reporte.service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  ActualizarReporteDto,
  CrearReporteDto,
  EliminarReporteDto,
  FiltroAsistenciaDto,
  FiltrosListaReportesAsistencia,
  FiltrosListaReportesBoletas,
  FiltrosListaReportesRefrigerio,
  GuardarConsolidadoReporteDto,
} from '../../control-asistencia/dto/asistencia.dto'
import { ReporteRefrigerioService } from '../services/reporte-refrigerio.service'
import { TipoCorte } from '../../../common/constants'
import { ReporteFichaPersonalService } from '../services/reporte-ficha-personal.service'
import { RespaldoSolicitudSalidadDto } from '../dto/solicitudes-salidas.dto'
import { OidcAccessToken } from '../../../core/authentication/decorator/oidc-access-token.decorator'
import {
  FiltroReporteAsistenciaDto,
  bodyGenerarReporteEstructuraOrganizacionalDto,
  bodyGenerarReporteSaldoVacacionesDto,
} from '../dto/filtro-reportes.dto'
import { ReporteEstructuraOrganizacionalService } from '../services/reporte-estructura-organizacional.service'
import {
  FiltroListaReportePersona,
  FiltroReportePersonalDto,
} from '../dto/personal.dto'
import { ReportePersonalService } from '../services/reporte-personal.service'
import { FileInterceptor } from '@nestjs/platform-express'
import { pdfFileFilter } from 'src/common/utils/file-upload.utils'

@ApiTags('Reporte')
@Controller('reporte')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class ReporteController extends BaseController {
  constructor(
    private reporteService: ReporteService,
    private reporteRefrigerioService: ReporteRefrigerioService,
    private reporteFichaPersonalService: ReporteFichaPersonalService,
    private reporteEstructuraOrganizacionalService: ReporteEstructuraOrganizacionalService,
    private reportePersonalService: ReportePersonalService
  ) {
    super()
  }
  @ApiOperation({ summary: 'Genera reporte de asistencia' })
  @Get('asistencia-pdf')
  async generarReporteAsistencias(
    @Req() req: Request,
    @Query() filtroQueryDto: FiltroAsistenciaDto
  ) {
    const usuario = this.getUser(req)
    const rol = this.getRol(req)
    const base64 = await this.reporteService.generarReporteAsistencias(
      usuario,
      rol,
      filtroQueryDto
    )
    return base64
  }

  @ApiOperation({ summary: 'Genera reporte de asistencia por lado de usuario' })
  @Get('asistencia-pdf-usuario')
  async generarReporteAsistenciasUsuario(
    @Req() req: Request,
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Query() filtroQueryDto: FiltroAsistenciaDto
  ) {
    const usuario = this.getUser(req)
    const base64 = await this.reporteService.generarReporteAsistenciasUsuario(
      usuario,
      filtroQueryDto
    )
    return base64
  }

  @ApiOperation({ summary: 'Genera reporte de boletas-salida' })
  @Get('boletas-salida-pdf')
  async generarReporteBoletasSalida(
    @Req() req: Request,
    @Query() filtroQueryDto: FiltroAsistenciaDto
  ) {
    const usuario = this.getUser(req)
    const rol = this.getRol(req)
    const base64 = await this.reporteService.generarReporteBoletasSalida(
      usuario,
      rol,
      filtroQueryDto
    )
    return base64
  }

  @ApiOperation({ summary: 'Listar reportes consolidado asistencia' })
  @Get('consolidado-asistencia')
  async obtenerReportesConsolidadoAsistencia(
    @Query() filtros: FiltrosListaReportesAsistencia
  ) {
    const reportes =
      await this.reporteService.obtenerReportesConsolidadoAsistencia(
        filtros,
        TipoCorte.ASISTENCIA
      )
    return this.successListRows(reportes)
  }

  @ApiOperation({ summary: 'Obtener los reportes de boletas de salida' })
  @Get('boletas-salida')
  async obtenerReportesBoletasSalida(
    @Query() query: FiltrosListaReportesBoletas
  ) {
    const reportes = await this.reporteService.obtenerReportesBoletasSalida(
      query
    )
    return this.successListRows(reportes)
  }

  @ApiOperation({ summary: 'Guardar reportes consolidado asistencia' })
  @Post('consolidado-asistencia')
  async crearReportesConsolidadoAsistencia(
    @Req() req: Request,
    @Body() crearReporteDto: CrearReporteDto
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const reportes =
      await this.reporteService.crearReportesConsolidadoAsistencia(
        idUsuario,
        idUsuario,
        rol,
        crearReporteDto
      )
    return this.successCreate(reportes)
  }

  @ApiOperation({ summary: 'Guardar consolidado de reporte ' })
  @Post('guardar-consolidado')
  @UseInterceptors(
    FileInterceptor('archivo', {
      fileFilter: pdfFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    })
  )
  async guardarConsolidado(
    @UploadedFile() archivo: Express.Multer.File,
    @Body() datos: GuardarConsolidadoReporteDto
  ) {
    const respuesta = await this.reporteService.guardarConsolidadoReporte(
      archivo,
      datos
    )
    return this.success(respuesta)
  }

  @ApiOperation({ summary: 'Guardar reportes de boletas de salida' })
  @Post('boletas-salida')
  async crearReportesBoletasSalida(
    @Req() req: Request,
    @Body() crearReporteDto: CrearReporteDto
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const reportes = await this.reporteService.crearReportesBoletasSalida(
      idUsuario,
      rol,
      crearReporteDto
    )
    return this.successCreate(reportes)
  }

  @ApiOperation({ summary: 'Actualizar estado guardado a cerrado del reporte' })
  @Patch('cerrar')
  async actualizarCerrarReporte(
    @Req() req: Request,
    @Body() actualizarReporteDto: ActualizarReporteDto,
    @OidcAccessToken() token: string
  ) {
    const idUsuario = this.getUser(req)
    const reportes = await this.reporteService.actualizarCerrarReporte(
      actualizarReporteDto,
      idUsuario,
      token
    )
    return this.successList(reportes)
  }

  @ApiOperation({ summary: 'Eliminar reporte' })
  @Delete('/:id')
  async eliminarReporte(
    @Req() req: Request,
    @Param('id') idDocumento: string,
    @Body() actualizarReporteDto: EliminarReporteDto
  ) {
    const idUsuario = this.getUser(req)
    const { documento } = actualizarReporteDto
    const reportes = await this.reporteService.eliminarReporte(
      idDocumento,
      documento,
      idUsuario
    )
    return this.successDelete(reportes)
  }

  @ApiOperation({ summary: 'Eliminar reporte de Boletas salida asistencia' })
  @Delete('boletas-salida/:id')
  async eliminarReporteBoletaSalida(@Param('id') idDocumento: string) {
    const reportes = await this.reporteService.eliminarReporteBoletaSalida(
      idDocumento
    )
    return this.successDelete(reportes)
  }

  @ApiOperation({ summary: 'Genera reporte de refrigerio' })
  @Get('refrigerio-pdf')
  async generarReporteRefrigerios(
    @Req() req: Request,
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Query() filtroQueryDto: FiltroReporteAsistenciaDto
  ) {
    const usuario = this.getUser(req)
    const rol = this.getRol(req)
    const base64 =
      await this.reporteRefrigerioService.generarReporteRefrigerios(
        usuario,
        paginacionQueryDto,
        filtroQueryDto,
        rol
      )
    return base64
  }

  @ApiOperation({ summary: 'Listar reportes consolidado de refrigerio' })
  @Get('consolidado-refrigerio')
  async obtenerReportesConsolidadoRefrigerio(
    @Query() filtros: FiltrosListaReportesRefrigerio
  ) {
    const reportes =
      await this.reporteRefrigerioService.obtenerReportesConsolidadoRefrigerio(
        filtros,
        TipoCorte.REFRIGERIO
      )
    return this.successListRows(reportes)
  }

  @ApiOperation({ summary: 'Guardar reportes consolidado refrigerio' })
  @Post('consolidado-refrigerio')
  async crearReportesConsolidadoRefrigerio(
    @Req() req: Request,
    @Body() crearReporteDto: CrearReporteDto
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const reportes =
      await this.reporteRefrigerioService.crearReporteConsolidadoRefrigerio(
        idUsuario,
        idUsuario,
        crearReporteDto,
        rol
      )
    return this.successCreate(reportes)
  }

  @Get('ficha-personal/:idUsuario')
  async generarReporteFichaPersonal(@Param() param, @Req() req) {
    const { idUsuario } = param
    const usuarioAuditoria = this.getUser(req)
    const rol = this.getRol(req)
    const resultado =
      await this.reporteFichaPersonalService.GenerarReporteFichaPersonal(
        idUsuario,
        usuarioAuditoria,
        rol
      )
    return resultado
  }

  @Get('respaldo-solicitud-salida')
  async generarReporteRespaldoSolicitudSalida(
    @Req() req: Request,
    @Query() respaldoSolicitudSalidaDto: RespaldoSolicitudSalidadDto
  ) {
    const idUsuario = this.getUser(req)
    const { cite, asistencia } = respaldoSolicitudSalidaDto
    const resultado =
      await this.reporteService.generarReporteRespaldoSolicitudSalida(
        cite,
        idUsuario,
        asistencia
      )
    return resultado
  }

  @Get('estructura-organizacional')
  async obtenerReportesEstructuraOrganizacional(
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const resultado =
      await this.reporteEstructuraOrganizacionalService.listarReportesDeTodasLasGestiones(
        paginacionQueryDto
      )
    return this.successListRows(resultado)
  }

  @Get('saldo-vacaciones')
  async obtenerReportesSaldoVacaciones(
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const resultado =
      await this.reporteEstructuraOrganizacionalService.listarReporteSaldoVacaciones(
        paginacionQueryDto
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Genera reporte de Estructura organizacional' })
  @Post('estructura-organizacional-pdf')
  async generarReporteEstructuraOrganizacional(
    @Req() req: Request,
    @Body() body: bodyGenerarReporteEstructuraOrganizacionalDto
  ) {
    const usuario = this.getUser(req)
    const base64 =
      await this.reporteEstructuraOrganizacionalService.generarReporteEstructuraOrganizacional(
        usuario,
        body
      )
    return base64
  }

  @ApiOperation({ summary: 'Genera reporte de Estructura organizacional' })
  @Post('vacaciones-pdf')
  async generarReporteSaldosVacaciones(
    @Req() req: Request,
    @Body() body: bodyGenerarReporteSaldoVacacionesDto
  ) {
    const usuario = this.getUser(req)
    const base64 =
      await this.reporteEstructuraOrganizacionalService.generarReporteSaldosVacaciones(
        usuario,
        body
      )
    return base64
  }

  @ApiOperation({ summary: 'Guardar reportes consolidado vacaciones' })
  @Post('consolidado-saldo-vacaciones')
  async crearReportesConsolidadoSaldoVacaciones(
    @Req() req: Request,
    @Body() body: bodyGenerarReporteSaldoVacacionesDto
  ) {
    const idUsuario = this.getUser(req)
    const reportes =
      await this.reporteEstructuraOrganizacionalService.crearReporteConsolidadoSaldoVacaciones(
        idUsuario,
        body
      )
    return this.successList(reportes)
  }

  @ApiOperation({ summary: 'Guardar reportes consolidado refrigerio' })
  @Post('consolidado-estructura-organizacional')
  async crearReportesConsolidadoEstructuraOrganizacional(
    @Req() req: Request,
    @Body() body: bodyGenerarReporteEstructuraOrganizacionalDto
  ) {
    const idUsuario = this.getUser(req)
    const reportes =
      await this.reporteEstructuraOrganizacionalService.crearReporteConsolidadoEstructuraOrganizacional(
        idUsuario,
        body
      )
    return this.successList(reportes)
  }

  @ApiOperation({ summary: 'Listar reportes de personal' })
  @Get('personal')
  async obtenerReportesPersonal(@Query() filtros: FiltroListaReportePersona) {
    const reportes = await this.reportePersonalService.obtenerReportesPersonal(
      filtros
    )
    return this.successListRows(reportes)
  }

  @Get('personal-pdf')
  async generarReportePersonal(
    @Req() req: Request,
    @Query() filtros: FiltroReportePersonalDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rol = this.getRol(req)
    const resultado = await this.reportePersonalService.generarReportePersonal(
      usuarioAuditoria,
      rol,
      filtros
    )
    return resultado
  }

  @Post('personal')
  async guardarReportePersonal(
    @Req() req: Request,
    @Query() filtros: FiltroReportePersonalDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rol = this.getRol(req)
    const resultado = await this.reportePersonalService.guardarReportePersonal(
      usuarioAuditoria,
      rol,
      filtros
    )
    return this.successCreate(resultado)
  }
}
