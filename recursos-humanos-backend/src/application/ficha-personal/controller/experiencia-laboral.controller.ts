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
import { CrearExperienciaLaboralDto } from '../dto/experiencia-laboral.dto'
import { ExperienciaLaboralService } from '../services/experiencia-laboral.service'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@ApiBearerAuth('defaultBearerAuth')
@ApiTags('Experiencia laboral')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('experiencia-labroral')
export class ExperienciaLaboralController extends BaseController {
  constructor(private experienciaLaboralService: ExperienciaLaboralService) {
    super()
  }

  @Get('ficha-personal/:id')
  async listarPorFichaPersonal(
    @Req() req,
    @Param() param: ParamIdDto,
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.experienciaLaboralService.listarPorFichaPersonal(
        usuarioAuditoria,
        rolToken,
        id,
        paginacionQueryDto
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
    @Body() experienciaLaboralDto: CrearExperienciaLaboralDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.experienciaLaboralService.crear(
      id,
      experienciaLaboralDto,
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
    @Body() experienciaLaboralDto: CrearExperienciaLaboralDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado =
      await this.experienciaLaboralService.EditarExperienciaLaboral(
        id,
        experienciaLaboralDto,
        adjunto,
        usuarioAuditoria,
        rolToken
      )
    return resultado
  }

  @Patch('/activarDesactivar/:id')
  async activarDesactivarExperienciaLaboral(
    @Req() req,
    @Param() param: ParamIdDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const resultado =
      await this.experienciaLaboralService.cambiarEstadoEstudioAcademico(
        id,
        usuarioAuditoria
      )
    return resultado
  }
}
