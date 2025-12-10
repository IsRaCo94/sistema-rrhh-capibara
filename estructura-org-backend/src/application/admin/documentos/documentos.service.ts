import {
  BadRequestException,
  Inject,
  Injectable,
  PreconditionFailedException,
  StreamableFile,
} from '@nestjs/common'
import { DocumentoRepository } from './documentos.respository'
import { ArchivoService } from 'src/common/lib/archivo.service'
import { BaseService } from 'src/common/base'
import { DocumentoDto } from './documento.dto'
import { EntityManager } from 'typeorm'
import { Documento } from './entity/documento.entity'
import { EstadoDocumentos } from 'src/common/constants'
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception'
import { Messages } from 'src/common/constants/response-messages'

@Injectable()
export class DocumentoService extends BaseService {
  constructor(
    @Inject(DocumentoRepository)
    private documentoRepository: DocumentoRepository,
    private archivoService: ArchivoService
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
    const respuesta =
      await this.documentoRepository.obtenerPorUsuario(idUsuario)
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
      throw new Error(Messages.DOCUMENT_NOT_FOUND)
    }
    const fileStream = this.archivoService.leerArchivo(
      directorio,
      documento.nombre
    )
    return fileStream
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

  async buscarDocumentoPorNombre(nombre: string) {
    const documento = await this.documentoRepository.obtenerPorNombre(nombre)
    return documento
  }

  async buscarDocumentoPorId(id: string) {
    const documento = await this.documentoRepository.buscarPorId(id)
    return documento
  }
}
