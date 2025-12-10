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
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { PermisoService } from '../service/permiso.service'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { CrearPermisoDto } from '../dto/crear-tipo-permiso.dto'
import { ActualizarPermisoDto } from '../dto/actualizar-tipo-permiso.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { ParametrosUnidadesDto } from '../dto/parametros-unidades.dto'

@ApiTags('Permisos')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('permisos/tipos-de-permisos')
export class PermisoController extends BaseController {
  constructor(private readonly permisoService: PermisoService) {
    super()
  }
  @ApiOperation({ summary: 'Listar permisos' })
  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.permisoService.listar(paginacionQueryDto)
    return this.successListRows(respuesta)
  }

  @ApiOperation({ summary: 'Listar unidades dependientes' })
  @Get('dependientes')
  async listarUnidadesDescendentes(@Query() idUnidad: ParametrosUnidadesDto) {
    const respuesta = await this.permisoService.listarUnidadesDescendentes(
      idUnidad.id
    )
    return this.successList(respuesta)
  }

  @ApiOperation({ summary: 'Listar unidades ascendentes' })
  @Get('unidades-ascendentes')
  async listarUnidadesAscendentes(@Query() idUnidad: ParametrosUnidadesDto) {
    const respuesta = await this.permisoService.listarUnidadesAscendentes(
      idUnidad.id
    )
    return this.successList(respuesta)
  }

  @ApiOperation({ summary: 'Listar permisos' })
  @Get('activo')
  async listarActivo(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.permisoService.listarActivo(paginacionQueryDto)
    return this.successListRows(respuesta)
  }

  @ApiOperation({
    summary:
      'Listar permisos activos de tipo no omisión para crear solicitud de salida.',
  })
  @Get('solicitud')
  async listarParaSolicitud(@Req() req) {
    const usuarioAuditoria = this.getUser(req)
    const respuesta = await this.permisoService.listarPorTipo(
      usuarioAuditoria,
      false,
      false
    )
    return this.successListRows(respuesta)
  }

  @ApiOperation({
    summary:
      'Listar permisos activos de tipo omisión para crear solicitud de salida.',
  })
  @Get('solicitud-omision')
  async listarParaSolicitudSalidaOmision(@Req() req) {
    const usuarioAuditoria = this.getUser(req)
    const respuesta = await this.permisoService.listarPorTipo(
      usuarioAuditoria,
      true,
      false
    )
    return this.successListRows(respuesta)
  }

  @ApiOperation({
    summary: 'Listar permisos para modificar saldos.',
  })
  @Get('permisos-saldo')
  async listaPermisosSaldo() {
    const respuesta = await this.permisoService.listaPermisosSaldo()
    return this.successList(respuesta)
  }

  @Get('vacacion')
  async obtenerPermisoVacacion() {
    const respuesta = await this.permisoService.obtenerPermisoVacacion()
    return this.success(respuesta)
  }

  @ApiOperation({ summary: 'Crear permiso' })
  @Post()
  async crear(@Req() req, @Body() permisoDto: CrearPermisoDto) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.permisoService.crear(permisoDto, usuarioAuditoria)
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Actualizar permiso' })
  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() permisoDto: ActualizarPermisoDto
  ) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.permisoService.actualizar(
      idPermiso,
      permisoDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Activar estado' })
  @Patch('/:id/activacion')
  async activar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.permisoService.activar(
      idPermiso,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Desactivar estado' })
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.permisoService.inactivar(
      idPermiso,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
