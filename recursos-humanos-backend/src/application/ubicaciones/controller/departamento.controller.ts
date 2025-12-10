import { BaseController } from '../../../common/base/base-controller'
import { DepartamentoService } from '../service/departamento.service'
import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ApiTags } from '@nestjs/swagger'

@ApiTags('Departamentos')
@Controller('departamentos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class DepartamentoController extends BaseController {
  constructor(private readonly departamentoService: DepartamentoService) {
    super()
  }

  @Get()
  async listarDepartamento(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.departamentoService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }
}
