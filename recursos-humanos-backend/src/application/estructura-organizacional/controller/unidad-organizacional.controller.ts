import { Controller, Get, Param, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { UnidadOrganizacionalService } from '../service/unidad-organizacional.service'

@ApiTags('Unidades Organizacionales')
@Controller('unidades-organizacionales')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class UnidadOrganizacionalController extends BaseController {
  constructor(
    private unidadOrganizacionalServicio: UnidadOrganizacionalService
  ) {
    super()
  }

  @ApiOperation({
    summary:
      'API para obtener una Unidad Organizacional con puestos y puestos eventuales que cuentan con asignaciones activas',
  })
  @ApiParam({
    description: 'id de la unidad organizacional',
    required: true,
    name: 'id',
  })
  @Get(':id')
  async obtenerUnidadOrganizacionalConPuestos(@Param('id') id: string) {
    const resultado =
      await this.unidadOrganizacionalServicio.obtenerUnidadOrganizacionalConPuestos(
        id
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'API para obtener unidades Organizacionales activas',
  })
  @Get('/listar-por-gestion/:idGestion')
  async obtenerUnidadesOrganizacionalesActivas(
    @Param('idGestion') idGestion: string
  ) {
    const resultado =
      await this.unidadOrganizacionalServicio.obtenerUnidadesOrganizacionesActivasPorGestion(
        idGestion
      )
    return this.successList(resultado)
  }
}
