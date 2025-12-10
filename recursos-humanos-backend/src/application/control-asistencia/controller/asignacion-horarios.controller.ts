import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'

import { AsignacionHorariosService } from '../service/asignacion-horarios.service'
import { CreateAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { UpdateAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { BaseController } from '../../../common/base/base-controller'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { ParamGrupoDto } from '../dto/horario.dto'
import { EstadoDesigHoraDto } from '../dto/asignaciones-horarios.dto'
import { ApiTags } from '@nestjs/swagger'
import { FiltrosHorarioDto } from '../dto/filtro-asignacion-horarios'
import { DateService } from '../../../common/lib/date.service'

@ApiTags('Asignación de Horarios')
@Controller('asignacion-horarios')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class AsignacionHorariosController extends BaseController {
  constructor(
    private readonly asignacionHorarioService: AsignacionHorariosService
  ) {
    super()
  }

  @Post()
  async crear(
    @Req() req,
    @Body() asignacionHorarioDto: CreateAsignacionHorarioDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionHorarioService.crear(
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @Post('organizacion')
  async crearConOrganizacion(
    @Req() req,
    @Body() asignacionHorarioDto: CreateAsignacionHorarioDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionHorarioService.crearConOrganizacion(
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @Post('todo')
  async crearTodo(
    @Req() req,
    @Body() asignacionHorarioDto: CreateAsignacionHorarioDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionHorarioService.crearTodo(
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @Get()
  async listar(@Query() paginacionQueryDto: FiltrosHorarioDto) {
    const result =
      await this.asignacionHorarioService.listarAsignacionesHorario(
        paginacionQueryDto
      )
    return this.successListRows(result)
  }

  @Get('usuario-organizacion')
  async usuarioOrganizacion() {
    const resultado = await this.asignacionHorarioService.usuarioOrganizacion()

    return this.success(resultado)
  }

  @Get('usuarios-sin-horario')
  async usuarioSinHorario() {
    const resultado =
      await this.asignacionHorarioService.obtenerUsuariosSinHorario()

    return this.success(resultado)
  }

  @Get('no-asignados')
  async obtenerUsuariosSinHorarioAsignados() {
    const fecha = DateService.obtenerFechaActualYYYYMMDD()
    const obtenerUsuariosSinHorarioAsignados =
      await this.asignacionHorarioService.obtenerUsuariosSinHorarioAsignado(
        fecha
      )
    return this.successList(obtenerUsuariosSinHorarioAsignados)
  }

  @Get('/:grupo/listado')
  async listarPorGrupo(@Param() params: ParamGrupoDto) {
    const { grupo } = params
    const result = await this.asignacionHorarioService.listarPorGrupo(grupo)
    return this.successList(result)
  }

  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() asignacionHorarioDto: UpdateAsignacionHorarioDto
  ) {
    const { id: idAsignacionHorario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionHorarioService.actualizarDatos(
      idAsignacionHorario,
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Post('inactivacion')
  async inactivarMasivo(@Req() req, @Body() body: EstadoDesigHoraDto) {
    const { marcadoTodo, seleccionados, excluidos, filtro } = body
    const usuarioAuditoria = this.getUser(req)
    let result
    if (marcadoTodo) {
      result = await this.asignacionHorarioService.inactivarTodos(
        excluidos,
        usuarioAuditoria,
        filtro
      )
    } else {
      result = await this.asignacionHorarioService.inactivarMultiple(
        seleccionados,
        usuarioAuditoria
      )
    }

    return this.successUpdate(result)
  }

  @Post('activacion')
  async activarMasivo(@Req() req, @Body() body: EstadoDesigHoraDto) {
    const { marcadoTodo, seleccionados, excluidos, filtro } = body
    const usuarioAuditoria = this.getUser(req)
    let result
    if (marcadoTodo) {
      result = await this.asignacionHorarioService.activarTodos(
        excluidos,
        usuarioAuditoria,
        filtro
      )
    } else {
      result = await this.asignacionHorarioService.activarMultiple(
        seleccionados,
        usuarioAuditoria
      )
    }

    return this.successUpdate(result)
  }

  @Patch('/:id/activacion')
  async activar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idRol } = params
    const usuarioAuditoria = this.getUser(req)

    const result = await this.asignacionHorarioService.activar(
      idRol,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Patch('/:id/inactivacion')
  async inactivar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idRol } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionHorarioService.inactivar(
      idRol,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
