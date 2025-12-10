import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from '../../common/base/base-service'
import { Messages } from '../../common/constants/response-messages'
import { PaginacionQueryDto } from '../../common/dto/paginacion-query.dto'
import { ConfiguracionSistemaRepository } from './configuracion-sistema.repository'
import { UpdateConfiguracionSistemaDto } from './dto/update-configuracion-sistema.dto'

@Injectable()
export class ConfiguracionSistemaService extends BaseService {
  constructor(
    @Inject(ConfiguracionSistemaRepository)
    private asignacionHorarioRepository: ConfiguracionSistemaRepository
  ) {
    super()
  }

  async obtieneConfiguracionSistema(definicion: string) {
    return await this.asignacionHorarioRepository.obtieneConfiguracionSistema(
      definicion
    )
  }
  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.asignacionHorarioRepository.listarTodos(
      paginacionQueryDto
    )
  }
  async listarPorGrupo(grupo: string) {
    return await this.asignacionHorarioRepository.listarPorGrupo(grupo)
  }

  async actualizarDatos(
    id: string,
    asignacionHorarioDto: UpdateConfiguracionSistemaDto,
    usuarioAuditoria: string
  ) {
    const asignacionHorario =
      await this.asignacionHorarioRepository.buscarPorId(id)
    if (!asignacionHorario) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    await this.asignacionHorarioRepository.actualizar(
      id,
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return { id }
  }
}
