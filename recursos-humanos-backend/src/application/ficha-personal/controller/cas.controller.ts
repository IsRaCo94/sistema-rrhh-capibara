import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import {
  TAMANO_MAX_MB_ADJUNTO,
  CANTIDAD_MAX_ADJUNTOS,
} from '../../../common/constants'
import { pdfFilter } from '../../../common/utils/file-upload.utils'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { CasService } from '../services/cas.service'
import { CrearEditarCasDto, FlujoCasDto } from '../dto/cas.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@ApiBearerAuth('defaultBearerAuth')
@ApiTags('Califacación de años de Servicio - CAS')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('cas')
export class CasController extends BaseController {
  constructor(private casService: CasService) {
    super()
  }

  @Get('ficha-personal/:id')
  async listarPorFichaPersonal(
    @Param() param: ParamIdDto,
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Req() req
  ) {
    const rol = this.getRol(req)
    const usuarioAuditoria = this.getUser(req)
    const { id } = param
    const resultado = await this.casService.listarPorFichaPersonal(
      id,
      paginacionQueryDto,
      usuarioAuditoria,
      rol
    )
    return this.successListRows(resultado)
  }

  @Post('ficha-personal/:id')
  @UseInterceptors(
    FileInterceptor('adjunto', {
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async crear(
    @UploadedFile() adjunto: Express.Multer.File,
    @Param() param: ParamIdDto,
    @Req() req,
    @Body() casDto: CrearEditarCasDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.casService.crear(
      id,
      casDto,
      adjunto,
      usuarioAuditoria,
      rolToken
    )
    return resultado
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('adjunto', {
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: CANTIDAD_MAX_ADJUNTOS(),
      },
    })
  )
  async editar(
    @UploadedFile() adjunto: Express.Multer.File,
    @Param() param: ParamIdDto,
    @Req() req,
    @Body() casDto: CrearEditarCasDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.casService.EditarCas(
      id,
      casDto,
      adjunto,
      usuarioAuditoria,
      rolToken
    )
    return resultado
  }

  @Patch('flujo/:id')
  async flujo(
    @Param() param: ParamIdDto,
    @Req() req,
    @Body() flujoDto: FlujoCasDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.casService.flujoCas(
      flujoDto,
      id,
      usuarioAuditoria,
      rolToken
    )
    return resultado
  }

  @Get('flujo/:id')
  async listarFlujoCas(@Param() param: ParamIdDto) {
    const { id } = param
    const resultado = await this.casService.listarFlujoCas(id)
    return resultado
  }

  @Get('enviados')
  async listarCantidadCasEnviados(@Req() req) {
    const idUsuario = this.getUser(req)
    const resultado = await this.casService.listarCasEnviados(idUsuario)
    return this.successListRows(resultado)
  }
  @Get('observados')
  async listarCasConEstadoEnviadoPorUsuario(@Req() req) {
    const idUsuario = this.getUser(req)
    const resultado = await this.casService.listarCasConEstadoEnviadoPorUsuario(
      idUsuario
    )
    return this.success(resultado)
  }
}
