import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { BaseController } from '../../../common/base/base-controller'
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AsignacionPuestoService } from '../service/asignacion-puesto.service'
import {
  ActualizarAsignacionPuestoDto,
  ActualizarInterinatoComisionDto,
  CrearActualizarAsignacionPuestoComisionDto,
  CrearActualizarAsignacionPuestoDto,
  CrearActualizarAsignacionPuestoInterinatoDto,
} from '../dto/actualizar-asignacion-puesto.dto'
import { TiposAsignacionFiltro } from '../dto/tiposAsignacion.dto'

@ApiTags('Asignación de Puestos')
@Controller('asignaciones-puestos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class AsignacionPuestoController extends BaseController {
  constructor(private asignacionPuestoService: AsignacionPuestoService) {
    super()
  }

  @ApiOperation({
    summary: 'API para asignar un puesto a un usuario',
  })
  @ApiBody({
    type: CrearActualizarAsignacionPuestoDto,
  })
  @Post()
  async asignarPuestoParaUsuario(
    @Req() req,
    @Body() asignacionPuestoDto: CrearActualizarAsignacionPuestoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionPuestoService.asignarPuestoParaUsuario(
      asignacionPuestoDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @Patch(':id')
  async removerAsignacionPuesto(@Req() req, @Param('id') id: string) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionPuestoService.removerAsignacionPuesto(
      id,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Patch('editar/:id')
  async editarAsignacionPuesto(
    @Req() req,
    @Param('id') id: string,
    @Body()
    asignacionPuestoInterinatoDto: ActualizarAsignacionPuestoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionPuestoService.editarAsignacionPuesto(
      id,
      asignacionPuestoInterinatoDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Patch('editar-fechas/:id')
  async editarAsignacionInterinatoComision(
    @Req() req,
    @Param('id') id: string,
    @Body()
    asignacionPuestoInterinatoDto: ActualizarInterinatoComisionDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.asignacionPuestoService.editarAsignacionInterinatoComision(
        id,
        asignacionPuestoInterinatoDto,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }

  @Delete('/:id')
  async inactivarAsignacionPuesto(@Req() req, @Param('id') id: string) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.asignacionPuestoService.inactivarAsignacionPuestoInterino(
        id,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'API para asignar un puesto de Iterinato a un usuario',
  })
  @ApiBody({
    type: CrearActualizarAsignacionPuestoDto,
  })
  @Post('/interinato')
  async asignarPuestoInterinoParaUsuario(
    @Req() req,
    @Body()
    asignacionPuestoInterinatoDto: CrearActualizarAsignacionPuestoInterinatoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.asignacionPuestoService.asignarPuestoParaInterinato(
        asignacionPuestoInterinatoDto,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'API para asignar un puesto de comision a un usuario',
  })
  @ApiBody({
    type: CrearActualizarAsignacionPuestoComisionDto,
  })
  @Post('/comision')
  async asignarPuestoComisionParaUsuario(
    @Req() req,
    @Body()
    asignacionPuestoComisionDto: CrearActualizarAsignacionPuestoComisionDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.asignacionPuestoService.asignarPuestoParaComision(
      asignacionPuestoComisionDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Get('historico/puesto/:idPuesto')
  async listarAsignacionesPuestoDeUnPuesto(
    @Param('idPuesto') idPuesto: string,
    @Query() tiposAsignacioQuery: TiposAsignacionFiltro
  ) {
    const { tiposAsignacion: TiposAsignacionPuestoAdicional } =
      tiposAsignacioQuery
    const result =
      await this.asignacionPuestoService.listarAsignacionesPuestoDeUnPuesto(
        idPuesto,
        TiposAsignacionPuestoAdicional
      )
    return this.successList(result)
  }
}
