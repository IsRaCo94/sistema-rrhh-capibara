import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  Delete,
} from '@nestjs/common'
import { BaseController } from '../../../common/base/base-controller'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { BiometricoService } from '../services/biometrico.service'
import { CrearBiometricoDto } from '../dto/crear-biometrico.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { ActualizarBiometricoDto } from '../dto/actualizar-biometrico.dto'
import { ApiTags } from '@nestjs/swagger'
import { ActualizarUsuarioContraseniaDto } from '../dto/actualizar-credenciales.dto'
import { ObtenerListaBiometricoFiltro } from '../dto/obtener-lista-biometricos.dto'
import { HuellaPorUsuarioDto } from '../dto/solicitar-huella.dto'
import { Messages } from '../../../common/constants/response-messages'

@ApiTags('Biométricos')
@Controller('biometricos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class BiometricosController extends BaseController {
  constructor(private biometricoService: BiometricoService) {
    super()
  }

  @Post()
  async crear(
    @Req() req: Request,
    @Body() crearBiometricoDto: CrearBiometricoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    await this.biometricoService.crear(crearBiometricoDto, usuarioAuditoria)
    return this.success(Messages.SUCCESS_DEFAULT)
  }

  @Get()
  async listar(@Query() paginacionQueryDto: ObtenerListaBiometricoFiltro) {
    const result = await this.biometricoService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Post('sincronizar')
  async sincronizarUsuarios(
    @Req() req: Request,
    @Body() datosIdSeleccionados: string[]
  ) {
    const idUsuario = this.getUser(req)
    const result = await this.biometricoService.sicronizarUsuarioBiometrico(
      idUsuario,
      datosIdSeleccionados
    )
    return this.success(result)
  }

  @Post('sincronizar-usuario')
  async sincronizarHuellaPorUsuario(
    @Req() req: Request,
    @Body() data: HuellaPorUsuarioDto
  ) {
    const idUsuario = this.getUser(req)
    const result = await this.biometricoService.sincronizarHuellaPorUsuario(
      data,
      idUsuario
    )
    return this.success(result)
  }

  @Get('usuarios')
  async listarUsuariosActivosEnBiometricos(
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result =
      await this.biometricoService.listarUsuariosActivosEnBiometricos(
        paginacionQueryDto
      )
    return this.successListRows(result)
  }

  @Get('usuarios-registro-pendiente')
  async usuariosParaRegistrarEnBiometricos() {
    const resultado =
      await this.biometricoService.usuariosParaRegistrarEnBiometricos()
    return this.successListRows(resultado)
  }

  @Patch('credenciales')
  async reestablecerContrasenia(
    @Req() req: Request,
    @Body() actualizarCredencialesDto: ActualizarUsuarioContraseniaDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.biometricoService.actualizarContrasena(
      actualizarCredencialesDto,
      usuarioAuditoria,
      rolToken
    )
    return this.successUpdate(result)
  }

  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() actualizarBiometricoDto: ActualizarBiometricoDto
  ) {
    const { id: idParametro } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.biometricoService.actualizar(
      idParametro,
      actualizarBiometricoDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Patch(':id/inactivacion')
  async inactivarBiometrico(@Param() param: ParamIdDto, @Req() req) {
    const { id } = param
    const idUsuarioAuditoria = this.getUser(req)
    const result = await this.biometricoService.inactivarBiometrico(
      id,
      idUsuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Patch(':id/activacion')
  async activarBiometrico(@Param() param: ParamIdDto, @Req() req: Request) {
    const { id } = param
    const idUsuarioAuditoria = this.getUser(req)
    const result = await this.biometricoService.activarBiometrico(
      id,
      idUsuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Delete('/:id')
  async eliminarBiometrico(@Param('id') id: string, @Req() req: Request) {
    await this.biometricoService.eliminarBiometrico(id, this.getUser(req))
    return this.success(Messages.SUCCESS_DEFAULT)
  }
}
