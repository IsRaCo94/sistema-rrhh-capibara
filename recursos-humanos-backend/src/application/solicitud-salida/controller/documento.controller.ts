import {
  Controller,
  Get,
  Req,
  Header,
  Param,
  UseGuards,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import {
  TAMANO_MAX_MB_ADJUNTO,
  CANTIDAD_MAX_ADJUNTOS,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { BaseController } from '../../../common/base/base-controller'
import { OidcAccessToken } from '../../../core/authentication/decorator/oidc-access-token.decorator'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { NotificacionDto } from '../dto/documento.dto'
import { DocumentoService } from '../service/documento.service'
import { FileInterceptor } from '@nestjs/platform-express'
import { pdfFilter } from '../../../common/utils/file-upload.utils'

@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('documentos')
export class DocumentoController extends BaseController {
  constructor(private documentoService: DocumentoService) {
    super()
  }

  @ApiOperation({ summary: 'Obtener documento por nombre' })
  @Get(':nombre')
  @Header('Content-Type', 'application/pdf')
  async obtenerPorPermiso(@Param('nombre') nombre: string) {
    const resultado = await this.documentoService.obtenerPorNombre(
      nombre,
      process.env.STORAGE_NFS_ADJUNTOS_PATH ?? null
    )
    return resultado
  }

  @ApiOperation({ summary: 'Obtener imagen por nombre' })
  @Get('/imagen/:nombre')
  async obtenerImagenPorPermiso(@Param('nombre') nombre: string) {
    const resultado = await this.documentoService.obtenerPorNombre(
      nombre,
      process.env.STORAGE_NFS_ADJUNTOS_PATH ?? null
    )
    return resultado
  }

  @ApiOperation({ summary: 'Obtener documento directorio reporte por nombre' })
  @Get('reporte/:nombre')
  @Header('Content-Type', 'application/pdf')
  async obtenerPorReporte(@Param('nombre') nombre: string) {
    const resultado = await this.documentoService.obtenerPorNombre(
      nombre,
      process.env.STORAGE_NFS_REPORTES_PATH ?? null
    )
    return resultado
  }

  @ApiOperation({ summary: 'Aprobar documento con Ciudadania Digital' })
  @Post('aprobarCD/:nombre')
  async aprobar(
    @Param('nombre') nombre: string,
    @Req() req,
    @OidcAccessToken() token: string
  ) {
    const user = this.getUser(req)

    const resultado = await this.documentoService.aprobarDocumento(
      process.env.STORAGE_NFS_REPORTES_PATH ?? null,
      nombre,
      user,
      token,
      'false'
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Verificar aprobación de documento' })
  @Get('verificar/:nombre')
  async verificar(@Param('nombre') nombre: string) {
    const resultado = await this.documentoService.verificarDocumento(
      process.env.STORAGE_NFS_REPORTES_PATH ?? null,
      nombre
    )
    return this.success(resultado)
  }

  @Post('callback')
  async procesarNotificacionCiudadaniaDigital(
    @Body() notificacion: NotificacionDto
  ) {
    await this.documentoService.procesarNotificacionCiudadaniaDigital(
      notificacion,
      USUARIO_SISTEMA
    )
  }

  @ApiOperation({ summary: 'Verificar firma de documento' })
  @Post('verificar-firma')
  @UseInterceptors(
    FileInterceptor('adjunto', {
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async verificarFirma(
    @Req() req: Request,
    @UploadedFile() adjunto: Express.Multer.File
  ) {
    const idUsuario = this.getUser(req)
    const resultado = await this.documentoService.verificarFirmaDocumento(
      adjunto,
      idUsuario
    )
    return this.success(resultado)
  }
}
