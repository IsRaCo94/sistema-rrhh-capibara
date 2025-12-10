import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { CreateHorarioDto } from '../dto/horario.dto'
import { UpdateHorarioDto } from '../dto/horario.dto'
import { BaseService } from '../../../common/base/base-service'
import { HorarioRepository } from '../repository/horario.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { Status } from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'
import { EntityManager } from 'typeorm'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'

@Injectable()
export class HorarioService extends BaseService {
  constructor(
    @Inject(HorarioRepository)
    private horarioRepository: HorarioRepository,
    private usuarioRolRepositry: UsuarioRolRepository
  ) {
    super()
  }

  async crear(
    horarioDto: CreateHorarioDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.validarSiPuedeCrearOEditarHorarios(usuarioAuditoria, rolToken)
    this.validarFechasHorario(
      horarioDto.fechaInicio,
      horarioDto.fechaFin ?? null
    )
    return await this.horarioRepository.crear(horarioDto, usuarioAuditoria)
  }

  async obtenerHorarioPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const resultado = await this.horarioRepository.obtenerHorarioPorUsuario(
      idUsuario,
      transaccion
    )
    return resultado
  }

  async obtenerHorarioPorId(idHorario: string, transaccion?: EntityManager) {
    const resultado = await this.horarioRepository.obtenerHorarioPorId(
      idHorario,
      transaccion
    )
    return resultado
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const horarios = await this.horarioRepository.listar(paginacionQueryDto)
    const horariosConPeriodosOrdenados = horarios[0].map((horario) => {
      const periodosOrdenados = horario?.periodos?.sort(
        (primerPeriodo, segundoPeriodo) => {
          const primerPeriodoHoraEntrada = DateService.convertirHora(
            primerPeriodo.horaEntrada
          )
          const segundoPeriodoHoraEntrada = DateService.convertirHora(
            segundoPeriodo.horaEntrada
          )
          if (primerPeriodoHoraEntrada.isBefore(segundoPeriodoHoraEntrada))
            return -1
          return 1
        }
      )
      return {
        ...horario,
        periodos: periodosOrdenados,
      }
    })
    return [horariosConPeriodosOrdenados, horarios[1]]
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.horarioRepository.listarTodos(paginacionQueryDto)
  }
  async listarActivos() {
    const fecha = DateService.obtenerFechaActualYYYYMMDD()
    return await this.horarioRepository.listarActivos(fecha)
  }
  async listarPorGrupo(grupo: string) {
    return await this.horarioRepository.listarPorGrupo(grupo)
  }

  async buscarPorId(id: string) {
    const resultado = await this.horarioRepository.buscarPorId(id)
    return resultado
  }

  validarHorasRefrigerio(horario: UpdateHorarioDto) {
    if (
      horario.esRefrigerio &&
      (horario.horasTrabajo <= 0 || horario.horasTrabajo > 8)
    ) {
      throw new PreconditionFailedException(Messages.INVALIDA_HORAS_TRABAJO)
    }
  }

  validarFechasHorario(fechaInicio: string, fechaFin: string | null) {
    if (fechaFin) {
      if (DateService.fechaMenorA(fechaFin, fechaInicio)) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_INICIO_MAYOR_FECHA_FIN
        )
      }
    }
  }

  async actualizarDatos(
    id: string,
    horarioDto: UpdateHorarioDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.validarSiPuedeCrearOEditarHorarios(usuarioAuditoria, rolToken)
    this.validarFechasHorario(horarioDto.fechaInicio, horarioDto.fechaFin)
    this.validarHorasRefrigerio(horarioDto)
    const horario = await this.horarioRepository.buscarPorId(id)
    if (!horario) {
      throw new NotFoundException(Messages.NOT_FOUND_HORARIO)
    }
    await this.horarioRepository.actualizar(id, horarioDto, usuarioAuditoria)
    return { id }
  }

  async activar(id: string, usuarioAuditoria: string) {
    const horarioOriginal = await this.horarioRepository.buscarPorId(id)
    if (!horarioOriginal) {
      throw new NotFoundException(Messages.NOT_FOUND_HORARIO)
    }

    const updateHorarioDto = new UpdateHorarioDto()
    updateHorarioDto.estado = Status.ACTIVE

    await this.horarioRepository.actualizarHorario(
      id,
      updateHorarioDto,
      usuarioAuditoria
    )

    return {
      id: id,
      estado: updateHorarioDto.estado,
    }
  }

  async inactivar(id: string, usuarioAuditoria: string) {
    const horarioOriginal = await this.horarioRepository.buscarPorId(id)
    if (!horarioOriginal) {
      throw new NotFoundException(Messages.NOT_FOUND_HORARIO)
    }
    const usuarios =
      await this.horarioRepository.obtenerUsuariosAsignadosHorario(id)
    if (usuarios.length > 0) {
      throw new NotFoundException(
        Messages.USUARIO_ASIGNADO_HORARIO.replace(
          '%',
          usuarios[0].asignacionesHorarios.length.toString()
        )
      )
    }
    const updateHorarioDto = new UpdateHorarioDto()
    updateHorarioDto.estado = Status.INACTIVE
    await this.horarioRepository.actualizarHorario(
      id,
      updateHorarioDto,
      usuarioAuditoria
    )
    return {
      id: id,
      estado: updateHorarioDto.estado,
    }
  }

  async validarSiPuedeCrearOEditarHorarios(
    usuarioAuditoria: string,
    rolToken: string
  ) {
    if (rolToken !== RolEnum.RECURSOS_HUMANOS) {
      throw new PreconditionFailedException(
        'No tiene permiso para crear o modificar horarios'
      )
    }

    const tieneRolRRHH =
      await this.usuarioRolRepositry.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        RolEnum.RECURSOS_HUMANOS
      )

    if (!tieneRolRRHH) {
      throw new PreconditionFailedException(
        'No tiene rol válido para crear o modificar horarios'
      )
    }
  }
}
