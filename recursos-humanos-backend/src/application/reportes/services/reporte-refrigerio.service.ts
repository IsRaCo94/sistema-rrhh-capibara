import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  CrearReporteDto,
  FiltrosListaReportesAsistencia,
} from '../../../application/control-asistencia/dto/asistencia.dto'
import { DiasMesDto } from '../dto/asistencias-reportes.dto'
import { CadenaService } from '../../../common/lib/cadena.service'
import { DateService } from '../../../common/lib/date.service'
import {
  AusenciaAsistenciaType,
  DiasRefrigerio,
  AbreviacionReporteRefrigerio,
  TipoAusencia,
  TiposDocumento,
  siglasRefrigerio,
  LicenciasConRefrigerio,
  CodigoParametricas,
  TiposReporte,
  PermisoAsueto,
  TipoPermisos,
} from '../../../common/constants'
import { HTMLPdfService } from '../../../common/lib/pdf.service'
import { ReporteadorService } from '../../../core/external-services/reportes/reporteador.service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { AsistenciaService } from '../../../application/control-asistencia/service/asistencia.service'
import dayjs from 'dayjs'
import { Asistencia } from '../../../application/control-asistencia/entity/asistencia.entity'
import { FechaCorteService } from '../../../application/control-asistencia/service/fecha-corte.service'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { EntityManager } from 'typeorm'
import { DocumentoEstado } from '../../../application/solicitud-salida/entities/documento.entity'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { TextService } from '../../../common/lib/text.service'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { DocumentoRepository } from '../../../application/solicitud-salida/repository/documento.repository'
import { AsignacionPuesto } from '../../../application/estructura-organizacional/entity/asignacion-puesto.entity'
import { Persona } from '../../../core/usuario/entity/persona.entity'
import { HorarioHoraService } from '../../../common/lib/horario-hora/hora.service'
import { JustificacionService } from '../../../application/solicitud-salida/service/justificacion.service'
import { FeriadosService } from '../../../application/control-asistencia/service/feriados.service'
import { registroObservacionReporte } from '../../../application/control-asistencia/dto/data.dto'
import { FiltroReporteAsistenciaDto } from '../dto/filtro-reportes.dto'
import { CarboneService } from '../../../core/external-services/carbone/carbone.service'
import { CarboneInterface } from '../../../core/external-services/carbone/interfaces/carbone.interface'
import { createReadStream } from 'fs'
import path from 'path'
import {
  RegistrosReporteRefrigerios,
  ReporteRefrigeriosConsolidado,
} from '../dto/refrigerios-reportes.dto'
import { FechaIngresoRetiro } from '../dto/fechaIngresoRetiroDto'
import { ParametroRepository } from '../../../application/parametro/parametro.repository'
import { EntidadService } from '../../../application/estructura-organizacional/service/entidad.service'
import { Feriados } from '../../../application/control-asistencia/entity/feriados.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { PermisoRepository } from 'src/application/solicitud-salida/repository/permiso.repository'

@Injectable()
export class ReporteRefrigerioService extends BaseService {
  constructor(
    private usuarioRepository: UsuarioRepository,
    private reporteadorService: ReporteadorService,
    private asistenciaService: AsistenciaService,
    private fechaCorteService: FechaCorteService,
    private documentoService: DocumentoService,
    private archivoService: ArchivoService,
    private documentoRepository: DocumentoRepository,
    private justificacionService: JustificacionService,
    private feriadosService: FeriadosService,
    private carboneServicio: CarboneService,
    private parametroRepository: ParametroRepository,
    private entidadService: EntidadService,
    private permisoRepository: PermisoRepository
  ) {
    super()
  }

  private listaJustificacion = {}

  async obtenerJustificacion() {
    const justificaciones =
      await this.justificacionService.obtenerJustificaciones()
    for (const justificacion of justificaciones) {
      this.listaJustificacion[justificacion.id] = justificacion
    }
  }

  obtenerMensaje(observacion: string) {
    if (observacion.toLocaleUpperCase() === AusenciaAsistenciaType.AUSENCIA) {
      return AusenciaAsistenciaType.AUSENCIA.slice(0, 2)
    }
    if (
      observacion.toLocaleUpperCase().indexOf(AusenciaAsistenciaType.FERIADO) >
      -1
    ) {
      return AusenciaAsistenciaType.FERIADO.slice(0, 2)
    }
    const texto = observacion
      .toLocaleUpperCase()
      .replace(AusenciaAsistenciaType.PERMISO, '')
      .replace(AusenciaAsistenciaType.SOLICITUD, '')
    const siglaSolicictudSalida = texto.split(':')
    if (siglaSolicictudSalida[0]) {
      return siglaSolicictudSalida[0]
    }
    return DiasRefrigerio.SIN_TIPO_PERMISO
  }

  PalabraMasRepetida(arr: string[]): string {
    const wordCounts: { [key: string]: number } = {}

    arr.forEach((word) => {
      if (word) {
        wordCounts[word] = (wordCounts[word] || 0) + 1
      }
    })

    let maxCount = 0

    let mostRepeatedWord = ''

    for (const word in wordCounts) {
      if (wordCounts[word] > maxCount) {
        maxCount = wordCounts[word]

        mostRepeatedWord = word
      }
    }

    return mostRepeatedWord
  }

  observacionTieneAusuencia(observacion: string) {
    let contadorAusencia = 0
    if (TipoAusencia.includes(observacion)) {
      contadorAusencia = contadorAusencia + 1
    }
    return contadorAusencia
  }

  observacionTieneInasitencia(observacion: string) {
    let contadorInasistencia = 0
    if (observacion === 'INASISTENCIA') {
      contadorInasistencia = contadorInasistencia + 1
    }
    return contadorInasistencia
  }

  async evaluarAsistencia(asistencia: Asistencia) {
    const esContinuo = this.esHorarioContinuo(asistencia)
    let palabraAbreviada = ''
    if (!asistencia.horario.esRefrigerio) {
      palabraAbreviada = AbreviacionReporteRefrigerio.FALTA
    }

    const observacionesAsistencia = [
      asistencia.arrayObservacionEntradaPrimerPeriodo ?? [],
      asistencia.arrayObservacionSalidaPrimerPeriodo ?? [],
      asistencia.arrayObservacionEntradaSegundoPeriodo ?? [],
      asistencia.arrayObservacionSalidaSegundoPeriodo ?? [],
    ]

    const resultadoArray = this.asistenciaService.agruparObservaciones(
      observacionesAsistencia
    )

    palabraAbreviada = this.verificarVacacion(resultadoArray)
    if (palabraAbreviada === AbreviacionReporteRefrigerio.VACIO) {
      if (asistencia.mereceRefrigerio) {
        return DiasRefrigerio.CORRESPONDE_REFRIGERIO
      }

      if (esContinuo) {
        palabraAbreviada = await this.verificarPermisosHorarioContinuo(
          asistencia,
          resultadoArray
        )
      } else
        palabraAbreviada = await this.verificarPermisosHorarioNormal(
          asistencia,
          resultadoArray
        )
    }
    return palabraAbreviada
  }

  contarDiasHabiles(asistencias: string[]) {
    return asistencias.filter(
      (asistencia) => asistencia !== '' && asistencia !== DiasRefrigerio.FERIADO
    ).length
  }

  contarViajesBajas(asistencias: string[]) {
    return asistencias.filter(
      (asistencia) =>
        asistencia === DiasRefrigerio.CORRESPONDE_REFRIGERIO ||
        asistencia === DiasRefrigerio.INGRESO ||
        asistencia === DiasRefrigerio.RETIRO
    ).length
  }

  calcularTotalDiasPagar(diasHabiles: number, viajesBajas: number) {
    const total = diasHabiles - viajesBajas
    return total < 0 ? diasHabiles : total
  }
  calcularTotalDias(diasHabiles: number, diasNoHabiles: number) {
    const total = diasHabiles - diasNoHabiles
    return total < 0 ? diasHabiles : total
  }

  esFeriado(
    feriados: Feriados[] | undefined,
    Dia: number,
    idDepartamentoUsuario: string
  ) {
    if (!feriados) return false
    const feriado = feriados?.find((feriado) => feriado.dia === Dia)
    let esFeriado = false
    if (feriado) {
      for (const feriado of feriados) {
        if (feriado.dia === Dia) {
          if (feriado.esFeriadoNacional) esFeriado = true
          else if (
            Number(idDepartamentoUsuario) === Number(feriado.idDepartamento)
          )
            esFeriado = true
        }
      }
    }
    return esFeriado
  }
  /**
   * @description Clasifica las asistencias, marcaciones y solicitudes o permisos
   * @param asistencias Asistencia[]
   * @param diasMes number
   * @returns string[]
   */
  async ordenarAsistencias(
    usuario: Usuario,
    diasMes: DiasMesDto[],
    fechasIngresoDesvinculacionArray: FechaIngresoRetiro[],
    feriados?: Feriados[]
  ) {
    let asistencias: Asistencia[] = usuario.asistencia
    const idDepartamentoUsuario = usuario.idDepartamento
    const fechaAsistencia: string[] = []
    const asistenciaSinRepeticion: Asistencia[] = []
    const fechaActual = DateService.obtenerFechaActual()
    for (let indice = asistencias.length - 1; indice >= 0; indice--) {
      if (!fechaAsistencia.includes(asistencias[indice].fecha)) {
        fechaAsistencia.push(asistencias[indice].fecha)
        asistenciaSinRepeticion.push(asistencias[indice])
      }
    }
    const asistenciasReporte: string[] = diasMes.map(
      () => DiasRefrigerio.SIN_ASISTENCIA
    )
    asistencias = asistenciaSinRepeticion

    for (const asistencia of asistencias) {
      if (
        DateService.fechaEsIgualA(
          fechaActual,
          DateService.obtenerFecha(asistencia.fecha)
        )
      ) {
        break
      }
      const Dia = DateService.obtenerDiaDelMes(asistencia.fecha)
      const index = diasMes.findIndex((dia) => dia.numeroDia === Dia)
      const esFeriado = this.esFeriado(feriados, Dia, idDepartamentoUsuario)
      if (fechasIngresoDesvinculacionArray.length > 0) {
        for (const fechaIngresoRetiro of fechasIngresoDesvinculacionArray) {
          if (
            fechaIngresoRetiro.fechaIngreso &&
            fechaIngresoRetiro.fechaDesvinculacion
          ) {
            const fechaDesvinculacionHabil =
              DateService.obtenerFechaHabilDeUnaFecha(
                fechaIngresoRetiro.fechaDesvinculacion,
                'YYYY-MM-DD'
              )
            if (
              DateService.fechaEsIgualA(
                DateService.obtenerFecha(asistencia.fecha),
                DateService.obtenerFecha(fechaIngresoRetiro.fechaIngreso)
              )
            ) {
              asistenciasReporte[index] = DiasRefrigerio.INGRESO
              break
            }

            if (
              DateService.fechaEsIgualA(
                DateService.obtenerFecha(asistencia.fecha),
                DateService.obtenerFecha(fechaDesvinculacionHabil)
              )
            ) {
              if (esFeriado) {
                asistenciasReporte[
                  diasMes[index].dia === 'Lu' ? index + 1 : index - 1
                ] = DiasRefrigerio.RETIRO
                asistenciasReporte[index] = AbreviacionReporteRefrigerio.FERIADO
                break
              }
              asistenciasReporte[index] = DiasRefrigerio.RETIRO
              break
            }

            if (
              DateService.fechaEstaEntreRango(
                fechaIngresoRetiro.fechaIngreso,
                fechaIngresoRetiro.fechaDesvinculacion,
                asistencia.fecha
              )
            ) {
              if (esFeriado) {
                asistenciasReporte[index] = AbreviacionReporteRefrigerio.FERIADO
                break
              }
              asistenciasReporte[index] = await this.evaluarAsistencia(
                asistencia
              )
            }
          } else {
            if (fechaIngresoRetiro.fechaIngreso) {
              if (
                DateService.fechaMenorANoMilisegundos(
                  DateService.formatearFechaYYYYMMDD(asistencia.fecha),
                  DateService.formatearFechaYYYYMMDD(
                    fechaIngresoRetiro.fechaIngreso
                  )
                )
              ) {
                continue
              }
              if (
                DateService.fechaEsIgualA(
                  DateService.obtenerFecha(asistencia.fecha),
                  DateService.obtenerFecha(fechaIngresoRetiro.fechaIngreso)
                )
              ) {
                asistenciasReporte[index] = DiasRefrigerio.INGRESO
                break
              }
            }

            if (fechaIngresoRetiro.fechaDesvinculacion) {
              const fechaDesvinculacionHabil =
                DateService.obtenerFechaHabilDeUnaFecha(
                  fechaIngresoRetiro.fechaDesvinculacion,
                  'YYYY-MM-DD'
                )
              if (
                DateService.fechaMayorANoMilisegundos(
                  DateService.formatearFechaYYYYMMDD(asistencia.fecha),
                  DateService.formatearFechaYYYYMMDD(fechaDesvinculacionHabil)
                )
              ) {
                continue
              }
              if (
                DateService.fechaEsIgualA(
                  DateService.obtenerFecha(asistencia.fecha),
                  DateService.obtenerFecha(fechaDesvinculacionHabil)
                )
              ) {
                if (esFeriado) {
                  asistenciasReporte[
                    diasMes[index].dia === 'Lu' ? index + 1 : index - 1
                  ] = DiasRefrigerio.RETIRO
                  asistenciasReporte[index] =
                    AbreviacionReporteRefrigerio.FERIADO
                  break
                }
                asistenciasReporte[index] = DiasRefrigerio.RETIRO
                break
              }
            }
            if (esFeriado) {
              asistenciasReporte[index] = AbreviacionReporteRefrigerio.FERIADO
              break
            }
            asistenciasReporte[index] = await this.evaluarAsistencia(asistencia)
          }
        }
      } else {
        if (esFeriado) {
          asistenciasReporte[index] = AbreviacionReporteRefrigerio.FERIADO
          continue
        }
        asistenciasReporte[index] = await this.evaluarAsistencia(asistencia)
      }
    }
    return asistenciasReporte
  }

  armarDiasMes(fecha: string) {
    const diasMes: Array<DiasMesDto> = []
    const numeroDiasMes = dayjs(fecha).daysInMonth()
    for (let i = 1; i <= numeroDiasMes; i++) {
      const fechaArmada = DateService.cambiarDiaDeFecha(fecha, i)
      diasMes.push({
        numeroDia: i,
        dia:
          CadenaService.capitalizarNombre(
            DateService.obtenerNombreDia(fechaArmada).slice(0, 2)
          ) ?? '',
      })
    }
    return diasMes
  }

  obtenerDiasMes(fecha?: string) {
    let diasMes: DiasMesDto[] = []
    if (fecha) {
      diasMes = this.armarDiasMes(fecha)
      return diasMes
    }
    return diasMes
  }

  obtenerItem(asignaciones: Array<AsignacionPuesto>) {
    if (asignaciones.length <= 0) return 0
    return asignaciones[0].nroItem
  }

  obtenerNroPrograma(persona: Persona) {
    return persona?.fichaPersonal?.datosLaborales[0]?.nroPrograma ?? null
  }

  armarNombres(persona: Persona) {
    if (!persona.primerApellido)
      return `${persona.segundoApellido} ${persona.nombres}`
    if (!persona.segundoApellido)
      return `${persona.primerApellido} ${persona.nombres}`
    return `${persona.primerApellido} ${persona.segundoApellido} ${persona.nombres}`
  }

  async generarReporteRefrigerios(
    idUsuario: string,
    paginacionQueryDto: PaginacionQueryDto,
    filtroQueryDto: FiltroReporteAsistenciaDto,
    rol: string
  ) {
    const { tipoArchivo } = filtroQueryDto
    if (!tipoArchivo) {
      throw new PreconditionFailedException(
        'Debe especificar el tipo de archivo en el cual desea exportar el reporte. CSV, ODS o PDF.'
      )
    }

    if (
      tipoArchivo !== 'csv' &&
      tipoArchivo !== 'ods' &&
      tipoArchivo !== 'pdf'
    ) {
      throw new PreconditionFailedException('El tipo de extensión no es válido')
    }
    const usuario = await this.usuarioRepository.buscarUsuarioRolPorId(
      idUsuario
    )
    if (!filtroQueryDto.fechaDesde || !filtroQueryDto.fechaHasta) {
      throw new PreconditionFailedException('Seleccione un rango de fechas.')
    }
    if (
      DateService.obtenerFecha(filtroQueryDto.fechaDesde).isAfter(
        DateService.obtenerFecha(filtroQueryDto.fechaHasta)
      )
    ) {
      throw new PreconditionFailedException(
        'La fecha inicio debe ser mayor a fecha fin.'
      )
    }

    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario.')
    }

    if (
      !filtroQueryDto.tipoFuncionario ||
      filtroQueryDto.tipoFuncionario.length === 0
    ) {
      throw new PreconditionFailedException(
        'Es Necesario un tipo de Funcionario'
      )
    }
    const tipoFuncionario = await this.parametroRepository.buscarPorId(
      filtroQueryDto.tipoFuncionario[0]
    )
    const arrayTiposFunciorioPermitidos = [
      CodigoParametricas.CONSULTORIA,
      CodigoParametricas.ITEM,
      CodigoParametricas.TODOS,
    ]
    if (
      !tipoFuncionario ||
      !arrayTiposFunciorioPermitidos.includes(
        tipoFuncionario.codigo as CodigoParametricas
      )
    ) {
      throw new PreconditionFailedException('Tipo funcionario no valido')
    }
    const rango =
      filtroQueryDto.fechaDesde && filtroQueryDto.fechaHasta
        ? DateService.obtenerFormatoDDMMYYYY(filtroQueryDto.fechaDesde) +
          ' - ' +
          DateService.obtenerFormatoDDMMYYYY(filtroQueryDto.fechaHasta)
        : '-'
    const usuarios = await this.asistenciaService.listarParaReporteRefrigerio(
      filtroQueryDto
    )
    const diasMes = this.obtenerDiasMes(filtroQueryDto.fechaDesde)
    const mesInicio =
      DateService.obtenerNombreMes(
        filtroQueryDto.fechaDesde ?? ''
      )?.toUpperCase() ?? ''
    const mesCierre =
      DateService.obtenerNombreMes(filtroQueryDto.fechaHasta ?? '') ?? ''

    const datos: Array<RegistrosReporteRefrigerios> = []
    const feriados = await this.feriadosService.obtenerFeriadoPorMes(
      filtroQueryDto.fechaDesde
    )
    await this.obtenerJustificacion()

    await this.verificarMereceRefrigerioActual(
      usuarios,
      filtroQueryDto.fechaDesde,
      filtroQueryDto.fechaHasta
    )

    let indice = 1
    for (const usuario of usuarios) {
      const fechaIngresoRetiroArray: FechaIngresoRetiro[] = []
      usuario.persona.fichaPersonal?.datosLaborales.map((datoLaboral) => {
        const datoLaboralFecha: FechaIngresoRetiro = {
          fechaIngreso: null,
          fechaDesvinculacion: null,
        }
        if (
          datoLaboral.fechaIngreso &&
          DateService.fechaEstaEntreRango(
            DateService.formatearFechaYYYYMMDD(
              filtroQueryDto.fechaDesde as string
            ),
            DateService.formatearFechaYYYYMMDD(
              filtroQueryDto.fechaHasta as string
            ),
            DateService.formatearFechaYYYYMMDD(datoLaboral.fechaIngreso)
          )
        ) {
          datoLaboralFecha.fechaIngreso = DateService.formatearFechaYYYYMMDD(
            datoLaboral.fechaIngreso
          )
          datoLaboralFecha.fechaDesvinculacion = datoLaboral.fechaDesvinculacion
            ? DateService.formatearFechaYYYYMMDD(
                datoLaboral.fechaDesvinculacion
              )
            : null
          fechaIngresoRetiroArray.push(datoLaboralFecha)
          return
        }
        if (
          datoLaboral.fechaDesvinculacion &&
          DateService.fechaEstaEntreRango(
            DateService.formatearFechaYYYYMMDD(
              filtroQueryDto.fechaDesde as string
            ),
            DateService.formatearFechaYYYYMMDD(
              filtroQueryDto.fechaHasta as string
            ),
            DateService.formatearFechaYYYYMMDD(datoLaboral.fechaDesvinculacion)
          )
        ) {
          datoLaboralFecha.fechaDesvinculacion =
            DateService.formatearFechaYYYYMMDD(datoLaboral.fechaDesvinculacion)
          datoLaboralFecha.fechaIngreso = datoLaboral.fechaIngreso
            ? DateService.formatearFechaYYYYMMDD(datoLaboral.fechaIngreso)
            : null
          fechaIngresoRetiroArray.push(datoLaboralFecha)
          return
        }
        if (
          datoLaboral.fechaIngreso &&
          datoLaboral.fechaDesvinculacion &&
          filtroQueryDto.fechaDesde &&
          filtroQueryDto.fechaHasta &&
          DateService.verificarEntreRangosDeFechas(
            DateService.formatearFechaYYYYMMDD(filtroQueryDto.fechaDesde),
            DateService.formatearFechaYYYYMMDD(filtroQueryDto.fechaHasta),
            DateService.formatearFechaYYYYMMDD(datoLaboral.fechaIngreso),
            DateService.formatearFechaYYYYMMDD(datoLaboral.fechaDesvinculacion)
          )
        ) {
          datoLaboralFecha.fechaIngreso = DateService.formatearFechaYYYYMMDD(
            datoLaboral.fechaIngreso
          )
          datoLaboralFecha.fechaDesvinculacion = datoLaboral.fechaDesvinculacion
            ? DateService.formatearFechaYYYYMMDD(
                datoLaboral.fechaDesvinculacion
              )
            : null
          fechaIngresoRetiroArray.push(datoLaboralFecha)
          return
        }
      })
      if (
        fechaIngresoRetiroArray.length === 0 &&
        usuario.persona.fichaPersonal?.datosLaborales.length > 0
      ) {
        const datoLaboralFecha: FechaIngresoRetiro = {
          fechaIngreso: usuario.persona.fichaPersonal?.datosLaborales[0]
            .fechaIngreso
            ? DateService.formatearFechaYYYYMMDD(
                usuario.persona.fichaPersonal?.datosLaborales[0].fechaIngreso
              )
            : null,
          fechaDesvinculacion: usuario.persona.fichaPersonal?.datosLaborales[0]
            .fechaDesvinculacion
            ? DateService.formatearFechaYYYYMMDD(
                usuario.persona.fichaPersonal?.datosLaborales[0]
                  .fechaDesvinculacion
              )
            : null,
        }
        fechaIngresoRetiroArray.push(datoLaboralFecha)
      }
      const nombres = this.armarNombres(usuario.persona)
      const nroItem = this.obtenerItem(usuario.asignacionPuesto ?? [])
      const nroPrograma = this.obtenerNroPrograma(usuario.persona)
      const asistencias = await this.ordenarAsistencias(
        usuario,
        diasMes,
        fechaIngresoRetiroArray,
        feriados
      )
      const diasHabiles = this.contarDiasHabiles(asistencias)
      const diasNoHabiles = this.contarViajesBajas(asistencias)
      const viajesBajas = this.calcularTotalDias(diasHabiles, diasNoHabiles)
      const totalDiasAPagar = this.calcularTotalDiasPagar(
        diasHabiles,
        viajesBajas
      )
      datos.push({
        no: indice,
        usuario: nombres,
        ci: usuario.persona.nroDocumento,
        item: nroItem,
        nroPrograma: nroPrograma,
        fechaIngreso: fechaIngresoRetiroArray
          .map(
            (fechaIngresoRetiro) =>
              fechaIngresoRetiro.fechaIngreso &&
              DateService.formatearFechaDDMMYYYY(
                fechaIngresoRetiro.fechaIngreso
              )
          )
          .join(' '),
        fechaRetiro: fechaIngresoRetiroArray
          .map(
            (fechaIngresoRetiro) =>
              fechaIngresoRetiro.fechaDesvinculacion &&
              DateService.formatearFechaDDMMYYYY(
                fechaIngresoRetiro.fechaDesvinculacion
              )
          )
          .join(' '),
        asistencias: asistencias.map((asistencia) => {
          return {
            asistencia: asistencia,
          }
        }),
        diasHabiles: diasHabiles,
        viajesBajas: viajesBajas,
        totalDiasAPagar: totalDiasAPagar,
      })
      indice = indice + 1
    }
    const entidad = await this.entidadService.obtenerLogoBase64()
    const logoBase64 = entidad.logoBase64 ?? ''

    const datosReporteRefrigerios: ReporteRefrigeriosConsolidado = {
      tituloReporte: 'PLANILLA DE REFRIGERIO PERSONAL',
      descripcion: `CORRESPONDIENTE AL MES DE ${mesInicio}`,
      rangoFecha: rango,
      usuarioGenerador:
        CadenaService.capitalizarNombre(
          (usuario.persona?.nombres ?? '') +
            ' ' +
            (usuario.persona?.primerApellido ?? '') +
            ' ' +
            (usuario.persona?.segundoApellido ?? '')
        ) ?? '',
      rolUsuarioGenerador: CadenaService.quitarGuionBajo(rol),
      fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
      mesCierre: mesCierre,
      tipoFuncionario: tipoFuncionario.nombre,
      registros: datos,
      diasMes: diasMes,
      logo: logoBase64,
    }

    const rutaPlantilla = path.join(
      __dirname,
      tipoArchivo === 'pdf'
        ? '../../../assets/docx-templates/refrigerios-personal-plantilla.docx'
        : '../../../assets/ods-templates/reporte-refrigerio-plantilla.ods'
    )

    const contenidoReporte: CarboneInterface<ReporteRefrigeriosConsolidado> = {
      datosARenderizar: datosReporteRefrigerios,
      plantilla: createReadStream(rutaPlantilla),
    }
    return await this.carboneServicio.generarReporte(
      contenidoReporte,
      tipoArchivo
    )
  }

  async verificarMereceRefrigerioActual(
    usuarios: Usuario[],
    fechaDesde: string,
    fechaHasta: string
  ) {
    for await (const usuario of usuarios) {
      const solicitudes =
        await this.asistenciaService.obtenerSolicitudesRangoFechas(
          usuario.id,
          fechaDesde,
          fechaHasta
        )
      let indice = 0
      for (const solicitud of solicitudes) {
        while (indice < usuario.asistencia.length) {
          const asistencia = usuario.asistencia[indice]
          if (`${solicitud.fechaInicio}` === asistencia.fecha) {
            if (
              solicitud.permiso.sigla === TipoPermisos.PERMISO_LICENCIA_ANUAL &&
              solicitud.horasSolicitadas >= asistencia.horario.horasTrabajo &&
              asistencia.mereceRefrigerio
            ) {
              asistencia.mereceRefrigerio = false
              usuario.asistencia[indice] = asistencia
            }
            if (solicitud.justificacion) {
              const justificacion =
                this.listaJustificacion[solicitud.justificacion.id]
              if (
                justificacion &&
                justificacion.sigla === PermisoAsueto.SIGLA &&
                justificacion.nombre === PermisoAsueto.NOMBRE
              ) {
                if (
                  solicitud.justificacion.esDescontableRefrigerio &&
                  asistencia.mereceRefrigerio
                ) {
                  asistencia.mereceRefrigerio = false
                  usuario.asistencia[indice] = asistencia
                }
              } else {
                if (
                  solicitud.justificacion.esDescontableRefrigerio &&
                  asistencia.mereceRefrigerio &&
                  solicitud.horasSolicitadas >= asistencia.horario.horasTrabajo
                ) {
                  asistencia.mereceRefrigerio = false
                  usuario.asistencia[indice] = asistencia
                }
              }
            }
            break
          }
          indice = indice + 1
        }
      }
    }
  }

  async obtenerReportesConsolidadoRefrigerio(
    filtros: FiltrosListaReportesAsistencia,
    tipoCorte: string
  ) {
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new Error(
        'La variable de entorno STORAGE_NFS_REPORTES_PATH no está definida'
      )
    }
    const [reportes, cantidad] =
      await this.fechaCorteService.obtenerDocumentosAsistencia(
        filtros,
        tipoCorte
      )

    const reportesVerificados = await Promise.all(
      reportes.map(async (reporte) => {
        const existeAdjunto = this.archivoService.existeArchivoFisico(
          rutaBase,
          reporte.nombre
        )
        const estaAprobadoCD = reporte.transactionCode ? true : false
        const urlVerificacionAprobacion = estaAprobadoCD
          ? process.env.CD_APROBACION_VERIFICACION +
            '/' +
            reporte.transactionCode
          : null
        return { ...reporte, existeAdjunto, urlVerificacionAprobacion }
      })
    )
    return [reportesVerificados, cantidad]
  }

  async crearReporteConsolidadoRefrigerio(
    idUsuario: string,
    usuarioAuditoria: string,
    body: CrearReporteDto,
    rol: string
  ) {
    try {
      const { paginacion, filtro, idFechaCorte } = body

      await this.validarCreacionReporte(body)

      const periodoConReporte =
        await this.documentoService.buscarPorTipoReporte(idFechaCorte, filtro)
      if (periodoConReporte) {
        throw new PreconditionFailedException(
          'Ya existe un reporte del mismo tipo en el periodo seleccionado.'
        )
      }

      const reporte = await this.generarReporteRefrigerios(
        idUsuario,
        paginacion,
        filtro,
        rol
      )

      const reporteBase64SinPrefijo = reporte.includes(
        'data:application/pdf;base64,'
      )
        ? reporte.split('data:application/pdf;base64,')[1]
        : reporte

      const nombre = `${TextService.generateUuid()}.pdf`
      const adjunto = {
        nombre: `reporte-refrigerio-periodo-${idFechaCorte}`,
        buffer: HTMLPdfService.convertirBase64Buffer(reporteBase64SinPrefijo),
        originalname: `reporte-refrigerio-periodo-${nombre}`,
      }

      if (!filtro.tipoFuncionario) {
        throw new PreconditionFailedException(
          'Es necesario un tipo de funcionario'
        )
      }
      const tipoFuncionario = await this.parametroRepository.buscarPorId(
        filtro.tipoFuncionario[0]
      )
      const arrayTiposFunciorioPermitidos = [
        CodigoParametricas.CONSULTORIA,
        CodigoParametricas.ITEM,
        CodigoParametricas.TODOS,
      ]
      if (
        !tipoFuncionario ||
        !arrayTiposFunciorioPermitidos.includes(
          tipoFuncionario.codigo as CodigoParametricas
        )
      ) {
        throw new PreconditionFailedException('Tipo funcionario no valido')
      }

      const verificar =
        await this.documentoService.verificarFechaCorteExistente(
          idFechaCorte,
          tipoFuncionario.nombre
        )

      if (verificar) {
        throw new PreconditionFailedException(
          'El reporte con la fecha y tipo seleccionados ya fue registrado previamente.'
        )
      }

      const op = async (transaction: EntityManager) => {
        const adjuntoCreado = await this.documentoService.crear(
          {
            estado: DocumentoEstado.CREADO,
            nombrePublico: cleanText(adjunto.originalname),
            nombre: nombre,
            tipo: TiposDocumento.REPORTE,
            tipoReporte: tipoFuncionario.nombre,
            idFechaCorte: idFechaCorte,
          },
          usuarioAuditoria,
          transaction
        )

        if (!process.env.STORAGE_NFS_REPORTES_PATH) {
          throw new PreconditionFailedException(
            'Variable de entorno para archivos no configurada'
          )
        }
        this.archivoService.escribirArchivo(
          process.env.STORAGE_NFS_REPORTES_PATH,
          adjuntoCreado.nombre,
          adjunto.buffer
        )
      }
      return await this.documentoRepository.runTransaction(op)
    } catch (error) {
      if (error instanceof PreconditionFailedException) {
        throw error
      }
      throw new Error(error)
    }
  }

  verificarObservacionFeriado(observacionArray: any) {
    return (
      observacionArray.observacionPeriodo1
        .toLocaleUpperCase()
        .includes(AusenciaAsistenciaType.FERIADO) ||
      observacionArray.observacionPeriodo2
        .toLocaleUpperCase()
        .includes(AusenciaAsistenciaType.FERIADO) ||
      observacionArray.observacionPeriodo3
        .toLocaleUpperCase()
        .includes(AusenciaAsistenciaType.FERIADO) ||
      observacionArray.observacionPeriodo4
        .toLocaleUpperCase()
        .includes(AusenciaAsistenciaType.FERIADO)
    )
  }
  verificarTipoVacacion(observacionArray: any) {
    return (
      observacionArray.tipo?.toLocaleUpperCase() ===
      AusenciaAsistenciaType.VACACIONES
    )
  }
  contarObservacionAusencia(observacionArray: any) {
    return (
      this.observacionTieneAusuencia(observacionArray.observacionPeriodo1) +
      this.observacionTieneAusuencia(observacionArray.observacionPeriodo2) +
      this.observacionTieneAusuencia(observacionArray.observacionPeriodo3) +
      this.observacionTieneAusuencia(observacionArray.observacionPeriodo4)
    )
  }

  contarObservacionInasistencia(observacionArray: any) {
    return (
      this.observacionTieneInasitencia(observacionArray.observacionPeriodo1) +
      this.observacionTieneInasitencia(observacionArray.observacionPeriodo2) +
      this.observacionTieneInasitencia(observacionArray.observacionPeriodo3) +
      this.observacionTieneInasitencia(observacionArray.observacionPeriodo4)
    )
  }
  verificarVacacion(resultadoArray: registroObservacionReporte[]) {
    let horasLimite = 0
    for (const observacionArray of resultadoArray) {
      if (this.verificarObservacionFeriado(observacionArray)) {
        return AbreviacionReporteRefrigerio.FERIADO
      }
      if (
        this.verificarTipoVacacion(observacionArray) &&
        observacionArray.horaInicio &&
        observacionArray.horaFin
      ) {
        horasLimite =
          horasLimite +
          HorarioHoraService.calcularDiferenciaHoras(
            observacionArray.horaInicio,
            observacionArray.horaFin
          )
      }
    }
    if (horasLimite >= AbreviacionReporteRefrigerio.LIMITE_HORAS) {
      return AbreviacionReporteRefrigerio.VACACIONES
    } else {
      return ''
    }
  }

  async verificarPermisos(
    resultadoArray: registroObservacionReporte[],
    esContinuo: boolean
  ) {
    let abreviacion = resultadoArray.length === 0 ? '1' : 'F'
    let contadorAusencias = 0
    let contadorInasistencias = 0
    for (const observacionArray of resultadoArray) {
      let horasLimite = 0
      if (observacionArray.justificacion) {
        if (
          observacionArray.horaFin &&
          HorarioHoraService.esHoraValida(observacionArray.horaFin) &&
          observacionArray.horaInicio &&
          HorarioHoraService.esHoraValida(observacionArray.horaInicio)
        ) {
          horasLimite =
            horasLimite +
            HorarioHoraService.diferenciaEntreHorasHHMM(
              observacionArray.horaInicio,
              observacionArray.horaFin
            )
        }
      } else {
        contadorAusencias =
          contadorAusencias + this.contarObservacionAusencia(observacionArray)
        contadorInasistencias =
          contadorInasistencias +
          this.contarObservacionInasistencia(observacionArray)

        if (esContinuo) {
          if (contadorAusencias >= 1) {
            abreviacion = AbreviacionReporteRefrigerio.FALTA
          }
          if (contadorInasistencias >= 1) {
            abreviacion = AbreviacionReporteRefrigerio.FALTA
          }
        } else {
          if (contadorAusencias >= 2) {
            abreviacion = AbreviacionReporteRefrigerio.FALTA
          }
          if (contadorInasistencias >= 2) {
            abreviacion = AbreviacionReporteRefrigerio.FALTA
          }
        }
      }
      if (horasLimite >= AbreviacionReporteRefrigerio.LIMITE_HORAS) {
        if (observacionArray.justificacion) {
          const id = observacionArray.justificacion?.idJustificacion

          if (siglasRefrigerio[id]) {
            abreviacion = siglasRefrigerio[id]
            break
          } else {
            abreviacion = AbreviacionReporteRefrigerio.FALTA
            break
          }
        }
      } else {
        abreviacion = AbreviacionReporteRefrigerio.FALTA
      }
    }
    return abreviacion
  }

  esHorarioContinuo(asistencias: any) {
    if (asistencias.entradaSegundoPeriodo && asistencias.salidaSegundoPeriodo)
      return false
    else return true
  }

  async verificarPermisosHorarioContinuo(
    asistencias: any,
    resultadoArray: registroObservacionReporte[]
  ) {
    if (
      asistencias.entradaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO &&
      asistencias.salidaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO
    ) {
      if (resultadoArray.length === 0) {
        return AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
      } else {
        let contadorInasistencias = 0
        for (const observacionArray of resultadoArray) {
          contadorInasistencias =
            contadorInasistencias +
            this.contarObservacionInasistencia(observacionArray)
        }
        if (contadorInasistencias >= 2)
          return AbreviacionReporteRefrigerio.FALTA
        else {
          let totalHoras = 0
          if (resultadoArray.length > 0) {
            const permisos =
              await this.permisoRepository.listarPermisosRefrigerio()

            const solicitudes = [
              ...asistencias.arrayObservacionEntradaPrimerPeriodo,
              ...asistencias.arrayObservacionSalidaPrimerPeriodo,
            ]

            solicitudes.forEach((solicitud) => {
              const refrigerio = this.existePermisoOJustificacion(
                permisos,
                solicitud.tipo
              )
              if (!refrigerio) {
                if (solicitud.horaInicio && solicitud.horaFin) {
                  const horasSolicitud =
                    HorarioHoraService.diferenciaEntreHorasHHMM(
                      solicitud.horaInicio,
                      solicitud.horaFin
                    ) || 0
                  totalHoras += horasSolicitud
                }
              }
            })
          }

          if (totalHoras >= 4)
            return await this.obtenerAbreviacionReporteRefrigerio(
              resultadoArray,
              AbreviacionReporteRefrigerio.LICENCIA
            )

          return AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
        }
      }
    }
    if (
      asistencias.entradaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO ||
      asistencias.salidaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO
    ) {
      let totalHoras = 0
      let abreviacionPermiso = AbreviacionReporteRefrigerio.LICENCIA
      if (
        Array.isArray(asistencias.solicitudesSalida) &&
        asistencias.solicitudesSalida.length > 1
      ) {
        const permisos = await this.permisoRepository.listarPermisosRefrigerio()

        const solicitudes = [
          ...asistencias.arrayObservacionEntradaPrimerPeriodo,
          ...asistencias.arrayObservacionSalidaPrimerPeriodo,
        ]

        solicitudes.forEach((solicitud) => {
          const refrigerio = this.existePermisoOJustificacion(
            permisos,
            solicitud.tipo
          )
          if (!refrigerio) {
            abreviacionPermiso =
              solicitud.justificacion?.sigla ||
              AbreviacionReporteRefrigerio.LICENCIA
            if (solicitud.horaInicio && solicitud.horaFin) {
              const horasSolicitud =
                HorarioHoraService.diferenciaEntreHorasHHMM(
                  solicitud.horaInicio,
                  solicitud.horaFin
                ) || 0
              totalHoras += horasSolicitud
            }
          }
        })
      }
      if (totalHoras >= 4) {
        return abreviacionPermiso
      }

      return await this.obtenerAbreviacionReporteRefrigerio(
        resultadoArray,
        AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
      )
    } else {
      return await this.obtenerAbreviacionReporteRefrigerio(
        resultadoArray,
        AbreviacionReporteRefrigerio.FALTA
      )
    }
  }

  existePermisoOJustificacion(permisos: any[], texto: string): boolean {
    return permisos.some((permiso) => {
      if (permiso.nombre === texto) {
        return true
      }
      return permiso.permisoJustificacion.some(
        (pj: any) => pj.justificacion.nombre === texto
      )
    })
  }

  async verificarPermisosHorarioNormal(
    asistencias: any,
    resultadoArray: registroObservacionReporte[]
  ) {
    if (
      asistencias.entradaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO &&
      asistencias.salidaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO &&
      asistencias.entradaSegundoPeriodo !== AusenciaAsistenciaType.NO_MARCO &&
      asistencias.salidaSegundoPeriodo !== AusenciaAsistenciaType.NO_MARCO
    ) {
      if (resultadoArray.length === 0) {
        return AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
      } else {
        let contadorInasistencias = 0
        for (const observacionArray of resultadoArray) {
          contadorInasistencias =
            contadorInasistencias +
            this.contarObservacionInasistencia(observacionArray)
        }
        if (contadorInasistencias >= 4)
          return AbreviacionReporteRefrigerio.FALTA
        else return AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
      }
    }
    if (
      (asistencias.entradaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO ||
        asistencias.salidaPrimerPeriodo !== AusenciaAsistenciaType.NO_MARCO) &&
      (asistencias.entradaSegundoPeriodo !== AusenciaAsistenciaType.NO_MARCO ||
        asistencias.salidaSegundoPeriodo !== AusenciaAsistenciaType.NO_MARCO)
    ) {
      return await this.obtenerAbreviacionReporteRefrigerio(
        resultadoArray,
        AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
      )
    } else {
      return await this.obtenerAbreviacionReporteRefrigerio(
        resultadoArray,
        AbreviacionReporteRefrigerio.FALTA
      )
    }
  }

  async obtenerAbreviacionReporteRefrigerio(
    resultadoArray: registroObservacionReporte[],
    abreviacionPalabra: string
  ) {
    let abreviacion: string = abreviacionPalabra
    for (const observacionArray of resultadoArray) {
      if (
        observacionArray.sigla === TipoPermisos.PERMISO_LICENCIA_ANUAL &&
        !observacionArray.justificacion
      ) {
        const justificacion =
          this.listaJustificacion[TipoPermisos.PERMISO_PERSONAL]
        observacionArray.justificacion = {
          ...justificacion,
          idJustificacion: justificacion.id,
        }
      }
      let horasLimite = 0
      if (observacionArray.justificacion) {
        const id = observacionArray.justificacion?.idJustificacion
        const justificacion = this.listaJustificacion[id]
        if (
          observacionArray.sigla === LicenciasConRefrigerio.PERMISO_OFICIAL &&
          justificacion &&
          !justificacion?.esDescontableRefrigerio
        ) {
          abreviacion = AbreviacionReporteRefrigerio.CORRESPONDE_REFRIGERIO
          if (observacionArray.horaInicio && observacionArray.horaFin) {
            const horasPermiso =
              horasLimite +
              HorarioHoraService.diferenciaEntreHorasHHMM(
                observacionArray.horaInicio,
                observacionArray.horaFin
              )
            if (horasPermiso > AbreviacionReporteRefrigerio.LIMITE_HORAS) {
              break
            }
          }
        } else if (
          observacionArray.horaFin &&
          HorarioHoraService.esHoraValida(observacionArray.horaFin) &&
          observacionArray.horaInicio &&
          HorarioHoraService.esHoraValida(observacionArray.horaInicio)
        ) {
          horasLimite =
            horasLimite +
            HorarioHoraService.diferenciaEntreHorasHHMM(
              observacionArray.horaInicio,
              observacionArray.horaFin
            )

          if (horasLimite >= AbreviacionReporteRefrigerio.LIMITE_HORAS) {
            if (justificacion && justificacion?.esDescontableRefrigerio) {
              abreviacion = justificacion?.sigla ?? siglasRefrigerio[id]
            }
          }
          if (
            observacionArray.sigla === LicenciasConRefrigerio.PERMISO_OFICIAL &&
            observacionArray.justificacion &&
            observacionArray.justificacion.sigla === PermisoAsueto.SIGLA &&
            observacionArray.justificacion.esDescontableRefrigerio
          ) {
            abreviacion = justificacion?.sigla
          }
        }
      }
    }
    return abreviacion
  }

  async validarCreacionReporte(crearReporte: CrearReporteDto) {
    const { filtro, idFechaCorte } = crearReporte

    if (isNaN(Number(idFechaCorte))) {
      throw new PreconditionFailedException('Id fecha corte invalida')
    }
    if (filtro.tipoFuncionario && filtro.tipoFuncionario[0]) {
      const tipoFuncionario = await this.parametroRepository.buscarPorId(
        filtro.tipoFuncionario[0]
      )
      if (
        tipoFuncionario &&
        ![
          TiposReporte.CONSULTORIA,
          TiposReporte.ITEM,
          TiposReporte.TODOS,
        ].includes(tipoFuncionario.nombre as TiposReporte)
      ) {
        throw new PreconditionFailedException(
          'El tipo de reporte no es válido xxxxxxx.'
        )
      }
    } else {
      throw new PreconditionFailedException('El tipo de reporte no existe.')
    }

    const fechaCorte = await this.fechaCorteService.obtenerFechaCortePorId(
      idFechaCorte
    )
    if (!fechaCorte) {
      throw new PreconditionFailedException('No Existe la fecha Corte.')
    }
  }
}
