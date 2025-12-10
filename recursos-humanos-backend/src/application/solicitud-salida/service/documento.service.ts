import { BaseService } from '../../../common/base/base-service'
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  StreamableFile,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { DocumentoRepository } from '../repository/documento.repository'
import { EntityNotFoundException } from '../../../common/exceptions/entity-not-found.exception'
import { Messages } from '../../../common/constants/response-messages'
import { Documento, DocumentoEstado } from '../entities/documento.entity'
import fs from 'fs'
import path from 'path'
import {
  DocumentoDto,
  DocumentoFirmadoDto,
  NotificacionDto,
  PersonaFirmate,
  RespuestaVerificarFirma,
} from '../dto/documento.dto'
import { CiudadaniaDigitalService } from '../../../core/external-services/ciudadania-digital/aprobacion/aprobacion.service'
import { TextService } from '../../../common/lib/text.service'
import { IAprobacionRequestDto } from '../../../core/external-services/ciudadania-digital/aprobacion/types'
import {
  EstadoDocumentos,
  SIGLA_ENTIDAD,
  TipoCorte,
  TipoDocumentoCD,
  TiposDocumento,
} from '../../../common/constants'
import { cleanText, sha256 } from '../../../common/utils/file-upload.utils'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { VerificadorFirmaService } from '../../../core/external-services/verificador-firma/verificador-firma.service'
import dotenv from 'dotenv'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { DateService } from '../../../common/lib/date.service'
import { FechaCorteRepository } from '../../../application/control-asistencia/repository/fecha-corte.repository'
import { FechaCorteEstado } from '../../../application/control-asistencia/entity/fecha-corte.entity'
import { FiltroListaReportePersona } from '../../../application/reportes/dto/personal.dto'
import { FiltrosListaReportesBoletas } from '../../../application/control-asistencia/dto/asistencia.dto'
import { DatosDocumentoAprobacionDto } from '../dto/datos-documento-aprobacion.dto'

@Injectable()
export class DocumentoService extends BaseService {
  constructor(
    @Inject(DocumentoRepository)
    private documentoRepository: DocumentoRepository,
    private archivoService: ArchivoService,
    private readonly ciudadaniaDigitalService: CiudadaniaDigitalService,
    private readonly verificadorFirma: VerificadorFirmaService,
    private fechaCorteRepository: FechaCorteRepository
  ) {
    super()
  }

  async crear(
    documento: DocumentoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const respuesta = await this.documentoRepository.crear(
      documento,
      usuarioAuditoria,
      transaction
    )
    return respuesta
  }

  async actualizar(
    id: string,
    documento: Partial<Documento>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const respuesta = await this.documentoRepository.actualizar(
      id,
      documento,
      usuarioAuditoria,
      transaction
    )
    return respuesta
  }

  async obtenerPorUsuario(idUsuario: string) {
    const respuesta = await this.documentoRepository.obtenerPorUsuario(
      idUsuario
    )
    return respuesta
  }

  async obtenerPorRequestUuid(requestUuid: string) {
    const respuesta = await this.documentoRepository.obtenerPorRequestUuid(
      requestUuid
    )
    return respuesta
  }

  async obtenerPorIdEntidad(idEntidad: string) {
    const respuesta = await this.documentoRepository.obtenerPorIdEntidad(
      idEntidad
    )
    return respuesta
  }

  async obtenerPorPermiso(idSolicitud: string) {
    const respuesta =
      await this.documentoRepository.obtenerPorIdSolicitudSalida(idSolicitud)
    if (!respuesta) {
      throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }
    return respuesta
  }

  async obtenerPorNombre(
    nombre: string,
    directorio: string | null
  ): Promise<StreamableFile> {
    if (!directorio) {
      throw new Error('Variable de entorno para archivos no configurada')
    }
    const documento = await this.documentoRepository.obtenerPorNombre(nombre)
    if (!documento) {
      throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }

    if (
      !this.archivoService.existeArchivoFisico(directorio, documento.nombre)
    ) {
      throw new NotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }
    const fileStream = this.archivoService.leerArchivo(
      directorio,
      documento.nombre
    )
    return fileStream
  }

  async obtenerPorNombreBase64(nombre: string, rutaBase: string) {
    try {
      if (nombre && rutaBase) {
        const documento = await this.documentoRepository.obtenerPorNombre(
          nombre
        )
        if (!documento) {
          throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
        }
        const ruta = path.join(rutaBase + documento.nombre)
        const fileBuffer = fs.readFileSync(ruta)

        return fileBuffer.toString('base64')
      }
    } catch (error) {
      this.logger.error(
        `Ocurrió un error obteniendo el archivo ${nombre} ${error}`
      )
      return ''
    }
  }

  async obtenerPorNombreBase64Assets(nombre: string, rutaBase: string) {
    try {
      if (nombre && rutaBase) {
        return fs.readFileSync(path.join(rutaBase + nombre)).toString('base64')
      }
    } catch (error) {
      this.logger.error(
        `Ocurrió un error obteniendo el archivo ${nombre} ${error}`
      )
      return null
    }
  }

  async obtenerFirmaDocumentoPorNombreBase64(
    nombre: string,
    rutaBase: string | undefined
  ) {
    try {
      if (nombre && rutaBase) {
        const documento = await this.documentoRepository.obtenerPorNombre(
          nombre
        )
        if (!documento) {
          throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
        }
        const ruta = path.join(rutaBase + documento.nombre)
        const fileBuffer = fs.readFileSync(ruta)

        const base64 = fileBuffer.toString('base64')
        const respuesta = await this.verificadorFirma.verificarFirma({ base64 })
        const firmantes: PersonaFirmate[] = []
        respuesta.forEach((documento: DocumentoFirmadoDto) => {
          firmantes.push({
            ci: documento.certCarnetSubject,
            nombresApellidos: documento.certNombreComunSubject,
            fecha: DateService.formatearFechaDDMMYYYY(documento.signDate),
          })
        })

        return firmantes
      }
    } catch (error) {
      return []
    }
  }

  async obtenerReportesBoletasSalida(query: FiltrosListaReportesBoletas) {
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new Error(
        'La variable de entorno STORAGE_NFS_REPORTES_PATH no está definida'
      )
    }
    const [reportes, total] =
      await this.documentoRepository.obtenerReportesBoletasSalida(query)
    const reportesConExistencia = await Promise.all(
      reportes.map(async (reporte) => {
        const archivoExiste = await this.archivoService.existeArchivoFisico(
          rutaBase,
          reporte.nombre
        )
        return { ...reporte, archivoExiste }
      })
    )

    return [reportesConExistencia, total]
  }

  async aprobarDocumento(
    directorio: string | null,
    nombre: string,
    usuarioAuditoria: string,
    token: string,
    onlyCreate: string
  ) {
    if (!directorio) {
      throw new Error('Variable de entorno para archivos no configurada')
    }

    const documento = await this.documentoRepository.obtenerPorNombre(nombre)
    if (!documento) {
      throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }

    const documentoBase64 = await this.obtenerPorNombreBase64(
      nombre,
      directorio
    )
    if (!documentoBase64) {
      throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }
    const datosDocumentoAprobado: DatosDocumentoAprobacionDto =
      await this.aprobarDocumentoCiudadaniaBase64(
        documentoBase64,
        token,
        onlyCreate
      )
    if (datosDocumentoAprobado.finalizado) {
      const _chunks = datosDocumentoAprobado.link.split('/')
      const requestUuid = _chunks[_chunks.length - 1]
      documento.requestUuid = requestUuid

      await this.documentoRepository.actualizar(
        documento.id,
        {
          requestUuid,
          usuarioModificacion: usuarioAuditoria,
        },
        usuarioAuditoria
      )
    }
    return datosDocumentoAprobado
  }

  async aprobarDocumentoCiudadaniaBase64(
    documentoBase64: string,
    token: string,
    onlyCreate: string
  ) {
    const tituloDocumentoAprobado = `Sistema Capibara ${SIGLA_ENTIDAD}`
    let datosDocumentoAprobado: DatosDocumentoAprobacionDto = {
      link: '',
      estadoProceso: '',
      finalizado: false,
    }
    const hashDocumento = sha256(documentoBase64)
    const codigoTramite = TextService.generateUuid()
    const tipoDocumento = TipoDocumentoCD.PDF

    if (onlyCreate === 'false') {
      const dataAprobacion: IAprobacionRequestDto = {
        tipoDocumento,
        documento: documentoBase64 as string,
        hashDocumento,
        idTramite: codigoTramite,
        descripcion: tituloDocumentoAprobado + ' - ' + codigoTramite,
        token,
      }

      datosDocumentoAprobado =
        await this.ciudadaniaDigitalService.solicitarAprobacionDocumento(
          dataAprobacion
        )
    }
    return datosDocumentoAprobado
  }

  async verificarDocumento(directorio: string | null, nombre: string) {
    if (!directorio) {
      throw new PreconditionFailedException(
        'Variable de entorno para archivos no configurada'
      )
    }
    const documento = await this.obtenerPorNombreBase64(nombre, directorio)
    if (!documento) {
      throw new EntityNotFoundException(Messages.DOCUMENT_NOT_FOUND)
    }
    const respuesta =
      await this.ciudadaniaDigitalService.verificarDocumentoAprobado({
        archivo: documento,
      })
    return respuesta
  }

  async procesarNotificacionCiudadaniaDigital(
    notificacion: NotificacionDto,
    usuario: string
  ): Promise<void> {
    const { codigoOperacion, transaction_id, requestUuid, aceptado } =
      notificacion

    this.logger.info(
      `Ciudadanía Digital ha notificado la aprobación del documento requestUuid: ${requestUuid}.`
    )

    const documento = await this.documentoRepository.obtenerPorRequestUuid(
      requestUuid
    )

    if (!documento) {
      throw new PreconditionFailedException(
        `El documento (requestUuid: ${requestUuid}) notificado por Ciudadanía Digital no está registrado.`
      )
    }

    const datos = {
      aprobadoCiudadaniaDigital: aceptado ? true : false,
      uuidBlockchain: codigoOperacion,
      transactionCode: transaction_id,
      estado: aceptado ? DocumentoEstado.CERRADO : DocumentoEstado.CREADO,
    }

    await this.documentoRepository.actualizar(documento.id, datos, usuario)

    if (documento.idFechaCorte && aceptado) {
      const fechaCorte = await this.fechaCorteRepository.buscarPorId(
        documento.idFechaCorte
      )
      if (!fechaCorte) {
        throw new PreconditionFailedException(
          `No se encontró la fecha de corte relacionado al documento.`
        )
      }
      if (fechaCorte.tipo !== TipoCorte.ASISTENCIA) {
        return
      }

      fechaCorte.estado = FechaCorteEstado.CLOSED
      await this.fechaCorteRepository.actualizarFechaCorte(
        fechaCorte.id,
        fechaCorte,
        usuario
      )

      const fechaSiguientePeriodo = DateService.obtenerFechaDelDiaSiguiente(
        fechaCorte.fechaFinal,
        'YYYY-MM-DD'
      )
      const fechaCorteSiguiente =
        await this.fechaCorteRepository.obtenerPeriodoPorFecha(
          fechaSiguientePeriodo,
          fechaCorte.tipo
        )
      if (
        fechaCorteSiguiente &&
        fechaCorteSiguiente.id &&
        fechaCorteSiguiente.estado === FechaCorteEstado.PENDING
      ) {
        fechaCorteSiguiente.estado = FechaCorteEstado.IN_PROGRES
        this.fechaCorteRepository.actualizarFechaCorte(
          fechaCorteSiguiente.id,
          fechaCorteSiguiente,
          usuario
        )
      }
    }
  }

  protected async validarDocumentoPorId(id: string) {
    try {
      const documento = await this.documentoRepository.buscarPorId(id)
      if (!documento) {
        throw new BadRequestException(Messages.EXCEPTION_NOT_FOUND)
      }
      return documento
    } catch (error) {
      throw new Error(error)
    }
  }

  eliminarArchivoDocumento(directorio: string, nombre: string) {
    this.archivoService.eliminarArchivo(directorio, nombre)
  }

  async eliminarDocumento(idDocumento: string, directorio: string) {
    const estadosDeDocumentoQueNoSePuedenEliminar = [
      EstadoDocumentos.APROBADO_CD,
      EstadoDocumentos.CERRADO,
      EstadoDocumentos.GUARDADO,
      EstadoDocumentos.SOLICITADO,
    ]
    const documento = await this.documentoRepository.buscarPorId(idDocumento)
    if (!documento) {
      throw new BadRequestException(Messages.EXCEPTION_NOT_FOUND)
    }
    if (
      estadosDeDocumentoQueNoSePuedenEliminar.includes(
        documento.estado as EstadoDocumentos
      )
    ) {
      throw new PreconditionFailedException(
        `${Messages.ESTADO_INVALIDO_DOCUMENTO}: ${documento.estado}`
      )
    }
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new Error(
        'La variable de entorno STORAGE_NFS_REPORTES_PATH no está definida'
      )
    }
    const archivoExiste = this.archivoService.existeArchivoFisico(
      rutaBase,
      documento.nombre
    )
    const op = async (transaction: EntityManager) => {
      await this.documentoRepository.eliminar(idDocumento, transaction)
      if (archivoExiste) {
        this.archivoService.eliminarArchivo(directorio, documento.nombre)
      }
    }
    return await this.documentoRepository.runTransaction(op)
  }

  async eliminarDocumentosYAdjuntosSolicitud(idSolicitudSalida: string) {
    const documentos = await this.obtenerDocumentosPorIdSolicitudSalida(
      idSolicitudSalida
    )
    if (documentos.length === 0)
      this.logger.info('solicitud sin registro de documentos.')
    for (const documento of documentos) {
      await this.eliminarDocumento(
        documento.id,
        `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`
      )
    }
  }

  async eliminarDocumentosYAdjuntosDatoLaboral(idDatoLaboral: string) {
    const documentos = await this.obtenerDocumentosPorIdDatoLaboral(
      idDatoLaboral
    )
    if (documentos.length === 0) this.logger.info('sin registro de documentos.')
    for (const documento of documentos) {
      await this.eliminarDocumento(
        documento.id,
        `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`
      )
    }
  }

  async buscarPorFechaCorte(idFechaCorte: string) {
    return await this.documentoRepository.buscarPorFechaCorte(idFechaCorte)
  }

  async buscarPorTipoReporte(
    idFechaCorte: string,
    filtro: FiltroReporteAsistenciaDto
  ) {
    return await this.documentoRepository.buscarPorTipoReporte(
      idFechaCorte,
      filtro
    )
  }

  async obtenerPorIdSolicitudSalida(idSolicitudSalida, transaction) {
    const documento =
      await this.documentoRepository.obtenerPorIdSolicitudSalida(
        idSolicitudSalida,
        transaction
      )
    return documento
  }

  async buscarDocumentoPorNombre(nombre: string) {
    const documento = await this.documentoRepository.obtenerPorNombre(nombre)
    return documento
  }

  async buscarDocumentoPorId(id: string) {
    const documento = await this.documentoRepository.buscarPorId(id)
    return documento
  }

  async crearAdjuntoYAlmacenarlo(
    directorio: string,
    adjunto: Express.Multer.File,
    documento: DocumentoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const adjuntoCreado = await this.crear(
      documento,
      usuarioAuditoria,
      transaccion
    )
    await this.archivoService.escribirArchivo(
      directorio,
      adjuntoCreado.nombre,
      adjunto.buffer
    )
    this.logger.info('Archivo guardado')
    return true
  }

  async crearAdjuntos(
    directorio: string,
    adjuntos: Array<Express.Multer.File>,
    idDatoLaboral: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    try {
      for (const adjunto of adjuntos) {
        const documento: DocumentoDto = {
          nombrePublico: cleanText(adjunto.originalname),
          nombre: `${TextService.generateUuid()}.pdf`,
          tipo: TiposDocumento.FICHA_PERSONAL,
          idDatoLaboral: idDatoLaboral,
        }
        await this.crearAdjuntoYAlmacenarlo(
          directorio,
          adjunto,
          documento,
          usuarioAuditoria,
          transaccion
        )
      }
      return true
    } catch (error) {
      this.logger.error(`Error al guardar archivo: ${error}`)
    }
  }

  async verificarFirmaDocumento(
    adjunto: Express.Multer.File,
    idUsuario: string
  ) {
    dotenv.config()
    if (
      !process.env.VERIFICAR_FIRMA_DOCUMENTO ||
      process.env.VERIFICAR_FIRMA_DOCUMENTO !== 'true'
    ) {
      const respuesta: RespuestaVerificarFirma = {
        firma: true,
        firmadores: [],
      }
      return respuesta
    }

    const base64 = adjunto.buffer.toString('base64')
    const respuesta = await this.verificadorFirma.verificarFirma({ base64 })
    const usuario = await this.documentoRepository.buscarUsuarioPorId(idUsuario)
    let usuarioFirma = false
    const firmantes: PersonaFirmate[] = []
    respuesta.forEach((documento: DocumentoFirmadoDto) => {
      if (documento.certCarnetSubject === usuario?.persona?.nroDocumento) {
        usuarioFirma = true
      }
      firmantes.push({
        ci: documento.certCarnetSubject,
        nombresApellidos: documento.certNombreComunSubject,
        fecha: DateService.formatearFechaDDMMYYYY(documento.signDate),
      })
    })

    const respuestaVerificarFirma: RespuestaVerificarFirma = {
      firma: usuarioFirma,
      firmadores: firmantes,
    }
    return respuestaVerificarFirma
  }

  async buscarPorIdFechaCorteEstadoCerrado(
    idFechaCorte: string,
    tipoReporte: string
  ) {
    return await this.documentoRepository.buscarPorFechaCorteEstadoCerrado(
      idFechaCorte,
      tipoReporte
    )
  }

  async verificarFechaCorteExistente(
    idFechaCorte: string,
    tipoReporte: string
  ) {
    const verificarDocumento =
      await this.documentoRepository.verificarFechaCorteExistente(
        idFechaCorte,
        tipoReporte
      )
    return !!verificarDocumento
  }

  async obtenerDocumentosPorIdSolicitudSalida(idSolicitudSalida: string) {
    return await this.documentoRepository.obtenerDocumentosPorIdSolicitudSalida(
      idSolicitudSalida
    )
  }

  async obtenerDocumentosPorIdDatoLaboral(idSolicitudSalida: string) {
    return await this.documentoRepository.obtenerDocumentosPorIdDatoLaboral(
      idSolicitudSalida
    )
  }

  async obtenerReportes(
    tipoReporte: string,
    filtros: FiltroListaReportePersona
  ) {
    return await this.documentoRepository.obtenerReporte(tipoReporte, filtros)
  }

  async buscarPorIdGestion(idGestion: string, transaccion?: EntityManager) {
    return await this.documentoRepository.buscarPorIdGestionReporte(
      idGestion,
      transaccion
    )
  }
}
