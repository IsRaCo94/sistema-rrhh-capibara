import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { BaseController } from '../../../common/base/base-controller'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../../core/authorization/guards/casbin.guard'
import { ParamIdDto } from '../../../common/dto/params-id.dto'
import { DatoLaboralService } from '../services/dato-laboral.service'
import {
  CrearEditarDatoLaboralDto,
  filtroDatoLaboralDto,
} from '../dto/dato-laboral.dto'
import { AnyFilesInterceptor } from '@nestjs/platform-express'
import { pdfFilter } from '../../../common/utils/file-upload.utils'
import { TAMANO_MAX_MB_ADJUNTO } from '../../../common/constants'

@ApiBearerAuth('defaultBearerAuth')
@ApiTags('Datos Laborales')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('dato-laboral')
export class DatoLaboralController extends BaseController {
  constructor(private datoLaboralService: DatoLaboralService) {
    super()
  }

  @Get('ficha-personal/:id')
  async listarPorFichaPersonal(
    @Req() req: Request,
    @Param() param: ParamIdDto,
    @Query() paginacionQueryDto: filtroDatoLaboralDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.datoLaboralService.listarPorFichaPersonal(
      id,
      paginacionQueryDto,
      usuarioAuditoria,
      rolToken
    )
    return this.successListRows(resultado)
  }

  @Post('ficha-personal/:id')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: 1,
      },
    })
  )
  async crear(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Param() param: ParamIdDto,
    @Req() req: Request,
    @Body() datoLaboralDto: CrearEditarDatoLaboralDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.datoLaboralService.crear(
      id,
      datoLaboralDto,
      adjuntos,
      usuarioAuditoria,
      rolToken
    )
    return resultado
  }

  @Patch(':id')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: pdfFilter,
      limits: {
        fileSize: TAMANO_MAX_MB_ADJUNTO() * 1024 * 1024,
        files: 1,
      },
    })
  )
  @Patch(':id')
  async editar(
    @UploadedFiles() adjuntos: Array<Express.Multer.File>,
    @Param() param: ParamIdDto,
    @Req() req: Request,
    @Body() datoLaboralDto: CrearEditarDatoLaboralDto
  ) {
    const { id } = param
    const usuarioAuditoria = this.getUser(req)
    const rolToken = this.getRol(req)
    const resultado = await this.datoLaboralService.editarDatoLaboral(
      id,
      datoLaboralDto,
      adjuntos,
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
    const resultado = await this.datoLaboralService.cambiarEstadoDatoLaboral(
      id,
      usuarioAuditoria
    )
    return resultado
  }
}
