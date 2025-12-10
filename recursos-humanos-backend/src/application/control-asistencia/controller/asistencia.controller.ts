import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Req,
  Patch,
  Body,
  Delete,
} from '@nestjs/common'
import { ApiOperation, ApiParam, ApiProperty, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import { AsistenciaService } from '../service/asistencia.service'
import {
  FechaAsistenciaDto,
  ModificarHoarioDeAsistenciaDto,
} from '../dto/asistencia.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { BaseController } from '../../../common/base/base-controller'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { FiltroAsistenciaDto } from '../dto/asistencia.dto'
import { TTL_ASISTENCIA, LIMITE_ASISTENCIA } from '../../../common/constants'
@ApiTags('Asistencias')
@Controller('asistencias')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class AsistenciaController extends BaseController {
  constructor(private asistenciaService: AsistenciaService) {
    super()
  }

  @ApiProperty({
    description: 'Obtiene las fichas de asistencia de todos los usuarios',
  })
  @Throttle({
    default: {
      limit: LIMITE_ASISTENCIA,
      ttl: TTL_ASISTENCIA,
    },
  })
  @Get()
  async listar(@Req() req, @Query() filtroQueryDto: FiltroAsistenciaDto) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result = await this.asistenciaService.listar(
      idUsuario,
      rol,
      filtroQueryDto
    )
    return this.successListRows(result)
  }

  @Get('compensaciones')
  async obtenerTiempoCompensacion(@Req() req) {
    const idUsuario = this.getUser(req)
    const respuesta = await this.asistenciaService.obtenerTiempoCompensacion(
      idUsuario
    )
    return this.success(respuesta)
  }

  @Get('generar')
  async generarFichaAsistencia(@Query() query: FechaAsistenciaDto) {
    const { fecha } = query
    const respuesta =
      await this.asistenciaService.generarFichaAsistenciaPorFecha(fecha)
    return this.successCreate(respuesta)
  }

  @ApiOperation({
    summary:
      'Obtiene el resumen de asistencia de un usuario, faltas, atrasos, permisos, vacaciones y omisiones',
  })
  @ApiParam({
    description: 'id del usuario',
    required: true,
    example: '1',
    name: 'idUsuario',
  })
  @Get('resumen')
  async resumenAsistenciaUsuario(
    @Query() filtroQueryDto: FiltroAsistenciaDto,
    @Req() req: Request
  ) {
    const idUsuarioToken = this.getUser(req)
    const result = await this.asistenciaService.resumenAsistenciaUsuario(
      idUsuarioToken,
      filtroQueryDto
    )
    return this.success(result)
  }

  @Get('resumen-general')
  async resumenAsistencia(
    @Req() req,
    @Query() filtroQueryDto: FiltroAsistenciaDto
  ) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result = await this.asistenciaService.resumenAsistencia(
      idUsuario,
      rol,
      filtroQueryDto
    )
    return this.success(result)
  }

  @Delete(':id')
  async eliminarAsistencia(@Param('id') id: string) {
    const result = await this.asistenciaService.eliminarAsistencia(id)
    return this.successDelete(result)
  }

  @ApiProperty({
    description: 'Obtiene las fichas de asistencia de un usuario',
  })
  @Throttle({
    default: {
      limit: LIMITE_ASISTENCIA,
      ttl: TTL_ASISTENCIA,
    },
  })
  @Get(':id')
  async listarAsistenciaPersonal(
    @Req() req,
    @Param() params: ParamIdDto,
    @Query() filtroQueryDto: FiltroAsistenciaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const idUsuario = params.id
    const result = await this.asistenciaService.listarAsistenciaPersonal(
      idUsuario,
      filtroQueryDto,
      usuarioAuditoria
    )
    return this.successListRows(result)
  }

  @Patch(':id')
  async actualizarHorarioAsistencia(
    @Req() req,
    @Param('id') id: string,
    @Body() actualizarAsistenciaDto: ModificarHoarioDeAsistenciaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asistenciaService.actualizarHorarioAsistencia(
      id,
      actualizarAsistenciaDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
