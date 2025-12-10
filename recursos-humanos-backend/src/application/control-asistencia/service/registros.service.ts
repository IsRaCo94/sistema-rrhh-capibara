import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { CreateRegistroDto } from '../dto/registro.dto'
import { BaseService } from '../../../common/base/base-service'
import { RegistroRepository } from '../repository/registros.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Registro } from '../entity/registro.entity'
import { EntityManager } from 'typeorm'

@Injectable()
export class RegistroService extends BaseService {
  constructor(
    @Inject(RegistroRepository)
    private registroRepository: RegistroRepository
  ) {
    super()
  }

  async crear(
    registroDto: CreateRegistroDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.registroRepository.crear(
      registroDto,
      usuarioAuditoria,
      transaction
    )
  }

  async crearRegistros(registros: Registro[]) {
    return await this.registroRepository.crearRegistros(registros)
  }

  async obtenerPorMarcacionAsistencia(
    idMarcacion: string,
    transaction?: EntityManager
  ) {
    return await this.registroRepository.obtenerPorMarcacionAsistencia(
      idMarcacion,
      transaction
    )
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.registroRepository.listar(paginacionQueryDto)
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.registroRepository.listarTodos(paginacionQueryDto)
  }

  async listarPorGrupo(grupo: string) {
    return await this.registroRepository.listarPorGrupo(grupo)
  }

  async obtenerMarcacionesPorAsistencia(idAsistencia: string) {
    return await this.registroRepository.obtenerMarcacionesPorAsistencia(
      idAsistencia
    )
  }

  async eliminarRegistro(id: string): Promise<void> {
    const registro = await this.registroRepository.buscarPorId(id)
    if (!registro) {
      throw new PreconditionFailedException(
        `No se encontro registro de asistencia`
      )
    }
    await this.registroRepository.eliminarRegistro(id)
  }

  async eliminarPorIdAsistencia(
    idAsistencia: string,
    transaccion?: EntityManager
  ) {
    return await this.registroRepository.eliminarPorIdAsistencia(
      idAsistencia,
      transaccion
    )
  }
}
