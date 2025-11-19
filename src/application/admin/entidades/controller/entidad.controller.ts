import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Request,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { BaseController } from '../../../../common/base'
import { EntidadService } from '../service'
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger'
import { ParamIdDto } from '../../../../common/dto/params-id.dto'
import { CasbinGuard } from '../../../../core/authorization/guards/casbin.guard'
import { JwtAuthGuard } from '../../../../core/authentication/guards/jwt-auth.guard'
import { CrearEntidadDto, EditarEntidadDto } from '../dto'
import { AnyFilesInterceptor } from '@nestjs/platform-express'
import { imageFileFilter } from 'src/common/utils/file-upload.utils'
import {
  MAX_MB_CADA_ADJUNTO,
  NUM_ADJUNTOS_PERMITIDOS,
} from 'src/common/constants'

@ApiTags('Entidades')
@ApiBearerAuth()
@Controller('admin/entidades')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class EntidadController extends BaseController {
  constructor(private entidadServicio: EntidadService) {
    super()
  }
  @ApiOperation({ summary: 'API para crear una entidad' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Datos de la Entidad a Crear',
    required: true,
    type: CrearEntidadDto,
  })
  //@UseFilters(new DeleteFileOnErrorFilter())
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: imageFileFilter,
      limits: {
        fileSize: MAX_MB_CADA_ADJUNTO,
        files: NUM_ADJUNTOS_PERMITIDOS,
      },
    })
  )
  @Post()
  async crearEntidad(
    @UploadedFiles() logos: Array<Express.Multer.File>,
    @Req() req: Request,
    @Body() datos: CrearEntidadDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.entidadServicio.crearEntidad(
      datos,
      usuarioAuditoria,
      logos
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'API para verificar una entidad' })
  @Get('verificar')
  async buscarEntidadConfigurada() {
    const result = await this.entidadServicio.verificarEntidad()
    return this.success(result)
  }

  @ApiOperation({ summary: 'API para actualizar la entidad' })
  @ApiParam({
    description: 'id de la Entidad',
    required: true,
    example: '1',
    name: 'id',
  })
  @ApiBody({
    type: EditarEntidadDto,
    description: 'Regional a Actualizar',
    required: true,
  })
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: imageFileFilter,
      limits: {
        fileSize: MAX_MB_CADA_ADJUNTO,
        files: NUM_ADJUNTOS_PERMITIDOS,
      },
    })
  )
  @Patch(':id')
  async actualizarEntidadConfig(
    @UploadedFiles() logos: Array<Express.Multer.File>,
    @Param() params: ParamIdDto,
    @Req() req: Request,
    @Body() datos: EditarEntidadDto
  ) {
    // TODO
    const { id: idEntidad } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.entidadServicio.actualizarEntidad(
      idEntidad,
      datos,
      usuarioAuditoria,
      logos
    )
    return this.successUpdate(result)
  }
}
