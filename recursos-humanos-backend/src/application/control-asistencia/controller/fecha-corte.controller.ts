import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { FechaCorteService } from '../service/fecha-corte.service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  ActualizarFechaCorteDto,
  ActualizarPeriodosPorGestionDto,
  CrearPeriodosPorGestionDto,
  ParamsGestionDto,
  ParamsTipoCorteDto,
} from '../dto/fecha-corte.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { TipoCorte, TiposAsignacion } from '../../../common/constants'

@ApiTags('fechas-cortes')
@Controller('fechas-cortes')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class FechaCorteController extends BaseController {
  constructor(private readonly fechaCorteService: FechaCorteService) {
    super()
  }

  @Get('activo')
  async obtenerFechaCorteEnCurso(@Req() req) {
    this.getUser(req)
    const result = await this.fechaCorteService.obtenerFechaCorteEnCurso()
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'Lista los periodos de corte agrupados por gestiones',
  })
  @Get('gestiones')
  async obtenerGestiones(
    @Req() req,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    this.getUser(req)
    const result = await this.fechaCorteService.obtenerGestiones(
      paginacionQueryDto
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Lista la periodos de corte' })
  @Get()
  async obtenerFechasCortes(
    @Req() req,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    this.getUser(req)
    const tipoCorte = TipoCorte.ASISTENCIA
    const result = await this.fechaCorteService.obtenerFechasCortes(
      paginacionQueryDto,
      tipoCorte
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Obtiene el periodo de corte en curso' })
  @Get('en-curso')
  async obtenerPeriodoCorteActual() {
    const result = await this.fechaCorteService.obtenerPeriodoEnCurso()
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Lista la periodos de corte' })
  @Get('refrigerio')
  async obtenerFechasCortesRefrigerio(
    @Req() req,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    this.getUser(req)
    const tipoCorte = TipoCorte.REFRIGERIO
    const result = await this.fechaCorteService.obtenerFechasCortes(
      paginacionQueryDto,
      tipoCorte
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Listar periodos historicos y activos' })
  @Get('periodos')
  async obtenerPeriodos(@Query() query: ParamsTipoCorteDto) {
    const result = await this.fechaCorteService.listarPeriodos(
      query.tipo,
      query.estados,
      query.gestion,
      query.tipoAsignacion
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Listar periodos historicos y activos' })
  @Get('periodos-asistencia')
  async obtenerPeriodosAsistencias(@Query() query: ParamsTipoCorteDto) {
    const result = await this.fechaCorteService.listarPeriodosAsistencia(
      query.tipo
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Listar periodos sin documentos generados' })
  @Get('/sin-reporte')
  async obtenerFechasCorteSinDocumento(@Query() query: ParamsTipoCorteDto) {
    const result = await this.fechaCorteService.obtenerPeriodosSinDocumentos(
      query.tipo
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Actualiza un periodo de corte' })
  @Patch(':id')
  async actualizarFechaCorte(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() fechaCorteDto: ActualizarFechaCorteDto
  ) {
    const { id: idFechaCorte } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.fechaCorteService.actualizarFechaCorte(
      idFechaCorte,
      fechaCorteDto,
      usuarioAuditoria
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Crea varios periodos de corte por gestion' })
  @Post('gestiones')
  async crearGestion(
    @Req() req,
    @Body() periodosDto: CrearPeriodosPorGestionDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.fechaCorteService.crearGestion(
      periodosDto,
      usuarioAuditoria
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Edita varios periodos de corte por gestion' })
  @Patch('gestiones/:gestion')
  async actualizarGestion(
    @Param() params: ParamsGestionDto,
    @Req() req,
    @Body() periodosDto: ActualizarPeriodosPorGestionDto
  ) {
    const { gestion } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.fechaCorteService.actualizarGestion(
      periodosDto,
      usuarioAuditoria,
      Number(gestion)
    )
    return this.successList(result)
  }

  @ApiOperation({
    summary:
      'Actualiza el estado de los periodos de corte de una gestión de acuerdo a la fecha actual',
  })
  @ApiParam({ name: 'gestion', required: true })
  @Patch('actualizar-estado/:gestion')
  async actualizarEstadoPeriodoCierre(
    @Param() params: ParamsGestionDto,
    @Req() req,
    @Query() query: PaginacionQueryDto
  ) {
    const { gestion } = params
    const usuarioAuditoria = this.getUser(req)
    const tipoAsignacion = query.tipoAsignacion ?? TiposAsignacion.ITEM
    const result = await this.fechaCorteService.actualizarEstadoPeriodoCierre(
      tipoAsignacion,
      Number(gestion),
      query,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
