import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { RegistroService } from '../service/registros.service'
import { BaseController } from '../../../common/base/base-controller'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'

@ApiTags('Registros')
@Controller('registros')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class RegistrosController extends BaseController {
  constructor(private registrosService: RegistroService) {
    super()
  }

  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.registrosService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('todos')
  async listarTodos(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.registrosService.listarTodos(paginacionQueryDto)
    return this.successListRows(result)
  }
}
