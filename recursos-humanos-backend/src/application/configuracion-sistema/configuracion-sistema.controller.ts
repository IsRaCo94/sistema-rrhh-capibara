import { BaseController } from '../../common/base/base-controller'
import { Controller, Get, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../core/authorization/guards/casbin.guard'
import { ConfiguracionSistemaService } from './configuracion-sistema.service'
import { ApiTags } from '@nestjs/swagger'
import { ConfiguracionPeriodoHorarioLaboral } from 'src/common/constants'

@ApiTags('Configuración de Sistema')
@Controller('configuracion-sistema')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class ConfiguracionSistemaController extends BaseController {
  constructor(
    private readonly configuracionSistemaService: ConfiguracionSistemaService
  ) {
    super()
  }

  @Get('cantidad-maxima-periodos')
  async obtieneCantidadMaximaPeriodos() {
    const result =
      await this.configuracionSistemaService.obtieneConfiguracionSistema(
        ConfiguracionPeriodoHorarioLaboral.CANTIDAD_PERIODOS_HORARIO
      )
    return this.successListRows(result)
  }
}
