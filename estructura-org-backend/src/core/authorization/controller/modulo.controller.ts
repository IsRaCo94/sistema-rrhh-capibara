import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { BaseController } from '../../../common/base'
import { ModuloService } from '../service/modulo.service'
import { FiltroModuloDto } from '../dto/crear-modulo.dto'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../guards/casbin.guard'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'

@ApiBearerAuth()
@ApiTags('Módulos')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('autorizacion/modulos')
export class ModuloController extends BaseController {
  constructor(private moduloService: ModuloService) {
    super()
  }

  @ApiOperation({ summary: 'API para obtener el listado de módulos' })
  @Get()
  async listar(@Query() paginacionQueryDto: FiltroModuloDto) {
    const result = await this.moduloService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }
}
