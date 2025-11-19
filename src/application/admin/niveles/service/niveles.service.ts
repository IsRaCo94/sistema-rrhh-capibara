import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { CrearNivelDto } from '../dto/create-nivel.dto'
import { NivelRepository } from '../repository/nivel.repository'
import { BaseService } from '../../../../common/base'
import { EntityManager } from 'typeorm'
import { GestionRepository } from '../../gestion/repository'
import { FiltrosNivelDto } from '../dto/filtro-nivel.dto'
import { ActualizarNivelDto } from '../dto'
import { Messages } from '../../../../common/constants/response-messages'
import { NivelEstado } from '../constants'
import { TextService } from '../../../../common/lib/text.service'

@Injectable()
export class NivelesService extends BaseService {
  constructor(
    @Inject(NivelRepository)
    private nivelRepositorio: NivelRepository,

    @Inject(GestionRepository)
    private gestionRepositorio: GestionRepository
  ) {
    super()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.nivelRepositorio.runTransaction<T>(op)
  }

  async crearNivel(
    nivel: CrearNivelDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const gestion = await this.gestionRepositorio.buscarPorId(idGestion)
    if (!gestion) {
      throw new PreconditionFailedException(Messages.GESTION_NOT_FOUND)
    }
    //TODO: implementar logica de validacin de secuencia numerica en nivel
    if (nivel.grado <= 0) {
      throw new PreconditionFailedException(Messages.NUMBER_NEGATIVE)
    }

    nivel.nombre = TextService.removerEspaciosExcedentes(
      nivel.nombre
    ).toUpperCase()

    if (nivel.nombre.length === 0) {
      throw new PreconditionFailedException('El nombre del nivel es requerido.')
    }

    const op = async (transaction: EntityManager) => {
      const gradoNivel = await this.nivelRepositorio.obtenerNivelesPorGrado(
        nivel.grado,
        idGestion
      )
      if (gradoNivel) {
        throw new PreconditionFailedException(Messages.NIVEL_EXISTS)
      }
      const nuevoNivel = await this.nivelRepositorio.crear(
        nivel,
        idGestion,
        usuarioAuditoria,
        transaction
      )

      return nuevoNivel
    }

    return transaction
      ? await op(transaction)
      : await this.nivelRepositorio.runTransaction(op)
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosNivelDto) {
    const result = await this.nivelRepositorio.listar(
      idGestion,
      paginacionQueryDto
    )
    return result
  }

  async actualizarNivel(
    id: string,
    idGestion: string,
    nivel: ActualizarNivelDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // VALIDACIONES
    const gestion = await this.gestionRepositorio.buscarPorId(idGestion)
    if (!gestion) {
      throw new PreconditionFailedException(Messages.GESTION_NOT_FOUND)
    }

    const nivelExistente = await this.nivelRepositorio.buscarPorIdYGestion(
      id,
      gestion.id
    )
    if (!nivelExistente) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_NIVEL)
    }

    nivel.nombre = TextService.removerEspaciosExcedentes(
      nivel.nombre
    ).toUpperCase()

    if (nivel.nombre.length === 0) {
      throw new PreconditionFailedException('El nombre del nivel es requerido.')
    }

    const gradoNivel = await this.nivelRepositorio.obtenerNivelesPorGrado(
      nivel.grado,
      idGestion
    )
    if (gradoNivel && id !== gradoNivel.id) {
      throw new PreconditionFailedException(Messages.NIVEL_EXISTS)
    }

    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      // Actualiza la entidad Regional con los datos proporcionados
      await this.nivelRepositorio.actualizar(
        id,
        nivel,
        usuarioAuditoria,
        transaction
      )
      return { id }
    }

    return transaction
      ? await op(transaction)
      : await this.nivelRepositorio.runTransaction(op)
  }

  async cambiarEstado(id: string, idGestion: string, usuarioAuditoria: string) {
    // VALIDACIONES
    const gestion = await this.gestionRepositorio.buscarPorId(idGestion)
    if (!gestion) {
      throw new PreconditionFailedException(Messages.GESTION_NOT_FOUND)
    }
    const nivel = await this.nivelRepositorio.buscarPorIdYGestion(id)
    if (!nivel) {
      throw new PreconditionFailedException(Messages.EXCEPTION_DEFAULT)
    }
    await this.nivelRepositorio.actualizarEstado(
      id,
      {
        estado:
          nivel.estado === NivelEstado.ACTIVO
            ? NivelEstado.INACTIVO
            : NivelEstado.ACTIVO,
      },
      usuarioAuditoria
    )
  }
}
