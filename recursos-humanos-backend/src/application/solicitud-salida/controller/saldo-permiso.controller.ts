import {
  Controller,
  Req,
  Param,
  UseGuards,
  Post,
  Body,
  Patch,
} from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { SaldoPermisoService } from '../service/saldo-permisos.service'
import {
  ActualizarSaldoPermisoDto,
  CalculoSistemaDto,
  CrearSaldoPermisoDto,
} from '../dto/crear-saldo-permiso.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'

@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('saldo-permisos')
export class SaldoPermisosController extends BaseController {
  constructor(private saldoPermisoService: SaldoPermisoService) {
    super()
  }

  @ApiOperation({ summary: 'Registrar saldo permisos' })
  @Post('/crear')
  async registrarSaldo(
    @Req() req: Request,
    @Body() saldoDatos: CrearSaldoPermisoDto
  ) {
    const idUsuario = this.getUser(req)
    const resultado = await this.saldoPermisoService.crear(
      saldoDatos,
      idUsuario
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Registrar saldo permisos' })
  @Post('/registrar-calculo')
  async registrarCalculoSistema(
    @Req() req: Request,
    @Body() calculoSistema: CalculoSistemaDto
  ) {
    const idUsuario = this.getUser(req)
    const resultado = await this.saldoPermisoService.registrarCalculoSistema(
      calculoSistema,
      idUsuario
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Actualizar saldo permisos' })
  @Patch(':id')
  async actualizar(
    @Param() params: ParamIdDto,
    @Req() req,
    @Body() saldoDatos: ActualizarSaldoPermisoDto
  ) {
    const { id: idSaldo } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.saldoPermisoService.actualizarSaldo(
      idSaldo,
      saldoDatos,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
