import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import { BaseService } from '../../../common/base/base-service'
import { EntityManager } from 'typeorm'
import { EstudiosAcademicosRepository } from '../repositories/estudios-academicos.repository'
import { FichaPersonalService } from './ficha-personal.service'
import { TextService } from '../../../common/lib/text.service'
import { CrearEditarEstudioAcademicoDto } from '../dto/estudios-academicos.dto'
import { cleanText } from '../../../common/utils/file-upload.utils'
import {
  Status,
  TipoEstudioAcademico,
  TiposDocumento,
  Transaccion,
} from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { EstudiosAcademicos } from '../entities/estudios-academicos.entity'
import { DocumentoConFirmaDto } from '../../../application/solicitud-salida/dto/documento.dto'

@Injectable()
export class EstudiosAcademicosService extends BaseService {
  constructor(
    @Inject(EstudiosAcademicosRepository)
    private estudiosAcademicosRepository: EstudiosAcademicosRepository,
    private fichaPersonalService: FichaPersonalService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async crearEstudiosAcademicos(
    idFichaPersonal: string,
    estudioAcademicoDto: CrearEditarEstudioAcademicoDto,
    adjunto: Express.Multer.File,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const fichaPersonal = await this.fichaPersonalService.obtenerPorId(
      idFichaPersonal
    )
    if (!fichaPersonal) {
      throw new PreconditionFailedException('No se encontro la ficha personal')
    }
    const op = async (transaction: EntityManager) => {
      await this.fichaPersonalService.validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
        usuarioAuditoria,
        rolToken,
        fichaPersonal.id
      )

      const estudioAcademico =
        await this.estudiosAcademicosRepository.crearEstudiosAcademicos(
          {
            ...estudioAcademicoDto,
            fechaEmision: estudioAcademicoDto.fechaEmision,
            idFichaPersonal: fichaPersonal.id,
          },
          usuarioAuditoria,
          transaction
        )

      const respuesta = await this.documentoService.crearAdjuntoYAlmacenarlo(
        `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
        adjunto,
        {
          nombrePublico: cleanText(adjunto.originalname),
          nombre: `${TextService.generateUuid()}.pdf`,
          tipo: TiposDocumento.FICHA_PERSONAL,
          idEstudioAcademico: estudioAcademico.id,
        },
        usuarioAuditoria,
        transaction
      )
      if (!respuesta) {
        throw new PreconditionFailedException(
          'Ocurrio un al crear o almacenar el documento'
        )
      }
      return estudioAcademico
    }
    return await this.estudiosAcademicosRepository.runTransaction(op)
  }

  async editarEstudiosAcademicos(
    idEstudioAcademico: string,
    estudioAcademicoDto: CrearEditarEstudioAcademicoDto,
    adjunto: Express.Multer.File,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const estudioAcademico =
        await this.estudiosAcademicosRepository.buscarPorIdSoloEstudio(
          idEstudioAcademico
        )

      if (!estudioAcademico) {
        throw new PreconditionFailedException(
          'No se encontro Ese estudio Academico'
        )
      }
      await this.fichaPersonalService.validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
        usuarioAuditoria,
        rolToken,
        estudioAcademico.idFichaPersonal
      )
      if (estudioAcademicoDto.adjuntoEliminado) {
        try {
          const documentoAeliminar =
            await this.documentoService.buscarDocumentoPorNombre(
              estudioAcademicoDto.adjuntoEliminado
            )
          if (!documentoAeliminar) {
            throw new PreconditionFailedException(
              'no se encontro el documento a eliminar'
            )
          }

          await this.documentoService.eliminarDocumento(
            documentoAeliminar.id,
            `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`
          )

          estudioAcademicoDto.adjuntoEliminado = undefined
          estudioAcademico.idDocumento = ''
        } catch (error) {
          throw new PreconditionFailedException(
            'Ocurrio un error al eliminar el adjunto',
            error
          )
        }
      }

      estudioAcademico.fechaModificacion = new Date()
      estudioAcademico.usuarioModificacion = usuarioAuditoria
      estudioAcademico.transaccion = Transaccion.ACTUALIZAR
      const estudioAcademico1: EstudiosAcademicos = {
        ...estudioAcademico,
        ...estudioAcademicoDto,
      } as EstudiosAcademicos

      await this.estudiosAcademicosRepository.editarEstudiosAcademicos(
        estudioAcademico.id,
        estudioAcademico1,
        transaction
      )

      if (adjunto) {
        const respuesta = await this.documentoService.crearAdjuntoYAlmacenarlo(
          `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
          adjunto,
          {
            nombrePublico: cleanText(adjunto.originalname),
            nombre: `${TextService.generateUuid()}.pdf`,
            tipo: TiposDocumento.FICHA_PERSONAL,
            idEstudioAcademico: estudioAcademico.id,
          },
          usuarioAuditoria,
          transaction
        )
        if (!respuesta) {
          throw new PreconditionFailedException(
            'Ocurrio un al crear o almacenar el documento'
          )
        }
      }
      return estudioAcademico1
    }
    return await this.estudiosAcademicosRepository.runTransaction(op)
  }

  async cambiarEstadoEstudioAcademico(
    idEstudioAcademico: string,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const estudioAcademico =
        await this.estudiosAcademicosRepository.buscarPorIdSoloEstudio(
          idEstudioAcademico
        )

      if (!estudioAcademico) {
        throw new PreconditionFailedException(
          'No se encontró ese estudio académico'
        )
      }

      estudioAcademico.estado =
        estudioAcademico.estado === Status.ACTIVE
          ? Status.INACTIVE
          : Status.ACTIVE

      estudioAcademico.fechaModificacion = new Date()
      estudioAcademico.usuarioModificacion = usuarioAuditoria
      estudioAcademico.transaccion = Transaccion.ACTUALIZAR

      await this.estudiosAcademicosRepository.editarEstudiosAcademicos(
        estudioAcademico.id,
        estudioAcademico,
        transaction
      )

      return estudioAcademico
    }

    return await this.estudiosAcademicosRepository.runTransaction(op)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: PaginacionQueryDto,
    tipo: TipoEstudioAcademico,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
      usuarioAuditoria,
      rolToken,
      idFichaPersonal
    )
    const resultado =
      await this.estudiosAcademicosRepository.listarPorFichaPersonal(
        idFichaPersonal,
        tipo,
        paginacionQueryDto
      )

    const resultados: Array<any> = resultado[0]
    for await (const EstudiosAcademicos of resultados) {
      const firmas: DocumentoConFirmaDto[] = []
      for await (const documento of EstudiosAcademicos.documento) {
        const firmadores =
          await this.documentoService.obtenerFirmaDocumentoPorNombreBase64(
            documento.nombre,
            process.env.STORAGE_NFS_ADJUNTOS_PATH
          )
        firmas.push({ ...documento, firmadores })
      }
      EstudiosAcademicos.documento = firmas
    }
    return [resultados, resultado[1]]
  }

  async listarPorFichaPersonalReporte(
    idFichaPersonal: string,
    tipo: TipoEstudioAcademico
  ) {
    const resultado =
      await this.estudiosAcademicosRepository.listarPorFichaPersonalReporte(
        idFichaPersonal,
        tipo
      )
    return resultado
  }
}
