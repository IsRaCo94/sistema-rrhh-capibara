import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { CreateHorarioDto } from '../dto/horario.dto'
import { Horario } from '../entity/horario.entity'
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { UpdateHorarioDto } from '../dto/horario.dto'
import { Periodo } from '../entity/periodo.entity'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { Order, Status } from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'

@Injectable()
export class HorarioRepository {
  constructor(private dataSource: DataSource) {}

  async inactivarHorariosFinalizados() {
    const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
    const userRepository = this.dataSource.getRepository(Horario)

    await userRepository
      .createQueryBuilder()
      .update(Horario)
      .set({ estado: Status.INACTIVE })
      .where('fechaFin <= :fechaActual', { fechaActual: fechaActual })
      .execute()
  }

  async obtenerHorariosPorFecha(fecha: string) {
    return await this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .select(['horario.id', 'horario.estado'])
      .where('horario.fechaFin <= :fecha', {
        fecha: fecha,
      })
      .getMany()
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .where({ id: id })
      .getOne()
  }

  async obtenerHorarioPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await (
      transaccion?.getRepository(Horario) ??
      this.dataSource.getRepository(Horario)
    )
      .createQueryBuilder('horario')
      .leftJoin('horario.periodos', 'periodo')
      .leftJoin('horario.asignacionesHorarios', 'asignacionHorario')
      .select([
        'horario.id',
        'horario.nombre',
        'horario.cantidadPeriodos',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.horaCorte',
        'periodo.id',
        'periodo.horaEntrada',
        'periodo.entradaMaxima',
        'periodo.entradaMinima',
        'periodo.horaSalida',
        'periodo.salidaMaxima',
        'periodo.salidaMinima',
        'periodo.minutosTolerancia',
        'periodo.incluirMinutosTolerancia',
        'asignacionHorario',
      ])
      .where('asignacionHorario.idUsuarios = :idUsuario', {
        idUsuario,
      })
      .andWhere('asignacionHorario.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .orderBy('horario.fechaInicio', Order.DESC)
      .addOrderBy('periodo.id', Order.ASC)
      .getOne()
  }

  async obtenerHorarioPorId(idHorario: string, transaccion?: EntityManager) {
    return await (
      transaccion?.getRepository(Horario) ??
      this.dataSource.getRepository(Horario)
    )
      .createQueryBuilder('horario')
      .leftJoin('horario.periodos', 'periodo')
      .select([
        'horario.id',
        'horario.nombre',
        'horario.descripcion',
        'horario.respaldo',
        'horario.cantidadPeriodos',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.esPrincipal',
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'horario.horaCorte',
        'periodo.id',
        'periodo.horaEntrada',
        'periodo.entradaMaxima',
        'periodo.entradaMinima',
        'periodo.horaSalida',
        'periodo.salidaMaxima',
        'periodo.salidaMinima',
        'periodo.minutosTolerancia',
        'periodo.incluirMinutosTolerancia',
      ])
      .where('horario.id = :idHorario', {
        idHorario: idHorario,
      })
      .getOne()
  }

  async actualizar(
    id: string,
    periodoDto: UpdateHorarioDto,
    usuarioAuditoria: string
  ) {
    const horarioRepo = this.dataSource.getRepository(Horario)
    const horaRepo = this.dataSource.getRepository(Periodo)

    let primeraHora: any
    let horaAnterior: any = null
    for (const horaDto of periodoDto.periodos) {
      if (!primeraHora) {
        primeraHora = horaDto
      }
      if (
        !HorarioHoraService.esHoraValida(horaDto.horaEntrada) ||
        !HorarioHoraService.esHoraValida(horaDto.horaSalida) ||
        !HorarioHoraService.esHoraValida(horaDto.entradaMaxima) ||
        !HorarioHoraService.esHoraValida(horaDto.entradaMinima) ||
        !HorarioHoraService.esHoraValida(horaDto.salidaMaxima) ||
        !HorarioHoraService.esHoraValida(horaDto.salidaMinima)
      ) {
        throw new BadRequestException('Las horas ingresadas no son válidas')
      }
      if (
        !HorarioHoraService.esHoraCeros(horaDto.horaEntrada) &&
        !HorarioHoraService.esHoraCeros(horaDto.horaSalida) &&
        !HorarioHoraService.esHoraCeros(horaDto.entradaMaxima) &&
        !HorarioHoraService.esHoraCeros(horaDto.entradaMinima) &&
        !HorarioHoraService.esHoraCeros(horaDto.salidaMaxima) &&
        !HorarioHoraService.esHoraCeros(horaDto.salidaMinima)
      ) {
        throw new BadRequestException(
          'Debe llenar los campos con horas válidas'
        )
      }

      if (horaDto.entradaMaxima <= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La entrada máxima debe ser mayor a la hora de entrada'
        )
      }

      if (horaDto.entradaMinima >= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La entrada mínima debe ser menor a la hora de entrada entrada '
        )
      }
      if (horaDto.horaSalida <= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La hora de salida debe ser mayor a la hora de entrada'
        )
      }
      if (horaDto.salidaMaxima <= horaDto.horaSalida) {
        throw new BadRequestException(
          'La salida máxima debe ser mayor a la hora de salida'
        )
      }

      if (horaDto.salidaMinima > horaDto.horaSalida) {
        throw new BadRequestException(
          'La salida mínima debe ser menor a la hora de salida '
        )
      }

      if (horaAnterior && horaDto.horaEntrada <= horaAnterior.salidaMaxima) {
        throw new BadRequestException(
          'La hora de entrada debe ser mayor a la salida máxima de la hora anterior'
        )
      }
      horaAnterior = horaDto
    }
    const horarioActualizar: QueryDeepPartialEntity<Horario> = {
      descripcion: periodoDto.descripcion,
      nombre: periodoDto.nombre,
      modalidad: periodoDto.modalidad,
      respaldo: periodoDto.respaldo,
      fechaInicio: periodoDto.fechaInicio,
      fechaFin: periodoDto.fechaFin,
      cantidadPeriodos: periodoDto.cantidadPeriodos,
      esRefrigerio: periodoDto.esRefrigerio,
      esPrincipal: periodoDto.esPrincipal,
      horasTrabajo: periodoDto.horasTrabajo,
      usuarioModificacion: usuarioAuditoria,
      horaCorte: periodoDto.horaCorte,
    }

    const resultHorario = await horarioRepo.update(id, horarioActualizar)

    if (resultHorario.affected === 0) {
      throw new NotFoundException(`Horario con ID ${id} no encontrado`)
    }

    const horarioActualizado = await horarioRepo.findOne({
      where: { id },
      relations: ['periodos'],
    })

    if (!horarioActualizado) {
      throw new NotFoundException(`Horario con ID ${id} no encontrado`)
    }

    for (const horaDto of periodoDto.periodos) {
      const horaExistente = horarioActualizado.periodos.find(
        (hora) => hora.id === horaDto.id
      )

      if (horaExistente) {
        horaExistente.horaEntrada = horaDto.horaEntrada
        horaExistente.entradaMaxima = horaDto.entradaMaxima
        horaExistente.entradaMinima = horaDto.entradaMinima
        horaExistente.horaSalida = horaDto.horaSalida
        horaExistente.salidaMaxima = horaDto.salidaMaxima
        horaExistente.salidaMinima = horaDto.salidaMinima

        await horaRepo.save(horaExistente)
      }
    }

    const horasExistentesIds = horarioActualizado.periodos.map(
      (periodos) => periodos.id
    )

    for (const horaDto of periodoDto.periodos) {
      if (!horaDto.id) {
        const nuevaHora = new Periodo()
        nuevaHora.horaEntrada = horaDto.horaEntrada
        nuevaHora.entradaMaxima = horaDto.entradaMaxima
        nuevaHora.entradaMinima = horaDto.entradaMinima
        nuevaHora.horaSalida = horaDto.horaSalida
        nuevaHora.salidaMaxima = horaDto.salidaMaxima
        nuevaHora.salidaMinima = horaDto.salidaMinima
        nuevaHora.incluirMinutosTolerancia = horaDto.incluirMinutosTolerancia
        nuevaHora.minutosTolerancia = horaDto.minutosTolerancia
        nuevaHora.horario = horarioActualizado

        nuevaHora.usuarioCreacion = usuarioAuditoria

        await horaRepo.save(nuevaHora)
      } else if (!horasExistentesIds.includes(horaDto.id)) {
        throw new BadRequestException(
          `El periodo con ID ${horaDto.id} ya existe en el horario.`
        )
      }
    }

    for (const horaExistente of horarioActualizado.periodos) {
      const horaEnDto = periodoDto.periodos.find(
        (horaDto) => horaDto.id === horaExistente.id
      )

      if (!horaEnDto) {
        await horaRepo.remove(horaExistente)
      }
    }

    const horarioFinal = await horarioRepo.findOne({
      where: { id },
      relations: ['periodos'],
    })

    return horarioFinal
  }

  async actualizarHorario(
    id: string,
    horarioDto: UpdateHorarioDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Horario> = new Horario({
      descripcion: horarioDto.descripcion,
      nombre: horarioDto.nombre,
      modalidad: horarioDto.modalidad,
      respaldo: horarioDto.respaldo,
      cantidadPeriodos: horarioDto.cantidadPeriodos,
      estado: horarioDto.estado,
      usuarioModificacion: usuarioAuditoria,
      horaCorte: horarioDto.horaCorte,
    })
    return await this.dataSource
      .getRepository(Horario)
      .update(id, datosActualizar)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .select([
        'horario.id',
        'horario.descripcion',
        'horario.nombre',
        'horario.modalidad',
        'horario.respaldo',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.cantidadPeriodos',
        'horario.estado',
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'horario.esPrincipal',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'periodos.incluirMinutosTolerancia',
      ])
      .orderBy('horario.estado', Order.ASC)
      .addOrderBy('horario.fechaFin', Order.DESC)
      .addOrderBy('horario.nombre', Order.ASC)
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('horario.descripcion ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.nombre ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.modalidad ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.respaldo ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('horario.estado ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('CAST(horario.fechaInicio AS TEXT) ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('CAST(horario.fechaFin AS TEXT) ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .select([
        'horario.id',
        'horario.descripcion',
        'horario.nombre',
        'horario.modalidad',
        'horario.respaldo',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.cantidadPeriodos',
        'horario.estado',
        'periodos',
      ])
      .innerJoin('horario.periodos', 'periodos')
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(horario.descripcion ilike :filtro or horario.nombre ilike :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }

  async listarPorGrupo(grupo: string) {
    return await this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .select([
        'horario.id',
        'horario.descripcion',
        'horario.nombre',
        'horario.modalidad',
        'horario.respaldo',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.cantidadPeriodos',
        'periodos',
      ])
      .innerJoin('horario.periodos', 'periodos')
      .where('horario.grupo = :grupo', {
        grupo,
      })
      .getMany()
  }

  async crear(horarioDto: CreateHorarioDto, usuarioAuditoria: string) {
    let primeraHora: any
    let horaAnterior: any = null
    for (const horaDto of horarioDto.periodos) {
      if (!primeraHora) {
        primeraHora = horaDto
      }
      if (
        !HorarioHoraService.esHoraValida(horaDto.horaEntrada) ||
        !HorarioHoraService.esHoraValida(horaDto.horaSalida) ||
        !HorarioHoraService.esHoraValida(horaDto.entradaMaxima) ||
        !HorarioHoraService.esHoraValida(horaDto.entradaMinima) ||
        !HorarioHoraService.esHoraValida(horaDto.salidaMaxima) ||
        !HorarioHoraService.esHoraValida(horaDto.salidaMinima)
      ) {
        throw new BadRequestException('Las horas ingresadas no son válidas')
      }
      if (
        !HorarioHoraService.esHoraCeros(horaDto.horaEntrada) &&
        !HorarioHoraService.esHoraCeros(horaDto.horaSalida) &&
        !HorarioHoraService.esHoraCeros(horaDto.entradaMaxima) &&
        !HorarioHoraService.esHoraCeros(horaDto.entradaMinima) &&
        !HorarioHoraService.esHoraCeros(horaDto.salidaMaxima) &&
        !HorarioHoraService.esHoraCeros(horaDto.salidaMinima)
      ) {
        throw new BadRequestException(
          'Debe llenar los campos con horas válidas'
        )
      }

      if (horaDto.entradaMaxima <= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La entrada máxima debe ser mayor a la hora de entrada'
        )
      }

      if (horaDto.entradaMinima >= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La entrada mínima debe ser menor a la hora de entrada entrada '
        )
      }
      if (horaDto.horaSalida <= horaDto.horaEntrada) {
        throw new BadRequestException(
          'La hora de salida debe ser mayor a la hora de entrada'
        )
      }
      if (horaDto.salidaMaxima <= horaDto.horaSalida) {
        throw new BadRequestException(
          'La salida máxima debe ser mayor a la hora de salida'
        )
      }

      if (horaDto.salidaMinima > horaDto.horaSalida) {
        throw new BadRequestException(
          'La salida mínima debe ser menor a la hora de salida'
        )
      }

      if (horaAnterior && horaDto.horaEntrada <= horaAnterior.salidaMaxima) {
        throw new BadRequestException(
          'La hora de entrada debe ser mayor a la salida máxima de la hora anterior'
        )
      }
      horaAnterior = horaDto
    }
    const periodosEntities = horarioDto.periodos.map((horaDto) => {
      const hora = new Periodo()
      hora.horaEntrada = horaDto.horaEntrada
      hora.entradaMaxima = horaDto.entradaMaxima
      hora.entradaMinima = horaDto.entradaMinima
      hora.horaSalida = horaDto.horaSalida
      hora.salidaMaxima = horaDto.salidaMaxima
      hora.salidaMinima = horaDto.salidaMinima
      hora.incluirMinutosTolerancia = horaDto.incluirMinutosTolerancia
      hora.minutosTolerancia = horaDto.minutosTolerancia
      hora.usuarioCreacion = usuarioAuditoria

      return hora
    })

    const horario = new Horario({
      descripcion: horarioDto.descripcion,
      nombre: horarioDto.nombre,
      modalidad: horarioDto.modalidad,
      respaldo: horarioDto.respaldo,
      cantidadPeriodos: horarioDto.cantidadPeriodos,
      fechaInicio: horarioDto.fechaInicio,
      fechaFin: horarioDto.fechaFin,
      periodos: periodosEntities,
      esRefrigerio: horarioDto.esRefrigerio,
      esPrincipal: horarioDto.esPrincipal,
      usuarioCreacion: usuarioAuditoria,
      horasTrabajo: Number(horarioDto.horasTrabajo),
      horaCorte: horarioDto.horaCorte,
    })
    const resultHorario = await this.dataSource
      .getRepository(Horario)
      .save(horario)

    for (const item of resultHorario.periodos) {
      item.idHorario = resultHorario.id
      item.usuarioCreacion = usuarioAuditoria
      await this.dataSource.getRepository(Periodo).save(item)
    }

    return resultHorario
  }
  async listarActivos(fecha: string) {
    const query = this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .innerJoin('horario.periodos', 'periodos')
      .select([
        'horario.id',
        'horario.descripcion',
        'horario.nombre',
        'horario.modalidad',
        'horario.respaldo',
        'horario.fechaInicio',
        'horario.fechaFin',
        'horario.cantidadPeriodos',
        'horario.estado',
        'horario.esRefrigerio',
        'horario.horasTrabajo',
        'horario.esPrincipal',
        'horario.esPrincipal',
        'periodos.id',
        'periodos.horaEntrada',
        'periodos.entradaMaxima',
        'periodos.entradaMinima',
        'periodos.horaSalida',
        'periodos.salidaMaxima',
        'periodos.salidaMinima',
        'periodos.minutosTolerancia',
        'periodos.incluirMinutosTolerancia',
      ])
      .where('horario.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('(horario.fechaFin >= :fecha or horario.fechaFin is null)', {
        fecha,
      })
      .orderBy('horario.fechaFin', Order.DESC)
      .addOrderBy('horario.nombre', Order.ASC)

    return await query.getManyAndCount()
  }
  async obtenerUsuariosAsignadosHorario(idHorario: string) {
    const query = this.dataSource
      .getRepository(Horario)
      .createQueryBuilder('horario')
      .innerJoin('horario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoin('asignacionesHorarios.usuario', 'usuario')
      .leftJoin('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('usuario.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .select([
        'horario.id',
        'horario.nombre',
        'asignacionesHorarios.id',
        'asignacionesHorarios.estado',
        'usuario',
        'asignacionPuesto.estado',
        'asignacionPuestoEventual.estado',
      ])
      .where('asignacionesHorarios.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('horario.id = :idHorario', { idHorario: idHorario })
      .andWhere(
        '(asignacionPuesto.estado = :estadoP or asignacionPuestoEventual.estado = :estadoP)',
        {
          estadoP: Status.ACTIVE,
        }
      )
      .orderBy('horario.nombre', Order.ASC)
    return await query.getMany()
  }
}
