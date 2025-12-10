import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { HorarioService } from '../service/horario.service'
import { CreateHorarioDto } from '../dto/horario.dto'
import { UpdateHorarioDto } from '../dto/horario.dto'
import { BaseController } from '../../../common/base/base-controller'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { ParamGrupoDto } from '../dto/horario.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'

@ApiTags('Horarios')
@Controller('horarios')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class HorarioController extends BaseController {
  constructor(private horarioService: HorarioService) {
    super()
  }

  @Post()
  async crear(@Req() req, @Body() horarioDto: CreateHorarioDto) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.horarioService.crear(
      horarioDto,
      usuarioAuditoria,
      rolToken
    )
    return this.successCreate(result)
  }

  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.horarioService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('usuario/detalle')
  async obtenerHorarioPorUsuario(@Req() req) {
    const idUsuario = this.getUser(req)
    const result = await this.horarioService.obtenerHorarioPorUsuario(idUsuario)
    return this.successList(result)
  }

  @Get('todos')
  async listarTodos(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.horarioService.listarTodos(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('/:grupo/listado')
  async listarPorGrupo(@Param() params: ParamGrupoDto) {
    const { grupo } = params
    const result = await this.horarioService.listarPorGrupo(grupo)
    return this.successList(result)
  }

  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() horarioDto: UpdateHorarioDto
  ) {
    const { id: idhorario } = params
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.horarioService.actualizarDatos(
      idhorario,
      horarioDto,
      usuarioAuditoria,
      rolToken
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/activacion')
  async activar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idhorario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.horarioService.activar(
      idhorario,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idhorario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.horarioService.inactivar(
      idhorario,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Get('listar')
  async listarActivos() {
    const result = await this.horarioService.listarActivos()
    return this.successListRows(result)
  }

  @Get('obtener-horarios/usuario/:id')
  async obtenerHorarioDeUnUsuarioPorParametro(@Param() params: ParamIdDto) {
    const { id: idUsaurio } = params
    const result = await this.horarioService.obtenerHorarioPorUsuario(idUsaurio)
    return this.successList(result)
  }

  @Get('obtener-horario/:id')
  async obtenerHorarioPorId(@Param() params: ParamIdDto) {
    const { id: idHorario } = params
    const result = await this.horarioService.obtenerHorarioPorId(idHorario)
    return this.successList(result)
  }
}
