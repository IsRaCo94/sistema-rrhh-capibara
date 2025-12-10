import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { DatoLaboralService } from '../../../application/ficha-personal/services/dato-laboral.service'
import { CasService } from '../../../application/ficha-personal/services/cas.service'
import { EstudiosAcademicosService } from '../../../application/ficha-personal/services/estudios-academicos.service'
import { ExperienciaLaboralService } from '../../../application/ficha-personal/services/experiencia-laboral.service'
import { FichaPersonalService } from '../../../application/ficha-personal/services/ficha-personal.service'
import {
  RutaImagenes,
  SWAGGER_API_NAME,
  TipoEstudioAcademico,
} from '../../../common/constants'
import { ReporteadorService } from '../../../core/external-services/reportes/reporteador.service'
import {
  CasReporte,
  CuerpoReporteFichaPersonalDto,
  EstudiosAcademicosReporte,
  ExperienciaLaboralReporte,
  IdiomasReporte,
  datosLaboralesReporte,
} from '../dto/fichaPesonal-reportes.dto'
import { DateService } from '../../../common/lib/date.service'
import { HTMLPdfService } from '../../../common/lib/pdf.service'
import { PersonaRepository } from '../../../core/usuario/repository/persona.repository'
@Injectable()
export class ReporteFichaPersonalService extends BaseService {
  constructor(
    private personaRepository: PersonaRepository,
    private usuarioRepository: UsuarioRepository,
    private fichaPersonalService: FichaPersonalService,
    private datoLaboralService: DatoLaboralService,
    private casService: CasService,
    private estudiosAcademicosService: EstudiosAcademicosService,
    private expereciaLaboralService: ExperienciaLaboralService,
    private reporteadorService: ReporteadorService
  ) {
    super()
  }

  async GenerarReporteFichaPersonal(
    idUsuarioFichaPersonal: string,
    idUsuarioGenerador: string,
    rol: string
  ) {
    const usuarioGenerador = await this.usuarioRepository.buscarPorId(
      idUsuarioGenerador
    )
    if (!usuarioGenerador) {
      throw new PreconditionFailedException('el usuario generador no existe')
    }

    const fichaPersonal = await this.fichaPersonalService.obtenerPorId(
      idUsuarioFichaPersonal
    )
    if (!fichaPersonal) {
      throw new PreconditionFailedException(
        'La ficha de personal de ese usuario no existe'
      )
    }
    await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
      idUsuarioGenerador,
      rol,
      fichaPersonal.id
    )
    const PersonaDelReporte = await this.personaRepository.buscarPersonaPorId(
      fichaPersonal.idPersona
    )
    if (!PersonaDelReporte) {
      throw new PreconditionFailedException(
        'No existe el usuario/persona del reporte'
      )
    }

    const datosLaborales = await this.armarDatosLaborales(fichaPersonal.id)

    const cas = await this.armarDatosCas(fichaPersonal.id, rol)

    const estudiosAcademicos = await this.armarDatosEstudiosAcademicos(
      fichaPersonal.id
    )

    const idiomas = await this.armarDatosIdioma(fichaPersonal.id)

    const experienciaLaboral = await this.armarDatosExperienciaLaboral(
      fichaPersonal.id
    )
    const logoBase64 = await HTMLPdfService.convertirArchivoABase64(
      RutaImagenes.RUTA_LOGOTIPO
    )
    const dataReporte: CuerpoReporteFichaPersonalDto = {
      plantilla: 'reporte-ficha-personal',
      datos: {
        tituloReporte: 'FICHA DE PERSONAL',
        descripcion: DateService.obtenerFechaActualYYYYMMDD(),
        base64: logoBase64,
        formatoImagen: 'png',
        header: SWAGGER_API_NAME,
        footer: 'reporte ficha personal',
        usuarioGenerador: {
          usuario: usuarioGenerador.nombreUsuario,
          fechaEmision: DateService.obtenerFechaActualYYYYMMDD(),
        },
        usuarioDelReporte: {
          nombreCompleto: `${PersonaDelReporte.nombres ?? ''} ${
            PersonaDelReporte.primerApellido ?? ''
          } ${PersonaDelReporte.segundoApellido ?? ''}`,
        },
        datosLaborales: datosLaborales,
        cas: cas,
        estudiosAcademicos: estudiosAcademicos,
        idiomas: idiomas,
        experiencia: experienciaLaboral,
      },
      opciones: {
        pageSize: 'Letter',
        orientation: 'Landscape',
      },
    }

    const reporteadorRespuesta =
      await this.reporteadorService.generarReporteAsistencias(dataReporte)
    return reporteadorRespuesta.base64
  }

  async armarDatosLaborales(
    idFichaPersonal: string
  ): Promise<datosLaboralesReporte[] | null> {
    const datosLaborales =
      await this.datoLaboralService.listarPorFichaPersonalReporte(
        idFichaPersonal
      )
    if (datosLaborales[0].length === 0) {
      return null
    }

    const dataDatosLaborales: datosLaboralesReporte[] = []
    for (const datoLaboral of datosLaborales[0]) {
      dataDatosLaborales.push({
        fechaIngreso: datoLaboral.fechaIngreso
          ? DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
              datoLaboral.fechaIngreso
            )
          : '-',
        tipoFuncionario: datoLaboral.tipoFuncionario,
        nroItem: datoLaboral.nroItem,
        nroPrograma: datoLaboral.nroPrograma,
        cargo: datoLaboral.cargo,
        fechaFin: datoLaboral.fechaDesvinculacion
          ? DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
              datoLaboral.fechaDesvinculacion
            )
          : '-',
      })
    }

    return dataDatosLaborales
  }

  async armarDatosCas(
    idFichaPersonal: string,
    rol?: string
  ): Promise<CasReporte[] | null> {
    const cas = await this.casService.listarPorFichaPersonalReporte(
      idFichaPersonal,
      rol
    )
    if (cas[0].length === 0) {
      return null
    }

    const dataCas: CasReporte[] = []
    for (const casitem of cas[0]) {
      dataCas.push({
        nroCas: casitem.numero_cas,
        anios: casitem.anios,
        meses: casitem.meses,
        dias: casitem.dias,
        fechaEmision: casitem.fechaEmision
          ? DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
              casitem.fechaEmision
            )
          : '-',
      })
    }

    return dataCas
  }

  async armarDatosEstudiosAcademicos(
    idFichaPersonal: string
  ): Promise<EstudiosAcademicosReporte[] | null> {
    const estudiosAcademicos =
      await this.estudiosAcademicosService.listarPorFichaPersonalReporte(
        idFichaPersonal,
        TipoEstudioAcademico.ACADEMICO
      )
    if (estudiosAcademicos[0].length === 0) {
      return null
    }

    const dataEstudiosAcademicos: EstudiosAcademicosReporte[] = []
    for (const estudio of estudiosAcademicos[0]) {
      dataEstudiosAcademicos.push({
        tipoEstudio: estudio.nivel,
        area: estudio.areaEstudio,
        fechaCertificado: DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
          estudio.fechaEmision
        ),
        nombreEstablecimiento: estudio.institucion,
        horasAcademicas: estudio.horasAcademicas
          ? estudio.horasAcademicas
          : '0',
      })
    }

    return dataEstudiosAcademicos
  }

  async armarDatosIdioma(
    idFichaPersonal: string
  ): Promise<IdiomasReporte[] | null> {
    const idiomas =
      await this.estudiosAcademicosService.listarPorFichaPersonalReporte(
        idFichaPersonal,
        TipoEstudioAcademico.IDIOMA
      )
    if (idiomas[0].length === 0) {
      return null
    }

    const dataIdiomas: IdiomasReporte[] = []
    for (const idioma of idiomas[0]) {
      dataIdiomas.push({
        nombreIdioma: idioma.areaEstudio,
        establecimientoEstudio: idioma.institucion,
        fechaCertificado: DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
          idioma.fechaEmision
        ),
        nivelDominio: idioma.nivel,
      })
    }

    return dataIdiomas
  }

  async armarDatosExperienciaLaboral(
    idFichaPersonal: string
  ): Promise<ExperienciaLaboralReporte[] | null> {
    const experienciaLaboral =
      await this.expereciaLaboralService.listarPorFichaPersonalReporte(
        idFichaPersonal
      )
    if (experienciaLaboral[0].length === 0) {
      return null
    }

    const dataExperienciaLAboral: ExperienciaLaboralReporte[] = []
    for (const exp of experienciaLaboral[0]) {
      dataExperienciaLAboral.push({
        nombreEntidad: exp.entidad,
        tipoEntidad: exp.tipoEntidad,
        cargo: exp.cargo,
        fechaInicio: DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
          exp.fechaInicio
        ),
        fechaFin: exp.fechaFin
          ? DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(exp.fechaFin)
          : '-',
      })
    }

    return dataExperienciaLAboral
  }
}
