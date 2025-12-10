import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Request,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { CrearUsuarioDto } from '../dto/crear-usuario.dto'
import { UsuarioService } from '../service/usuario.service'
import { Messages } from '../../../common/constants/response-messages'
import { ParamUuidDto } from '../../../common/dto/params-uuid.dto'
import { ActualizarContrasenaDto } from '../dto/actualizar-contrasena.dto'
import { ActualizarUsuarioRolDto } from '../dto/actualizar-usuario-rol.dto'
import {
  FiltrosUsuarioDto,
  FiltrosUsuarioSancionDto,
} from '../dto/filtros-usuario.dto'
import { CasbinGuard } from '../../authorization/guards/casbin.guard'
import {
  ActivarCuentaDto,
  NuevaContrasenaDto,
  RecuperarCuentaDto,
  ValidarRecuperarCuentaDto,
} from '../dto/recuperar-cuenta.dto'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { AnyFilesInterceptor } from '@nestjs/platform-express'
import { imageFileFilter } from '../../../common/utils/file-upload.utils'
import {
  ArchivosAdjuntos,
  CANTIDAD_MAX_ADJUNTOS,
  TAMANO_MAX_MB_IMAGEN,
} from '../../../common/constants'
import { filtroListarUsuarioReporteAsistencia } from '../dto/filtroUsuarioPuestoReporteAsistencia.dto'

@ApiBearerAuth('defaultBearerAuth')
@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuarioController extends BaseController {
  constructor(private usuarioService: UsuarioService) {
    super()
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get()
  async listar(@Request() req, @Query() paginacionQueryDto: FiltrosUsuarioDto) {
    const result = await this.usuarioService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('perfil')
  async obtenerUsuarioPerfil(@Request() req) {
    const idUsuario = this.getUser(req)
    const result = await this.usuarioService.obtenerUsuarioPerfil(idUsuario)
    return this.success(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('/listar/listar-un-usuario')
  async listarUnUsuario(@Request() req) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.usuarioService.obtenerUsuarioParaFichaPersonal(
      usuarioAuditoria
    )
    return this.success(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar-nombres')
  async listarNombres(@Req() req) {
    const idUsuario = this.getUser(req)
    const rol = this.getRol(req)
    const result = await this.usuarioService.listarUsuariosFuncionarios(
      idUsuario,
      rol
    )
    return this.successListRows(result)
  }
  /*
  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar-todos')
  async listarTodos(@Query() paginacionQueryDto: FiltrosUsuarioDto) {
    const result = await this.usuarioService.listarTodos(paginacionQueryDto)
    return this.successListRows(result)
  }
  */
  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('/usuarios-con-id')
  async listarUsuariosConIdPersonalizado(
    @Query() paginacionQueryDto: FiltrosUsuarioSancionDto
  ) {
    const usuarios = await this.usuarioService.listarUsuariosListaPersonalizado(
      paginacionQueryDto
    )
    return this.success(usuarios)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('/cuenta/perfil')
  async obtenerPerfil(@Request() req) {
    const user = req.user
    const result = await this.usuarioService.buscarUsuarioPerfil(
      user.id,
      user.idRol
    )
    return this.success(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Post()
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: imageFileFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_IMAGEN().MAX_MB_CADA_IMAGEN * 1024 * 1024,
        files: ArchivosAdjuntos.CANTIDAD_IMAGENES_DEFECTO,
      },
    })
  )
  async crear(
    @UploadedFiles() fotografia: Array<Express.Multer.File>,
    @Req() req,
    @Body() usuarioDto: CrearUsuarioDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.usuarioService.crearUsuario(
      usuarioDto,
      fotografia[0],
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Post('recuperar')
  async recuperarCuenta(
    @Req() req,
    @Body() recuperarCuentaDto: RecuperarCuentaDto
  ) {
    const result = await this.usuarioService.recuperarCuenta(recuperarCuentaDto)
    return this.successList(result, Messages.SUBJECT_EMAIL_ACCOUNT_RECOVERY)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Post('validar-recuperar')
  async validarRecuperarCuenta(
    @Req() req,
    @Body() validarRecuperarCuentaDto: ValidarRecuperarCuentaDto
  ) {
    const result = await this.usuarioService.validarRecuperar(
      validarRecuperarCuentaDto
    )
    return this.success(result, Messages.SUCCESS_DEFAULT)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/cuenta/activacion')
  async activarCuenta(@Req() req, @Body() activarCuentaDto: ActivarCuentaDto) {
    const result = await this.usuarioService.activarCuenta(
      activarCuentaDto.codigo
    )
    return this.successUpdate(result, Messages.ACCOUNT_ACTIVED_SUCCESSFULLY)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/cuenta/nueva-contrasena')
  async nuevaContrasena(
    @Req() req,
    @Body() nuevaContrasenaDto: NuevaContrasenaDto
  ) {
    const result = await this.usuarioService.nuevaContrasenaTransaccion(
      nuevaContrasenaDto
    )
    return this.success(result, Messages.SUCCESS_DEFAULT)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/activacion')
  async activar(
    @Req() req,
    @Param() params: ParamIdDto,
    @Body() body: { configuracionAplicacion: string }
  ) {
    const configApp = body.configuracionAplicacion

    const { id: idUsuario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.usuarioService.activar(
      idUsuario,
      usuarioAuditoria,
      configApp
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req, @Param() params: ParamIdDto) {
    const { id: idUsuario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.usuarioService.inactivar(
      idUsuario,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/cuenta/contrasena')
  async actualizarContrasena(
    @Req() req,
    @Body() body: ActualizarContrasenaDto
  ) {
    const idUsuario = this.getUser(req)
    const { contrasenaActual, contrasenaNueva } = body
    const result = await this.usuarioService.actualizarContrasena(
      idUsuario,
      contrasenaActual,
      contrasenaNueva
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/restauracion')
  async restaurarContrasena(@Req() req, @Param() params: ParamIdDto) {
    const usuarioAuditoria = this.getUser(req)
    const { id: idUsuario } = params
    const result = await this.usuarioService.restaurarContrasena(
      idUsuario,
      usuarioAuditoria
    )
    return this.successUpdate(result, Messages.SUCCESS_RESTART_PASSWORD)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/reenviar')
  async reenviarCorreoActivacion(@Req() req, @Param() params: ParamIdDto) {
    const usuarioAuditoria = this.getUser(req)
    const { id: idUsuario } = params
    const result = await this.usuarioService.reenviarCorreoActivacion(
      idUsuario,
      usuarioAuditoria
    )
    return this.successUpdate(result, Messages.SUCCESS_RESEND_MAIL_ACTIVATION)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('obtener-usuario/:id')
  async obtenerUsuario(@Req() req, @Param() paramIdDto: ParamIdDto) {
    this.getUser(req)
    const { id: idUsuario } = paramIdDto
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)

    const result = await this.usuarioService.bucarUsuarioPersonsPorId(
      usuarioAuditoria,
      rolToken,
      idUsuario
    )
    return this.success(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch(':id')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: imageFileFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_IMAGEN().MAX_MB_CADA_IMAGEN * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async actualizarDatos(
    @UploadedFiles() fotografia: Array<Express.Multer.File>,
    @Req() req,
    @Param() params: ParamIdDto,
    @Body() usuarioDto: ActualizarUsuarioRolDto
  ) {
    const { id: idUsuario } = params
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const result = await this.usuarioService.actualizarDatos(
      idUsuario,
      usuarioDto,
      usuarioAuditoria,
      rolToken,
      fotografia[0]
    )
    return this.successUpdate(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('cuenta/desbloqueo')
  async desbloquearCuenta(@Query() query: ParamUuidDto) {
    const { id: idDesbloqueo } = query
    const result = await this.usuarioService.desbloquearCuenta(idDesbloqueo)
    return this.successUpdate(result, Messages.SUCCESS_ACCOUNT_UNLOCK)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar-para-permisos')
  async obtenerFlujoAprobacion_v0(@Req() req) {
    const idUsuario = this.getUser(req)
    const result = await this.usuarioService.obtenerFlujoAprobacion(idUsuario)
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('permiso-especial-para')
  async obtenerDestinatariosPara() {
    const result = await this.usuarioService.obtenerDestinatariosPara()
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('flujo-aprobacion/omisiones')
  async obtenerFlujoAprobacionOmision(@Req() req) {
    const idUsuario = this.getUser(req)
    const result = await this.usuarioService.obtenerFlujoAprobacionOmision(
      idUsuario
    )
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar-consultores')
  async listarConsultores() {
    const result = await this.usuarioService.listarEscalaSalarialConsultor()
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar/sin-puesto')
  async listarUsuariosSinPuesto() {
    const result = await this.usuarioService.obtenerUsuariosSinPuesto()
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar/con-puesto')
  async listarUsuariosConPuesto(
    @Query() filtroUsuario: filtroListarUsuarioReporteAsistencia
  ) {
    const result = await this.usuarioService.obtenerUsuariosConPuesto(
      filtroUsuario
    )
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('listar/con-puesto-item')
  async listarUsuariosConPuestoItem() {
    const result = await this.usuarioService.obtenerUsuariosConPuestoItem()
    return this.successList(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Get('obtener-archivo/:id')
  async obtenerImagenBase64(@Param() paramIdDto: ParamIdDto) {
    const { id: idUsuario } = paramIdDto
    const result = await this.usuarioService.obtenerImagenBase64(idUsuario)
    return this.success(result)
  }

  @UseGuards(JwtAuthGuard, CasbinGuard)
  @Patch('/:id/activar-nuevo')
  async activarNuevo(@Req() req, @Param() params: ParamIdDto) {
    const { id: idUsuario } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.usuarioService.activarNuevo(
      idUsuario,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }
}
