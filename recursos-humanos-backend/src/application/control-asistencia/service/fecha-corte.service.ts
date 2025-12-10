import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { FechaCorteRepository } from '../repository/fecha-corte.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  ActualizarFechaCorteDto,
  ActualizarPeriodoDto,
  ActualizarPeriodosPorGestionDto,
  CrearPeriodoDto,
  CrearPeriodosPorGestionDto,
} from '../dto/fecha-corte.dto'
import { DateService } from '../../../common/lib/date.service'
import { EntityManager } from 'typeorm'
import { Cron } from '@nestjs/schedule'
import { Messages } from '../../../common/constants/response-messages'
import { FechaCorteEstado } from '../entity/fecha-corte.entity'
import {
  ACTUALIZAR_PERIDOS_DE_CORTE,
  CANTIDAD_REPORTES_REFRIGERIO,
  Status,
  TipoCorte,
  TiposReporte,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { ConfiguracionSistemaRepository } from '../../../application/configuracion-sistema/configuracion-sistema.repository'
import { BaseService } from '../../../common/base/base-service'
import { FiltrosListaReportesAsistencia } from '../dto/asistencia.dto'

@Injectable()
export class FechaCorteService extends BaseService {
  constructor(
    @Inject(FechaCorteRepository)
    private fechaCorteRepository: FechaCorteRepository,
    @Inject(ConfiguracionSistemaRepository)
    private configuracionSistemaRepository: ConfiguracionSistemaRepository
  ) {
    super()
  }

  async obtenerFechaCorteEnCurso(
    tipoCorte?: string,
    transaccion?: EntityManager
  ) {
    const fechaCorteEnCurso =
      await this.fechaCorteRepository.obtenerFechaCorteEnCurso(
        tipoCorte,
        transaccion
      )
    if (!fechaCorteEnCurso)
      throw new PreconditionFailedException(
        'No hay registro de un periodo de cierre en curso.'
      )
    return fechaCorteEnCurso
  }

  async obtenerFechaCorteEnCursoPorFecha(
    fecha: string,
    transaction?: EntityManager
  ) {
    return await this.fechaCorteRepository.obtenerFechaCorteEnCursoPorFecha(
      fecha,
      transaction
    )
  }

  async obtenerFechaCorteSinReporte(
    fecha: string,
    tipoAsignacion: string,
    transaction?: EntityManager
  ) {
    return await this.fechaCorteRepository.obtenerFechaCorteSinReporte(
      fecha,
      tipoAsignacion,
      transaction
    )
  }

  async obtenerGestiones(paginacionQueryDto: PaginacionQueryDto) {
    return await this.fechaCorteRepository.obtenerGestiones(paginacionQueryDto)
  }

  async obtenerFechasCortes(
    paginacionQueryDto: PaginacionQueryDto,
    tipoCorte: TipoCorte
  ) {
    return await this.fechaCorteRepository.obtenerFechasCortes(
      paginacionQueryDto,
      tipoCorte
    )
  }

  async listarPeriodos(
    tipoCorte: TipoCorte,
    estados?: Status[],
    gestion?: number,
    tipoAsignacion?: string
  ) {
    return await this.fechaCorteRepository.listarPeriodos(
      tipoCorte,
      estados,
      gestion,
      tipoAsignacion
    )
  }

  async listarPeriodosAsistencia(tipoCorte: TipoCorte) {
    return await this.fechaCorteRepository.listarPeriodosAsistencia(tipoCorte)
  }

  async obtenerFechasCorteConReportesCompletos(tipoCorte: TipoCorte) {
    const fechasCorteDocumento = await this.obtenerPeriodoDocumentoRelacionados(
      tipoCorte
    )
    const idsFechasCorte: string[] = []
    for (const fechaCorte of fechasCorteDocumento) {
      let cantidadReportes = 0
      for (const documento of fechaCorte.documento) {
        if (documento.tipoReporte === TiposReporte.ITEM) {
          cantidadReportes++
        }
        if (documento.tipoReporte === TiposReporte.CONSULTORIA) {
          cantidadReportes++
        }
        if (documento.tipoReporte === TiposReporte.TODOS) {
          cantidadReportes++
        }
      }
      if (cantidadReportes === CANTIDAD_REPORTES_REFRIGERIO) {
        idsFechasCorte.push(fechaCorte.id)
      }
    }
    return idsFechasCorte
  }

  async obtenerPeriodosSinDocumentos(tipoCorte: TipoCorte) {
    const idsFechasCorteConDocumento =
      await this.obtenerFechasCorteConReportesCompletos(tipoCorte)
    if (idsFechasCorteConDocumento.length) {
      const todasFechasCorte =
        await this.fechaCorteRepository.obtenerTodosPeriodos(
          tipoCorte,
          idsFechasCorteConDocumento
        )
      return todasFechasCorte
    }
    return await this.fechaCorteRepository.obtenerTodosPeriodos(
      tipoCorte,
      idsFechasCorteConDocumento
    )
  }

  async actualizarFechaCorte(
    id: string,
    fechaCorteDto: ActualizarFechaCorteDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.fechaCorteRepository.actualizarFechaCorte(
      id,
      fechaCorteDto,
      usuarioAuditoria,
      transaction
    )
  }

  /**
   * Valida una lista de periodos de corte según la lógica de negocio. Lanza un error si alguna de las validaciones falla.
   * @param {Object} parametros - Objeto que contiene los parámetros para la validación.
   * parametros tiene los siguientes atributos:
   * @param {CrearPeriodoDto[]} parametros.periodos - Los periodos a validar.
   * @param {number} parametros.gestionAActualizar - Año de la gestión que se está editando o creando.
   * @param {CrearPeriodoDto} parametros.periodoAnterior - Periodo de referencia previo.
   * @param {boolean} parametros.esGestionCompleta - Bandera que define si la gestión incluye todos los meses del año, empezando desde enero.
   */

  validarListaPeriodos({
    periodos,
    gestionAActualizar,
    periodoAnterior,
    esGestionCompleta,
  }: {
    periodos: CrearPeriodoDto[]
    gestionAActualizar: number
    periodoAnterior: CrearPeriodoDto
    esGestionCompleta: boolean
  }) {
    periodos.sort((periodo1, periodo2) => periodo1.mes - periodo2.mes)

    if (esGestionCompleta) {
      const estanTodosLosMeses = periodos.every((p, i) => p.mes === i)
      if (periodos.length !== 12 && estanTodosLosMeses) {
        throw new PreconditionFailedException(
          'La configuracion debe empezar en Enero'
        )
      }
    }

    let fechaFinAnterior = periodoAnterior.fechaFinal
    if (periodos.length > 0) {
      const esSecuencial = DateService.fechaMenorA(
        fechaFinAnterior,
        periodos[0].fechaInicial
      )

      if (!esSecuencial) {
        throw new PreconditionFailedException(
          `La fecha inicial de la fecha de corte debe ser después del ${DateService.obtenerFormatoDDMMYYYY(
            fechaFinAnterior
          )}`
        )
      }
    }

    const esFechasSecunciales = periodos.every((periodo) => {
      const esSecuencial = DateService.fechaMenorA(
        fechaFinAnterior,
        periodo.fechaInicial
      )

      fechaFinAnterior = periodo.fechaFinal
      return esSecuencial
    })

    if (!esFechasSecunciales) {
      throw new PreconditionFailedException(
        'Todas las fechas de los periodos deben ser consecutivas una despues de otra.'
      )
    }

    let fechaFinalAnterior = '-1'
    if (periodos.length > 0) {
      const esFechaInicialCorrecta = periodos.every((periodo, index) => {
        const esFechaInicialCorrecta =
          index === 0
            ? true
            : DateService.obtenerFechaDelDiaSiguiente(
                fechaFinalAnterior,
                'DD/MM/YYYY'
              ) === DateService.obtenerFormatoDDMMYYYY(periodo.fechaInicial)
        fechaFinalAnterior = periodo.fechaFinal
        return esFechaInicialCorrecta
      })
      if (!esFechaInicialCorrecta) {
        throw new PreconditionFailedException(
          'La fecha inicial debe ser siguiente a la fecha final del mes anterior.'
        )
      }
    }

    const gestionCorrecta = periodos.every((periodo) => {
      const esFechaFinalMismaGestion =
        DateService.obtenerGestion(periodo.fechaFinal) === gestionAActualizar

      const gestionFechaInicial = DateService.obtenerGestion(
        periodo.fechaInicial
      )

      const esFechaInicialMismaGestion =
        periodo.mes === 1
          ? gestionFechaInicial === gestionAActualizar - 1 ||
            gestionFechaInicial === gestionAActualizar
          : gestionFechaInicial === gestionAActualizar

      return esFechaFinalMismaGestion && esFechaInicialMismaGestion
    })

    if (!gestionCorrecta) {
      throw new PreconditionFailedException(
        `Todos las fechas deben ser de la gestión ${gestionAActualizar}.
          Si es enero puede empezar en diciembre de ${gestionAActualizar - 1}`
      )
    }

    const mesAproximando = 1

    const sonFechasAprox = periodos.every((periodo) => {
      const nroMes = DateService.obtenerFechaMes(periodo.fechaFinal)

      return (
        nroMes >= periodo.mes - mesAproximando &&
        nroMes <= periodo.mes + mesAproximando
      )
    })

    if (!sonFechasAprox) {
      throw new PreconditionFailedException(
        `Las fechas del periodo deben ser aproximadas al mes que corresponde`
      )
    }
  }

  async crearPeriodos(
    periodosDto: CrearPeriodosPorGestionDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const respuesta = await this.fechaCorteRepository.crearPeriodos(
      periodosDto.periodos,
      periodosDto.tipo,
      usuarioAuditoria,
      transaction
    )
    return respuesta
  }

  async crearGestion(
    periodosDto: CrearPeriodosPorGestionDto,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const ultimoRegistro =
        await this.fechaCorteRepository.obtenerUltimoRegistro({
          tipoCorte: periodosDto.tipo,
          tipoAsignacion: periodosDto.tipoAsignacion,
          transaction,
        })
      if (ultimoRegistro) {
        const periodoAnterior: CrearPeriodoDto = {
          mes: ultimoRegistro.mes,
          gestion: ultimoRegistro.gestion,
          fechaInicial: ultimoRegistro['fecha_inicial'],
          fechaFinal: ultimoRegistro['fecha_final'],
          estado: ultimoRegistro['_estado'],
          tipoAsignacion: periodosDto.tipoAsignacion,
        }

        const gestionCorrecta = periodoAnterior.gestion + 1
        this.validarListaPeriodos({
          periodos: periodosDto.periodos,
          gestionAActualizar: gestionCorrecta,
          periodoAnterior: periodoAnterior,
          esGestionCompleta: true,
        })
      } else {
        const gestionACrear = DateService.obtenerGestionActual()

        const periodoReferenciaAnterior = {
          fechaInicial: DateService.obtenerFecha(
            `11-01-${gestionACrear - 1}`
          ).toString(),
          fechaFinal: DateService.obtenerFecha(
            `11-30-${gestionACrear - 1}`
          ).toString(),
          gestion: gestionACrear - 1,
          mes: 12,
          estado: Status.CLOSED,
          tipoAsignacion: periodosDto.tipoAsignacion,
        }
        this.validarListaPeriodos({
          periodos: periodosDto.periodos,
          gestionAActualizar: gestionACrear,
          periodoAnterior: periodoReferenciaAnterior,
          esGestionCompleta: false,
        })
      }

      const respuesta = await this.crearPeriodos(
        periodosDto,
        usuarioAuditoria,
        transaction
      )

      if (respuesta && ultimoRegistro)
        await this.actualizarEstadoPeriodoCierre(periodosDto.tipoAsignacion)
    }
    return await this.fechaCorteRepository.runTransaction(op)
  }

  async actualizarGestion(
    periodosPorGestionDto: ActualizarPeriodosPorGestionDto,
    usuarioAuditoria: string,
    gestion: number
  ) {
    const periodos = await Promise.all(
      periodosPorGestionDto.periodos.map(async (periodo) => {
        const periodoAntiguo = await this.fechaCorteRepository.buscarPorId(
          periodo.id
        )
        if (periodoAntiguo) {
          return { ...periodoAntiguo, ...periodo }
        } else {
          return null
        }
      })
    )

    if (periodos.some((periodo) => periodo === null)) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    const periodosEditables: ActualizarPeriodoDto[] = periodos.filter(
      (periodo) => periodo?.estado !== FechaCorteEstado.CLOSED
    ) as ActualizarPeriodoDto[]

    const existenPeriodosCerrados = periodos.some(
      (periodo) => periodo?.estado === FechaCorteEstado.CLOSED
    )

    const gestionABuscar = existenPeriodosCerrados ? gestion : gestion - 1
    const estadoABuscar = existenPeriodosCerrados
      ? FechaCorteEstado.CLOSED
      : null

    const ultimoRegistro: ActualizarPeriodoDto =
      await this.fechaCorteRepository.obtenerUltimoRegistro({
        gestion: gestionABuscar,
        estado: estadoABuscar,
        tipoCorte: periodosPorGestionDto.tipo,
        tipoAsignacion: periodosPorGestionDto.tipoAsignacion,
      })

    if (ultimoRegistro) {
      const ultimoRegistroPeriodo: ActualizarPeriodoDto = {
        id: ultimoRegistro.id,
        mes: ultimoRegistro.mes,
        gestion: ultimoRegistro.gestion,
        fechaInicial: ultimoRegistro['fecha_inicial'],
        fechaFinal: ultimoRegistro['fecha_final'],
        estado: ultimoRegistro['_estado'],
        tipoAsignacion: ultimoRegistro.tipoAsignacion,
      }
      this.validarListaPeriodos({
        periodos: periodosEditables,
        gestionAActualizar: gestion,
        periodoAnterior: ultimoRegistroPeriodo,
        esGestionCompleta: true,
      })
    } else {
      const periodoReferenciaFake = {
        fechaInicial: DateService.obtenerFecha(
          `11-01-${gestion - 1}`
        ).toString(),
        fechaFinal: DateService.obtenerFecha(`11-30-${gestion - 1}`).toString(),
        gestion: gestion - 1,
        mes: 12,
        estado: Status.CLOSED,
        tipoAsignacion: periodosPorGestionDto.tipoAsignacion,
      }
      this.validarListaPeriodos({
        periodos: periodosEditables,
        gestionAActualizar: gestion,
        periodoAnterior: periodoReferenciaFake,
        esGestionCompleta: false,
      })
    }

    const respuesta = await this.fechaCorteRepository.actualizarPeriodos(
      periodosEditables,
      usuarioAuditoria
    )

    if (respuesta)
      await this.actualizarEstadoPeriodoCierre(
        periodosPorGestionDto.tipoAsignacion
      )

    return respuesta
  }

  async obtenerPeriodoDocumentoRelacionados(tipoCorte: string) {
    return await this.fechaCorteRepository.obtenerPeriodoDocumentoRelacionados(
      tipoCorte
    )
  }

  async obtenerDocumentosAsistencia(
    filtros: FiltrosListaReportesAsistencia,
    tipoCorte: string
  ) {
    return await this.fechaCorteRepository.obtenerDocumentosAsistencia(
      filtros,
      tipoCorte
    )
  }

  async obtenerIdsFechasCortePorGestion(gestion: number) {
    const respuesta = await this.fechaCorteRepository.obtenerIdsFechaCorte(
      gestion
    )
    return respuesta
  }

  async obtenerPeriodoEnCurso() {
    return await this.fechaCorteRepository.obtenerPeriodoEnCurso()
  }

  @Cron(ACTUALIZAR_PERIDOS_DE_CORTE)
  async actualizarEstadoPeriodoCierre(
    tipoAsignacion?: string,
    gestion?: number,
    query?: PaginacionQueryDto,
    usuarioAuditoria?: string
  ) {
    this.logger.info('Actualizando estado de los periodos de cierre')
    const op = async (transaction: EntityManager) => {
      const fechaActual = DateService.obtenerFechaActual()

      const fechaCorteVigente =
        await this.fechaCorteRepository.obtenerFechaCortePorFechaActual(
          fechaActual.format('YYYY-MM-DD'),
          query?.filtro,
          gestion,
          transaction,
          tipoAsignacion
        )

      if (fechaCorteVigente.length === 0) {
        throw new NotFoundException(
          `No se encontró un periodo de cierre vigente para la fecha ${fechaActual.format(
            'YYYY-MM-DD'
          )}, o la gestión ya finalizó`
        )
      }

      if (fechaCorteVigente.length > 1) {
        const fechaCorteVigenteAsistencia = fechaCorteVigente.filter(
          (fc) => fc.tipo === TipoCorte.ASISTENCIA
        )

        const fechaCorteVigenteRefrigerio = fechaCorteVigente.filter(
          (fc) => fc.tipo === TipoCorte.REFRIGERIO
        )

        const fechasCortesAsistencia =
          await this.fechaCorteRepository.obtenerFechasCortesPorTipoCorteOGestion(
            TipoCorte.ASISTENCIA,
            gestion,
            tipoAsignacion,
            transaction
          )
        const fechasCortesRefrigerio =
          await this.fechaCorteRepository.obtenerFechasCortesPorTipoCorteOGestion(
            TipoCorte.REFRIGERIO,
            gestion,
            tipoAsignacion,
            transaction
          )
        const idsFechaCorteAsistenciaParaCerrar = fechasCortesAsistencia
          .filter(
            (fc) =>
              fc.fechaFinal < fechaCorteVigenteAsistencia[0].fechaFinal &&
              fc.estado !== FechaCorteEstado.FINISHED
          )
          .map((fc) => fc.id)

        const idsFechaCorteRefrigerioParaCerrar =
          fechasCortesRefrigerio
            ?.filter(
              (fc) =>
                fc.fechaFinal < fechaCorteVigenteRefrigerio[0].fechaFinal &&
                fc.estado !== FechaCorteEstado.FINISHED
            )
            .map((fc) => fc.id) || []

        if (idsFechaCorteAsistenciaParaCerrar.length > 0) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            idsFechaCorteAsistenciaParaCerrar,
            FechaCorteEstado.FINISHED,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }

        if (idsFechaCorteRefrigerioParaCerrar.length > 0) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            idsFechaCorteRefrigerioParaCerrar,
            FechaCorteEstado.FINISHED,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }

        const idsFechaCorteAsistenciaParaPendiente = fechasCortesAsistencia
          .filter(
            (fc) =>
              fc.fechaFinal > fechaCorteVigenteAsistencia[0].fechaFinal &&
              fc.estado !== FechaCorteEstado.PENDING
          )
          .map((fc) => fc.id)
        const idsFechaCorteRefrigerioParaPendiente = fechasCortesRefrigerio
          .filter(
            (fc) =>
              fc.fechaFinal > fechaCorteVigenteRefrigerio[0].fechaFinal &&
              fc.estado !== FechaCorteEstado.PENDING
          )
          .map((fc) => fc.id)

        if (idsFechaCorteAsistenciaParaPendiente.length > 0) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            idsFechaCorteAsistenciaParaPendiente,
            FechaCorteEstado.PENDING,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }

        if (idsFechaCorteRefrigerioParaPendiente.length > 0) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            idsFechaCorteRefrigerioParaPendiente,
            FechaCorteEstado.PENDING,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }
        if (
          fechaCorteVigenteAsistencia[0].estado !== FechaCorteEstado.IN_PROGRES
        ) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            [fechaCorteVigenteAsistencia[0].id],
            FechaCorteEstado.IN_PROGRES,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }
        if (
          fechaCorteVigenteRefrigerio.length > 0 &&
          fechaCorteVigenteRefrigerio[0].estado !== FechaCorteEstado.IN_PROGRES
        ) {
          await this.fechaCorteRepository.actualizarEstadoFechasCortes(
            [fechaCorteVigenteRefrigerio[0].id],
            FechaCorteEstado.IN_PROGRES,
            usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA,
            transaction
          )
        }

        return true
      }

      const fechasCortes =
        await this.fechaCorteRepository.obtenerFechasCortesPorTipoCorteOGestion(
          fechaCorteVigente[0].tipo,
          fechaCorteVigente[0].gestion,
          tipoAsignacion
        )
      const idsParaCerrar = fechasCortes
        .filter(
          (fc) =>
            fc.fechaFinal < fechaCorteVigente[0].fechaFinal &&
            fc.estado !== FechaCorteEstado.FINISHED
        )
        .map((fc) => fc.id)

      if (idsParaCerrar.length > 0) {
        await this.fechaCorteRepository.actualizarEstadoFechasCortes(
          idsParaCerrar,
          FechaCorteEstado.FINISHED,
          usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA
        )
      }

      const idsParaPendiente = fechasCortes
        .filter(
          (fc) =>
            fc.fechaFinal > fechaCorteVigente[0].fechaFinal &&
            fc.estado !== FechaCorteEstado.PENDING
        )
        .map((fc) => fc.id)

      if (idsParaPendiente.length > 0) {
        await this.fechaCorteRepository.actualizarEstadoFechasCortes(
          idsParaPendiente,
          FechaCorteEstado.PENDING,
          usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA
        )
      }

      if (fechaCorteVigente[0].estado !== FechaCorteEstado.IN_PROGRES) {
        await this.fechaCorteRepository.actualizarEstadoFechasCortes(
          [fechaCorteVigente[0].id],
          FechaCorteEstado.IN_PROGRES,
          usuarioAuditoria ? usuarioAuditoria : USUARIO_SISTEMA
        )
      }
      return true
    }
    return await this.fechaCorteRepository.runTransaction(op)
  }

  async obtenerFechaCortePorFecha(
    fechaActual: string,
    tipoCorte?: string,
    gestion?: number,
    transaction?: EntityManager
  ) {
    return await this.fechaCorteRepository.obtenerFechaCortePorFechaActual(
      fechaActual,
      tipoCorte,
      gestion,
      transaction
    )
  }

  async obtenerFechaCortePorFechaSinGestion(
    fechaActual: string,
    tipoCorte?: string,
    transaction?: EntityManager
  ) {
    return await this.fechaCorteRepository.obtenerFechaCortePorFechaActualSinGestion(
      fechaActual,
      tipoCorte,
      transaction
    )
  }

  async obtenerFechaCorte(fecha: string, transaccion?: EntityManager) {
    return await this.fechaCorteRepository.obtenerFechaCorte(fecha, transaccion)
  }

  async obtenerFechaCortePorId(id: string) {
    return await this.fechaCorteRepository.buscarPorId(id)
  }
}
