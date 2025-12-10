import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import { BaseController } from '../../../common/base/base-controller'
import { FichaPersonalService } from '../services/ficha-personal.service'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'

@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('ficha-personal')
export class FichaPersonalController extends BaseController {
  constructor(private fichaPersonalService: FichaPersonalService) {
    super()
  }

  @Get(':idPersona')
  async obtenerPorPersona(@Req() req, @Param() param) {
    const { idPersona } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.fichaPersonalService.obtenerPorPersona(
      usuarioAuditoria,
      rolToken,
      idPersona
    )
    return resultado
  }

  @Post()
  async crearFichaPersonal(@Req() req, @Body() body: { idPersona: number }) {
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getUser(req)
    const { idPersona } = body
    await this.fichaPersonalService.validacionSiUnUsuarioQuiereConsutalInfoQueNoLePertenece(
      usuarioAuditoria,
      rolToken,
      String(idPersona)
    )
    const resultado = await this.fichaPersonalService.crear(
      { idPersona: String(idPersona) },
      usuarioAuditoria
    )
    return resultado
  }
}
