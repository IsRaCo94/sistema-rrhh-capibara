import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { BiometricoService } from '../services/biometrico.service'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import {
  UsuarioBiometricoHuellaDto,
  UsuarioDto,
  UsuarioHuellaDto,
} from '../dto/solicitar-huella.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { FiltrosBiometricosUsuarioDto } from '../dto/filtros-biometricos-usuario.dto'
import { ObtenerListaBiometricoFiltro } from '../dto/obtener-lista-biometricos.dto'

@ApiTags('Biométricos AGETIC')
@Controller('biometricos-agetic')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class BiometricoAgeticController extends BaseController {
  constructor(private biometricoService: BiometricoService) {
    super()
  }

  @Get('biometricos-usuario')
  async listaBiometricosUsuario(
    @Query() parametros: FiltrosBiometricosUsuarioDto
  ) {
    const result = await this.biometricoService.obtenerBiometricosUsuarios(
      parametros
    )
    return this.successListRows(result)
  }

  @Get()
  async listarBiometricos(
    @Query() paginacionQueryDto: ObtenerListaBiometricoFiltro
  ) {
    const result = await this.biometricoService.listarBiometricos(
      paginacionQueryDto
    )
    return this.successList(result)
  }

  @Get('online')
  async biometricosEnLinea(@Query() parametros: ParamIdDto) {
    const result = await this.biometricoService.verificarConexionBiometrico(
      parametros.id
    )
    return this.success(result)
  }

  @Put()
  async estadoHuellaUsuarioBiometrico(@Req() req: Request) {
    const id = this.getUser(req)
    const result =
      await this.biometricoService.obtenerEstadosActivosHuellaUsuarioBiometrico(
        id
      )
    return this.success(result)
  }

  @Post()
  async solicitarHuellaParaRegistro(
    @Req() req: Request,
    @Body() usuarioDto: UsuarioDto
  ) {
    const idUsuario = this.getUser(req)
    const result = await this.biometricoService.solicitarHuellaParaRegistro(
      usuarioDto,
      idUsuario
    )
    return this.successCreate(result)
  }

  @Delete('huella')
  async borrarUnRegistroBiometrico(
    @Req() req: Request,
    @Body() usuarioBiometricosDto: UsuarioBiometricoHuellaDto
  ) {
    const result = await this.biometricoService.borrarHuellaBiometricos(
      usuarioBiometricosDto
    )
    return this.successDelete(result)
  }

  @Delete('usuario-huella')
  async borrarHuellaYUsuario(
    @Req() req: Request,
    @Body() usuarioHuellaDto: UsuarioHuellaDto
  ) {
    const { idUsuarioHuella } = usuarioHuellaDto
    const idUsuarioAuditoria = this.getUser(req)
    const result = await this.biometricoService.borrarHuellaYUsuario(
      idUsuarioHuella,
      idUsuarioAuditoria
    )
    return this.successDelete(result)
  }
}
