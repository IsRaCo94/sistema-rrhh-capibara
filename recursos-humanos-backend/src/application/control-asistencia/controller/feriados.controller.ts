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
import { ApiTags } from '@nestjs/swagger'
import { FeriadosService } from '../service/feriados.service'
import {
  ActualizarFeriadoDto,
  CrearFeriadoDto,
  FiltroFeriadosDto,
  VerificarFecha,
} from '../dto/feriados.dto'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { BaseController } from '../../../common/base/base-controller'

@ApiTags('Feriados')
@Controller('feriados')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class FeriadosController extends BaseController {
  constructor(private readonly feriadosService: FeriadosService) {
    super()
  }

  @Post()
  async crearFeriado(@Req() req, @Body() crearFeriadoDto: CrearFeriadoDto) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.feriadosService.crearFeriado(
      crearFeriadoDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @Patch(':id')
  async actualizarFeriado(
    @Req() req,
    @Param('id') id: string,
    @Body() actualizarFeriadoDto: ActualizarFeriadoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.feriadosService.actualizarFeriado(
      id,
      actualizarFeriadoDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Get('departamento')
  async listarFeriadosUsuario(@Req() req: Request) {
    const idUsuario = this.getUser(req)
    const result = await this.feriadosService.obtenerFeriadosPorDepartamento(
      idUsuario
    )
    return this.successListRows(result)
  }

  @Get()
  async listarFeriados(@Query() filtroFeriadosDto: FiltroFeriadosDto) {
    const result = await this.feriadosService.listar(filtroFeriadosDto)
    return this.successListRows(result)
  }

  @Get('verificar-fecha')
  async verificarFeriado(@Body() body: VerificarFecha) {
    const { dia, mes } = body
    return await this.feriadosService.verificarFecha(dia, mes)
  }

  @Get(':id')
  async obtenerFeriadoPorId(@Param('id') id: string) {
    const result = await this.feriadosService.listarPorId(id)
    return this.successList(result)
  }

  @Delete(':id')
  async eliminarFeriado(@Param('id') id: string) {
    const result = await this.feriadosService.eliminarFeriado(id)
    return this.successDelete(result)
  }

  @Get('servicio-externo/sincronizar')
  async sincronizar(@Req() req) {
    const usuarioAuditoria = this.getUser(req)
    return await this.feriadosService.sincronizarFeriadosConServicioExterno(
      usuarioAuditoria
    )
  }

  @Get(':fechaInicio/:fechaFinal/omitir-feriados')
  async omitirFeriadosYFinDeSemana(
    @Req() req,
    @Param('fechaInicio') fechaInicio: string,
    @Param('fechaFinal') fechaFinal: string
  ) {
    const idUsuario = this.getUser(req)
    return this.success(
      await this.feriadosService.omitirFeriadosYFinDeSemana(
        idUsuario,
        fechaInicio,
        fechaFinal
      )
    )
  }
}
