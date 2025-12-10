import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import { BaseService } from '../../../common/base/base-service'
import { EntityManager } from 'typeorm'
import { FichaPersonalService } from './ficha-personal.service'
import { TextService } from '../../../common/lib/text.service'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { ExperienciaLaboralRepository } from '../repositories/experiencia-laboral.repository'
import { CrearExperienciaLaboralDto } from '../dto/experiencia-laboral.dto'
import { Status, Transaccion } from '../../../common/constants'
import { ExperienciaLaboral } from '../entities/experiencia-laboral.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { DateService } from '../../../common/lib/date.service'
import { DocumentoConFirmaDto } from '../../../application/solicitud-salida/dto/documento.dto'

@Injectable()
export class ExperienciaLaboralService extends BaseService {
  constructor(
    @Inject(ExperienciaLaboralRepository)
    private experienciaLaboralRepository: ExperienciaLaboralRepository,
    private fichaPersonalService: FichaPersonalService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async crear(
    idFichaPersonal: string,
    experienciaLaboralDto: CrearExperienciaLaboralDto,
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
      if (
        DateService.fechaMenorANoMilisegundos(
          String(experienciaLaboralDto.fechaFin),
          String(experienciaLaboralDto.fechaInicio)
        )
      ) {
        throw new PreconditionFailedException(
          'La fecha de Fin no puede ser anterior a la fecha de Inicio.'
        )
      }

      await this.fichaPersonalService.validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
        usuarioAuditoria,
        rolToken,
        idFichaPersonal
      )

      const experienciaLaboral = await this.experienciaLaboralRepository.crear(
        {
          ...experienciaLaboralDto,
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
          tipo: 'EA',
          idExperienciaLaboral: experienciaLaboral.id,
        },
        usuarioAuditoria,
        transaction
      )
      if (!respuesta) {
        throw new PreconditionFailedException(
          'Ocurrio un al crear o almacenar el documento'
        )
      }
      return experienciaLaboral
    }
    return await this.experienciaLaboralRepository.runTransaction(op)
  }

  async cambiarEstadoEstudioAcademico(
    idExperienciaLaboral: string,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const experienciaLaboral =
        await this.experienciaLaboralRepository.buscarPorIdSoloExperiencia(
          idExperienciaLaboral
        )

      if (!experienciaLaboral) {
        throw new PreconditionFailedException(
          'No se encontró ese estudio académico'
        )
      }

      experienciaLaboral.estado =
        experienciaLaboral.estado === Status.ACTIVE
          ? Status.INACTIVE
          : Status.ACTIVE

      experienciaLaboral.fechaModificacion = new Date()
      experienciaLaboral.usuarioModificacion = usuarioAuditoria
      experienciaLaboral.transaccion = Transaccion.ACTUALIZAR

      await this.experienciaLaboralRepository.editarExperienciaLaboral(
        experienciaLaboral.id,
        experienciaLaboral,
        transaction
      )

      return experienciaLaboral
    }

    return await this.experienciaLaboralRepository.runTransaction(op)
  }

  async EditarExperienciaLaboral(
    idExperienciaLaboral: string,
    experienciaLaboralDto: CrearExperienciaLaboralDto,
    adjunto: Express.Multer.File,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      if (
        DateService.fechaMenorANoMilisegundos(
          String(experienciaLaboralDto.fechaFin),
          String(experienciaLaboralDto.fechaInicio)
        )
      ) {
        throw new PreconditionFailedException(
          'La fecha de Fin no puede ser anterior a la fecha de Inicio.'
        )
      }

      const experienciaLaboral =
        await this.experienciaLaboralRepository.buscarPorIdSoloExperiencia(
          idExperienciaLaboral
        )

      if (!experienciaLaboral) {
        throw new PreconditionFailedException(
          'No se encontro La experiencia Laboral'
        )
      }
      await this.fichaPersonalService.validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
        usuarioAuditoria,
        rolToken,
        experienciaLaboral.idFichaPersonal
      )
      if (experienciaLaboralDto.adjuntoEliminado) {
        try {
          const documentoAeliminar =
            await this.documentoService.buscarDocumentoPorNombre(
              experienciaLaboralDto.adjuntoEliminado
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

          experienciaLaboralDto.adjuntoEliminado = undefined
          experienciaLaboral.idDocumento = ''
        } catch (error) {
          throw new PreconditionFailedException(
            'Ocurrio un error al eliminar el adjunto',
            error
          )
        }
      }

      experienciaLaboral.fechaModificacion = new Date()
      experienciaLaboral.usuarioModificacion = usuarioAuditoria
      experienciaLaboral.transaccion = Transaccion.ACTUALIZAR
      const experienciaLaboral1: ExperienciaLaboral = {
        ...experienciaLaboral,
        ...experienciaLaboralDto,
      } as ExperienciaLaboral

      await this.experienciaLaboralRepository.editarExperienciaLaboral(
        experienciaLaboral.id,
        experienciaLaboral1,
        transaction
      )

      if (adjunto) {
        const respuesta = await this.documentoService.crearAdjuntoYAlmacenarlo(
          `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
          adjunto,
          {
            nombrePublico: cleanText(adjunto.originalname),
            nombre: `${TextService.generateUuid()}.pdf`,
            tipo: 'EA',
            idExperienciaLaboral: experienciaLaboral.id,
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
      return experienciaLaboral1
    }
    return await this.experienciaLaboralRepository.runTransaction(op)
  }

  async listarPorFichaPersonal(
    usuarioAuditoria: string,
    rolToken: string,
    idFichaPersonal: string,
    paginacionQueryDto: PaginacionQueryDto
  ) {
    await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
      usuarioAuditoria,
      rolToken,
      idFichaPersonal
    )
    const resultado =
      await this.experienciaLaboralRepository.listarPorFichaPersonal(
        idFichaPersonal,
        paginacionQueryDto
      )
    const resultados: Array<any> = resultado[0]
    for await (const ExperienciaLaboral of resultados) {
      const firmas: DocumentoConFirmaDto[] = []
      for await (const documento of ExperienciaLaboral.documento) {
        const firmadores =
          await this.documentoService.obtenerFirmaDocumentoPorNombreBase64(
            documento.nombre,
            process.env.STORAGE_NFS_ADJUNTOS_PATH
          )
        firmas.push({ ...documento, firmadores })
      }
      ExperienciaLaboral.documento = firmas
    }
    return [resultados, resultado[1]]
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string) {
    const resultado =
      await this.experienciaLaboralRepository.listarPorFichaPersonalReporte(
        idFichaPersonal
      )
    return resultado
  }
}
