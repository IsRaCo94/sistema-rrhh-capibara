import { JwtAuthGuard } from './../../../core/authentication/guards/jwt-auth.guard'
import { PaginacionQueryDto } from '../../../../src/common/dto/paginacion-query.dto'
import { ParamIdDto } from '../../../../src/common/dto/params-id.dto'
import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common'
import { MarcacionService } from '../service/marcacion.service'
import { MarcacionRangoFechasDto } from '../dto/marcacion.dto'
import { BaseController } from '../../../common/base/base-controller'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import dotenv from 'dotenv'
import { ApiTags } from '@nestjs/swagger'
import { validarParametrosArray } from '../../../common/lib/validaciones_array'
dotenv.config()

@ApiTags('Marcaciones')
@Controller('marcaciones')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class MarcacionController extends BaseController {
  constructor(private marcacionService: MarcacionService) {
    super()
  }

  @Get('obtener-por-rango-fechas')
  async obtenerMacacionesPorRangoFechas(
    @Req() req: Request,
    @Query() query: MarcacionRangoFechasDto
  ) {
    const { fecha, filtroIdsUsusarios } = query
    const idUsuario = this.getUser(req)
    const result = await this.marcacionService.obtenerAsistencias(
      fecha,
      idUsuario,
      validarParametrosArray(filtroIdsUsusarios),
      true
    )
    return this.successUpdateMarcaciones(
      result?.marcaciones,
      result?.mensaje ?? ''
    )
  }

  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.marcacionService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get(':id')
  async obtenerMarcacionesPorAsistencia(
    @Req() req: Request,
    @Param() params: ParamIdDto
  ) {
    const { id: idAsistencia } = params
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result = await this.marcacionService.obtenerMarcacionesPorAsistencia(
      idAsistencia,
      rol,
      idUsuario
    )
    return this.successList(result)
  }
}
