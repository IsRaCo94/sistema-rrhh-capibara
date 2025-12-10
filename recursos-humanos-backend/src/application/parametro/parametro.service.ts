import { BaseService } from '../../common/base/base-service'
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { ParametroRepository } from './parametro.repository'
import { CrearParametroDto } from './dto/crear-parametro.dto'
import { PaginacionQueryDto } from '../../common/dto/paginacion-query.dto'
import { Messages } from '../../common/constants/response-messages'
import { ActualizarParametroDto } from './dto/actualizar-parametro.dto'
import {
  CANTIDAD_MAX_ADJUNTOS,
  CodigoParametricas,
  GruposParametricas,
  TAMANO_MAX_MB_ADJUNTO,
  Status,
  TAMANO_MAX_MB_IMAGEN,
  ArchivosAdjuntos,
} from '../../common/constants'

@Injectable()
export class ParametroService extends BaseService {
  constructor(
    @Inject(ParametroRepository)
    private parametroRepository: ParametroRepository
  ) {
    super()
  }

  async crear(parametroDto: CrearParametroDto, usuarioAuditoria: string) {
    const parametroRepetido = await this.parametroRepository.buscarCodigo(
      parametroDto.codigo
    )

    if (parametroRepetido) {
      throw new ConflictException(Messages.REPEATED_PARAMETER)
    }

    return await this.parametroRepository.crear(parametroDto, usuarioAuditoria)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.parametroRepository.listar(paginacionQueryDto)
  }

  async listarPorGrupoTipoFuncionario(grupo: string) {
    const parametro = await this.parametroRepository.listarPorGrupo(grupo)

    if (grupo === GruposParametricas.TIPO_FUNCIONARIO) {
      return parametro.filter(
        (item) =>
          item.codigo !== CodigoParametricas.PASANTIA &&
          item.codigo !== CodigoParametricas.TODOS
      )
    }
    return parametro
  }

  async listarPorGrupo(grupo: string) {
    const parametro = await this.parametroRepository.listarPorGrupo(grupo)
    return parametro
  }

  async listarPorGrupoEstado(grupo: string, estado: string) {
    return await this.parametroRepository.listarPorGrupoEstado(grupo, estado)
  }

  async listarPorGrupoNombre(grupo: string, nombre: string) {
    return await this.parametroRepository.listarPorGrupoNombre(grupo, nombre)
  }

  async actualizarDatos(
    id: string,
    parametroDto: ActualizarParametroDto,
    usuarioAuditoria: string
  ) {
    const parametro = await this.parametroRepository.buscarPorId(id)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    if (!parametro.esModificable) {
      throw new Error('La paramétrica no es modificable.')
    }
    await this.parametroRepository.actualizar(
      id,
      parametroDto,
      usuarioAuditoria
    )
    return { id }
  }

  async activar(idParametro: string, usuarioAuditoria: string) {
    const parametro = await this.parametroRepository.buscarPorId(idParametro)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    const parametroDto = new ActualizarParametroDto()
    parametroDto.estado = Status.ACTIVE
    await this.parametroRepository.actualizar(
      idParametro,
      parametroDto,
      usuarioAuditoria
    )
    return {
      id: idParametro,
      estado: parametroDto.estado,
    }
  }

  async inactivar(idParametro: string, usuarioAuditoria: string) {
    const parametro = await this.parametroRepository.buscarPorId(idParametro)
    if (!parametro) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    const parametroDto = new ActualizarParametroDto()
    parametroDto.estado = Status.INACTIVE
    await this.parametroRepository.actualizar(
      idParametro,
      parametroDto,
      usuarioAuditoria
    )
    return {
      id: idParametro,
      estado: parametroDto.estado,
    }
  }

  async buscarPorId(idParametro: string) {
    return await this.parametroRepository.buscarPorId(idParametro)
  }

  obtenerConfiguracionArchivoAdjunto(imagen?: boolean) {
    if (imagen) {
      return TAMANO_MAX_MB_IMAGEN()
    }
    let verificarFirma = false
    if (process.env.VERIFICAR_FIRMA_DOCUMENTO) {
      verificarFirma =
        process.env.VERIFICAR_FIRMA_DOCUMENTO.toLowerCase() === 'true'
    }
    const valoresPorDefecto = {
      MAX_MB_CADA_ADJUNTO: TAMANO_MAX_MB_ADJUNTO(),
      NUM_ADJUNTOS_PERMITIDOS: CANTIDAD_MAX_ADJUNTOS(),
      VERIFICAR_FIRMA: verificarFirma,
    }
    if (
      !process.env.TAMANO_MAX_MB_ADJUNTO ||
      !process.env.CANTIDAD_MAX_ADJUNTOS
    ) {
      return {
        MAX_MB_CADA_ADJUNTO: ArchivosAdjuntos.TAMANO_MAX_MB_ADJUNTO,
        NUM_ADJUNTOS_PERMITIDOS: ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS,
        VERIFICAR_FIRMA: verificarFirma,
        MENSAJE: 'Valores de verificación de adjuntos no definidos.',
      }
    }

    const tamano = Number(process.env.TAMANO_MAX_MB_ADJUNTO)
    const limite = Number(process.env.CANTIDAD_MAX_ADJUNTOS)
    if (
      tamano <= 0 ||
      tamano > TAMANO_MAX_MB_ADJUNTO() ||
      limite <= 0 ||
      limite > CANTIDAD_MAX_ADJUNTOS()
    )
      return valoresPorDefecto
    if (!tamano || !limite) return valoresPorDefecto
    if (tamano === undefined || limite === undefined) return valoresPorDefecto
    if (isNaN(tamano) || isNaN(limite)) {
      return valoresPorDefecto
    }

    return {
      MAX_MB_CADA_ADJUNTO: tamano,
      NUM_ADJUNTOS_PERMITIDOS: limite,
      VERIFICAR_FIRMA: verificarFirma,
    }
  }
}
