import { BaseController } from '../../../common/base/base-controller'

import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { VacacionesService } from '../service/vaciones.service'
import { CalculoManualVacacionesDto } from '../dto/vacaciones.dto'

@ApiTags('vacaciones')
@Controller('vacaciones')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class VacacionesController extends BaseController {
  constructor(private readonly vacacionServices: VacacionesService) {
    super()
  }

  @ApiOperation({ summary: 'Fecha de cálculo de vacaciones' })
  @Get()
  async calcularManualmente(
    @Req() req: Request,
    @Query() query: CalculoManualVacacionesDto
  ) {
    const usuarioAuditoria = this.getUser(req)

    const { fecha, idUsuario } = query
    const result = await this.vacacionServices.calcularManualmente(
      fecha,
      idUsuario,
      usuarioAuditoria
    )
    return this.success(result)
  }
}
