import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { PeriodosService } from '../service/periodo.service'
import { BaseController } from '../../../common/base/base-controller'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { ParamGrupoDto } from '../dto/periodos.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'

@ApiTags('Periodos')
@Controller('periodos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class PeriodoController extends BaseController {
  constructor(private periodosService: PeriodosService) {
    super()
  }
  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.periodosService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }
  @Get('todos')
  async listarTodos(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.periodosService.listarTodos(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('/:grupo/listado')
  async listarPorGrupo(@Param() params: ParamGrupoDto) {
    const { grupo } = params
    const result = await this.periodosService.listarPorGrupo(grupo)
    return this.successList(result)
  }
}
