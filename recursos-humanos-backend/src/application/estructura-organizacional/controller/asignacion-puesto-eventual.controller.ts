import { BaseController } from '../../../common/base/base-controller'
import { AsignacionPuestoEventualService } from '../service/asignacion-puesto-eventual.service'
import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { AsignarPuestoEventualDto } from '../dto/asignacion-puesto-eventual.dto'

@Controller('asignaciones-puestos-eventuales')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class AsignacionPuestoEventualController extends BaseController {
  constructor(
    private asignacionPuestoEventualService: AsignacionPuestoEventualService
  ) {
    super()
  }

  @Post()
  async asignarPuestoEventual(
    @Req() req,
    @Body() asignarPuestoEventualDto: AsignarPuestoEventualDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.asignacionPuestoEventualService.asignarPuestoEventual(
        asignarPuestoEventualDto,
        usuarioAuditoria
      )
    return this.successCreate(result)
  }

  @Patch(':id')
  async removerAsignacionPuestoEventual(@Req() req, @Param('id') id: string) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.asignacionPuestoEventualService.removerAsignacionPuestoEventual(
        id,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }
}
