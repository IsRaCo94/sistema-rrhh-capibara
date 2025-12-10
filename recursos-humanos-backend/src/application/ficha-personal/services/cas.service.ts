import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import { BaseService } from '../../../common/base/base-service'
import { EntityManager } from 'typeorm'
import { FichaPersonalService } from './ficha-personal.service'
import { TextService } from '../../../common/lib/text.service'
import { cleanText } from '../../../common/utils/file-upload.utils'
import {
  EstadoSolicitudSalida,
  EstadosCas,
  Transaccion,
  validacioncas,
} from '../../../common/constants'
import { CasRepository } from '../repositories/cas.repository'
import { Cas } from '../entities/cas.entity'
import { CrearEditarCasDto, FlujoCasDto } from '../dto/cas.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { FlujoService } from '../../../application/aprobacion/service/flujo.service'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { DocumentoConFirmaDto } from '../../../application/solicitud-salida/dto/documento.dto'
import { DatosLaboralesRepository } from '../repositories/datos-laborales.repository'
import { DateService } from '../../../common/lib/date.service'

@Injectable()
export class CasService extends BaseService {
  constructor(
    @Inject(CasRepository)
    private casRepository: CasRepository,
    private fichaPersonalService: FichaPersonalService,
    private documentoService: DocumentoService,
    private flujoService: FlujoService,
    private usuarioRolRepository: UsuarioRolRepository,
    private datosLaboralesRepository: DatosLaboralesRepository
  ) {
    super()
  }

  async crear(
    idFichaPersonal: string,
    casDto: CrearEditarCasDto,
    adjunto: Express.Multer.File,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    this.validacionesCas(casDto)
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
        idFichaPersonal
      )

      const cas = await this.casRepository.crear(
        {
          ...casDto,
          idFichaPersonal: fichaPersonal.id,
        },
        usuarioAuditoria,
        transaction
      )

      if (!adjunto) {
        throw new PreconditionFailedException('Es necesario un archivo adjunto')
      }
      const respuesta = await this.documentoService.crearAdjuntoYAlmacenarlo(
        `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
        adjunto,
        {
          nombrePublico: cleanText(adjunto.originalname),
          nombre: `${TextService.generateUuid()}.pdf`,
          tipo: 'CAS',
          idCas: cas.id,
        },
        usuarioAuditoria,
        transaction
      )
      if (!respuesta) {
        throw new PreconditionFailedException(
          'Ocurrio un al crear o almacenar el documento'
        )
      }

      await this.crearFlujoCas(cas.id, usuarioAuditoria, rolToken, transaction)
      if (casDto.estado === EstadosCas.ENVIADO) {
        await this.flujoService.desifrarFlujoCas(
          EstadoSolicitudSalida.ENVIADO,
          usuarioAuditoria,
          rolToken,
          cas.id,
          undefined,
          transaction
        )
      }
      return cas
    }
    return await this.casRepository.runTransaction(op)
  }

  async EditarCas(
    idcas: string,
    casDto: CrearEditarCasDto,
    adjunto: Express.Multer.File,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      this.validacionesCas(casDto)

      const cas = await this.casRepository.buscarPorId(idcas)

      if (!cas) {
        throw new PreconditionFailedException('No se encontro CAS')
      }
      await this.fichaPersonalService.validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
        usuarioAuditoria,
        rolToken,
        cas.idFichaPersonal
      )
      if (casDto.adjuntoEliminado) {
        try {
          const documentoAeliminar =
            await this.documentoService.buscarDocumentoPorNombre(
              casDto.adjuntoEliminado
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

          casDto.adjuntoEliminado = undefined
          cas.idDocumento = ''
        } catch (error) {
          throw new PreconditionFailedException(
            'Ocurrio un error al eliminar el adjunto',
            error
          )
        }
      }

      cas.fechaModificacion = new Date()
      cas.usuarioModificacion = usuarioAuditoria
      cas.transaccion = Transaccion.ACTUALIZAR
      const cas1: Cas = {
        ...cas,
        ...casDto,
      } as Cas
      const casEditado = await this.casRepository.editarCas(
        cas.id,
        cas1,
        transaction
      )

      if (adjunto) {
        const respuesta = await this.documentoService.crearAdjuntoYAlmacenarlo(
          `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
          adjunto,
          {
            nombrePublico: cleanText(adjunto.originalname),
            nombre: `${TextService.generateUuid()}.pdf`,
            tipo: 'CAS',
            idCas: cas.id,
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

      const ultimoCicloFlujo = await this.flujoService.obtenerCicloMayorDeUnCas(
        cas.id,
        transaction
      )
      if (!ultimoCicloFlujo) {
        throw new PreconditionFailedException('El flujo del cas no tiene ciclo')
      }
      const empezoElFlujoDeUnCiclo =
        await this.flujoService.verSiUnFlujoCicloDeUnCasEmpezo(
          cas.id,
          ultimoCicloFlujo.ciclo,
          transaction
        )
      if (empezoElFlujoDeUnCiclo) {
        await this.crearFlujoCas(
          cas.id,
          usuarioAuditoria,
          rolToken,
          transaction
        )
      }

      if (casDto.estado === EstadosCas.ENVIADO) {
        await this.flujoService.desifrarFlujoCas(
          EstadoSolicitudSalida.ENVIADO,
          usuarioAuditoria,
          rolToken,
          cas.id,
          undefined,
          transaction
        )
      }
      return casEditado
    }
    return await this.casRepository.runTransaction(op)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: PaginacionQueryDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
      usuarioAuditoria,
      rolToken,
      idFichaPersonal
    )
    const resultado = await this.casRepository.listarPorFichaPersonal(
      idFichaPersonal,
      paginacionQueryDto,
      rolToken
    )

    const resultados: Array<any> = resultado[0]
    for await (const cas of resultados) {
      const firmas: DocumentoConFirmaDto[] = []
      for await (const documento of cas.documento) {
        const firmadores =
          await this.documentoService.obtenerFirmaDocumentoPorNombreBase64(
            documento.nombre,
            process.env.STORAGE_NFS_ADJUNTOS_PATH
          )
        firmas.push({ ...documento, firmadores })
      }
      cas.documento = firmas
    }

    return [resultados, resultados.length]
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string, rol?: string) {
    const resultado = await this.casRepository.listarPorFichaPersonalReporte(
      idFichaPersonal,
      rol
    )
    return resultado
  }

  async flujoCas(
    flujo: FlujoCasDto,
    idCas: string,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const cas = await this.casRepository.buscarPorId(idCas)
      if (!cas) {
        throw new PreconditionFailedException('No se encontro CAS')
      }
      await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
        usuarioAuditoria,
        rolToken,
        cas.idFichaPersonal
      )

      await this.flujoService.desifrarFlujoCas(
        flujo.estado as any,
        usuarioAuditoria,
        rolToken,
        cas.id,
        flujo.observacion,
        transaction
      )
      const fechaActual = DateService.obtenerFechaFormatoYYYYMMDD()
      cas.usuarioModificacion = usuarioAuditoria
      cas.estado = flujo.estado
      cas.fechaAprobado = fechaActual
      const CasEnFlujo = await this.casRepository.editarCas(
        cas.id,
        cas,
        transaction
      )
      return CasEnFlujo
    }
    return await this.casRepository.runTransaction(op)
  }

  async listarFlujoCas(idCas: string) {
    const flujoCas = await this.flujoService.obtenerFlujoCas(idCas)
    return flujoCas
  }

  async listarCasEnviados(usuarioAuditoria: string) {
    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        RolEnum.RECURSOS_HUMANOS
      )
    if (!usuarioRol) {
      throw new PreconditionFailedException(
        'No tienes el rol para acceder a este recurso.'
      )
    }
    const resultado = await this.casRepository.listarCasConEstadoEnviado()
    return resultado
  }

  async listarCasConEstadoEnviadoPorUsuario(idUsuario: string) {
    const resultado =
      await this.casRepository.listarCasConEstadoEnviadoPorUsuario(idUsuario)
    return resultado
  }

  async crearFlujoCas(
    idCas: string,
    usuarioAuditoria: string,
    rolToken: string,
    transaccion?: EntityManager
  ) {
    const ultimoCicloCas = await this.flujoService.obtenerCicloMayorDeUnCas(
      idCas,
      transaccion
    )
    await this.flujoService.crearFlujoCasCompleto(
      idCas,
      usuarioAuditoria,
      rolToken,
      ultimoCicloCas ? parseInt(String(ultimoCicloCas.ciclo)) + 1 : 1,
      transaccion
    )
  }

  validacionesCas(casDto: CrearEditarCasDto) {
    if (
      Number(casDto.anios) > validacioncas.anios ||
      Number(casDto.meses) > validacioncas.meses ||
      Number(casDto.dias) > validacioncas.dias
    ) {
      throw new PreconditionFailedException(
        'Error en validacion de años, meses y dias de servicio'
      )
    }
    if (
      Number(casDto.anios) === 0 &&
      Number(casDto.meses) === 0 &&
      Number(casDto.dias) < 1
    ) {
      throw new PreconditionFailedException(
        'El tiempo de servicio debe ser de al menos 1 día'
      )
    }
  }

  async obtenerCasParaCalculoVacaciones(
    idFichaPersonal: string
  ): Promise<number> {
    const documentoCas =
      await this.casRepository.obtenerCasParaCalculoVacaciones(idFichaPersonal)

    const datosLaborales =
      await this.datosLaboralesRepository.obtenerDatoLaboralIngreso(
        idFichaPersonal
      )

    if (!datosLaborales) return 0
    if (!documentoCas) return 0

    const fechaIngreso = datosLaborales.fechaIngreso

    if (!fechaIngreso) {
      return 15
    }
    const fechaCumplimiento =
      DateService.actualizarFechaConAnioActual(fechaIngreso)

    const fechaAprobado = new Date(documentoCas.fechaAprobado)

    const diferenciaDias =
      (fechaCumplimiento.getTime() - fechaAprobado.getTime()) /
      (1000 * 60 * 60 * 24)

    if (!(diferenciaDias >= 30)) return 0
    const antiguedadCas = documentoCas.anios

    if (antiguedadCas < 5) return 0
    else if (antiguedadCas < 10) return 5
    else return 15
  }
}
