import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { Persona } from '../../../core/usuario/entity/persona.entity'
import { CarboneService } from '../../../core/external-services/carbone/carbone.service'
import path from 'path'
import {
  DatosReportePersonal,
  FiltroListaReportePersona,
  FiltroReportePersonalDto,
  ReportePersonal,
} from '../dto/personal.dto'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { DateService } from '../../../common/lib/date.service'
import { CadenaService } from '../../../common/lib/cadena.service'
import {
  CodigoParametricas,
  DIMENSION_FOTO_REPORTE_USUARIOS,
  Genero,
  GruposParametricas,
  TiposDocumento,
  TiposGenero,
} from '../../../common/constants'
import { TextService } from '../../../common/lib/text.service'
import { DocumentoRepository } from '../../../application/solicitud-salida/repository/documento.repository'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { HTMLPdfService } from '../../../common/lib/pdf.service'
import { DocumentoEstado } from '../../../application/solicitud-salida/entities/documento.entity'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { EntityManager } from 'typeorm'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { ParametroService } from '../../../application/parametro/parametro.service'
import { UnidadOrganizacionalService } from '../../../application/estructura-organizacional/service/unidad-organizacional.service'
import { EntidadService } from '../../../application/estructura-organizacional/service/entidad.service'
import { ReporteadorService } from '../../../core/external-services/reportes/reporteador.service'
import {
  CuerpoReportePersonalDto,
  ReportePersonalDto,
} from '../dto/asistencias-reportes.dto'
import { CarboneInterface } from '../../../core/external-services/carbone/interfaces/carbone.interface'
import { createReadStream } from 'fs'

@Injectable()
export class ReportePersonalService extends BaseService {
  constructor(
    private carboneServicio: CarboneService,
    private usuarioService: UsuarioService,
    private documentoService: DocumentoService,
    private documentoRepository: DocumentoRepository,
    private archivoService: ArchivoService,
    private parametroService: ParametroService,
    private unidadOrganizacionalService: UnidadOrganizacionalService,
    private entidadService: EntidadService,
    private reporteadorService: ReporteadorService
  ) {
    super()
  }

  obtenerFormatoImagen(nombreArchivo: string) {
    if (nombreArchivo) {
      const formato = nombreArchivo.split('.')
      return formato[formato.length - 1]
    }
    return nombreArchivo
  }

  async redimensionarImagen(nombreArchivo: string) {
    const imagenReducida = await this.archivoService.redimensionarImagen(
      nombreArchivo,
      DIMENSION_FOTO_REPORTE_USUARIOS,
      DIMENSION_FOTO_REPORTE_USUARIOS
    )
    return imagenReducida
  }

  async obtenerImagenBase64(nombreArchivo: string) {
    if (
      this.archivoService.existeArchivoFisico(
        `${process.env.STORAGE_NFS_FOTOS_PATH}`,
        nombreArchivo
      )
    ) {
      const ruta = `${process.env.STORAGE_NFS_FOTOS_PATH}${nombreArchivo}`
      const buffer = await this.redimensionarImagen(ruta)
      return buffer.toString('base64')
    }
    return ''
  }

  obtenerTipoAsignacion(usuario: Usuario) {
    if (usuario.asignacionPuesto?.length) {
      return usuario.asignacionPuesto[0]?.tipoAsignacion
    }
    if (usuario.asignacionPuestoEventual.length) {
      return usuario.asignacionPuestoEventual[0]?.puestoEventual?.tipoPuesto
    }
    return ''
  }

  obtenerGenero(usuario: Usuario) {
    if (usuario?.persona?.genero) {
      if (usuario?.persona?.genero === Genero.FEMENINO) {
        return TiposGenero.FEMENINO
      } else if (usuario?.persona?.genero === Genero.MASCULINO) {
        return TiposGenero.MASCULINO
      }
    }
    return '-'
  }

  obtenerNombreUnidad(usuario: Usuario) {
    if (usuario.asignacionPuesto?.length) {
      return usuario.asignacionPuesto[0]?.puesto.unidadOrganizacional.nombre
    }
    if (usuario.asignacionPuestoEventual?.length) {
      return usuario.asignacionPuestoEventual[0]?.puestoEventual
        ?.unidadOrganizacional.nombre
    }
    return ''
  }

  obtenerfechaNacimiento(usuario: Usuario) {
    if (!usuario.persona.fechaNacimiento) return ''
    return DateService.formatearFechaDDMMYYYY(usuario.persona.fechaNacimiento)
  }

  obtenerNombres(persona: Persona) {
    if (!persona.primerApellido)
      return `${persona.segundoApellido} ${persona.nombres}`
    if (!persona.segundoApellido)
      return `${persona.primerApellido} ${persona.nombres}`
    return `${persona.primerApellido} ${persona.segundoApellido} ${persona.nombres}`
  }

  formatearGenero(genero: string) {
    if (genero === Genero.FEMENINO) return TiposGenero.FEMENINO
    if (genero === Genero.MASCULINO) return TiposGenero.MASCULINO
    return genero
  }

  validarFiltros(filtros: FiltroReportePersonalDto) {
    const { tipoArchivo } = filtros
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
  }

  async datosReporte(datosUsuarios: Usuario[]) {
    const datosReporte: DatosReportePersonal[] = []
    let index = 0
    for (const usuario of datosUsuarios) {
      if (
        usuario.asignacionPuesto?.length ||
        usuario.asignacionPuestoEventual?.length
      ) {
        const datosArmados: DatosReportePersonal = {
          nro: index + 1,
          foto: await this.obtenerImagenBase64(usuario.fotografia[0]?.nombre),
          formatoImagen: this.obtenerFormatoImagen(
            usuario.fotografia[0]?.nombre
          ),
          nombreCompleto: this.obtenerNombres(usuario.persona),
          documento: usuario.persona.nroDocumento,
          fechaNacimiento: this.obtenerfechaNacimiento(usuario),
          genero: this.obtenerGenero(usuario),
          telefono: usuario.persona.telefono ?? '',
          correoPersonal: usuario.persona.correoElectronicoPersonal,
          correoInstitucional: usuario.correoElectronicoInstitucional ?? '',
          unidad: this.obtenerNombreUnidad(usuario),
          tipoPersonal: this.obtenerTipoAsignacion(usuario),
        }
        datosReporte.push(datosArmados)
        index++
      }
    }
    return datosReporte
  }

  async obtenerReportesPersonal(filtros: FiltroListaReportePersona) {
    const resultado = await this.documentoService.obtenerReportes(
      TiposDocumento.REPORTE_PERSONAL,
      filtros
    )
    const result = resultado[0].map((documento) => {
      return {
        ...documento,
        fechaCreacion: DateService.formatearFechaDDMMYYYY(
          documento.fechaCreacion
        ),
      }
    })
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new Error(
        'La variable de entorno STORAGE_NFS_REPORTES_PATH no está definida'
      )
    }
    const reportesDePersonalConArchivosConExistente = await Promise.all(
      result.map(async (documento) => {
        const archivoExiste = await this.archivoService.existeArchivoFisico(
          rutaBase,
          documento.nombre
        )
        return { ...documento, archivoExiste }
      })
    )
    return [reportesDePersonalConArchivosConExistente, resultado[1]]
  }

  obtenerRuta(tipoArchivo: 'pdf' | 'xlsx' | 'docx' | 'odt' | 'csv' | 'ods') {
    let rutaPlantilla = path.join(
      __dirname,
      '../../../assets/odt-templates/reporte-personal-plantilla.odt'
    )
    let extension: 'pdf' | 'xlsx' | 'docx' | 'odt' | 'csv' | 'ods' = 'pdf'
    if (tipoArchivo) {
      if (tipoArchivo === 'ods' || tipoArchivo === 'csv') {
        rutaPlantilla = path.join(
          __dirname,
          '../../../assets/ods-templates/reporte-personal-plantilla.ods'
        )
        extension = tipoArchivo
      }
    }
    return {
      extension,
      rutaPlantilla,
    }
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

  async generarReportePersonal(
    idUsuario: string,
    rol: string,
    filtros: FiltroReportePersonalDto
  ) {
    this.validarFiltros(filtros)
    const {
      genero,
      tipoFuncionario,
      idsUnidadesOrganizacionales,
      tipoArchivo,
    } = filtros
    const usuario = await this.usuarioService.buscarUsuarioRolPorId(idUsuario)
    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario')
    }
    const paramsTipoFuncionario =
      await this.parametroService.listarPorGrupoTipoFuncionario(
        GruposParametricas.TIPO_FUNCIONARIO
      )
    if (!usuario) {
      throw new PreconditionFailedException(
        'Parametro tipo funcionario inválido'
      )
    }
    const filtroFuncionario = paramsTipoFuncionario.find(
      (parametro) => parametro.id === tipoFuncionario
    )

    const unidadesOrganizacionalesIds = await this.obtenerDependencias(
      idsUnidadesOrganizacionales
    )

    const paramsUnidades = await this.unidadOrganizacionalService.listarPorIds(
      unidadesOrganizacionalesIds
    )
    if (!paramsUnidades.length && !idsUnidadesOrganizacionales.includes('-1')) {
      throw new PreconditionFailedException('Parametro tipo unidad inválido')
    }
    const filtroUnidad = paramsUnidades.map((unidad) => unidad.id)
    const nombresUnidad = paramsUnidades.map((unidad) => unidad.sigla)

    const datosUsuarios = await this.usuarioService.obtenerDatosUsuarios(
      filtros,
      filtroFuncionario?.nombre,
      filtroUnidad
    )
    const entidad = await this.entidadService.obtenerLogoBase64()
    const logoBase64 = entidad.logoBase64 ?? ''

    const datosReporte = await this.datosReporte(datosUsuarios)
    const formatoReporte: ReportePersonalDto = {
      tituloReporte: 'REPORTE DE PERSONAL DE LA INSTITUCIÓN',
      usuarioGenerador:
        CadenaService.capitalizarNombre(this.obtenerNombres(usuario.persona)) ??
        '',
      rolUsuarioGenerador: CadenaService.quitarGuionBajo(rol),
      fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
      genero: this.formatearGenero(genero),
      tipoFuncionario: filtroFuncionario?.nombre ?? '',
      unidadOrganizacional: idsUnidadesOrganizacionales.includes('-1')
        ? CodigoParametricas.TODOS
        : nombresUnidad,
      registros: datosReporte,
      logo: logoBase64,
    }
    const paginaReporte: CuerpoReportePersonalDto = {
      plantilla: 'reporte-personal',
      datos: {
        ...formatoReporte,
      },
      opciones: {
        pageSize: 'Letter',
        orientation: 'Landscape',
      },
    }
    const { extension, rutaPlantilla } = this.obtenerRuta(tipoArchivo)
    if (extension !== 'pdf') {
      const contenidoReporte: CarboneInterface<ReportePersonal> = {
        datosARenderizar: formatoReporte,
        plantilla: createReadStream(rutaPlantilla),
      }
      return await this.carboneServicio.generarReporte(
        contenidoReporte,
        extension
      )
    }
    const reporteadorRespuesta =
      await this.reporteadorService.generarReporteAsistencias(paginaReporte)
    return `data:application/pdf;base64,${reporteadorRespuesta.base64}`
  }

  async guardarReportePersonal(
    idUsuario: string,
    rol: string,
    filtros: FiltroReportePersonalDto
  ) {
    try {
      const reporte = await this.generarReportePersonal(idUsuario, rol, filtros)

      const reporteBase64SinPrefijo = reporte.includes(
        'data:application/pdf;base64,'
      )
        ? reporte.split('data:application/pdf;base64,')[1]
        : reporte

      const nombre = `${TextService.generateUuid()}.pdf`
      const adjunto = {
        nombre: `reporte-personal`,
        buffer: HTMLPdfService.convertirBase64Buffer(reporteBase64SinPrefijo),
        originalname: `reporte-persona-${nombre}`,
      }

      const op = async (transaction: EntityManager) => {
        const adjuntoCreado = await this.documentoService.crear(
          {
            estado: DocumentoEstado.CREADO,
            nombrePublico: cleanText(adjunto.originalname),
            nombre: nombre,
            tipo: TiposDocumento.REPORTE_PERSONAL,
            tipoReporte: '',
          },
          idUsuario,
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
}
