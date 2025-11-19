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
} from '@nestjs/common'
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger'
import { BaseController } from 'src/common/base'
import { JwtAuthGuard } from 'src/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from 'src/core/authorization/guards/casbin.guard'
import { GestionService } from '../service'
import { PaginacionQueryDto } from 'src/common/dto/paginacion-query.dto'
import { CrearGestionDto } from '../dto/crear-gestion.dto'
import { GstnsIdDto } from 'src/common/dto/gstns-id.dto'
import { UnidadOrganizacionalService } from '../../unidad-organizacional/service'
import {
  ColorGestionNacionalDto,
  CrearRegionalDto,
} from '../../regionales/dto/crear-regional.dto'
import {
  CrearEscalaSalarialDto,
  FIltrosEscalaSalarialDto,
} from '../../escala-salarial/dto'
import { EscalaSalarialService } from '../../escala-salarial/service'
import { ActualizarEscalaSalarialDto } from '../../escala-salarial/dto'
import {
  ActualizarUnidadOrganizacionalDto,
  CrearUnidadOrganizacionalDto,
} from '../../unidad-organizacional/dto'
import { PuestoService } from '../../puesto/service'
import { CrearPuestoDto } from '../../puesto/dto'
import { ActualizarPuestoDto } from '../../puesto/dto/crear-puesto.dto'
import { RegionalService } from '../../regionales/service'
import { FiltroGestionDto } from '../dto/filtro-gestion.dto'
import { NivelesService } from '../../niveles/service/niveles.service'
import { ActualizarNivelDto, CrearNivelDto } from '../../niveles/dto'
import { FiltrosNivelDto } from '../../niveles/dto/filtro-nivel.dto'
import { ClonarGestionDto } from '../dto'

@ApiTags('Gestiones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('/admin/gestiones')
export class GestionController extends BaseController {
  constructor(
    private gestionServicio: GestionService,
    private unidadOrganizacionalServicio: UnidadOrganizacionalService,
    private escalaSalarialServicio: EscalaSalarialService,
    private puestoServicio: PuestoService,
    private regionalServicio: RegionalService,
    private nivelServicio: NivelesService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'API para listar todas las getiones',
  })
  @Get()
  async listar(@Query() filtroGestionDto: FiltroGestionDto) {
    const resultado = await this.gestionServicio.listar(filtroGestionDto)
    return this.successListRows(resultado)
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
    @Query() filtrosEscalaSalarialDto: FIltrosEscalaSalarialDto
  ) {
    const result = await this.escalaSalarialServicio.obtenerTodasLasEscalas(
      filtrosEscalaSalarialDto,
      id
    )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'API para crear una nueva escala salarial para una gestion',
  })
  @ApiBody({
    type: CrearEscalaSalarialDto,
    description: 'Datos de Escala Salarial',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Post(':id/escalas-salariales')
  async crearEscalaSalarial(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() nuevaEscalaSalarial: CrearEscalaSalarialDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.escalaSalarialServicio.crearEscalaSalarial(
      nuevaEscalaSalarial,
      id,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'API para actualizar una escala salarial de una gestion',
  })
  @ApiBody({
    type: ActualizarEscalaSalarialDto,
    description: 'Escala salarial a Actualizar',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiParam({
    description: 'id de la escala salarial',
    required: true,
    example: '1',
    name: 'idEscalaSalarial',
  })
  @Patch(':id/escalas-salariales/:idEscalaSalarial')
  async actualizarEscalaSalarial(
    @Param('id') id: string,
    @Param('idEscalaSalarial') idEscalaSalarial: string,
    @Req() req: Request,
    @Body() actualizarEscalaSalarial: ActualizarEscalaSalarialDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.escalaSalarialServicio.actualizarEscalaSalarial(
      idEscalaSalarial,
      id,
      actualizarEscalaSalarial,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'API para cambiar el estado de una escala salarial',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiParam({
    description: 'id de la escala salarial',
    required: true,
    example: '1',
    name: 'idEscalaSalarial',
  })
  @Patch(':id/escalas-salariales/:idEscalaSalarial/cambiar-estado')
  async cambiarEstadoEscalaSalarial(
    @Param('id') id: string,
    @Param('idEscalaSalarial') idEscalaSalarial: string,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.escalaSalarialServicio.cambiarEstado(
      idEscalaSalarial,
      id,
      usuarioAuditoria
    )
    return this.successUpdate(result)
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
      await this.unidadOrganizacionalServicio.listarUnidadesEnTablaPorIdGestion(
        id,
        paginacionQueryDto
      )
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'API para crear una nueva unidad organizacional en una gestion',
  })
  @ApiBody({
    type: CrearUnidadOrganizacionalDto,
    description: 'Datos de Unidad Organizacional',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Post(':id/organigrama')
  async crearUnidadOrganizacional(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() nuevaUnidadOrganizacional: CrearUnidadOrganizacionalDto
  ) {
    const usuarioAuditoria = this.getUser(req)

    const result =
      await this.unidadOrganizacionalServicio.crearUnidadOrganizacional(
        nuevaUnidadOrganizacional,
        id,
        usuarioAuditoria
      )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'API para actualizar una unidad organizacional de una gestion',
  })
  @ApiBody({
    type: ActualizarUnidadOrganizacionalDto,
    description: 'Unidad organizacional a Actualizar',
    required: true,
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
  @Patch(':idGestion/organigrama/:idUnidadOrganizacional')
  async actualizarUnidadOrganizacional(
    @Param('idGestion') idGestion: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Req() req: Request,
    @Body() actualizarUnidadOrganizacional: ActualizarUnidadOrganizacionalDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.unidadOrganizacionalServicio.actualizarUnidadOrganizacional(
        idUnidadOrganizacional,
        idGestion,
        actualizarUnidadOrganizacional,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }

  @Patch(':id/organigrama/:idUnidadOrganizacional/cambiar-estado')
  async cambiarEstadoUnidadOrganizacional(
    @Param('id') id: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result =
      await this.unidadOrganizacionalServicio.cambiarEstadoUnidadOrganizacional(
        idUnidadOrganizacional,
        usuarioAuditoria
      )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'API para listar unidades sin relaciones ni filtros',
  })
  @Get(':id/organigrama/unidades')
  async listarUnidades(@Param('id') id: string) {
    const result =
      await this.unidadOrganizacionalServicio.listarUnidadesSinFiltrosPorGestion(
        id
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
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const result = await this.puestoServicio.listar(
      id,
      idUnidadOrganizacional,
      paginacionQueryDto
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'API para crear un nuevo puesto en una unidad' })
  @ApiBody({
    type: CrearPuestoDto,
    description: 'Datos del puesto',
    required: true,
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
  @Post(':id/organigrama/:idUnidadOrganizacional/puestos')
  async crearPuesto(
    @Req() req: Request,
    @Param('id') id: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Body() nuevoPuesto: CrearPuestoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.puestoServicio.crearPuesto(
      nuevoPuesto,
      id,
      idUnidadOrganizacional,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'API para actualizar un puesto en una unidad' })
  @ApiBody({
    type: ActualizarPuestoDto,
    description: 'Puesto a Actualizar',
    required: true,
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
  @Patch(':id/organigrama/:idUnidadOrganizacional/puestos/:idPuesto')
  async actualizarPuesto(
    @Param('id') id: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Param('idPuesto') idPuesto: string,
    @Req() req: Request,
    @Body() actualizarPuesto: ActualizarPuestoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.puestoServicio.actualizarPuesto(
      idPuesto,
      id,
      idUnidadOrganizacional,
      actualizarPuesto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'API para cambiar el estado de un puesto' })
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
  @ApiParam({
    description: 'id del puesto',
    required: true,
    example: '1',
    name: 'idPuesto',
  })
  @Patch(
    ':id/organigrama/:idUnidadOrganizacional/puestos/:idPuesto/cambiar-estado'
  )
  async cambiarEstadoPuesto(
    @Param('id') id: string,
    @Param('idUnidadOrganizacional') idUnidadOrganizacional: string,
    @Param('idPuesto') idPuesto: string,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.puestoServicio.cambiarEstado(
      idPuesto,
      id,
      idUnidadOrganizacional,
      usuarioAuditoria
    )
    return this.successUpdate(result)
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

  @ApiOperation({ summary: 'API para crear una nueva regional' })
  @ApiBody({
    type: CrearRegionalDto,
    description: 'Datos de Regional',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Post(':id/regionales')
  async crearRegional(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() nuevaRegional: CrearRegionalDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.gestionServicio.crearRegional(
      nuevaRegional,
      id,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'API para actualizar una regional' })
  @ApiBody({
    type: CrearRegionalDto,
    description: 'Regional a Actualizar',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiParam({
    description: 'id de la regional',
    required: true,
    example: '1',
    name: 'idRegional',
  })
  @Patch(':id/regionales/:idRegional')
  async actualizarRegional(
    @Param('id') id: string,
    @Param('idRegional') idRegional: string,
    @Req() req: Request,
    @Body() actualizarRegional: CrearRegionalDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.regionalServicio.actualizarRegional(
      idRegional,
      actualizarRegional,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'API para cambiar el estado de una regional' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiParam({
    description: 'id de la regional',
    required: true,
    example: '1',
    name: 'idRegional',
  })
  @Patch(':id/regionales/:idRegional/cambiar-estado')
  async cambiarEstadoRegional(
    @Param('id') id: string,
    @Param('idRegional') idRegional: string,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.regionalServicio.cambiarEstado(
      idRegional,
      id,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'API para listar colores disponibles' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/regionales/colores')
  async listarColoresDisponibles(@Param('id') id: string) {
    const result = await this.regionalServicio.listarColores(id)
    return this.successList(result)
  }

  @ApiOperation({ summary: 'API para crear una nueva gestion' })
  @ApiBody({
    type: CrearGestionDto,
    description: 'Datos de gestion',
    required: true,
  })
  @Post()
  async crear(@Req() req: Request, @Body() gestionDto: CrearGestionDto) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.gestionServicio.crearGestion(
      gestionDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'API para activar solamente una gestion y desactivar las otras',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Patch('/:id/activacion')
  async activar(@Req() req: Request, @Param() regs: GstnsIdDto) {
    const { id: idGestion } = regs
    const usuarioAuditoria = this.getUser(req)
    const result = await this.gestionServicio.activar(
      idGestion,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @Post(':id/clonar')
  async clonar(
    @Param() param: GstnsIdDto,
    @Req() req: Request,
    @Body() clonarGestionDto: ClonarGestionDto
  ) {
    const { id: idGestion } = param
    const usuarioAuditoria = this.getUser(req)

    const result = await this.gestionServicio.clonarGestion(
      idGestion,
      usuarioAuditoria,
      clonarGestionDto
    )

    return this.makeResponse(result, 'Gestión clonada con éxito')
  }

  //api para cambiar de color una gestion de tipo nacional
  @ApiOperation({
    summary: 'API para activar solamente una gestion y desactivar las otras',
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Patch('/:id/cambio-color')
  async cambioColorNacional(
    @Req() req: Request,
    @Param() regs: GstnsIdDto,
    @Body() datos: ColorGestionNacionalDto
  ) {
    const { id: idGestion } = regs
    const usuarioAuditoria = this.getUser(req)
    const result = await this.gestionServicio.cambiarColorGestionNacional(
      idGestion,
      datos,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  //#NIVELES
  @ApiOperation({ summary: 'API para crear un nuevo nivel' })
  @ApiBody({
    type: CrearNivelDto,
    description: 'Datos del nivel',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Post(':id/niveles')
  async crearNivel(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() nuevoNivel: CrearNivelDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.nivelServicio.crearNivel(
      nuevoNivel,
      id,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'API para actualizar un puesto en una unidad' })
  @ApiBody({
    type: ActualizarPuestoDto,
    description: 'Puesto a Actualizar',
    required: true,
  })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'idGestion',
  })
  @ApiParam({
    description: 'id del nivel',
    required: true,
    example: '1',
    name: 'id',
  })
  @Patch(':idGestion/niveles/:id')
  async actualizarNivel(
    @Param('id') id: string,
    @Param('idGestion') idGestion: string,
    @Req() req: Request,
    @Body() actualizarPuesto: ActualizarNivelDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.nivelServicio.actualizarNivel(
      id,
      idGestion,
      actualizarPuesto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'API para listar niveles por gestion' })
  @ApiParam({
    description: 'id de la gestion',
    required: true,
    example: '1',
    name: 'id',
  })
  @Get(':id/niveles')
  async listarNiveles(
    @Param('id') id: string,
    @Query() filtros: FiltrosNivelDto
  ) {
    const result = await this.nivelServicio.listar(id, filtros)
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'API para cambiar el estado de un nivel',
  })
  @ApiParam({
    description: 'id del nivel',
    required: true,
    example: '1',
    name: 'idGestion',
  })
  @ApiParam({
    description: 'id del nivel',
    required: true,
    example: '1',
    name: 'id',
  })
  @Patch(':idGestion/niveles/:id/cambiar-estado')
  async cambiarEstadoNivel(
    @Param('idGestion') idGestion: string,
    @Param('id') id: string,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.nivelServicio.cambiarEstado(
      id,
      idGestion,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
