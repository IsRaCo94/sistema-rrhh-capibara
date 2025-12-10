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
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { BaseController } from '../../../common/base/base-controller'
import {
  TAMANO_MAX_MB_ADJUNTO,
  CANTIDAD_MAX_ADJUNTOS,
  TipoEstudioAcademico,
} from '../../../common/constants'
import { pdfFilter } from '../../../common/utils/file-upload.utils'
import { CrearEditarEstudioAcademicoDto } from '../dto/estudios-academicos.dto'
import { EstudiosAcademicosService } from '../services/estudios-academicos.service'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@ApiBearerAuth('defaultBearerAuth')
@ApiTags('Estudios Academicos')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('estudios-academicos')
export class EstudiosAcademicosController extends BaseController {
  constructor(private estudiosAcademicosService: EstudiosAcademicosService) {
    super()
  }

  @Get('ficha-personal/academico/:id')
  async listarPorFichaPersonalAcademicos(
    @Req() req,
    @Param() param: ParamIdDto,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.estudiosAcademicosService.listarPorFichaPersonal(
        id,
        paginacionQueryDto,
        TipoEstudioAcademico.ACADEMICO,
        usuarioAuditoria,
        rolToken
      )
    return this.successListRows(resultado)
  }

  @Get('ficha-personal/idioma/:id')
  async listarPorFichaPersonalIdiomas(
    @Req() req,
    @Param() param: ParamIdDto,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.estudiosAcademicosService.listarPorFichaPersonal(
        id,
        paginacionQueryDto,
        TipoEstudioAcademico.IDIOMA,
        usuarioAuditoria,
        rolToken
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
  async crearEstudiosAcademicos(
    @UploadedFile() adjunto: Express.Multer.File,
    @Param() param: ParamIdDto,
    @Req() req,
    @Body() estudioAcademicoDto: CrearEditarEstudioAcademicoDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)

    const resultado =
      await this.estudiosAcademicosService.crearEstudiosAcademicos(
        id,
        estudioAcademicoDto,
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
  async editarEstudiosAcademicos(
    @UploadedFile() adjunto: Express.Multer.File,
    @Param() param: ParamIdDto,
    @Req() req,
    @Body() estudioAcademicoDto: CrearEditarEstudioAcademicoDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.estudiosAcademicosService.editarEstudiosAcademicos(
        id,
        estudioAcademicoDto,
        adjunto,
        usuarioAuditoria,
        rolToken
      )
    return resultado
  }

  @Patch('/activarDesactivar/:id')
  async activarDesactivarEstudiosAcademicos(
    @Req() req,
    @Param() param: ParamIdDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const resultado =
      await this.estudiosAcademicosService.cambiarEstadoEstudioAcademico(
        id,
        usuarioAuditoria
      )
    return resultado
  }
}
