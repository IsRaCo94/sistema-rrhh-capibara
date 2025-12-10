import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { EntidadService } from '../service/entidad.service'

@ApiTags('Entidades')
@Controller('entidades')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class EntidadController extends BaseController {
  constructor(private readonly entidadService: EntidadService) {
    super()
  }

  @Get()
  async listarEntidades() {
    const result = await this.entidadService.listarEntidades()
    return this.success(result)
  }

  @Get('sincronizar')
  async sincronizarEntidad(@Req() req: Request) {
    const usuarioAuditoria = this.getUser(req)
    return await this.entidadService.sincronizarEntidad(usuarioAuditoria)
  }
}
