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
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { JustificacionService } from '../service/justificacion.service'
import {
  ActualizarJustificacionDto,
  CrearTipoJustificacionDto,
} from '../dto/crear-tipo-justificacion.dto'
import { FiltrosJustificacionDto } from '../dto/flitro-justificaciones.dto'

@ApiTags('Justificacion')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('justificacion/tipos-de-justificacion')
export class JustificacionController extends BaseController {
  constructor(private readonly justificacionService: JustificacionService) {
    super()
  }
  @ApiOperation({ summary: 'Listar justificación' })
  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.justificacionService.listar(paginacionQueryDto)
    return this.successListRows(respuesta)
  }

  @ApiOperation({ summary: 'Crear justificación' })
  @Post()
  async crear(@Req() req, @Body() justificacionDto: CrearTipoJustificacionDto) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.justificacionService.crear(
      justificacionDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Actualizar justificación' })
  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() permisoDto: ActualizarJustificacionDto
  ) {
    const { id: idPermiso } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.justificacionService.actualizar(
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
    const result = await this.justificacionService.activar(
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
    const result = await this.justificacionService.inactivar(
      idPermiso,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Get('listar-todos')
  async listarTodos(@Query() filtroJustificaciones: FiltrosJustificacionDto) {
    const respuesta = await this.justificacionService.listarTodos(
      filtroJustificaciones
    )
    return this.successList(respuesta)
  }
}
