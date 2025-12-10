import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { GestionService } from '../service/gestion.service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { UnidadOrganizacionalService } from '../service/unidad-organizacional.service'
import { PuestoService } from '../service/puesto.service'
import { RegionalService } from '../service/regional.service'
import { Messages } from '../../../common/constants/response-messages'
import { PuestoEventualService } from '../service/puesto-eventual.service'
import { CrearPuestoEventualDto } from '../dto/puesto-eventual.dto'
import { FiltrosNivelDto } from '../dto/filtro-nivel.dto'
import { NivelesService } from '../service/niveles.service'
import { FiltroPuestoVistaOrganigrama } from '../dto/filtro-puesto.dto'
import { FiltrosPuestoDto } from '../dto/filtro-puesto.dto'

@ApiTags('Gestiones')
@ApiBearerAuth('defaultBearerAuth')
@Controller('gestiones')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class GestionController extends BaseController {
  constructor(
    private gestionServicio: GestionService,
    private unidadOrganizacionalServicio: UnidadOrganizacionalService,
    private puestoServicio: PuestoService,
    private regionalServicio: RegionalService,
    private puestoEventualServicio: PuestoEventualService,
    private nivelServicio: NivelesService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'API para obtener el listado de Gestiones',
  })
  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.gestionServicio.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para listar escalas salariales por gestion' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/escalas-salariales')
  async listarEscalasSalariales(
    @Param('id') id: string,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result = await this.gestionServicio.listarEscalasSalarialPorGestion(
      paginacionQueryDto,
      id
    )
    return this.successListRows(result)
  }

  @Get(':id/niveles')
  async listarNiveles(
    @Param('id') id: string,
    @Query() filtros: FiltrosNivelDto
  ) {
    const result = await this.nivelServicio.listar(id, filtros)
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para listar unidades en tabla' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/organigrama')
  async listarUnidadesOrganizacionales(
    @Param('id') id: string,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result =
      await this.unidadOrganizacionalServicio.listarUnidadesOrganizacionalesEnTablaPorIdGestion(
        id,
        paginacionQueryDto
      )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para listar organigramas vista por gestion' })
  @Get(':id/organigrama/vista')
  async listarOrganigramasVista(@Param('id') id: string) {
    const result =
      await this.unidadOrganizacionalServicio.listarOrganigramaConPuestos(id)
    return this.successList(result)
  }

  @ApiOperation({ summary: 'API para listar organigramas vista por gestion' })
  @Get(':id/unidades-areas')
  async listarUnidadesAreas(@Param('id') id: string) {
    const result = await this.unidadOrganizacionalServicio.listarUnidadesAreas(
      id
    )
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'API para listar puestos por unidad organizacional',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiParam({
    description: 'id de la unidad organizacional',
    required: true,
    example: '1',
    name: 'idUnidadOrganizacional',
  })
  @Get(':id/organigrama/:idUnidadOrganizacional/puestos')
  async listarPuestos(
    @Param('id') id: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Query() paginacionQueryDto: FiltrosPuestoDto
  ) {
    if (idUnidadOrganizacional === 'undefined')
      return this.success('id unidad organizacional undefined')

    const result = await this.puestoServicio.listar(
      id,
      idUnidadOrganizacional,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para listar regionales por gestion' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/regionales')
  async listarRegionales(
    @Param('id') id: string,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result = await this.regionalServicio.listar(id, paginacionQueryDto)
    return this.successListRows(result)
  }

  @ApiOperation({
    summary:
      'API para listar puestos eventuales con sus asignaciones por gestion',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/personal-eventual')
  async listarPersonalEventual(
    @Param('id') id: string,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result = await this.puestoEventualServicio.listarPorIdGestion(
      id,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'API para crear un puesto eventual en una gestion',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiBody({
    type: CrearPuestoEventualDto,
  })
  @Post(':id/personal-eventual')
  async crearPersonalEventual(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() puestoEventual: CrearPuestoEventualDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.puestoEventualServicio.crearPuestoEventual(
      id,
      puestoEventual,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'API para listar unidades sin relaciones ni filtros',
  })
  @Get(':id/organigrama/unidades')
  async listarUnidades(@Param('id') id: string) {
    const result =
      await this.unidadOrganizacionalServicio.listarSoloUnidadesOrganizacionesPorIdGestion(
        id
      )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'API para obtener la gestion actual',
  })
  @Get('unidades-organizacionales')
  async listarUnidadesGestionActiva(
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result = await this.unidadOrganizacionalServicio.listar(
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @Get('unidades-organizacionales-activas')
  async listarUnidadesActiva() {
    const result =
      await this.unidadOrganizacionalServicio.listarUnidadesActiva()
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para sincronizar con el sistema Wara' })
  @Post('sincronizar-wara')
  async sincronizarWara(@Req() req: Request) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.gestionServicio.sincronizarGestion(
      usuarioAuditoria
    )
    return this.success(result, Messages.SYNC_SUCCESS)
  }

  @ApiOperation({
    summary: 'API para obtener la version del organigrama del sistema Wara',
  })
  @Post('version-wara')
  async sincronizarWaras() {
    const result = await this.gestionServicio.obtenerVersionGestion()
    return result
  }

  @ApiOperation({
    summary: 'API para obtener el listado de puestos por filtro',
  })
  @Get(':id/organigrama/puestos/filtro')
  async listarPuestosPorFiltro(
    @Param('id') id: string,
    @Query() filtroQueryDto: FiltroPuestoVistaOrganigrama
  ) {
    const result = await this.puestoServicio.listarPorFiltroVistaOrganigrama(
      id,
      filtroQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary:
      'API para obtener el listado de gestiones y version especificamente para filtro de reporte estructura organizacional',
  })
  @Get('listar/gestiones-version')
  async ListarGestionesReporteEstructuraOrganizacional() {
    const result = await this.gestionServicio.listarGestionVersion()
    return this.successList(result)
  }
}
