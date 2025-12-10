import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { Messages } from '../../../common/constants/response-messages'
import { EntityManager } from 'typeorm'
import {
  ActualizarSaldoPermisoDto,
  CalculoSistemaDto,
  CrearSaldoPermisoDto,
} from '../dto/crear-saldo-permiso.dto'
import { SaldoRepository } from '../repository/saldo.repository'
import { PermisoService } from './permiso.service'
import { AplicabilidadTipoPermiso } from '../../../common/constants'

@Injectable()
export class SaldoPermisoService extends BaseService {
  constructor(
    @Inject(SaldoRepository)
    private saldoRepository: SaldoRepository,
    private permisoService: PermisoService
  ) {
    super()
  }
  async crear(
    saldoDatos: CrearSaldoPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const permiso = await this.permisoService.obtenerPorId(saldoDatos.idPermiso)
    if (!permiso) {
      throw new PreconditionFailedException('No existe registro del permiso.')
    }
    if (!permiso.esVistaSaldo) {
      throw new PreconditionFailedException(
        'El permiso seleccionado no permite modificar los saldos.'
      )
    }
    if (AplicabilidadTipoPermiso.MENSUAL !== permiso.aplicabilidad) {
      const saldosObtenidos =
        await this.saldoRepository.obtenerSaldosPorUsuarioPermiso(
          saldoDatos.idUsuario,
          saldoDatos.idPermiso,
          [saldoDatos.gestion]
        )
      if (saldosObtenidos && saldosObtenidos.length > 0) {
        throw new PreconditionFailedException(
          'La gestión para el permiso ya fue registrado.'
        )
      }
    }

    const { totalDias, totalHoras, totalMinutos } = saldoDatos
    const { diasSaldo, horasSaldo, minutosSaldo } = saldoDatos

    if (totalDias > 40) {
      throw new PreconditionFailedException(
        'El total de días no puede ser mayor a 40.'
      )
    }
    if (totalHoras > 7) {
      throw new PreconditionFailedException(
        'El total de horas no puede ser mayor a 7.'
      )
    }
    if (totalMinutos > 59) {
      throw new PreconditionFailedException(
        'El total de minutos no puede ser mayor a 59.'
      )
    }

    const totalEnMinutos = totalDias * 8 * 60 + totalHoras * 60 + totalMinutos

    const saldoEnMinutos = diasSaldo * 8 * 60 + horasSaldo * 60 + minutosSaldo

    if (saldoEnMinutos > totalEnMinutos) {
      throw new PreconditionFailedException(
        'El total de tiempo debe ser mayor al saldo disponible considerando días, horas y minutos.'
      )
    }

    await this.saldoRepository.crear(saldoDatos, usuarioAuditoria, transaccion)
  }

  async registrarCalculoSistema(
    saldoDatos: CalculoSistemaDto,
    usuarioAuditoria: string
  ) {
    const saldo = await this.saldoRepository.obtenerPorId(saldoDatos.idSaldo)

    if (!saldo) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const calculo = {
      fechaCalculo: saldoDatos.fechaRespaldo,
      diasGestion: saldoDatos.diasGestion,
      diasCas: 0,
      totalDias: saldoDatos.diasGestion,
      observacion: saldoDatos.observacion,
      automatico: false,
      diasGasto: 0,
    }

    if (!saldo.arrayCalculoSistema) {
      saldo.arrayCalculoSistema = []
    }

    const sumaSaldo = saldo.diasSaldo + saldoDatos.diasGestion
    saldo.diasSaldo = sumaSaldo

    saldo.totalDias = sumaSaldo > saldo.totalDias ? sumaSaldo : saldo.totalDias

    saldo.arrayCalculoSistema.push(calculo)

    await this.saldoRepository.actualizarSaldoRecursos(
      saldo.id,
      saldo,
      usuarioAuditoria
    )

    return { saldo }
  }

  async actualizarSaldo(
    id: string,
    saldoDatos: ActualizarSaldoPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const saldo = await this.saldoRepository.obtenerPorId(id)

    if (!saldo) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const { totalDias, totalHoras, totalMinutos } = saldoDatos
    const { diasSaldo, horasSaldo, minutosSaldo } = saldoDatos

    if (totalDias > 40) {
      throw new PreconditionFailedException(
        'El total de días no puede ser mayor a 40.'
      )
    }
    if (totalHoras > 7) {
      throw new PreconditionFailedException(
        'El total de horas no puede ser mayor a 7.'
      )
    }
    if (totalMinutos > 59) {
      throw new PreconditionFailedException(
        'El total de minutos no puede ser mayor a 59.'
      )
    }
    const totalEnMinutos = totalDias * 8 * 60 + totalHoras * 60 + totalMinutos

    const saldoEnMinutos = diasSaldo * 8 * 60 + horasSaldo * 60 + minutosSaldo

    if (saldoEnMinutos > totalEnMinutos) {
      throw new PreconditionFailedException(
        'El total de tiempo debe ser mayor al saldo disponible considerando días, horas y minutos.'
      )
    }

    await this.saldoRepository.actualizarSaldoRecursos(
      id,
      saldoDatos,
      usuarioAuditoria,
      transaccion
    )
    return { id }
  }
}
