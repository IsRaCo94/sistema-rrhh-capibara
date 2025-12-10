import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { ModuloService } from '../service/modulo.service'
import { CrearModuloDto, FiltroModuloDto } from '../dto/crear-modulo.dto'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../guards/casbin.guard'
import { ParamIdDto } from '../../../common/dto/params-id.dto'

@ApiTags('Módulos')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('autorizacion/modulos')
export class ModuloController extends BaseController {
  constructor(private moduloService: ModuloService) {
    super()
  }

  @Get()
  async listar(@Query() paginacionQueryDto: FiltroModuloDto) {
    const result = await this.moduloService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Post()
  async crear(@Body() moduloDto: CrearModuloDto, @Req() req: Request) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.moduloService.crear(moduloDto, usuarioAuditoria)
    return this.successCreate(result)
  }

  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Body() moduloDto: CrearModuloDto,
    @Req() req: Request
  ) {
    const { id } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.moduloService.actualizar(id, moduloDto, usuarioAuditoria)
    return this.successUpdate(result)
  }

  @Delete(':id')
  async eliminar(@Param() params: ParamIdDto) {
    const { id } = params
    const result = await this.moduloService.eliminar(id)
    return this.successDelete(result)
  }

  @Patch(':id/activacion')
  async activar(@Param() params: ParamIdDto, @Req() req: Request) {
    const { id } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.moduloService.activar(id, usuarioAuditoria)
    return this.successUpdate(result)
  }

  @Patch(':id/inactivacion')
  async inactivar(@Param() params: ParamIdDto, @Req() req: Request) {
    const { id } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.moduloService.inactivar(id, usuarioAuditoria)
    return this.successUpdate(result)
  }
}
