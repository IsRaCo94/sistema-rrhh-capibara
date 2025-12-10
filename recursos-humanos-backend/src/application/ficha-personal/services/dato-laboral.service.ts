import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { EntityManager } from 'typeorm'
import { FichaPersonalService } from './ficha-personal.service'
import { DatosLaboralesRepository } from '../repositories/datos-laborales.repository'
import {
  DatoLaboral,
  DatosLaboralesEstado,
} from '../entities/dato-laboral.entity'
import {
  CrearEditarDatoLaboralDto,
  filtroDatoLaboralDto,
} from '../dto/dato-laboral.dto'
import { DateService } from '../../../common/lib/date.service'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import {
  Status,
  TiposAsignacionPuesto,
  TiposMovimientosConsultor,
  TiposMovimientosItem,
  Transaccion,
} from '../../../common/constants'
import dayjs from 'dayjs'
import { DocumentoConFirmaDto } from 'src/application/solicitud-salida/dto/documento.dto'

@Injectable()
export class DatoLaboralService extends BaseService {
  constructor(
    @Inject(DatosLaboralesRepository)
    private datoLaboralRepository: DatosLaboralesRepository,
    private fichaPersonalService: FichaPersonalService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async crear(
    idFichaPersonal: string,
    datoLaboralDto: CrearEditarDatoLaboralDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const fichaPersonal = await this.fichaPersonalService.obtenerPorId(
      idFichaPersonal
    )

    if (!fichaPersonal) {
      throw new PreconditionFailedException(
        'No se encontró la ficha personal del funcionario.'
      )
    }

    const { tipoMovimiento, tipoFuncionario } = datoLaboralDto

    if (
      tipoFuncionario === String(TiposAsignacionPuesto.ITEM) &&
      tipoMovimiento === String(TiposMovimientosItem.DESVINCULACION)
    ) {
      const datoLaboral =
        await this.datoLaboralRepository.obtenerUltimaIncorporacionItemPorFichaPersonal(
          idFichaPersonal
        )
      if (datoLaboral?.fechaIngreso && datoLaboralDto.fechaDesvinculacion) {
        const esFechaValida = DateService.verificarSiFechaEsPosterior(
          datoLaboralDto.fechaDesvinculacion,
          datoLaboral?.fechaIngreso
        )
        if (!esFechaValida) {
          throw new PreconditionFailedException(
            `La fecha de desvinculación debe ser posterior a la fecha de incorporación ${DateService.formatearFechaDDMMYYYY(
              datoLaboral?.fechaIngreso
            )}.`
          )
        }
      }
    }

    if (
      tipoFuncionario === String(TiposAsignacionPuesto.CONSULTORIA) &&
      tipoMovimiento === String(TiposMovimientosConsultor.RESCISION_CONTRATO)
    ) {
      const datoLaboral =
        await this.datoLaboralRepository.obtenerUltimoRegistroContratoConsultorPorFichaPersonal(
          idFichaPersonal
        )
      if (datoLaboral?.fechaIngreso && datoLaboralDto.fechaDesvinculacion) {
        const esFechaValida = DateService.verificarSiFechaEsPosterior(
          datoLaboralDto.fechaDesvinculacion,
          datoLaboral?.fechaIngreso
        )
        if (!esFechaValida) {
          throw new PreconditionFailedException(
            `La fecha de rescisión de contrato debe ser posterior a la fecha de registro de contrato ${DateService.formatearFechaDDMMYYYY(
              datoLaboral?.fechaIngreso
            )}.`
          )
        }
      }
    }

    if (datoLaboralDto.esPuestoAnterior === 'false') {
      await this.validarTipoFuncionario(idFichaPersonal, datoLaboralDto)
    }

    const op = async (transaction: EntityManager) => {
      await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
        usuarioAuditoria,
        rolToken,
        idFichaPersonal
      )

      if (datoLaboralDto.fechaDesvinculacion) {
        if (
          DateService.fechaMenorANoMilisegundos(
            String(datoLaboralDto.fechaDesvinculacion),
            String(datoLaboralDto.fechaIngreso)
          )
        ) {
          throw new PreconditionFailedException(
            'La fecha de desvinculación no puede ser anterior a la fecha de ingreso.'
          )
        }
      }

      if (
        String(
          this.verificarFechasVigentes(
            String(datoLaboralDto.fechaIngreso),
            datoLaboralDto.fechaDesvinculacion
              ? String(datoLaboralDto.fechaDesvinculacion)
              : undefined
          )
        ) === DatosLaboralesEstado.HISTORICO
      ) {
        datoLaboralDto.esPuestoAnterior = 'true'
      } else {
        datoLaboralDto.esPuestoAnterior = 'false'
      }

      const esTipoMovimientoPermitido = [
        String(TiposMovimientosItem.DESVINCULACION),
        String(TiposMovimientosConsultor.RESCISION_CONTRATO),
      ].includes(datoLaboralDto.tipoMovimiento)

      if (datoLaboralDto.fechaIngreso && !esTipoMovimientoPermitido) {
        await this.validarQueNoSeRegistrenEnLaMismaFecha(
          fichaPersonal.id,
          DateService.formatearFechaYYYYMMDD(datoLaboralDto.fechaIngreso),
          datoLaboralDto.fechaDesvinculacion
            ? DateService.formatearFechaYYYYMMDD(
                datoLaboralDto.fechaDesvinculacion
              )
            : undefined
        )
      } else {
        datoLaboralDto.fechaIngreso = undefined
      }

      const datoLaboral = await this.datoLaboralRepository.crear(
        {
          ...datoLaboralDto,
          idFichaPersonal: fichaPersonal.id,
        },
        usuarioAuditoria,
        transaction
      )

      const respuesta = await this.documentoService.crearAdjuntos(
        `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
        adjuntos,
        datoLaboral.id,
        usuarioAuditoria,
        transaction
      )
      if (!respuesta) {
        throw new PreconditionFailedException(
          'Ocurrió un error al guardar el documento adjunto.'
        )
      }

      return datoLaboral
    }
    return await this.datoLaboralRepository.runTransaction(op)
  }

  async validarTipoFuncionario(
    idFichaPersonal: string,
    datoLaboralDto: CrearEditarDatoLaboralDto
  ) {
    const funcionario =
      await this.fichaPersonalService.obtenerTipoFuncionarioFichaPersonal(
        idFichaPersonal
      )
    if (!funcionario) {
      throw new PreconditionFailedException(
        'No se encontro el tipo de funcionario con la ficha del personal.'
      )
    }

    if (funcionario?.persona.usuarios && funcionario?.persona.usuarios[0]) {
      const asignacionPuesto = funcionario?.persona.usuarios[0].asignacionPuesto
      const asignacionPuestoEventual =
        funcionario?.persona.usuarios[0].asignacionPuestoEventual

      if (asignacionPuesto && asignacionPuesto.length > 0) {
        if (
          asignacionPuesto[0].tipoAsignacion !== datoLaboralDto.tipoFuncionario
        ) {
          throw new PreconditionFailedException(
            'El tipo de funcionario no coincide con la ficha del personal.'
          )
        }
        if (asignacionPuesto[0].nroItem !== Number(datoLaboralDto.nroItem)) {
          throw new PreconditionFailedException(
            'El número de ítem no coincide con la ficha del personal.'
          )
        }
      }

      if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
        if (
          asignacionPuestoEventual[0].puestoEventual.tipoPuesto !==
          datoLaboralDto.tipoFuncionario
        ) {
          throw new PreconditionFailedException(
            'El tipo de funcionario no coincide con la ficha del personal.'
          )
        }
      }
    }
  }

  async validarQueNoSeRegistrenEnLaMismaFecha(
    idFichaPersonal: string,
    fechaIngreso: string,
    fechaDesvinculacion?: string,
    idDatoLaboral?: string
  ) {
    const exiteDatoLaboral =
      await this.datoLaboralRepository.ObtnerDatoLaboralEntreFechas(
        idFichaPersonal,
        fechaIngreso,
        fechaDesvinculacion,
        idDatoLaboral
      )
    if (exiteDatoLaboral && exiteDatoLaboral.fechaIngreso) {
      throw new PreconditionFailedException(
        `Ya existe un registro de fechas ${DateService.obtenerFormatoDDMMYYYY(
          exiteDatoLaboral.fechaIngreso
        )} ${
          exiteDatoLaboral.fechaDesvinculacion
            ? ` - ${DateService.obtenerFormatoDDMMYYYY(
                exiteDatoLaboral.fechaDesvinculacion
              )}`
            : ''
        }`
      )
    }
  }

  async editarDatoLaboral(
    idDatoLaboral: string,
    datoLaboralDto: CrearEditarDatoLaboralDto,
    adjuntos: Array<Express.Multer.File>,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const op = async (transaction: EntityManager) => {
      const datoLaboral = await this.datoLaboralRepository.buscarPorId(
        idDatoLaboral
      )

      if (!datoLaboral) {
        throw new PreconditionFailedException(
          'El dato laboral a editar no existe.'
        )
      }

      const { idFichaPersonal } = datoLaboral

      if (datoLaboralDto.esPuestoAnterior === 'false') {
        await this.validarTipoFuncionario(idFichaPersonal, datoLaboralDto)
      }

      await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
        usuarioAuditoria,
        rolToken,
        datoLaboral.id
      )

      const { tipoMovimiento, tipoFuncionario } = datoLaboralDto

      if (
        tipoFuncionario === String(TiposAsignacionPuesto.ITEM) &&
        tipoMovimiento === String(TiposMovimientosItem.DESVINCULACION)
      ) {
        const datoLaboral =
          await this.datoLaboralRepository.obtenerUltimaIncorporacionItemPorFichaPersonal(
            idFichaPersonal
          )

        if (datoLaboral?.fechaIngreso && datoLaboralDto.fechaDesvinculacion) {
          const esFechaValida = DateService.verificarSiFechaEsPosterior(
            datoLaboralDto.fechaDesvinculacion,
            datoLaboral?.fechaIngreso
          )
          if (!esFechaValida) {
            throw new PreconditionFailedException(
              `La fecha de desvinculación debe ser posterior a la fecha de incorporación ${DateService.formatearFechaDDMMYYYY(
                datoLaboral?.fechaIngreso
              )}.`
            )
          }
        }
      }

      if (
        tipoFuncionario === String(TiposAsignacionPuesto.CONSULTORIA) &&
        tipoMovimiento === String(TiposMovimientosConsultor.RESCISION_CONTRATO)
      ) {
        const datoLaboral =
          await this.datoLaboralRepository.obtenerUltimoRegistroContratoConsultorPorFichaPersonal(
            idFichaPersonal
          )
        if (datoLaboral?.fechaIngreso && datoLaboralDto.fechaDesvinculacion) {
          const esFechaValida = DateService.verificarSiFechaEsPosterior(
            datoLaboralDto.fechaDesvinculacion,
            datoLaboral?.fechaIngreso
          )
          if (!esFechaValida) {
            throw new PreconditionFailedException(
              `La fecha de rescisión de contrato debe ser posterior a la fecha de registro de contrato ${DateService.formatearFechaDDMMYYYY(
                datoLaboral?.fechaIngreso
              )}.`
            )
          }
        }
      }

      const esTipoMovimientoPermitido = [
        String(TiposMovimientosItem.DESVINCULACION),
        String(TiposMovimientosConsultor.RESCISION_CONTRATO),
      ].includes(datoLaboralDto.tipoMovimiento)

      if (datoLaboralDto.fechaIngreso && !esTipoMovimientoPermitido) {
        await this.validarQueNoSeRegistrenEnLaMismaFecha(
          datoLaboral.idFichaPersonal,
          DateService.formatearFechaYYYYMMDD(datoLaboralDto.fechaIngreso),
          datoLaboralDto.fechaDesvinculacion
            ? DateService.formatearFechaYYYYMMDD(
                datoLaboralDto.fechaDesvinculacion
              )
            : undefined,
          datoLaboral.id
        )
      }

      if (datoLaboralDto.adjuntoEliminado) {
        try {
          const documentoAeliminar =
            await this.documentoService.buscarDocumentoPorNombre(
              datoLaboralDto.adjuntoEliminado
            )
          if (!documentoAeliminar) {
            throw new PreconditionFailedException(
              'No se encontró el documento a eliminar.'
            )
          }

          await this.documentoService.eliminarDocumento(
            documentoAeliminar.id,
            `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`
          )

          datoLaboralDto.adjuntoEliminado = undefined
        } catch (error) {
          throw new PreconditionFailedException(
            'Ocurrio un error al eliminar el adjunto',
            error
          )
        }
      }

      if (datoLaboralDto.fechaDesvinculacion) {
        if (
          DateService.fechaMenorANoMilisegundos(
            String(datoLaboralDto.fechaDesvinculacion),
            String(datoLaboralDto.fechaIngreso)
          )
        ) {
          throw new PreconditionFailedException(
            'La fecha de desvinculación no puede ser anterior a la fecha de ingreso.'
          )
        }
      }

      if (
        String(
          this.verificarFechasVigentes(
            String(datoLaboralDto.fechaIngreso),
            datoLaboralDto.fechaDesvinculacion
              ? String(datoLaboralDto.fechaDesvinculacion)
              : undefined
          )
        ) === DatosLaboralesEstado.HISTORICO
      ) {
        datoLaboralDto.esPuestoAnterior = 'true'
      } else {
        datoLaboralDto.esPuestoAnterior = 'false'
      }

      datoLaboral.tipoMovimiento = datoLaboralDto.tipoMovimiento
      datoLaboral.fechaDocumento = datoLaboralDto.fechaDocumento
      datoLaboral.nroDocumento = datoLaboralDto.nroDocumento
      datoLaboral.unidadOrganizacional = datoLaboralDto.unidadOrganizacional
      datoLaboral.fechaModificacion = new Date()
      datoLaboral.usuarioModificacion = usuarioAuditoria
      datoLaboral.transaccion = Transaccion.ACTUALIZAR

      if (datoLaboralDto.nroItem) datoLaboral.nroItem = datoLaboralDto.nroItem

      const fechaIngresoValida =
        datoLaboralDto.fechaIngreso &&
        String(datoLaboralDto.fechaIngreso).toLowerCase() !== 'null'

      if (fechaIngresoValida) {
        datoLaboral.fechaIngreso = dayjs(datoLaboralDto.fechaIngreso).toDate()
      } else if (esTipoMovimientoPermitido) {
        datoLaboral.fechaIngreso = null
      }

      if (datoLaboralDto.fechaDesvinculacion) {
        datoLaboral.fechaDesvinculacion = dayjs(
          datoLaboralDto.fechaDesvinculacion
        ).toDate()
      } else {
        datoLaboral.fechaDesvinculacion = null
      }

      const datoLaboral1: DatoLaboral = {
        ...datoLaboral,
      } as DatoLaboral

      const datoLaboralEditado =
        await this.datoLaboralRepository.editarDatoLaboral(
          datoLaboral.id,
          datoLaboral1,
          transaction
        )

      if (adjuntos.length) {
        await this.eliminarAdjuntos(datoLaboral.id)
        const respuesta = await this.documentoService.crearAdjuntos(
          `${process.env.STORAGE_NFS_ADJUNTOS_PATH}`,
          adjuntos,
          datoLaboral.id,
          usuarioAuditoria,
          transaction
        )
        if (!respuesta) {
          throw new PreconditionFailedException(
            'Ocurrio un al crear o almacenar el documento'
          )
        }
      }
      return datoLaboralEditado
    }
    return await this.datoLaboralRepository.runTransaction(op)
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: filtroDatoLaboralDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    await this.fichaPersonalService.verificarAccesoUsuarioFichaPersonal(
      usuarioAuditoria,
      rolToken,
      idFichaPersonal
    )
    const resultado = await this.datoLaboralRepository.listarPorFichaPersonal(
      idFichaPersonal,
      paginacionQueryDto,
      rolToken
    )

    const resultados: Array<any> = resultado[0]
    for await (const datosLaborales of resultados) {
      const firmas: DocumentoConFirmaDto[] = []
      for await (const documento of datosLaborales.documentos) {
        const firmadores =
          await this.documentoService.obtenerFirmaDocumentoPorNombreBase64(
            documento.nombre,
            process.env.STORAGE_NFS_ADJUNTOS_PATH
          )
        firmas.push({ ...documento, firmadores })
      }
      datosLaborales.documentos = firmas
    }

    return resultado
  }

  async cambiarEstadoDatoLaboral(
    idDatoLaboral: string,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const datoLaboral = await this.datoLaboralRepository.buscarPorId(
        idDatoLaboral
      )

      if (!datoLaboral) {
        throw new PreconditionFailedException(
          'No se encontró ese estudio académico'
        )
      }

      const existeFechaDatoLaboral =
        await this.datoLaboralRepository.existeDatoLaboralEnFechas(
          datoLaboral.idFichaPersonal,
          String(datoLaboral.fechaIngreso),
          String(datoLaboral.fechaDesvinculacion)
        )

      if (datoLaboral.estado === Status.INACTIVE && existeFechaDatoLaboral) {
        throw new PreconditionFailedException(
          'Se tiene un registro con las fechas similares, No se puede habilitar el registro.'
        )
      }

      datoLaboral.estado =
        datoLaboral.estado === Status.ACTIVE ? Status.INACTIVE : Status.ACTIVE

      datoLaboral.fechaModificacion = new Date()
      datoLaboral.usuarioModificacion = usuarioAuditoria
      datoLaboral.transaccion = Transaccion.ACTUALIZAR

      await this.datoLaboralRepository.editarDatoLaboral(
        datoLaboral.id,
        datoLaboral,
        transaction
      )

      return datoLaboral
    }

    return await this.datoLaboralRepository.runTransaction(op)
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string) {
    const resultado =
      await this.datoLaboralRepository.listarPorFichaPersonalReporte(
        idFichaPersonal
      )
    return resultado
  }

  async verSiExistenDatosLaboralesActivos(idFichaPersonal: string) {
    const existenRegistrosEnEstadoActivo =
      await this.datoLaboralRepository.obtenerRegistrosActivos(idFichaPersonal)

    if (
      existenRegistrosEnEstadoActivo &&
      existenRegistrosEnEstadoActivo.fechaIngreso
    ) {
      throw new PreconditionFailedException(
        `Tienes un registro Activo de fecha Ingreso ${DateService.obtenerFechaFormatoDDMMYYYYdeUnDate(
          existenRegistrosEnEstadoActivo.fechaIngreso
        )}`
      )
    }
  }

  verificarFechasVigentes(fechaIngreso: string, fechaDesvinculacion?: string) {
    if (!fechaDesvinculacion) return DatosLaboralesEstado.ACTIVE

    const fechaActual = DateService.obtenerFechaActual()
    if (
      DateService.fechaMenorA(fechaIngreso, String(fechaActual)) &&
      DateService.fechaMenorA(fechaDesvinculacion, String(fechaActual))
    ) {
      return DatosLaboralesEstado.HISTORICO
    }

    return DatosLaboralesEstado.ACTIVE
  }

  async eliminarAdjuntos(idDatoLaboral: string) {
    await this.documentoService.eliminarDocumentosYAdjuntosDatoLaboral(
      idDatoLaboral
    )
  }
}
