import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base'
import { SincronizacionService } from '../service/sincronizacion.service'
import { JwtAuthGuard } from 'src/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from 'src/core/authorization/guards/casbin.guard'

@ApiTags('Sincronizacion')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('sincronizacion')
export class SincronizacionController extends BaseController {
  constructor(private sincronizacionServicio: SincronizacionService) {
    super()
  }

  @ApiOperation({
    summary:
      'API para obtener el listado de gestiones con organigrama, escala salarial y puesto',
  })
  @Get('gestion')
  async listarTodo() {
    const result = await this.sincronizacionServicio.listarActiva()
    return this.successList(result)
  }

  @ApiOperation({
    summary:
      'API para obtener la version actual de gestiones , organigrama, escala salarial y puesto',
  })
  @Get('version-gestion')
  async obtenerVersionGestion() {
    const result = await this.sincronizacionServicio.obtnerVersionGestion()
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'API para obtener la entidad activa',
  })
  @Get('entidad')
  async obtenerEntidad() {
    const result = await this.sincronizacionServicio.obtenerEntidad()
    return this.success(result)
  }
}
