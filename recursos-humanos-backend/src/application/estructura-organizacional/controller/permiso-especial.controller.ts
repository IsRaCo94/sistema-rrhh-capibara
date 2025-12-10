import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { PermisoEspecialService } from '../service/permiso-especial.service'
import { PermisoEspecialDto } from '../dto/permiso-especial.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@Controller('permiso-especial')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class PermisoEspecialController extends BaseController {
  constructor(private srvPermisoEspecial: PermisoEspecialService) {
    super()
  }

  @Get()
  async listar(
    @Query('id') idUnidadOrg: string,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const datos = await this.srvPermisoEspecial.listar(
      idUnidadOrg,
      paginacionQueryDto
    )
    return this.successListRows([datos.filas, datos.total])
  }

  @Get('usuario')
  async getPermisoUsuario(@Req() req: Request) {
    const usuarioAuditoria = this.getUser(req)
    const data = await this.srvPermisoEspecial.getPermisoUsuario(
      usuarioAuditoria
    )
    return this.success(data)
  }

  @Post()
  async agregar(@Req() req: Request, @Body() data: PermisoEspecialDto) {
    const usuarioAuditoria = this.getUser(req)
    const add = await this.srvPermisoEspecial.add(data, usuarioAuditoria)
    return this.successCreate(add)
  }

  @Put()
  async actualizar(@Req() req: Request, @Body() data: PermisoEspecialDto) {
    const usuarioAuditoria = this.getUser(req)
    const add = await this.srvPermisoEspecial.update(data, usuarioAuditoria)
    return this.successCreate(add)
  }

  @Delete(':id')
  async eliminar(@Req() req: Request, @Param('id') id: string) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.srvPermisoEspecial.eliminar(id, usuarioAuditoria)
    return this.successDelete(result)
  }
}
