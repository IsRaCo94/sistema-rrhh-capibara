import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { Messages } from '../../../common/constants/response-messages'
import {
  ActualizarFeriadoDto,
  CrearFeriadoDto,
  FiltroFeriadosDto,
} from '../dto/feriados.dto'
import { FeriadosRepository } from '../repository/feriados.repository'
import {
  FeriadosExternoService,
  feriadosNacionalesType,
} from '../../../core/external-services/feriados-externo/feriados-externo.service'
import { DateService } from '../../../common/lib/date.service'
import { DepartamentoService } from '../../ubicaciones/service/departamento.service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { EntityManager } from 'typeorm'

@Injectable()
export class FeriadosService extends BaseService {
  constructor(
    private feriadosRepository: FeriadosRepository,
    @Inject(FeriadosExternoService)
    private feriadosExternoService: FeriadosExternoService,
    @Inject(DepartamentoService)
    private readonly departamentoService: DepartamentoService,
    @Inject(UsuarioRepository)
    private readonly usuarioRepository: UsuarioRepository
  ) {
    super()
  }

  async crearFeriado(crearFeriadoDto: CrearFeriadoDto, usuarioAuditoria: any) {
    try {
      crearFeriadoDto.diaferiado = crearFeriadoDto.dia
      if (!crearFeriadoDto.anio) {
        crearFeriadoDto.anio = DateService.obtenerGestionActual()
      }

      const fechaHabil = DateService.obtenerFechaHabilDeUnaFecha(
        `${crearFeriadoDto.mes}/${crearFeriadoDto.dia}/${crearFeriadoDto.anio}`
      )

      crearFeriadoDto.dia = Number(
        DateService.obtenerDiaDeFechaDDMMYY(fechaHabil)
      )
      crearFeriadoDto.mes = Number(
        DateService.obtenerFechaMesDDMMYY(fechaHabil)
      )
      return await this.feriadosRepository.crear(
        crearFeriadoDto,
        usuarioAuditoria
      )
    } catch (error) {
      throw new NotFoundException(error.message)
    }
  }

  async actualizarFeriado(
    id: string,
    actualizarFeriadoDto: ActualizarFeriadoDto,
    usuarioAuditoria: string
  ) {
    try {
      await this.validarFeriadoPorId(id)

      actualizarFeriadoDto.diaferiado = actualizarFeriadoDto.dia
      if (!actualizarFeriadoDto.anio) {
        actualizarFeriadoDto.anio = DateService.obtenerGestionActual()
      }

      const res = DateService.obtenerFechaHabilDeUnaFecha(
        `${actualizarFeriadoDto.mes}/${actualizarFeriadoDto.dia}/${actualizarFeriadoDto.anio}`
      )

      actualizarFeriadoDto.dia = Number(
        DateService.obtenerDiaDeFechaDDMMYY(res)
      )
      actualizarFeriadoDto.mes = Number(DateService.obtenerFechaMesDDMMYY(res))
      await this.feriadosRepository.actualizar(
        id,
        actualizarFeriadoDto,
        usuarioAuditoria
      )
      return { id }
    } catch (error) {
      throw new Error(error)
    }
  }

  protected async validarFeriadoPorId(id: string) {
    try {
      const feriado = await this.feriadosRepository.buscarPorId(id)
      if (!feriado) {
        throw new BadRequestException(Messages.EXCEPTION_NOT_FOUND)
      }
      return feriado
    } catch (error) {
      throw new Error(error)
    }
  }

  async eliminarFeriado(id: string): Promise<void> {
    try {
      await this.validarFeriadoPorId(id)
      await this.feriadosRepository.eliminar(id)
    } catch (error) {
      throw new Error(error)
    }
  }

  async listar(filtroFeriadosDto: FiltroFeriadosDto) {
    try {
      if (filtroFeriadosDto.filtroFechaFeriado) {
        filtroFeriadosDto.filtroFechaFeriadoObject = {
          dia: DateService.obtenerFechaDia(
            filtroFeriadosDto.filtroFechaFeriado
          ),
          mes: DateService.obtenerFechaMes(
            filtroFeriadosDto.filtroFechaFeriado
          ),
          anio: DateService.obtenerGestion(
            filtroFeriadosDto.filtroFechaFeriado
          ),
        }
      }
      return await this.feriadosRepository.listar(filtroFeriadosDto)
    } catch (error) {
      throw new Error(error)
    }
  }

  async verificarFecha(dia: number, mes: number, transaccion?: EntityManager) {
    return await this.feriadosRepository.verificarFecha(dia, mes, transaccion)
  }

  async verificarFeriadoPorFecha(fechaFeriado: string) {
    return await this.feriadosRepository.verificarFeriadoPorFecha(fechaFeriado)
  }

  async obtenerFeriadoMes(
    idUsuario: string,
    fechaInicio: string,
    fechaFinal: string,
    transaccion?: EntityManager
  ) {
    const usuario = await this.usuarioRepository.buscarPorId(
      idUsuario,
      transaccion
    )
    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }
    const mesActual = DateService.obtenerMes(fechaInicio)
    const mesAnterior = DateService.obtenerMes(fechaFinal)
    const feriados =
      await this.feriadosRepository.obtenerFeriadosDepartamentoPorRango(
        usuario.idDepartamento,
        mesAnterior,
        mesActual,
        transaccion
      )
    const fechasFeriados = feriados.map((feriado) =>
      DateService.armarFechaMesDia(
        feriado.diaFeriado,
        feriado.mes,
        feriado.anio
      )
    )
    const anioNuevo = feriados.find(
      (feriado) =>
        feriado.dia === 1 &&
        feriado.mes === 1 &&
        feriado.anio === DateService.obtenerSiguienteGestion()
    )
    if (!anioNuevo) {
      const anio = DateService.obtenerSiguienteGestion()
      fechasFeriados.push(DateService.armarFechaMesDia(1, 1, anio))
    }
    return fechasFeriados
  }

  async obtenerFechaRegularizacionFeriado(
    idUsuario: string,
    fecha: string,
    cantidadDias: number,
    transaccion?: EntityManager
  ) {
    const fechaAtras =
      DateService.obtenerFechaCantidadDeDiasAnteriores(cantidadDias)
    const mesActual = DateService.obtenerMes(fecha)
    const mesAnterior = DateService.obtenerMes(fechaAtras)
    const usuario = await this.usuarioRepository.buscarPorId(
      idUsuario,
      transaccion
    )
    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    const feriados =
      await this.feriadosRepository.obtenerFeriadosDepartamentoPorRango(
        usuario.idDepartamento,
        mesAnterior,
        mesActual,
        transaccion
      )

    const fechasFeriados = feriados.map((feriado) =>
      DateService.armarFechaMesDia(
        feriado.diaFeriado,
        feriado.mes,
        feriado.anio
      )
    )

    const fechaMinima = DateService.obtenerFechaMinimaHabil(
      fecha,
      cantidadDias,
      fechasFeriados
    )
    return fechaMinima
  }

  async listarPorId(id: string) {
    try {
      return await this.validarFeriadoPorId(id)
    } catch (error) {
      throw new Error(error)
    }
  }

  async sincronizarFeriadosConServicioExterno(
    usuarioAuditoria: string
  ): Promise<boolean> {
    try {
      await this.procesarFeriadosNacionales(usuarioAuditoria).finally(
        async () => {
          await this.procesarFeriadosDepartamentales(usuarioAuditoria)
        }
      )
    } catch (error) {
      throw new Error(
        'Sincronizacion errada error con servicio externo' + error
      )
    }
    return true
  }

  async procesarFeriadosNacionales(usuarioAuditoria: string) {
    const anio = DateService.obtenerGestionActual()
    const repuestaFeriadosNacionales =
      await this.feriadosExternoService.obtenerFeriadosNacionales(String(anio))
    if (!repuestaFeriadosNacionales) {
      throw new Error('Error al obtener feriados Nacionales servicio externo')
    }
    for (const feriadoNacionalExterno of repuestaFeriadosNacionales) {
      await this.crearEditarFeriado(
        feriadoNacionalExterno,
        true,
        usuarioAuditoria
      )
    }
  }

  async procesarFeriadosDepartamentales(usuarioAuditoria: string) {
    const anio = DateService.obtenerGestionActual()
    const departamentos = await this.departamentoService.listarTodos()
    if (!(departamentos[0].length > 0)) {
      throw new PreconditionFailedException(
        'No se encontraron departamentos registrados.'
      )
    }
    for (const departamento of departamentos[0]) {
      let respuestaFeriadosDepartamentales =
        await this.obtenerFeriadosDepartamentales(String(departamento.id), anio)

      if (respuestaFeriadosDepartamentales[0].length === 0) {
        respuestaFeriadosDepartamentales =
          await this.obtenerFeriadosDepartamentales(
            String(departamento.id),
            anio - 1
          )
      }
      if (!respuestaFeriadosDepartamentales) {
        continue
      }
      for (const feriado of respuestaFeriadosDepartamentales[0]) {
        await this.crearEditarFeriado(
          {
            _id: String(feriado.id),
            motivo: [String(feriado.nombre)],
            fecha: `${anio}-${feriado.mes}-${feriado.diaFeriado}`,
            idDepartamento: departamento.id,
          },
          false,
          usuarioAuditoria
        )
      }
    }
  }

  async obtenerFeriadosDepartamentales(departamentoId: string, anio: number) {
    return await this.feriadosRepository.listar({
      idDepartamento: departamentoId,
      pagina: 1,
      limite: 10,
      saltar: 0,
      anio: anio,
    })
  }

  async crearEditarFeriado(
    feriado: feriadosNacionalesType,
    esFeriadoNacional: boolean,
    usuarioAuditoria: string
  ) {
    const feridoRegistrado =
      await this.feriadosRepository.buscarFechaPorDiaMesAnio(
        DateService.obtenerFechaDia(feriado.fecha),
        DateService.obtenerFechaMes(feriado.fecha),
        DateService.obtenerGestion(feriado.fecha)
      )
    if (feridoRegistrado) {
      await this.actualizarFeriado(
        String(feridoRegistrado.id),
        {
          dia: feridoRegistrado.diaFeriado,
          esFeriadoNacional: feridoRegistrado.esFeriadoNacional,
          mes: feridoRegistrado.mes,
          anio: feridoRegistrado.anio,
          nombre: feriado.motivo[0],
          diaferiado: feridoRegistrado.diaFeriado,
          idDepartamento: feridoRegistrado.idDepartamento
            ? feridoRegistrado.idDepartamento
            : undefined,
        },
        usuarioAuditoria
      )
    } else {
      await this.crearFeriado(
        {
          dia: DateService.obtenerFechaDia(feriado.fecha),
          esFeriadoNacional: esFeriadoNacional,
          mes: DateService.obtenerFechaMes(feriado.fecha),
          anio: DateService.obtenerGestion(feriado.fecha),
          nombre: feriado.motivo[0],
          diaferiado: DateService.obtenerFechaDia(feriado.fecha),
          idDepartamento:
            !esFeriadoNacional && feriado.idDepartamento
              ? feriado.idDepartamento
              : undefined,
        },
        usuarioAuditoria
      )
    }
  }

  async obtenerFeriadosPorDepartamento(idUsuario: string) {
    const usuario = await this.usuarioRepository.buscarPorId(idUsuario)
    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }
    return await this.feriadosRepository.obtenerFeriadosPorDepartamento(
      usuario.idDepartamento
    )
  }

  async obtenerFeriadoPorMes(fecha: string) {
    return await this.feriadosRepository.obtenerFeriadoPorMes(
      DateService.obtenerFechaMes(fecha),
      DateService.obtenerGestion(fecha)
    )
  }

  async omitirFeriadosYFinDeSemana(
    idUsuario: string,
    fechaInicio: string,
    fechaFinal: string
  ) {
    if (
      !DateService.esFechaValida(fechaInicio) ||
      !DateService.esFechaValida(fechaFinal)
    ) {
      throw new PreconditionFailedException(Messages.FECHAS_NO_VALIDAS)
    }

    const feriados = await this.obtenerFeriadoMes(
      idUsuario,
      fechaInicio,
      fechaFinal
    )

    const fechasEnRango: string[] = []
    let fechaActual = DateService.obtenerFecha(fechaInicio).startOf('day')
    const fechaFinalDayjs = DateService.obtenerFecha(fechaFinal).startOf('day')

    while (
      fechaActual.isBefore(fechaFinalDayjs) ||
      fechaActual.isSame(fechaFinalDayjs)
    ) {
      fechasEnRango.push(
        DateService.formatearFechaYYYYMMDD(fechaActual.toString())
      )
      fechaActual = fechaActual.add(1, 'day')
    }

    const fechasSinFeriadosYSinFinesDeSemana = fechasEnRango.filter((fecha) => {
      const diaSemana = DateService.obtenerDia(fecha)
      return !feriados.includes(fecha) && diaSemana !== 0 && diaSemana !== 6
    })

    return fechasSinFeriadosYSinFinesDeSemana
  }

  async obtenerFeriadosRangoFechas(fechaInicio: string, fechaFinal: string) {
    if (
      !DateService.esFechaValida(fechaInicio) ||
      !DateService.esFechaValida(fechaFinal)
    ) {
      return []
    }

    const feriados = await this.feriadosRepository.obtenerFeriadosRangoFechas(
      fechaInicio,
      fechaFinal
    )

    const feriadosFormatoString = feriados.map((feriado) => {
      const dia = feriado.dia.toString().padStart(2, '0')
      const mes = feriado.mes.toString().padStart(2, '0')
      return `${feriado.anio}-${mes}-${dia}`
    })
    return feriadosFormatoString
  }
}
