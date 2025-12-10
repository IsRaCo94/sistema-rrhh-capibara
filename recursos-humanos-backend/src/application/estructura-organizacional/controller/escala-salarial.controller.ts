import { Controller, Get, Param, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { EscalaSalarialService } from '../service/escala-salarial.service'

@ApiTags('Escalas Salariales')
@Controller('escalas-salariales')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class EscalaSalarialController extends BaseController {
  constructor(private readonly escalaSalarialService: EscalaSalarialService) {
    super()
  }

  @ApiOperation({
    summary: 'API para obtener listado de escala salarial por id gestion',
  })
  @Get('/listar-por-gestion/:idGestion')
  async obtenerEscalasSalarialesPorGestion(
    @Param('idGestion') idGestion: string
  ) {
    const resultado =
      await this.escalaSalarialService.obtenerEscalasSalarialesPorGestion(
        idGestion
      )
    return this.successList(resultado)
  }
}
