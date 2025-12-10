import { Controller, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { PuestoService } from '../service/puesto.service'

@ApiTags('Puestos')
@Controller('puestos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class PuestosController extends BaseController {
  constructor(private puestoService: PuestoService) {
    super()
  }
}
