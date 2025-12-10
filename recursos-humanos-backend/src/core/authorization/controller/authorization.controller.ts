import { Body, Controller, Delete, Get, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { BaseController } from '../../../common/base/base-controller'
import { AuthorizationService } from './authorization.service'
import { CasbinGuard } from '../guards/casbin.guard'
import { FiltrosPoliticasDto } from '../dto/filtros-politicas.dto'

@ApiTags('Autorización')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('autorizacion')
export class AuthorizationController extends BaseController {
  constructor(private authorizationService: AuthorizationService) {
    super()
  }

  @Get('/politicas')
  async listarPoliticas(@Query() paginacionQueryDto: FiltrosPoliticasDto) {
    const result = await this.authorizationService.listarPoliticas(
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @Get('/permisos')
  async obtenerRoles() {
    const result = await this.authorizationService.obtenerRoles()
    return this.successList(result)
  }

  @Post('/politicas')
  async crearPolitica(@Body() politica: any) {
    const result = await this.authorizationService.crearPolitica(politica)
    return this.successCreate(result)
  }

  @Patch('/politicas')
  async actualizarPolitica(@Body() body: { politica: any; politicaNueva: any }) {
    const { politica, politicaNueva } = body
    await this.authorizationService.actualizarPolitica(politica, politicaNueva)
    return this.successUpdate(politicaNueva)
  }

  @Delete('/politicas')
  async eliminarPolitica(@Body() politica: any) {
    const result = await this.authorizationService.eliminarPolitica(politica)
    return this.successDelete(result)
  }
}
