import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import {
  ActualizarReporteDto,
  CrearReporteDto,
  FiltroAsistenciaDto,
  FiltrosListaReportesAsistencia,
  FiltrosListaReportesBoletas,
  GuardarConsolidadoReporteDto,
} from '../../../application/control-asistencia/dto/asistencia.dto'
import {
  RegistroReporteAsistenciaDto,
  RegistroReporteBoletaDto,
  ReporteAsitenciasGeneralConsolidado,
  ReporteMiAsistencia,
} from '../dto/asistencias-reportes.dto'
import { CadenaService } from '../../../common/lib/cadena.service'
import { DateService } from '../../../common/lib/date.service'
import {
  CodigoParametricas,
  CONFIGURACION_SISTEMA,
  EstadoReportes,
  EstadoSolicitudSalida,
  GruposParametricas,
  ParticipacionFlujo,
  TipoCorte,
  TipoPermisos,
  TiposConfiguracionSistema,
  TiposDocumento,
  TiposReporte,
  TituloReporte,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { reportes as periodos } from '../lib/asistencia-reportes'
import { HTMLPdfService } from '../../../common/lib/pdf.service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { FechaCorteService } from '../../control-asistencia/service/fecha-corte.service'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { TextService } from '../../../common/lib/text.service'
import {
  DocumentoEstado,
  MetadatosDocumentoDto,
} from '../../solicitud-salida/entities/documento.entity'
import { ActualizarEstadoDocumentoDto } from '../../solicitud-salida/dto/documento.dto'
import { FechaCorteEstado } from '../../control-asistencia/entity/fecha-corte.entity'
import { ActualizarFechaCorteDto } from '../../control-asistencia/dto/fecha-corte.dto'
import { FechaCorteRepository } from '../../control-asistencia/repository/fecha-corte.repository'
import { EntityManager } from 'typeorm'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { DocumentoRepository } from '../../solicitud-salida/repository/documento.repository'
import { UsuarioSolicitudSalida } from '../../solicitud-salida/entities/usuario-solicitud-salida.entity'
import { UsuarioSolicitudSalidaService } from '../../solicitud-salida/service/usuario-solicitud-salida.service'
import { UnidadOrganizacionalService } from '../../../application/estructura-organizacional/service/unidad-organizacional.service'
import { ParametroService } from '../../../application/parametro/parametro.service'
import { AsistenciaService } from '../../../application/control-asistencia/service/asistencia.service'
import { Persona } from '../../../core/usuario/entity/persona.entity'
import { AsistenciaRepository } from '../../../application/control-asistencia/repository/asistencia.repository'
import { registroObservacionReporte } from '../../../application/control-asistencia/dto/data.dto'
import { createReadStream } from 'fs'
import { CarboneService } from '../../../core/external-services/carbone/carbone.service'
import { SolicitudSalidaService } from '../../../application/solicitud-salida/service/solicitud-salida.service'
import { CarboneInterface } from '../../../core/external-services/carbone/interfaces/carbone.interface'
import {
  DetallePermiso,
  DetalleSolicitudVacaciones,
  RespaldoSolicitudSalidadType,
  TurnosVacaciones,
} from '../../../application/solicitud-salida/dto/respaldo-solicitud-salida.dto'
import path from 'path'
import { Asistencia } from '../../../application/control-asistencia/entity/asistencia.entity'
import { MiAsistenciaResumenObservacionesService } from '../../../application/control-asistencia/lib/mi-asistencia-resumen-observaciones.service'
import {
  FiltroBoletasSalidaDto,
  FiltroReporteAsistenciaDto,
} from '../dto/filtro-reportes.dto'
import { Messages } from '../../../common/constants/response-messages'
import { RespaldoBoletaSalidaReporte } from '../lib/respaldo-boleta-salida-reporte'
import { ReportesBoletasSalida } from '../dto/solicitudes-salidas.dto'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { AsignacionPuestoService } from '../../../application/estructura-organizacional/service/asignacion-puesto.service'
import { EntidadService } from '../../../application/estructura-organizacional/service/entidad.service'
import {
  AsignacionPuesto,
  AsignacionPuestoEventual,
} from '../../../application/estructura-organizacional/entity'
import { UsuarioDto } from '../dto/usuario.dto'
import { FeriadosService } from '../../../application/control-asistencia/service/feriados.service'

@Injectable()
export class ReporteService extends BaseService {
  constructor(
    private usuarioRepository: UsuarioRepository,
    private usuarioSolicitudSalidaService: UsuarioSolicitudSalidaService,
    private fechaCorteService: FechaCorteService,
    private documentoService: DocumentoService,
    private documentoRepository: DocumentoRepository,
    private fechaCorteRepository: FechaCorteRepository,
    private archivoService: ArchivoService,
    private unidadOrganizacionalService: UnidadOrganizacionalService,
    private parametroService: ParametroService,
    private asistenciaService: AsistenciaService,
    private asistenciaRepository: AsistenciaRepository,
    private carboneServicio: CarboneService,
    private solicitudSalidaServicio: SolicitudSalidaService,
    private miAsistenciaResumenObservacionesService: MiAsistenciaResumenObservacionesService,
    private usuarioService: UsuarioService,
    private asignacionPuestoService: AsignacionPuestoService,
    private entidadService: EntidadService,
    private feriadoService: FeriadosService
  ) {
    super()
  }

  combinarObservaciones(asistencia: Asistencia) {
    const observaciones: registroObservacionReporte[] = []
    const cites = new Set<string>()

    const {
      arrayObservacionEntradaPrimerPeriodo,
      arrayObservacionEntradaSegundoPeriodo,
      arrayObservacionSalidaPrimerPeriodo,
      arrayObservacionSalidaSegundoPeriodo,
      observacionEntradaPrimerPeriodo,
      observacionEntradaSegundoPeriodo,
      observacionSalidaPrimerPeriodo,
      observacionSalidaSegundoPeriodo,
    } = asistencia

    if (
      !arrayObservacionEntradaPrimerPeriodo ||
      !arrayObservacionEntradaSegundoPeriodo ||
      !arrayObservacionSalidaPrimerPeriodo ||
      !arrayObservacionSalidaSegundoPeriodo
    ) {
      return observaciones
    }

    const arrayObservaciones = [
      ...arrayObservacionEntradaPrimerPeriodo,
      ...arrayObservacionSalidaPrimerPeriodo,
      ...arrayObservacionEntradaSegundoPeriodo,
      ...arrayObservacionSalidaSegundoPeriodo,
    ]

    for (const observacion of arrayObservaciones) {
      const { cite } = observacion
      if (cite !== null && cite !== '' && !cites.has(cite)) {
        const esFeriado = observacion.cite === 'Feriado'
        const descripcion = observacion.observacion.toUpperCase()
        if (esFeriado) {
          cites.add(descripcion.replace('FERIADO:', ''))
        } else {
          cites.add(cite + ' ' + descripcion)
        }
      }
    }

    observaciones.push({
      cite: Array.from(cites).join(', '),
      observacionPeriodo1: '',
      observacionPeriodo2: '',
      observacionPeriodo3: '',
      observacionPeriodo4: '',
      obsarray1: observacionEntradaPrimerPeriodo,
      obsarray2: observacionSalidaPrimerPeriodo,
      obsarray3: observacionEntradaSegundoPeriodo,
      obsarray4: observacionSalidaSegundoPeriodo,
    })
    return observaciones
  }

  contadorFaltasPorDia(asistencia: Asistencia) {
    const cantidadAusencias =
      this.miAsistenciaResumenObservacionesService.cantidadAusenciasPorDia(
        asistencia
      )

    const cantidadOmisiones =
      this.miAsistenciaResumenObservacionesService.cantidadOmisionesMarcadoPorDia(
        asistencia
      )

    const cantidadInasistencias =
      this.miAsistenciaResumenObservacionesService.cantidadInasistenciasPorDia(
        asistencia
      )

    return {
      cantidadAusencias,
      cantidadInasistencias,
      cantidadOmisiones,
    }
  }

  async generarReporteAsistencias(
    idUsuario: string,
    rolUsuario: string,
    filtroQueryDto: FiltroReporteAsistenciaDto
  ) {
    this.validarQueryEnReportes(filtroQueryDto)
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
        'La fecha inicio debe ser mayor a la fecha fin.'
      )
    }
    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario.')
    }
    const rolesSuperiores = [
      RolEnum.SUPERIOR_JERARQUICO,
      RolEnum.INMEDIATO_SUPERIOR,
    ]
    let idsFuncionariosDependientes: string[] = []
    if (rolesSuperiores.includes(rolUsuario as RolEnum)) {
      const asignacionPuesto =
        await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
          idUsuario
        )

      if (!asignacionPuesto) {
        throw new PreconditionFailedException(
          Messages.SIN_PUESTO_ASIGNADO_ASISTENCIAS_UNIDAD
        )
      }

      const { puesto } = asignacionPuesto
      if (!puesto) {
        throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
      }
      const { idUnidadOrganizacional } = puesto

      const idsUnidadesOrganizacionales =
        await this.unidadOrganizacionalService.obtenerDependenciasPorIdUnidadOrganizacional(
          idUnidadOrganizacional
        )
      const funcionariosDependientes =
        await this.usuarioService.obtenerUsuariosDeUnidadOrganizacional(
          idsUnidadesOrganizacionales
        )
      if (funcionariosDependientes.length === 0) {
        throw new PreconditionFailedException(
          Messages.SIN_FUNCIONARIOS_DEPENDIENTES
        )
      }

      idsFuncionariosDependientes = funcionariosDependientes.map(
        (funcionario) => funcionario.id
      )
    }

    const entidad = await this.entidadService.obtenerLogoBase64()
    const logoBase64 = entidad.logoBase64 ?? ''
    const rango =
      filtroQueryDto.fechaDesde && filtroQueryDto.fechaHasta
        ? DateService.obtenerFormatoDDMMYYYY(filtroQueryDto.fechaDesde) +
          ' - ' +
          DateService.obtenerFormatoDDMMYYYY(filtroQueryDto.fechaHasta)
        : '-'

    if (
      filtroQueryDto.usuarios &&
      filtroQueryDto.usuarios.length > 0 &&
      filtroQueryDto.usuarios?.find((ids) => ids === '-1') &&
      filtroQueryDto.tipoFuncionario
    ) {
      const usuarios = await this.usuarioService.obtenerUsuariosConPuesto({
        fechaInicio: DateService.obtenerFormatoYYYYMMDD(
          filtroQueryDto.fechaDesde
        ),
        fechaFin: DateService.obtenerFormatoYYYYMMDD(filtroQueryDto.fechaHasta),
        idParametricaTipoFuncionario: filtroQueryDto.tipoFuncionario[0],
        periodoId: undefined,
      })

      filtroQueryDto.usuarios = usuarios.map((usuario) => usuario.id)
    }

    const tipoFuncionario =
      filtroQueryDto.tipoFuncionario && filtroQueryDto.tipoFuncionario[0]
        ? await this.parametroService.buscarPorId(
            filtroQueryDto.tipoFuncionario[0]
          )
        : { nombre: CodigoParametricas.TODOS.toString() }

    if (!tipoFuncionario) {
      throw new PreconditionFailedException('El tipo funcionario no existe')
    }
    let nombreTipoFuncionario = ''
    if (filtroQueryDto.tipoFuncionario)
      nombreTipoFuncionario = tipoFuncionario.nombre

    const usuarios =
      await this.usuarioRepository.listarUsuariosAsistenciaReporte(
        filtroQueryDto,
        nombreTipoFuncionario,
        idsFuncionariosDependientes.length > 0
          ? idsFuncionariosDependientes
          : undefined
      )

    const asistenciasUsuarios: RegistroReporteAsistenciaDto[] = []
    /*
      usuariosFiltradosPorTipoFuncionario.length > 0
        ? usuariosFiltradosPorTipoFuncionarios
        : usuarios */
    for (const [indice, usuarioRegistroAsistencia] of usuarios.entries()) {
      let cantidadAtrasos = 0
      let totalAusencias = 0
      let totalcantidadInasistencia = 0
      let totalOmisiones = 0
      let asignacionPuesto: any[] = []
      let tipoAsignacion = ''
      if (
        usuarioRegistroAsistencia.asignacionPuesto &&
        usuarioRegistroAsistencia.asignacionPuesto.length > 0
      ) {
        asignacionPuesto = usuarioRegistroAsistencia.asignacionPuesto
        tipoAsignacion =
          usuarioRegistroAsistencia.asignacionPuesto[0].tipoAsignacion
        asignacionPuesto[0].tipoAsignacion = tipoAsignacion
      } else {
        tipoAsignacion =
          usuarioRegistroAsistencia.asignacionPuestoEventual[0].puestoEventual
            .tipoPuesto
        asignacionPuesto = usuarioRegistroAsistencia.asignacionPuestoEventual
        asignacionPuesto[0].puesto =
          usuarioRegistroAsistencia.asignacionPuestoEventual[0].puestoEventual
        asignacionPuesto[0].tipoAsignacion = tipoAsignacion
      }

      const asistenciaUsuario: RegistroReporteAsistenciaDto = {
        nro: indice + 1,
        usuario: TextService.concatenarElementos(
          [
            usuarioRegistroAsistencia.persona?.nombres,
            usuarioRegistroAsistencia.persona?.primerApellido,
            usuarioRegistroAsistencia.persona?.segundoApellido,
          ],
          true
        ),
        asignacionPuesto: asignacionPuesto,
        asistenciaReporte: [],
        totales: {
          totalAtrasos: '0',
          totalAusencias: '0',
          totalInasistencia: '0',
          totalOmisiones: '0',
        },
      }

      for (const asistencia of usuarioRegistroAsistencia.asistencia) {
        const horario = asistencia.horario
        cantidadAtrasos =
          cantidadAtrasos +
          (asistencia.minutosDeAtrasoPrimerPeriodo +
            asistencia.minutosDeAtrasoSegundoPeriodo)

        const marcacionesPrimerPeriodo = this.sacarMarcaciones(
          asistencia.arrayObservacionEntradaPrimerPeriodo,
          asistencia.arrayObservacionSalidaPrimerPeriodo,
          asistencia.entradaPrimerPeriodo,
          asistencia.salidaPrimerPeriodo
        )

        const marcacionesSegundoPeriodo = this.sacarMarcaciones(
          asistencia.arrayObservacionEntradaSegundoPeriodo,
          asistencia.arrayObservacionSalidaSegundoPeriodo,
          asistencia.entradaSegundoPeriodo,
          asistencia.salidaSegundoPeriodo
        )

        const { cantidadAusencias, cantidadInasistencias, cantidadOmisiones } =
          this.contadorFaltasPorDia(asistencia)

        totalAusencias = totalAusencias + cantidadAusencias
        totalcantidadInasistencia =
          totalcantidadInasistencia + cantidadInasistencias
        totalOmisiones = totalOmisiones + cantidadOmisiones

        const observacionesCombinadas = this.combinarObservaciones(asistencia)
        const asistenciaDelDiaUsuario = {
          fecha: DateService.formatearFechaDDMMYYYY(asistencia.fecha),
          horario: horario.nombre,
          primerPeriodo: {
            entrada: CadenaService.convertirArrayEnCadena(
              marcacionesPrimerPeriodo.marcacionesEntrada,
              ' \n'
            ),
            salida: CadenaService.convertirArrayEnCadena(
              marcacionesPrimerPeriodo.marcacionesSalida,
              ' \n'
            ),
          },
          segundoPeriodo: {
            entrada: CadenaService.convertirArrayEnCadena(
              marcacionesSegundoPeriodo.marcacionesEntrada,
              ' \n'
            ),
            salida: CadenaService.convertirArrayEnCadena(
              marcacionesSegundoPeriodo.marcacionesSalida,
              ' \n'
            ),
          },
          minutosAtraso:
            asistencia.minutosDeAtrasoPrimerPeriodo +
            asistencia.minutosDeAtrasoSegundoPeriodo,
          cantidadAusencia: `${cantidadAusencias}(A)`,
          cantidadInasistencia: `${cantidadInasistencias}(I)`,
          cantidadOmision: `${cantidadOmisiones}(O)`,
          solicitudesDeSalida: asistencia.solicitudesSalida,
          registrosObservaciones: observacionesCombinadas,
        }
        asistenciaUsuario.asistenciaReporte.push(asistenciaDelDiaUsuario)
      }
      asistenciaUsuario.totales.totalAtrasos = `${cantidadAtrasos.toString()} min(s)`
      asistenciaUsuario.totales.totalAusencias = `${totalAusencias.toString()}(A)`
      asistenciaUsuario.totales.totalInasistencia = `${totalcantidadInasistencia.toString()}(I)`
      asistenciaUsuario.totales.totalOmisiones = `${totalOmisiones.toString()}(O)`
      asistenciasUsuarios.push(asistenciaUsuario)
    }

    const datos: ReporteAsitenciasGeneralConsolidado = {
      tituloReporte: 'REPORTE DE CONTROL DE ASISTENCIA',
      rangoFechas: rango,
      usuarioGenerador: TextService.concatenarElementos(
        [
          usuario.persona?.nombres,
          usuario.persona?.primerApellido,
          usuario.persona?.segundoApellido,
        ],
        true
      ),
      rolGenerador: [CadenaService.quitarGuionBajo(rolUsuario).toUpperCase()],
      fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
      mesCierre: (
        DateService.obtenerNombreMes(filtroQueryDto.fechaHasta ?? null) ?? ''
      ).toUpperCase(),
      tipoFuncionario: tipoFuncionario.nombre,
      registros: asistenciasUsuarios,
      logo: logoBase64,
      nombreEntidad: entidad.nombre,
    }

    const { rutaReporte, extension } = this.obtenerTipoReporte(filtroQueryDto)

    const rutaPlantilla = path.join(__dirname, rutaReporte)
    const contenidoReporte: CarboneInterface<ReporteAsitenciasGeneralConsolidado> =
      {
        datosARenderizar: datos,
        plantilla: createReadStream(rutaPlantilla),
      }

    return await this.carboneServicio.generarReporte(
      contenidoReporte,
      extension
    )
  }

  obtenerTipoReporte(filtroQueryDto: FiltroReporteAsistenciaDto) {
    let rutaReporte = '../../../assets/odt-templates/asistencias-plantilla.odt'
    const { tipoArchivo } = filtroQueryDto
    let extension: 'pdf' | 'xlsx' | 'docx' | 'odt' | 'csv' | 'ods' = 'pdf'
    if (tipoArchivo && !['csv', 'odt', 'ods'].includes(tipoArchivo ?? '')) {
      throw new PreconditionFailedException('Formato de reporte no permitido')
    }
    if (tipoArchivo === 'ods') {
      rutaReporte = '../../../assets/ods-templates/asistencias-plantilla.ods'
      extension = 'ods'
    }
    if (tipoArchivo === 'csv') {
      rutaReporte = '../../../assets/ods-templates/asistencias-plantilla.ods'
      extension = 'csv'
    }
    return { rutaReporte, extension }
  }

  async generarReporteAsistenciasUsuario(
    idUsuario: string,

    filtroQueryDto: FiltroAsistenciaDto
  ) {
    const usuario = await this.usuarioRepository.buscarUsuarioRolPorId(
      idUsuario
    )
    const { fechaDesde, fechaHasta } = filtroQueryDto
    let fechaInicial = ''
    let fechaFinal = ''

    if (fechaDesde && fechaHasta) {
      const fechaDesdeDate = DateService.obtenerFecha(fechaDesde)
      const fechaHastaDate = DateService.obtenerFecha(fechaHasta)
      if (fechaDesdeDate.isAfter(fechaHastaDate)) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_HASTA
        )
      }
      if (fechaDesdeDate.isAfter(DateService.obtenerFechaActual())) {
        throw new PreconditionFailedException(
          Messages.ERROR_FECHA_DESDE_MAYOR_FECHA_ACTUAL
        )
      }
      fechaInicial = fechaDesde
      fechaFinal = fechaHasta
    } else {
      const fechaCorte = await this.fechaCorteService.obtenerFechaCorteEnCurso(
        TipoCorte.ASISTENCIA
      )
      fechaInicial = fechaCorte.fechaInicial
      fechaFinal = fechaCorte.fechaFinal
    }
    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario')
    }
    const entidad = await this.entidadService.obtenerLogoBase64()
    const logoBase64 = entidad.logoBase64 ?? ''

    const rango = `${DateService.obtenerFormatoDDMMYYYY(
      fechaInicial
    )} - ${DateService.obtenerFormatoDDMMYYYY(fechaFinal)}`
    const usuarios = await this.usuarioRepository.listarUsuariosAsistencia(
      {
        ...filtroQueryDto,
        fechaDesde: fechaInicial,
        fechaHasta: fechaFinal,
      },
      idUsuario
    )
    const registros: RegistroReporteAsistenciaDto[] = usuarios.map(
      (usuario, index) => {
        const cantidad = periodos.contadorGeneral(usuario.asistencia)
        let cantidadAtrasos = cantidad.cantidadAtrasos
        let totalAusencias = 0
        let totalcantidadInasistencia = 0
        let totalOmisiones = 0

        return {
          nro: index + 1,
          usuario: TextService.concatenarElementos(
            [
              usuario.persona?.nombres,
              usuario.persona?.primerApellido,
              usuario.persona?.segundoApellido,
            ],
            true
          ),
          asistenciaReporte: usuario.asistencia.map((asistencia) => {
            const marcacionesPrimerPeriodo = this.sacarMarcaciones(
              asistencia.arrayObservacionEntradaPrimerPeriodo,
              asistencia.arrayObservacionSalidaPrimerPeriodo,
              asistencia.entradaPrimerPeriodo,
              asistencia.salidaPrimerPeriodo
            )

            const marcacionesSegundoPeriodo = this.sacarMarcaciones(
              asistencia.arrayObservacionEntradaSegundoPeriodo,
              asistencia.arrayObservacionSalidaSegundoPeriodo,
              asistencia.entradaSegundoPeriodo,
              asistencia.salidaSegundoPeriodo
            )
            const horario = asistencia.horario

            const observacionesCombinadas =
              this.combinarObservaciones(asistencia)

            cantidadAtrasos =
              cantidadAtrasos +
              (asistencia.minutosDeAtrasoPrimerPeriodo +
                asistencia.minutosDeAtrasoSegundoPeriodo)

            const {
              cantidadAusencias,
              cantidadInasistencias,
              cantidadOmisiones,
            } = this.contadorFaltasPorDia(asistencia)
            totalAusencias = totalAusencias + cantidadAusencias
            totalcantidadInasistencia =
              totalcantidadInasistencia + cantidadInasistencias
            totalOmisiones = totalOmisiones + cantidadOmisiones
            return {
              fecha: DateService.formatearFechaDDMMYYYY(asistencia.fecha),
              horario: horario.nombre,
              primerPeriodo: {
                entrada: CadenaService.convertirArrayEnCadena(
                  marcacionesPrimerPeriodo.marcacionesEntrada,
                  ' \n'
                ),
                salida: CadenaService.convertirArrayEnCadena(
                  marcacionesPrimerPeriodo.marcacionesSalida,
                  ' \n'
                ),
              },
              segundoPeriodo: {
                entrada: CadenaService.convertirArrayEnCadena(
                  marcacionesSegundoPeriodo.marcacionesEntrada,
                  ' \n'
                ),
                salida: CadenaService.convertirArrayEnCadena(
                  marcacionesSegundoPeriodo.marcacionesSalida,
                  ' \n'
                ),
              },
              minutosAtraso:
                asistencia.minutosDeAtrasoPrimerPeriodo +
                asistencia.minutosDeAtrasoSegundoPeriodo,
              cantidadAusencia: `${cantidadAusencias}(A)`,
              cantidadInasistencia: `${cantidadInasistencias}(I)`,
              cantidadOmision: `${cantidadOmisiones}(O)`,
              solicitudesDeSalida: asistencia.solicitudesSalida,
              registrosObservaciones: observacionesCombinadas,
            }
          }),
          totales: {
            totalAtrasos: `${cantidadAtrasos.toString()} min(s)`,
            totalAusencias: `${totalAusencias.toString()}(A)`,
            totalInasistencia: `${totalcantidadInasistencia.toString()}(I)`,
            totalOmisiones: `${totalOmisiones.toString()}(O)`,
          },
        }
      }
    )
    const { puesto, tipoAsignacion, unidadOrganizacional } =
      this.sacarPuestoTipoAsignacionYUnidadOrganizacionalDeAsignacionPuesto(
        usuario.asignacionPuesto,
        usuario.asignacionPuestoEventual
      )
    const datosMiAsistenciaReporte: ReporteMiAsistencia = {
      tituloReporte: 'REPORTE DE CONTROL DE ASISTENCIA',
      descripcion: '',
      logo: logoBase64,
      rangoFechas: rango,
      usuarioGenerador: TextService.concatenarElementos(
        [
          usuario.persona?.nombres,
          usuario.persona?.primerApellido,
          usuario.persona?.segundoApellido,
        ],
        true
      ),
      rolGenerador: usuario.usuarioRol.map((roles) =>
        CadenaService.quitarGuionBajo(roles.rol.rol)
      ),
      fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
      puestoFuncionario: puesto,
      tipoFuncionario: tipoAsignacion,
      unidadOrganizacional: unidadOrganizacional,
      registros: registros,
      nombreEntidad: entidad.nombre,
    }

    const rutaPlantilla = path.join(
      __dirname,
      '../../../assets/odt-templates/mi-asistencia-plantilla.odt'
    )

    const contenidoReporte: CarboneInterface<ReporteMiAsistencia> = {
      datosARenderizar: datosMiAsistenciaReporte,
      plantilla: createReadStream(rutaPlantilla),
    }
    return await this.carboneServicio.generarReportePdf(contenidoReporte)
  }

  armarNombres(persona: Persona) {
    if (!persona.primerApellido)
      return `${persona.segundoApellido} ${persona.nombres}`
    if (!persona.segundoApellido)
      return `${persona.primerApellido} ${persona.nombres}`
    return `${persona.primerApellido} ${persona.segundoApellido} ${persona.nombres}`
  }

  async obtenerDependencias(idsUnidadOrganizacional: string[]) {
    const totalDependencias: string[] = []
    for (const idUnidad of idsUnidadOrganizacional) {
      const dependencias =
        await this.unidadOrganizacionalService.obtenerDependencias(idUnidad)
      dependencias.map((dependencia) => {
        if (!idsUnidadOrganizacional.includes(dependencia.id)) {
          totalDependencias.push(dependencia.id)
        }
      })
    }
    const totalUnidades = idsUnidadOrganizacional.concat(totalDependencias)
    return totalUnidades
  }

  async generarReporteBoletasSalida(
    idUsuario: string,
    rol: string,
    filtroQueryDto: FiltroBoletasSalidaDto
  ) {
    const {
      tipoArchivo,
      fechaDesde,
      fechaHasta,
      tipoFuncionario,
      usuarios,
      unidadOrganizacional,
      periodo,
    } = filtroQueryDto
    const usuario = await this.usuarioRepository.buscarUsuarioRolPorId(
      idUsuario
    )
    if (!fechaDesde || !fechaHasta) {
      throw new PreconditionFailedException('Seleccione un rango de fechas.')
    }
    if (
      DateService.obtenerFecha(fechaDesde).isAfter(
        DateService.obtenerFecha(fechaHasta)
      )
    ) {
      throw new PreconditionFailedException(
        'La fecha inicio debe ser mayor a fecha fin.'
      )
    }

    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario.')
    }
    const entidad = await this.entidadService.obtenerLogoBase64()

    const logoBase64 = entidad.logoBase64 ?? ''
    const rango =
      fechaDesde && fechaHasta
        ? DateService.obtenerFormatoDDMMYYYY(fechaDesde) +
          ' - ' +
          DateService.obtenerFormatoDDMMYYYY(fechaHasta)
        : '-'
    const ParametricTipoFuncionario = tipoFuncionario
      ? await this.parametroService.buscarPorId(tipoFuncionario[0])
      : null
    if (!ParametricTipoFuncionario) {
      throw new PreconditionFailedException('No existe ese Tipo Funcionario')
    }
    if (
      filtroQueryDto.unidadOrganizacional &&
      !filtroQueryDto.unidadOrganizacional?.includes('-1')
    ) {
      filtroQueryDto.unidadOrganizacional = await this.obtenerDependencias(
        filtroQueryDto.unidadOrganizacional
      )
    }
    const tiposFuncionario = ParametricTipoFuncionario.nombre
    const boletasSalida: UsuarioSolicitudSalida[] =
      await this.usuarioSolicitudSalidaService.obtenerBoletasSalida(
        filtroQueryDto
      )
    const boletasSalidafiltradas = this.filtrarCitesDuplicados(boletasSalida)
    const registros: RegistroReporteBoletaDto[] = boletasSalidafiltradas.map(
      (boletaSalida: any, index) => {
        const nombreCompleto = this.armarNombres(boletaSalida)
        const tipoSolicitud =
          CadenaService.capitalizarNombre(boletaSalida.nombrepermiso) ?? ''

        const fechaInicio =
          DateService.obtenerFecha(boletaSalida.fechainicio).format(
            'DD/MM/YYYY'
          ) ??
          DateService.obtenerFecha(boletaSalida.fechasolicituddetalle).format(
            'DD/MM/YYYY'
          )

        const fechaFin =
          DateService.obtenerFecha(boletaSalida.fechafin).format(
            'DD/MM/YYYY'
          ) ??
          DateService.obtenerFecha(boletaSalida.fechasolicituddetalle).format(
            'DD/MM/YYYY'
          )

        const fechaDocumento = boletaSalida.fechaaprobacion
          ? DateService.obtenerFecha(boletaSalida.fechaaprobacion).format(
              'DD/MM/YYYY'
            )
          : '-'

        const fechaDocumentoReferencia = boletaSalida.fechaAprobacionReferencia
          ? DateService.obtenerFecha(
              boletaSalida.fechaAprobacionReferencia
            ).format('DD/MM/YYYY')
          : '-'

        const horaInicio = boletaSalida.horasdinamicas
          ? boletaSalida.horainiciodetalle
          : boletaSalida.horainicio

        const horaFin = boletaSalida.horasdinamicas
          ? boletaSalida.horafindetalle
          : boletaSalida.horafin

        const tipoSolicitudReferencia =
          CadenaService.capitalizarNombre(
            boletaSalida.nombrePermisoReferencia
          ) ?? ''
        const horaInicioReferencia = boletaSalida.horasDinamicasReferencia
          ? boletaSalida.horaInicioDetalleReferencia
          : boletaSalida.horaInicioReferencia

        const horaFinReferencia = boletaSalida.horasDinamicasReferencia
          ? boletaSalida.horaFinDetalleReferencia
          : boletaSalida.horaFinReferencia

        const fechaInicioReferencia = boletaSalida.horasDinamicasReferencia
          ? DateService.obtenerFecha(
              boletaSalida.fechaSolicitudDetalleReferencia
            ).format('DD/MM/YYYY')
          : boletaSalida.fechaInicioReferencia
          ? DateService.obtenerFecha(boletaSalida.fechainicio).format(
              'DD/MM/YYYY'
            )
          : ''

        const fechaFinReferencia = boletaSalida.horasDinamicasReferencia
          ? DateService.obtenerFecha(
              boletaSalida.fechaSolicitudDetalleReferencia
            ).format('DD/MM/YYYY')
          : boletaSalida.fechaFinReferencia
          ? DateService.obtenerFecha(boletaSalida.fechafin).format('DD/MM/YYYY')
          : ''

        const solicitud = {
          nro: index + 1,
          documento: boletaSalida.nrodocumento ?? '',
          nombreCompleto,
          tipoSolicitud,
          fechaInicio,
          horaInicio: horaInicio ?? '',
          fechaFin,
          horaFin: horaFin ?? '',
          justificacion: boletaSalida.nombrejustificacion ?? '',
          cite: boletaSalida.cite ?? '',
          fechaDocumento,
          tipoAprobacion:
            boletaSalida.tipoAccion ??
            CadenaService.quitarGuionBajo(
              boletaSalida.solicitudSalida__estado
            ).toUpperCase() ??
            '',
          unidadOrganizacional:
            boletaSalida.unidadorganizacional ??
            boletaSalida.unidadOrganizacionalEventual,
        }
        if (boletaSalida.idSolicitudReferencia) {
          return {
            ...solicitud,
            solicitudReferencia: {
              nro: 0,
              documento: boletaSalida.nrodocumento ?? '',
              nombreCompleto,
              tipoSolicitud: tipoSolicitudReferencia,
              fechaInicio: fechaInicioReferencia,
              horaInicio: horaInicioReferencia ?? '',
              fechaFin: fechaFinReferencia,
              horaFin: horaFinReferencia ?? '',
              justificacion: boletaSalida.nombreJustificacionReferencia ?? '',
              cite: boletaSalida.citeReferencia ?? '',
              fechaDocumento: fechaDocumentoReferencia,
              tipoAprobacion:
                CadenaService.quitarGuionBajo(
                  boletaSalida.estadoReferencia
                ).toUpperCase() ?? '',
              unidadOrganizacional:
                boletaSalida.unidadorganizacional ??
                boletaSalida.unidadOrganizacionalEventual,
            },
          }
        }
        return solicitud
      }
    )

    const periodoGeneracionReporte =
      periodo && DateService.obtenerNombreMes(fechaHasta)
        ? DateService.obtenerNombreMes(fechaHasta)?.toString().toUpperCase()
        : rango

    const funcionarios = usuarios?.includes('-1')
      ? CodigoParametricas.TODOS.toString()
      : [...new Set(registros.map((r) => r.documento))].toString()

    const unidadesOrganizacionales = unidadOrganizacional?.includes('-1')
      ? CodigoParametricas.TODOS.toString()
      : (
          await Promise.all(
            (filtroQueryDto.unidadOrganizacional ?? []).map((uo: string) =>
              this.unidadOrganizacionalService
                ._buscarUnidadOrganizacionalPorId(uo)
                .then((u) => u.nombre)
            )
          )
        ).join(', ')

    const datosBoletasSalida: ReportesBoletasSalida = {
      tituloReporte: 'REPORTE DE BOLETAS DE SALIDA',
      descripcion: '(Omisiones, memorandums y otros)',
      logo: logoBase64,
      rangoFechas: rango,
      usuarioGenerador:
        CadenaService.capitalizarNombre(
          (usuario.persona?.nombres ?? '') +
            ' ' +
            (usuario.persona?.primerApellido ?? '') +
            ' ' +
            (usuario.persona?.segundoApellido ?? '')
        ) ?? '',
      rolGenerador: CadenaService.quitarGuionBajo(rol),
      fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
      mesCierre:
        DateService.obtenerNombreMes(filtroQueryDto.fechaHasta ?? null) ?? '',
      periodo: periodoGeneracionReporte,
      funcionarios: funcionarios,
      unidadOrganizacional: unidadesOrganizacionales,
      tipoFuncionario: tiposFuncionario,
      registros: registros,
      esCSV: tipoArchivo === 'csv',
      nombreEntidad: entidad.nombre,
    }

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

    const rutaPlantilla = path.join(
      __dirname,
      tipoArchivo === 'pdf'
        ? '../../../assets/odt-templates/reporte-boletas-salida-plantilla.odt'
        : '../../../assets/ods-templates/reporte-boletas-salida-plantilla.ods'
    )
    const contenidoReporte: CarboneInterface<ReportesBoletasSalida> = {
      datosARenderizar: datosBoletasSalida,
      plantilla: createReadStream(rutaPlantilla),
    }
    return await this.carboneServicio.generarReporte(
      contenidoReporte,
      tipoArchivo
    )
  }

  filtrarCitesDuplicados(boletasSalida: any[]) {
    const listaCites = {}
    const data: any[] = []
    let i = 0
    for (const boletaSalida of boletasSalida) {
      if (listaCites[boletaSalida.cite] === undefined) {
        listaCites[boletaSalida.cite] = i
        data.push(boletaSalida)
        i++
      } else {
        if (boletaSalida.asignacion === 'INTERINATO') {
          data.splice(listaCites[boletaSalida.cite], 1)
          data.push(boletaSalida)
        }
      }
    }
    return data
  }

  async obtenerReportesConsolidadoAsistencia(
    filtros: FiltrosListaReportesAsistencia,
    tipoCorte: string
  ) {
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new PreconditionFailedException(
        'La ruta del directorio de reportes no esta configurada.'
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
        return { ...reporte, urlVerificacionAprobacion, existeAdjunto }
      })
    )
    return [reportesVerificados, cantidad]
  }

  async guardarConsolidadoReporte(
    archivo: Express.Multer.File,
    datos: GuardarConsolidadoReporteDto
  ) {
    const adjunto = {
      nombre: `reporte-asistencia-periodo-${datos.idFechaCorte}`,
      buffer: archivo.buffer,
      originalname: archivo.originalname || 'reporte-asistencia-periodo.pdf',
      mimetype: archivo.mimetype,
    }
    if (!datos.tipoFuncionario || datos.tipoFuncionario.length === 0) {
      throw new PreconditionFailedException(
        'El tipo de funcionario es requerido.'
      )
    }
    const tipoFuncionario = await this.parametroService.buscarPorId(
      datos.tipoFuncionario
    )

    if (!tipoFuncionario) {
      throw new PreconditionFailedException('Ya existe el Tipo de funcionario.')
    }
    const verificar = await this.documentoService.verificarFechaCorteExistente(
      datos.idFechaCorte,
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
          nombre: `${TextService.generateUuid()}.pdf`,
          tipo: (datos.tipoReporte = TipoCorte.ASISTENCIA
            ? TiposDocumento.REPORTE_ASISTENCIA
            : TiposDocumento.REPORTE),
          tipoReporte: tipoFuncionario?.nombre,
          idFechaCorte: datos.idFechaCorte,
        },
        USUARIO_SISTEMA,
        transaction
      )

      if (!process.env.STORAGE_NFS_REPORTES_PATH) {
        throw new PreconditionFailedException(
          'La ruta para el registro de reportes no está configurada.'
        )
      }

      await this.archivoService.escribirArchivo(
        process.env.STORAGE_NFS_REPORTES_PATH,
        adjuntoCreado.nombre,
        adjunto.buffer
      )
      return adjuntoCreado
    }
    const documento = await this.documentoRepository.runTransaction(op)
    return {
      nombre: documento.nombre,
      estado: documento.estado,
      tipoReporte: documento.tipoReporte,
    }
  }

  async obtenerReportesBoletasSalida(query: FiltrosListaReportesBoletas) {
    const periodos = this.documentoService.obtenerReportesBoletasSalida(query)
    return periodos
  }

  armarTipoGestionMes(filtro: FiltroAsistenciaDto) {
    const { fechaDesde, fechaHasta } = filtro
    const gestion = DateService.obtenerGestionActual()
    const mes =
      fechaDesde && fechaHasta
        ? [DateService.obtenerNombreMes(fechaHasta)]
        : undefined
    return mes ? `${gestion}/${mes}` : undefined
  }

  async crearReportesConsolidadoAsistencia(
    idUsuario: string,
    usuarioAuditoria: string,
    rol: string,
    body: CrearReporteDto
  ) {
    try {
      const { filtro, idFechaCorte } = body
      const filtroTipoFuncionario = filtro?.tipoFuncionario
        ? filtro?.tipoFuncionario[0]
        : ''

      const reporte = await this.generarReporteAsistencias(
        idUsuario,
        rol,

        filtro
      )

      const reporteSinPrefijo = reporte.includes('data:application/pdf;base64,')
        ? reporte.split('data:application/pdf;base64,')[1]
        : reporte

      const adjunto = {
        nombre: `reporte-asistencia-periodo-${idFechaCorte}`,
        buffer: HTMLPdfService.convertirBase64Buffer(reporteSinPrefijo),
        originalname: `reporte-asistencia-periodo-${idFechaCorte}`,
      }
      if (!filtro.tipoFuncionario || filtro.tipoFuncionario.length === 0) {
        throw new PreconditionFailedException(
          'Tienes que mandar un Tipo funcionario.'
        )
      }
      const tipoFuncionario = await this.parametroService.buscarPorId(
        filtroTipoFuncionario
      )
      if (!tipoFuncionario) {
        throw new PreconditionFailedException(
          'Ya existe el Tipo de funcionario.'
        )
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
            nombre: `${TextService.generateUuid()}.pdf`,
            tipo: TiposDocumento.REPORTE_ASISTENCIA,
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

  async crearReportesBoletasSalida(
    idUsuario: string,
    rol: string,
    body: CrearReporteDto
  ) {
    try {
      const usuarioAuditoria = idUsuario
      const { filtro } = body

      const reporte = await this.generarReporteBoletasSalida(
        idUsuario,
        rol,
        filtro
      )

      const reporteSinPrefijo = reporte.includes('data:application/pdf;base64,')
        ? reporte.split('data:application/pdf;base64,')[1]
        : reporte

      const nombreUnico = TextService.generateUuid()

      const op = async (transaction: EntityManager) => {
        let metadatos: MetadatosDocumentoDto | undefined = undefined
        if (filtro.fechaDesde && filtro.fechaHasta) {
          const unidadesOrganizacionales = filtro.unidadOrganizacional
            ? filtro.unidadOrganizacional[0] === '-1'
              ? CodigoParametricas.TODOS.toString()
              : await this.listarPorUO(filtro.unidadOrganizacional)
            : ''
          const periodo =
            filtro.periodo && DateService.obtenerNombreMes(filtro.fechaHasta)
              ? DateService.obtenerNombreMes(filtro.fechaHasta)
                  ?.toString()
                  .toUpperCase()
              : undefined
          const grupoTipoFuncionario =
            await this.parametroService.listarPorGrupoTipoFuncionario(
              GruposParametricas.TIPO_FUNCIONARIO
            )
          const tiposFuncionario = filtro.tipoFuncionario
            ? grupoTipoFuncionario
                .filter((tipo) => {
                  return filtro.tipoFuncionario?.includes(tipo.id) ?? false
                })
                .map((tipo) => tipo.nombre)
                .join()
            : CodigoParametricas.TODOS.toString()
          const tipoFuncionario =
            tiposFuncionario.indexOf(TiposReporte.TODOS) > 0
              ? TiposReporte.TODOS
              : tiposFuncionario

          metadatos = {
            fechaInicial: DateService.obtenerFormatoDDMMYYYY(filtro.fechaDesde),
            fechaFinal: DateService.obtenerFormatoDDMMYYYY(filtro.fechaHasta),
            funcionarios:
              filtro.usuarios?.join() ?? CodigoParametricas.TODOS.toString(),
            periodo: periodo,
            unidadOrganizacional: unidadesOrganizacionales,
            tipoFuncionario: tipoFuncionario,
          }
        }
        const adjuntoCreado = await this.documentoService.crear(
          {
            estado: DocumentoEstado.CREADO,
            nombrePublico: `reporte-boletas-salida-${nombreUnico}`,
            nombre: `${nombreUnico}.pdf`,
            tipo: TiposDocumento.REPORTE_BOLETAS_SALIDA,
            metadatos,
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
          HTMLPdfService.convertirBase64Buffer(reporteSinPrefijo)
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

  async listarPorUO(unidadOrganizacional: string[]) {
    return await this.unidadOrganizacionalService
      .listarPorIds(unidadOrganizacional)
      .then((unidades) => unidades.map((unidad) => unidad.sigla).join())
  }

  async actualizarCerrarReporte(
    actualizarReporteDto: ActualizarReporteDto,
    usuarioAuditoria: string,
    tokenCiudadania: string
  ) {
    const {
      documento,
      fechaInicial,
      idFechaCorte,
      fechaFinal,
      idDocumento,
      tipoCorte,
    } = actualizarReporteDto
    if (!(documento.estado === DocumentoEstado.CREADO)) {
      throw new PreconditionFailedException('Primero debe guardar el documento')
    }
    if (!documento.tipoReporte) {
      throw new PreconditionFailedException('Tipo de Reporte no Valido')
    }
    const periodoReporteConEStadoCerrado =
      await this.documentoService.buscarPorIdFechaCorteEstadoCerrado(
        idFechaCorte,
        documento.tipoReporte
      )
    if (periodoReporteConEStadoCerrado.length > 0) {
      throw new PreconditionFailedException(
        'Ya existe un reporte Cerrado con ese tipo y en el periodo seleccionado.'
      )
    }
    if (
      DateService.fechaMenorA(
        DateService.obtenerFechaActualYYYYMMDD(),
        fechaFinal
      )
    ) {
      throw new PreconditionFailedException('El periodo debe finalizar.')
    }
    const fechaSiguientePeriodo = DateService.obtenerFechaDelDiaSiguiente(
      fechaFinal,
      'YYYY-MM-DD'
    )
    if (!documento.nombre) {
      throw new PreconditionFailedException('El documento no tiene nombre.')
    }
    const tipoCortePermitido = [
      TipoCorte.ASISTENCIA,
      TipoCorte.REFRIGERIO,
    ].includes(tipoCorte)
    if (
      tipoCortePermitido &&
      TiposConfiguracionSistema.CIUDADANIA === CONFIGURACION_SISTEMA
    ) {
      const responseDeCiudadania = await this.documentoService.aprobarDocumento(
        process.env.STORAGE_NFS_REPORTES_PATH ?? null,
        documento.nombre,
        usuarioAuditoria,
        tokenCiudadania,
        'false'
      )
      if (!responseDeCiudadania) {
        throw new PreconditionFailedException(
          'Ocurrio un error al solicitar aprobacion por C.D.'
        )
      }

      return responseDeCiudadania
    }

    const fechaCorteSiguiente =
      await this.fechaCorteRepository.obtenerPeriodoPorFecha(
        fechaSiguientePeriodo,
        tipoCorte
      )
    documento.estado = EstadoReportes.CERRADO
    this.logger.info(`Se cerró el reporte ${documento.nombre}`)
    const fechaCorte: ActualizarFechaCorteDto = {
      fechaInicial: fechaInicial,
      fechaFinal: fechaFinal,
      estado: FechaCorteEstado.CLOSED,
    }
    const op = async (transaction: EntityManager) => {
      this.fechaCorteService.actualizarFechaCorte(
        idFechaCorte,
        fechaCorte,
        usuarioAuditoria,
        transaction
      )
      if (
        fechaCorteSiguiente &&
        fechaCorteSiguiente.id &&
        fechaCorteSiguiente.estado === FechaCorteEstado.PENDING
      ) {
        fechaCorteSiguiente.estado = FechaCorteEstado.IN_PROGRES
        this.fechaCorteService.actualizarFechaCorte(
          fechaCorteSiguiente.id,
          fechaCorteSiguiente,
          usuarioAuditoria,
          transaction
        )
      }
      this.documentoService.actualizar(
        idDocumento,
        documento,
        usuarioAuditoria,
        transaction
      )
    }
    return await this.fechaCorteRepository.runTransaction(op)
  }

  async eliminarReporte(
    idDocumento: string,
    documento: ActualizarEstadoDocumentoDto,
    usuarioAuditoria: string
  ) {
    if (
      documento.estado === DocumentoEstado.SOLICITADO ||
      documento.estado === DocumentoEstado.APROBADO_CD ||
      documento.estado === DocumentoEstado.CERRADO
    ) {
      throw new PreconditionFailedException(
        'No puede eliminar un reporte solicitado, aprobado o cerrado.'
      )
    }
    this.logger.info(
      `Se eliminó el documento reporte ${idDocumento} por ${usuarioAuditoria}`
    )
    if (!process.env.STORAGE_NFS_REPORTES_PATH) {
      throw new PreconditionFailedException(
        'Variable de entorno para archivos no configurada'
      )
    }
    return this.documentoService.eliminarDocumento(
      idDocumento,
      process.env.STORAGE_NFS_REPORTES_PATH
    )
  }

  async eliminarReporteBoletaSalida(idDocumento: string) {
    if (!process.env.STORAGE_NFS_REPORTES_PATH) {
      throw new PreconditionFailedException(
        'Variable de entorno para archivos no configurada'
      )
    }
    return this.documentoService.eliminarDocumento(
      idDocumento,
      process.env.STORAGE_NFS_REPORTES_PATH
    )
  }

  async generarReporteRespaldoSolicitudSalida(
    cite: string,
    usuarioAuditoria: string,
    idAsistencia?: string
  ) {
    const solicitudSalida =
      await this.solicitudSalidaServicio.obtenerSolicitudSalidaPorCite(cite)

    if (!solicitudSalida) {
      throw new PreconditionFailedException(
        'No se encontró el respaldo de salida solicitado.'
      )
    }

    let idUsuarioRespaldoSalida: string | null | undefined = null

    for (const usuarioSolicitudSalida of solicitudSalida.usuarioSolicitudSalida) {
      if (usuarioSolicitudSalida.idUsuario === usuarioAuditoria) {
        idUsuarioRespaldoSalida = usuarioSolicitudSalida.idUsuario
      }
    }

    if (!idUsuarioRespaldoSalida && idAsistencia) {
      const asistencia =
        await this.asistenciaService.obtenerUsuarioPorIdAsistencia(idAsistencia)
      idUsuarioRespaldoSalida = asistencia?.usuario.id
    }

    const idUsuario = solicitudSalida.usuarioSolicitudSalida[0].idUsuario
    const feriados = await this.feriadoService.obtenerFeriadoMes(
      idUsuario,
      DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio),
      DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaFin)
    )
    let horarioSolicitud: any

    const horarioUsuarioSolicitudSalida =
      await this.asistenciaRepository.obtenerHorarioPorUsuarioSolicitudSalida(
        idUsuario,
        DateService.formatearFechaYYYYMMDD(solicitudSalida.fechaInicio)
      )
    if (horarioUsuarioSolicitudSalida) {
      horarioSolicitud = horarioUsuarioSolicitudSalida
    } else {
      const detalle =
        await this.solicitudSalidaServicio.obtenerDetalleSolicitudPorCite(cite)
      if (detalle) {
        horarioSolicitud =
          detalle.usuarioSolicitudSalida[0].usuario.asignacionesHorarios[0]
      } else {
        throw new PreconditionFailedException(
          'La asistencia para esta solicitud aun no se genero.'
        )
      }
    }

    const { horario } = horarioSolicitud
    const { periodos } = horario
    const detalleSolicitudSalida =
      RespaldoBoletaSalidaReporte.obtenerDetalleSolicitudSalida(
        solicitudSalida,
        periodos,
        feriados
      )
    const tiempoTotalSolicitudSalida =
      RespaldoBoletaSalidaReporte.obtenerTiempoTotalSolicitudSalida(
        solicitudSalida,
        periodos,
        feriados
      )

    const esOmision = solicitudSalida.permiso.esOmision
    const esRespaldoSalida = solicitudSalida.permiso.esRespaldoSalida

    let datosUsuario = new UsuarioDto()

    if (esRespaldoSalida && idUsuarioRespaldoSalida) {
      const usuarioRespaldoSalida =
        await this.usuarioRepository.obtenerUsuarioAsignacionPuesto(
          idUsuarioRespaldoSalida
        )
      datosUsuario =
        RespaldoBoletaSalidaReporte.obtenerDatoUsuarioRespladoSalida(
          usuarioRespaldoSalida
        )
    }

    const flujoUsuario = RespaldoBoletaSalidaReporte.obtenerFlujoParticipante(
      solicitudSalida,
      ParticipacionFlujo.DE
    )

    const entidad = await this.entidadService.obtenerLogoBase64()

    const validarFormatoVacaciones =
      this.validarVacacionFormato(solicitudSalida)

    let detalleActualizado = detalleSolicitudSalida
    if (validarFormatoVacaciones) {
      const { detallesSolicitudSalida } = solicitudSalida

      detalleActualizado = this.actualizarArrayVacaciones(
        detalleSolicitudSalida,
        detallesSolicitudSalida
      )
    }

    const datosBoletaSolicitudSalida: RespaldoSolicitudSalidadType = {
      logo: entidad.logoBase64 ?? '',
      titulo: esOmision ? TituloReporte.OMISION : TituloReporte.SOLICITUD,
      tipoPermiso:
        RespaldoBoletaSalidaReporte.obtenerTipoPermiso(solicitudSalida),
      justificacion:
        RespaldoBoletaSalidaReporte.obtenerJustificacion(solicitudSalida),
      cite: solicitudSalida.cite,
      usuario: esRespaldoSalida
        ? datosUsuario.nombreUsuario
        : RespaldoBoletaSalidaReporte.obtenerNombreUsuario(flujoUsuario),
      item: esRespaldoSalida
        ? datosUsuario.nroItem
        : RespaldoBoletaSalidaReporte.obtenerItem(flujoUsuario),
      nroDocumento: esRespaldoSalida
        ? datosUsuario.nroDocumento
        : RespaldoBoletaSalidaReporte.obtenerNroDocumentoFuncionario(
            flujoUsuario
          ),
      fechaSolicitud:
        RespaldoBoletaSalidaReporte.obtenerFechaSolicitud(solicitudSalida),
      fechaAprobacion: DateService.formatearFechaDDMMYYYYHHmm(
        solicitudSalida.fechaAprobacion
      ),
      estado: solicitudSalida.estado,
      nombreApellidoUsuario: esRespaldoSalida
        ? datosUsuario.nombreCompleto
        : RespaldoBoletaSalidaReporte.obtenerNombreApellidoUsuario(
            flujoUsuario
          ),
      unidadOrganizacional: esRespaldoSalida
        ? datosUsuario.unidadOrganizacional
        : RespaldoBoletaSalidaReporte.obtenerUnidadOrganizacional(flujoUsuario),
      observaciones: RespaldoBoletaSalidaReporte.obtenerObservaciones(
        solicitudSalida,
        detalleSolicitudSalida
      ),
      solicitante: RespaldoBoletaSalidaReporte.obtenerParticipanteFlujo(
        solicitudSalida,
        ParticipacionFlujo.DE
      ),
      inmediatoSuperior: RespaldoBoletaSalidaReporte.obtenerParticipanteFlujo(
        solicitudSalida,
        ParticipacionFlujo.VIA
      ),
      superiorJerarquico: RespaldoBoletaSalidaReporte.obtenerParticipanteFlujo(
        solicitudSalida,
        ParticipacionFlujo.PARA
      ),
      detalle: detalleActualizado,
      columnaDetalleTotal:
        RespaldoBoletaSalidaReporte.obtenerColumnaDetalleTotal(solicitudSalida),
      tiempoTotalSolicitudSalida: tiempoTotalSolicitudSalida,
      horaMarcadoOmision: solicitudSalida.horaMarcadoOmision,
      esOmision: esOmision,
      revisor: RespaldoBoletaSalidaReporte.obtenerParticipanteFlujo(
        solicitudSalida,
        ParticipacionFlujo.REVISOR
      ),
      aprobador: RespaldoBoletaSalidaReporte.obtenerParticipanteFlujo(
        solicitudSalida,
        ParticipacionFlujo.RECURSOS_HUMANOS
      ),
      esRespaldo: solicitudSalida.permiso.esRespaldoSalida,
      esVacacion: validarFormatoVacaciones,
      marcaAgua: this.verificarEstado(solicitudSalida.estado),
      nombreEntidad: entidad.nombre,
    }
    const ruta = '../../../assets/odt-templates/solicitud-salida-plantilla.odt'

    const rutaPlantilla = path.join(__dirname, ruta)

    const contenidoReporte: CarboneInterface<RespaldoSolicitudSalidadType> = {
      datosARenderizar: datosBoletaSolicitudSalida,
      plantilla: createReadStream(rutaPlantilla),
    }

    return await this.carboneServicio.generarReportePdf(contenidoReporte)
  }

  validarVacacionFormato(solicitudSalida: any): boolean {
    const esVacacion =
      solicitudSalida?.permiso?.sigla === TipoPermisos.VACACIONES
    const tieneTurnoPrincipal = solicitudSalida?.turnoPeriodo !== null
    const tieneTurnoEnDetalles =
      Array.isArray(solicitudSalida?.detallesSolicitudSalida) &&
      solicitudSalida.detallesSolicitudSalida.some(
        (detalle: any) => detalle?.turnoPeriodo !== null
      )

    return esVacacion && (tieneTurnoPrincipal || tieneTurnoEnDetalles)
  }

  actualizarArrayVacaciones(
    base: DetallePermiso[],
    detalles: DetalleSolicitudVacaciones[]
  ): any[] {
    return base.map((item) => {
      const [dia, mes, anio] = item.fechaSolicitudSalida.split('/')
      const fechaFormateada = `${anio}-${mes}-${dia}`

      const detalle = detalles.find(
        (d) => d.fechaSolicitudSalida === fechaFormateada
      )

      if (detalle?.turnoPeriodo) {
        const literalTurno =
          TurnosVacaciones[
            detalle.turnoPeriodo as keyof typeof TurnosVacaciones
          ] || detalle.turnoPeriodo

        return {
          ...item,
          horaInicio: `\n\n\n\n\n\n${literalTurno}`,
          horaFin: '',
        }
      }
      return item
    })
  }
  verificarEstado(estado: string) {
    return estado === EstadoSolicitudSalida.ANULADO ||
      estado === EstadoSolicitudSalida.MODIFICADO
      ? estado
      : ''
  }

  validarQueryEnReportes(filtroAsistenciDto: FiltroReporteAsistenciaDto) {
    if (filtroAsistenciDto.usuarios && filtroAsistenciDto.usuarios.length > 0) {
      const elementoNoValido = filtroAsistenciDto.usuarios.find(
        (value: string) => isNaN(Number(value))
      )
      if (elementoNoValido) {
        throw new PreconditionFailedException(
          `El valor ${elementoNoValido} de la query usuarios no es valido`
        )
      }
    }
  }

  sacarMarcaciones(
    observacionesEntrada: any[],
    observacionesSalida: any[],
    marcacionPeridoEntrada: null | string,
    marcacionPeridoSalida: null | string
  ) {
    const marcacionesEntradas: string[] = []
    const marcacionesSalidas: string[] = []
    let estaPegadoAlaEntrada = false
    let estaPegadoAlaSalida = false
    if (observacionesEntrada && observacionesEntrada.length > 0) {
      for (const observacion of observacionesEntrada) {
        if (
          observacion.cite &&
          observacion.cite !== '' &&
          observacion.horaOmision === '-'
        ) {
          if (observacion.solicitudEnMedioDeEntradaYSalida === false) {
            estaPegadoAlaEntrada = true
            marcacionesEntradas.push(observacion.marcacionFin ?? '')
          }

          if (observacion.solicitudEnMedioDeEntradaYSalida) {
            marcacionesSalidas.push(observacion.marcacionInicio ?? '')
            marcacionesEntradas.push(observacion.marcacionFin ?? '')
          }
        }
      }
    }
    if (observacionesSalida && observacionesSalida.length > 0) {
      for (const observacion of observacionesSalida) {
        if (
          observacion.cite &&
          observacion.cite !== '' &&
          observacion.horaOmision === '-'
        ) {
          if (observacion.solicitudEnMedioDeEntradaYSalida === false) {
            estaPegadoAlaSalida = true
            marcacionesSalidas.push(observacion.marcacionInicio ?? '')
          }

          if (observacion.solicitudEnMedioDeEntradaYSalida) {
            marcacionesSalidas.push(observacion.marcacionInicio ?? '')
            marcacionesEntradas.push(observacion.marcacionFin ?? '')
          }
        }
      }
    }

    if (!estaPegadoAlaSalida && marcacionPeridoSalida) {
      marcacionesSalidas.push(marcacionPeridoSalida)
    }
    if (!estaPegadoAlaEntrada && marcacionPeridoEntrada) {
      marcacionesEntradas.unshift(marcacionPeridoEntrada)
    }

    return {
      marcacionesEntrada: marcacionesEntradas,
      marcacionesSalida: marcacionesSalidas,
    }
  }

  sacarPuestoTipoAsignacionYUnidadOrganizacionalDeAsignacionPuesto(
    asignacionPuesto?: AsignacionPuesto[],
    asignacionPuestoEventual?: AsignacionPuestoEventual[]
  ) {
    const data = {
      puesto: '-',
      tipoAsignacion: '-',
      unidadOrganizacional: '-',
    }
    if (asignacionPuesto && asignacionPuesto.length > 0) {
      data.puesto = asignacionPuesto[0].puesto.nombre
      data.tipoAsignacion = asignacionPuesto[0].tipoAsignacion
      data.unidadOrganizacional =
        asignacionPuesto[0].puesto.unidadOrganizacional.nombre
      return data
    }
    if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
      data.puesto = asignacionPuestoEventual[0].puestoEventual.nombre
      data.tipoAsignacion =
        asignacionPuestoEventual[0].puestoEventual.tipoPuesto
      data.unidadOrganizacional =
        asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional.nombre
      return data
    }
    return data
  }
}
