import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '../../../../common/base'
import { Messages } from '../../../../common/constants/response-messages'
import {
  ActualizarEscalaSalarialDto,
  CrearEscalaSalarialDto,
  FIltrosEscalaSalarialDto,
} from '../dto'
import { EscalaSalarialRepository } from '../repository'
import { EstadosEscalaSalarial } from '../constant'
import { TextService } from '../../../../common/lib/text.service'

@Injectable()
export class EscalaSalarialService extends BaseService {
  constructor(
    @Inject(EscalaSalarialRepository)
    private escalaSalarialRepositorio: EscalaSalarialRepository
  ) {
    super()
  }

  async buscarPorEstado(idEscalaSalarial: string, estado: string) {
    return await this.escalaSalarialRepositorio.buscarPorEstado(
      idEscalaSalarial,
      estado
    )
  }

  async obtenerTodasLasEscalas(
    filtroEscalaSalatialDto: FIltrosEscalaSalarialDto,
    idGestion: string
  ): Promise<any> {
    if (idGestion)
      return await this.escalaSalarialRepositorio.listarPorGestion(
        idGestion,
        filtroEscalaSalatialDto
      )
  }

  async obtenerEscalasSinFiltroPorGestion(idGestion: string) {
    return await this.escalaSalarialRepositorio.obtenerEscalasSalarialesPorGestion(
      idGestion
    )
  }
  async crearEscalaSalarial(
    escalaSalarial: CrearEscalaSalarialDto,
    idGestion: string,
    usuarioAuditoria: string
  ) {
    escalaSalarial.cargo = TextService.removerEspaciosExcedentes(
      escalaSalarial.cargo
    ).toUpperCase()

    if (escalaSalarial.cargo.length === 0) {
      throw new PreconditionFailedException('El nombre del cargo es requerido.')
    }

    await this.validarCrearActualizarEscalaSalarial(idGestion, escalaSalarial)
    return await this.escalaSalarialRepositorio.crear(
      escalaSalarial,
      idGestion,
      usuarioAuditoria
    )
  }

  async actualizarEscalaSalarial(
    idEscalaSalarial: string,
    idGestion: string,
    actualizarEscalaSalarial: ActualizarEscalaSalarialDto,
    usuarioAuditoria: string
  ) {
    await this.validarCrearActualizarEscalaSalarial(
      idGestion,
      actualizarEscalaSalarial,
      idEscalaSalarial
    )
    return await this.escalaSalarialRepositorio.actualizar(
      idEscalaSalarial,
      actualizarEscalaSalarial,
      usuarioAuditoria
    )
  }

  async cambiarEstado(
    idEscalaSalarial: string,
    idGestion: string,
    usuarioAuditoria: string
  ) {
    const estado = await this.validarCambioEstado(idEscalaSalarial, idGestion)

    return await this.escalaSalarialRepositorio.actualizarEstado(
      idEscalaSalarial,
      {
        estado:
          estado === EstadosEscalaSalarial.ACTIVO
            ? EstadosEscalaSalarial.INACTIVO
            : EstadosEscalaSalarial.ACTIVO,
      },
      usuarioAuditoria
    )
  }

  private async validarCrearActualizarEscalaSalarial(
    idGestion: string,
    escalaSalarial: CrearEscalaSalarialDto | ActualizarEscalaSalarialDto,
    idEscalaSalarial?: string
  ) {
    if (idEscalaSalarial) {
      const escalaSalarialExistente =
        await this.escalaSalarialRepositorio.buscarPorIdyIdGestion(
          idEscalaSalarial,
          idGestion
        )
      if (!escalaSalarialExistente) {
        throw new NotFoundException(Messages.ESCALA_SALARIAL_NOT_FOUND)
      }

      const escalaSalarialRegistrada =
        await this.escalaSalarialRepositorio.buscarPorNivelSalarialOCargo(
          idGestion,
          escalaSalarial.nivelSalarial,
          escalaSalarial.cargo
        )

      if (escalaSalarialRegistrada) {
        const sonNivelesSimilares =
          escalaSalarialRegistrada.nivelSalarial ===
          escalaSalarial.nivelSalarial

        const sonCargosSimilares =
          escalaSalarialRegistrada.cargo.toLocaleLowerCase() ===
          escalaSalarial.cargo.toLocaleLowerCase()

        const sonIdsSimilares = escalaSalarialRegistrada.id === idEscalaSalarial

        if (sonNivelesSimilares === true && sonIdsSimilares === false) {
          throw new ConflictException(
            Messages.ESCALA_SALARIAL_NIVEL_ALREADY_EXISTS
          )
        }
        if (sonCargosSimilares === true && sonIdsSimilares === false) {
          throw new ConflictException(
            Messages.ESCALA_SALARIAL_CARGO_ALREADY_EXISTS
          )
        }
      }
      return
    }

    if (!idEscalaSalarial) {
      const verificarEscalaSalarial =
        await this.escalaSalarialRepositorio.buscarPorNivelSalarialOCargo(
          idGestion,
          escalaSalarial.nivelSalarial,
          escalaSalarial.cargo
        )

      if (!verificarEscalaSalarial) {
        return
      }
      if (verificarEscalaSalarial.cargo === escalaSalarial.cargo) {
        throw new ConflictException(
          Messages.ESCALA_SALARIAL_CARGO_ALREADY_EXISTS
        )
      }

      if (
        verificarEscalaSalarial.nivelSalarial === escalaSalarial.nivelSalarial
      ) {
        throw new ConflictException(
          Messages.ESCALA_SALARIAL_NIVEL_ALREADY_EXISTS
        )
      }
    }
  }

  private async validarCambioEstado(
    idEscalaSalarial: string,
    idGestion: string
  ): Promise<string> {
    const escalaSalarial =
      await this.escalaSalarialRepositorio.buscarPorIdyIdGestion(
        idEscalaSalarial,
        idGestion
      )
    if (!escalaSalarial) {
      throw new NotFoundException(Messages.ESCALA_SALARIAL_NOT_FOUND)
    }

    if (escalaSalarial.estado === EstadosEscalaSalarial.ACTIVO) {
      const escalasSalarialesActivas =
        await this.escalaSalarialRepositorio.contarEscalasActivas()

      if (escalasSalarialesActivas <= 1) {
        throw new ConflictException(Messages.ESCALA_SALARIAL_CANNOT_INACTIVATE)
      }
    }
    return escalaSalarial.estado
  }
}
