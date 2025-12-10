import { EntityManager } from 'typeorm'
import { Inject, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { FlujoRepository } from '../repository/flujo.repository'
import { EventoFlujoService } from '../service/evento-flujo.service'
import {
  CrearFlujoDto,
  CrearFlujoDtoGenerico,
  DatosFlujoDto,
  flujoParticipantesVerificados,
} from '../dto/flujo.dto'
import {
  CrearEventoFlujoDto,
  CrearEventoFlujoGenericoDto,
} from '../dto/evento-flujo.dto'
import {
  EstadoDocumentoBandeja,
  EstadoSolicitudSalida,
  ParticipacionFlujo,
  Roles,
  TipoAccionSolicitudSalida,
  TiposSolicitudesSalida,
} from '../../../common/constants'
import { EventoFlujo } from '../entity/evento-flujo.entity'
import { Flujo } from '../entity/flujo.entity'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'
import { SolicitudSalidaRepository } from '../../solicitud-salida/repository/solicitud-salida.repository'
import { Cas } from '../../../application/ficha-personal/entities/cas.entity'
import { SolicitudSalida } from '../../../application/solicitud-salida/entities/solicitud-salida.entity'
import { CasRepository } from '../../../application/ficha-personal/repositories/cas.repository'
import { LibreriaCiteService } from '../lib/libreria-cite.service'
import { Messages } from '../../../common/constants/response-messages'
import { AsignacionPuestoRepository } from '../../../application/estructura-organizacional/repository/asignacion-puesto.repository'
import { AsignacionPuestoEventualRepository } from '../../../application/estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { CitesService } from '../../../application/solicitud-salida/service/cites.service'
import { DateService } from '../../../common/lib/date.service'

export class FlujoService extends BaseService {
  constructor(
    @Inject(FlujoRepository)
    private flujoRepository: FlujoRepository,
    private usuarioRolRepository: UsuarioRolRepository,
    private eventoFlujoService: EventoFlujoService,
    private solicitudSalidaRepository: SolicitudSalidaRepository,
    private casRepository: CasRepository,
    private asignacionPuesto: AsignacionPuestoRepository,
    private asignacionPuestoEventual: AsignacionPuestoEventualRepository,
    private citesService: CitesService
  ) {
    super()
  }

  async enviar(
    idSolicitudSalida: string,
    ciclo: number,
    usuarioAuditoria: string,
    rolToken: string,
    transaccion?: EntityManager
  ) {
    const idUsuarioRolAccion =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken,
        transaccion
      )

    if (!idUsuarioRolAccion) {
      throw new PreconditionFailedException('No existe el usuario con el rol.')
    }
    const puesto = await this.obtenerPuestoVigenteDeUnUsuario(
      String(idUsuarioRolAccion.id),
      transaccion
    )

    if (!puesto) {
      throw new PreconditionFailedException(
        'No tienes puesto para poder enviar la Regularización de Marcado.'
      )
    }

    await this.crearCrearEventoEnviarYActivarElSiguienteFlujo(
      idSolicitudSalida,
      ciclo,
      String(idUsuarioRolAccion.id),
      EstadoSolicitudSalida.ENVIADO,
      usuarioAuditoria,
      null,
      transaccion
    )
  }

  async revisar(
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    rolToken: string,
    transaccion?: EntityManager
  ) {
    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitudSalida,
      transaccion
    )
    if (!solicitudSalida) {
      throw new PreconditionFailedException(
        'No se encontró registro de la solicitud de salida.'
      )
    }

    const cicloFlujoMayorDeUnaSolicitud =
      await this.obtenerNumeroCicloMayorDeUnaSolicitud(
        idSolicitudSalida,
        transaccion
      )

    if (!cicloFlujoMayorDeUnaSolicitud) {
      throw new PreconditionFailedException(
        'La solicitud de salida no tiene ciclo.'
      )
    }

    // obtiene el usuario que envia o aprueba?
    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken,
        transaccion
      )

    if (!usuarioRol) {
      throw new PreconditionFailedException('No existe el usuario con el rol.')
    }

    const participantesFlujo =
      await this.flujoRepository.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
        idSolicitudSalida,
        cicloFlujoMayorDeUnaSolicitud.ciclo,
        transaccion
      )

    if (participantesFlujo.length === 0) {
      throw new PreconditionFailedException(
        'No hay flujo de esta solicitud y con ese ciclo.'
      )
    }

    const flujoDelUsuarioRol = participantesFlujo.find(
      (flujo) => flujo.idUsuarioRol === String(usuarioRol.id)
    )

    if (!flujoDelUsuarioRol) {
      throw new PreconditionFailedException(
        Messages.INVALID_PARTICIPACION_FLUJO
      )
    }

    const EstadoAccion =
      flujoDelUsuarioRol?.tipoParticipacion === ParticipacionFlujo.PARA
        ? EstadoSolicitudSalida.APROBADO
        : EstadoSolicitudSalida.ACEPTADO

    await this.crearCrearEventoEnviarYActivarElSiguienteFlujo(
      idSolicitudSalida,
      cicloFlujoMayorDeUnaSolicitud.ciclo,
      String(usuarioRol.id),
      EstadoAccion,
      usuarioAuditoria,
      undefined,
      transaccion
    )

    // Se genera CITE para solicitudes diferentes a ANULACION y MODIFICACION
    let cite: string | null = null
    if (
      EstadoAccion === EstadoSolicitudSalida.APROBADO &&
      ![
        String(TipoAccionSolicitudSalida.ANULACION),
        String(TipoAccionSolicitudSalida.MODIFICACION),
      ].includes(solicitudSalida.tipoAccion ?? '')
    ) {
      const gestionActual = DateService.obtenerGestionActual()
      const nextval =
        await this.citesService.obtenerUltimaSecuenciaPorTipoGestion(
          TiposSolicitudesSalida.SOLICITUD_SALIDA,
          gestionActual
        )
      cite = LibreriaCiteService.generarCite(
        nextval,
        TiposSolicitudesSalida.SOLICITUD_SALIDA
      )

      await this.citesService.crear(
        {
          cite,
          tipo: TiposSolicitudesSalida.SOLICITUD_SALIDA,
          gestion: gestionActual,
        },
        usuarioAuditoria,
        transaccion
      )
    }

    await this.solicitudSalidaRepository.actualizar(
      idSolicitudSalida,
      {
        estado: EstadoAccion,
        cite: cite ? cite : undefined,
        fechaAprobacion: cite ? new Date() : undefined,
      },
      usuarioAuditoria,
      transaccion
    )
  }

  async cambiarMultiplesEstadoBandeja(
    idFlujo: string,
    estado: EstadoSolicitudSalida,
    estadoBandeja: EstadoDocumentoBandeja,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    return await this.flujoRepository.cambiarMultiplesEstadosBandeja(
      idFlujo,
      estado,
      estadoBandeja,
      usuarioAuditoria,
      transaction
    )
  }

  async obtenerFlujoPorSolicitudSalidaUsuarioRol(
    idSolicitudSalida: string,
    idUsuarioRol: string,
    transaction?: EntityManager
  ) {
    return await this.flujoRepository.obtenerFlujoPorSolicitudSalidaUsuarioRol(
      idSolicitudSalida,
      idUsuarioRol,
      transaction
    )
  }

  async crearParticipantes(
    idSolicitudSalida: string,
    arrayDatosFlujo: DatosFlujoDto[],
    usuarioAuditoria: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    for (const datosFlujo of arrayDatosFlujo) {
      if (datosFlujo.idUsuarioRol) {
        const flujo = new CrearFlujoDto()
        flujo.idUsuarioRol = datosFlujo.idUsuarioRol
        flujo.ordenParticipacion = datosFlujo.ordenParticipacion
        flujo.tipoParticipacion = datosFlujo.tipoParticipacion
        flujo.estadoBandeja = null
        flujo.idSolicitudSalida = idSolicitudSalida
        flujo.idUsuario = usuarioAuditoria
        flujo.ciclo = ciclo
        flujo.idAsignacionPuesto = datosFlujo.idAsignacionPuesto
          ? datosFlujo.idAsignacionPuesto
          : undefined
        flujo.idAsignacionPuestoEventual = datosFlujo.idAsignacionPuestoEventual
          ? datosFlujo.idAsignacionPuestoEventual
          : undefined

        await this.flujoRepository.crear(flujo, transaction)
      }
    }

    const solicitudSalida = await this.solicitudSalidaRepository.buscarPorId(
      idSolicitudSalida,
      transaction
    )
    if (!solicitudSalida) {
      throw new PreconditionFailedException('No existe la solicitud de salida')
    }

    const usuarioRolPropietario =
      await this.usuarioRolRepository.obtenerUsuarioRolPorRolYIdUsuario(
        usuarioAuditoria,
        RolEnum.USUARIO,
        transaction
      )
    if (!usuarioRolPropietario) {
      throw new PreconditionFailedException(
        'El propietario no tiene el rol usuario'
      )
    }
    const flujo = new CrearFlujoDto()
    flujo.idUsuarioRol = String(usuarioRolPropietario.id)
    flujo.ordenParticipacion = 1000
    flujo.tipoParticipacion = ParticipacionFlujo.DE
    flujo.estadoBandeja = null
    flujo.idSolicitudSalida = idSolicitudSalida
    flujo.idUsuario = usuarioAuditoria
    flujo.ciclo = ciclo ? ciclo : 1
    if (solicitudSalida.permiso.esOmision) {
      // obtenemos el puesto del DE
      const puestos = await this.obtenerPuestoVigenteDeUnUsuario(
        String(usuarioRolPropietario.id),
        transaction
      )
      if (!puestos) {
        throw new PreconditionFailedException(
          'El participante DE no tiene puesto'
        )
      }
      await this.flujoRepository.crear(
        {
          ...flujo,
          idAsignacionPuesto: puestos.idAsigancionPuesto
            ? puestos.idAsigancionPuesto
            : undefined,
          idAsignacionPuestoEventual: puestos.idAsignacionPuestoEventual
            ? puestos.idAsignacionPuestoEventual
            : undefined,
        },
        transaction
      )
      flujo.ordenParticipacion = 5000
      flujo.tipoParticipacion = ParticipacionFlujo.REVISOR
      await this.flujoRepository.crear(flujo, transaction)
    }
    flujo.ordenParticipacion = 6000
    flujo.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS
    await this.flujoRepository.crear(flujo, transaction)
  }

  async obtenerViaPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerViaPorIdSolicitudSalida(
      idSolicitudSalida,
      transaccion
    )
  }

  async anularFlujo(
    idFlujo: string,
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.anularFlujo(
      idFlujo,
      idUsuario,
      transaccion
    )
  }

  async crearParticipante(
    idSolicitudSalida: string,
    idUsuarioRol: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const flujo = new CrearFlujoDto()
    flujo.idUsuarioRol = idUsuarioRol
    flujo.ordenParticipacion = 2000
    flujo.tipoParticipacion = ParticipacionFlujo.VIA
    flujo.estadoBandeja = null
    flujo.idSolicitudSalida = idSolicitudSalida
    flujo.idUsuario = usuarioAuditoria
    await this.flujoRepository.crear(flujo, transaction)
  }

  async obtenerSalidaPorSolicitud(idSolicitudSalida: string) {
    return await this.flujoRepository.obtenerDetalleSalidaPorSolicitud(
      idSolicitudSalida
    )
  }

  private async crearParticipacionComoPropietario(
    datosFlujo: DatosFlujoDto,
    idUsuarioRol: string,
    idSolicitudSalida: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ): Promise<void> {
    if (datosFlujo.tipoParticipacion === ParticipacionFlujo.DE) {
      const flujo = new CrearFlujoDto()
      flujo.idUsuarioRol = idUsuarioRol
      flujo.ordenParticipacion = 1
      flujo.tipoParticipacion = ParticipacionFlujo.PROPIETARIO
      flujo.estadoBandeja = EstadoDocumentoBandeja.PENDIENTE
      flujo.idSolicitudSalida = idSolicitudSalida
      flujo.idUsuario = usuarioAuditoria

      const { id: idFlujo } = await this.flujoRepository.crear(
        flujo,
        transaction
      )

      const eventoFlujo: CrearEventoFlujoDto = {
        idFlujo: idFlujo,
        tipoParticipacion: ParticipacionFlujo.PROPIETARIO,
        ciclo: 1,
        ordenParticipacion: 1,
      }

      await this.eventoFlujoService.crear(
        eventoFlujo,
        usuarioAuditoria,
        transaction
      )
    }
  }

  async completarDatosFlujo(idUsuario: string, tipoParticipante: string) {
    const { rol, ordenParticipacion } =
      await this.obtenerRolPorTipoParticipacion(tipoParticipante, idUsuario)

    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        rol
      )

    if (!usuarioRol) {
      throw new PreconditionFailedException(
        'El usuario participante en el flujo de aprobación no tiene el rol requerido.'
      )
    }
    return {
      idUsuarioRol: String(usuarioRol.id),
      ordenParticipacion: ordenParticipacion,
    }
  }

  private async obtenerSiguienteParticipanteFlujo(
    indice: number,
    participantesFlujoAprobacion: Flujo[],
    participantesEventosFlujo: EventoFlujo[]
  ) {
    if (indice >= participantesFlujoAprobacion.length - 1) {
      return null
    }

    const participanteActualFlujoAprobacion =
      participantesFlujoAprobacion[indice]

    const esPROPIETARIO =
      participanteActualFlujoAprobacion.tipoParticipacion ===
      ParticipacionFlujo.PROPIETARIO

    if (esPROPIETARIO) {
      const propietario = participantesFlujoAprobacion.filter(
        (participanteFlujoAprobacion, index) =>
          participanteFlujoAprobacion.tipoParticipacion ===
            ParticipacionFlujo.DE && index > indice
      )
      return propietario[0]
    }

    const esDE =
      participanteActualFlujoAprobacion.tipoParticipacion ===
      ParticipacionFlujo.DE

    if (esDE) {
      const existenRevisionesDePendientes =
        participantesEventosFlujo.filter(
          (participanteEventoFlujo) =>
            participanteEventoFlujo.estado === EstadoSolicitudSalida.REGISTRADO
        ).length -
          1 >
        0

      if (existenRevisionesDePendientes) {
        return null
      }

      const via = participantesFlujoAprobacion.filter(
        (participanteFlujoAprobacion) =>
          participanteFlujoAprobacion.tipoParticipacion ===
          ParticipacionFlujo.VIA
      )

      if (via.length > 0) {
        return via[0]
      } else {
        const para = participantesFlujoAprobacion.filter(
          (para) => para.tipoParticipacion === ParticipacionFlujo.PARA
        )

        if (para.length === 0)
          throw new PreconditionFailedException(
            'El flujo de aprobación es incorrecto.'
          )

        return para[0]
      }
    }

    const siguienteParticipanteFlujoAprobacion =
      participantesFlujoAprobacion[indice + 1]

    switch (siguienteParticipanteFlujoAprobacion.tipoParticipacion) {
      case ParticipacionFlujo.VIA:
        return participantesFlujoAprobacion[indice + 1]
      case ParticipacionFlujo.PARA:
        return participantesFlujoAprobacion[indice + 1]
      default:
        return participantesFlujoAprobacion[indice + 1]
    }
  }

  async obtenerRol(idUsuario: string) {
    const usuariosRoles =
      await this.usuarioRolRepository.obtenerRolesPorUsuario(idUsuario)
    const usuarioRol = usuariosRoles.find(
      (usuarioRol) => usuarioRol.rol.rol === RolEnum.DIRECTOR
    )
    return usuarioRol
  }

  private async obtenerRolPorTipoParticipacion(
    tipoParticipante: string,
    idUsuario: string
  ) {
    let rol: RolEnum
    let ordenParticipacion: number

    if (tipoParticipante === ParticipacionFlujo.DE) {
      rol = RolEnum.USUARIO
      ordenParticipacion = 1000
    } else if (tipoParticipante === ParticipacionFlujo.VIA) {
      rol = RolEnum.INMEDIATO_SUPERIOR
      ordenParticipacion = 2000
    } else if (tipoParticipante === ParticipacionFlujo.PARA) {
      let usuarioRolVerificar =
        await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
          idUsuario,
          RolEnum.SUPERIOR_JERARQUICO
        )
      if (!usuarioRolVerificar) {
        usuarioRolVerificar =
          await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
            idUsuario,
            RolEnum.INMEDIATO_SUPERIOR
          )
        if (usuarioRolVerificar) {
          return { rol: RolEnum.INMEDIATO_SUPERIOR, ordenParticipacion: 3000 }
        }
      }
      rol = RolEnum.SUPERIOR_JERARQUICO
      ordenParticipacion = 3000
      const usuarioRol = await this.obtenerRol(idUsuario)
      if (usuarioRol) {
        rol = RolEnum.DIRECTOR
      }
    } else {
      throw new PreconditionFailedException(
        `El tipo de participación '${tipoParticipante}' no pertenece al flujo de aprobación.`
      )
    }
    return {
      rol,
      ordenParticipacion,
    }
  }

  async cambiarEstadoParticipanteFlujo(
    idFlujo: string,
    estado: EstadoSolicitudSalida,
    transaction: EntityManager,
    usuarioAuditoria: string
  ) {
    return await this.flujoRepository.cambiarEstadoParticipanteFlujo(
      idFlujo,
      estado,
      transaction,
      usuarioAuditoria
    )
  }

  async crearFlujoCAS(
    flujo: CrearFlujoDtoGenerico,
    eventoFlujo: CrearEventoFlujoGenericoDto,
    transaction: EntityManager
  ) {
    try {
      if (!flujo.idUsuarioRol) {
        const usuariRol =
          await this.usuarioRolRepository.obtenerRolesPorUsuario(
            flujo.idUsuario
          )
        if (!usuariRol) {
          throw new PreconditionFailedException(
            `El usuario no tiene asignado un rol.`
          )
        }
        flujo.idUsuarioRol = String(usuariRol[0].id)
      }

      let CasOSolcitudSalida: Cas | SolicitudSalida | null = null
      if (flujo.idCas) {
        const Cas = await this.casRepository.buscarPorId(
          flujo.idCas,
          transaction
        )
        if (!Cas) {
          throw new PreconditionFailedException(`No existe registro del CAS.`)
        }
        CasOSolcitudSalida = Cas
        flujo.idSolicitudSalida = undefined
      }
      if (flujo.idSolicitudSalida) {
        const solicitudSalida =
          await this.solicitudSalidaRepository.buscarPorId(
            flujo.idSolicitudSalida,
            transaction
          )
        if (!solicitudSalida) {
          throw new PreconditionFailedException(
            `No existe esa solicitud de salida`
          )
        }
        CasOSolcitudSalida = solicitudSalida
      }

      if (!CasOSolcitudSalida) {
        throw new PreconditionFailedException(
          `Los datos no son validos para crear un flujo`
        )
      }

      const newFlujo = new Flujo({
        ...flujo,
        idSolicitudSalida: flujo.idSolicitudSalida
          ? flujo.idSolicitudSalida
          : null,
        usuarioCreacion: flujo.idUsuario,
        idCas: flujo.idCas ? flujo.idCas : null,
      })
      const FlujoCreado = await this.flujoRepository.crearFlujoCasGenerico(
        newFlujo,
        transaction
      )
      eventoFlujo.idFlujo = FlujoCreado.id
      const enventoFlujoCreado =
        await this.eventoFlujoService.crearEventoFlujoCasGenerico(
          eventoFlujo,
          flujo.idUsuario,
          transaction
        )
      await this.eventoFlujoService.cambiarEstado(
        enventoFlujoCreado.id,
        eventoFlujo.estado,
        flujo.idUsuario,
        eventoFlujo.observacion ? eventoFlujo.observacion : null,
        transaction
      )
      return FlujoCreado
    } catch (error) {
      throw new Error(error)
    }
  }

  async obtenerFlujoCas(idCas: string) {
    return await this.flujoRepository.obtenerFlujoCas(idCas)
  }

  async obtenerParticipanteRRHH(
    idSolicitud: string,
    ciclo: number,
    transaction?: EntityManager
  ) {
    return await this.flujoRepository.obtenerParticipanteRRHH(
      idSolicitud,
      ciclo,
      transaction
    )
  }

  async crearEventoFlujoParaRRHH(
    idFlujo: string,
    cumple: boolean,
    usuarioAuditoria: string,
    observacion?: string,
    transaccion?: EntityManager
  ) {
    const eventoFlujo: CrearEventoFlujoDto = {
      idFlujo: idFlujo,
      ordenParticipacion: parseInt(idFlujo) - 1,
      ciclo: 1,
      observacion: observacion,
    }

    const flujo = await this.flujoRepository.buscarPorId(idFlujo, transaccion)
    if (!flujo) {
      throw new PreconditionFailedException('Ese Flujo no existe')
    }

    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        Roles.RECURSOS_HUMANOS,
        transaccion
      )

    if (!usuarioRol) throw new Error(Messages.NO_PERMISSION_ROL_USER)

    const puesto = await this.obtenerPuestoVigenteDeUnUsuario(
      String(usuarioRol.id),
      transaccion
    )
    if (!puesto) {
      throw new PreconditionFailedException('No tienes un puesto')
    }
    await this.flujoRepository.cambiarEstadoBandeja(
      eventoFlujo.idFlujo,
      EstadoDocumentoBandeja.PROCESADO,
      usuarioAuditoria,
      String(usuarioRol.id),
      transaccion,
      puesto.idAsigancionPuesto ? puesto.idAsigancionPuesto : undefined,
      puesto.idAsignacionPuestoEventual
        ? puesto.idAsignacionPuestoEventual
        : undefined
    )

    const estado = cumple
      ? EstadoSolicitudSalida.CUMPLE
      : EstadoSolicitudSalida.NO_CUMPLE

    if (flujo.eventoFlujo.length === 0) {
      const nuevoEventoflujo = await this.eventoFlujoService.crear(
        eventoFlujo,
        usuarioAuditoria,
        transaccion
      )
      await this.eventoFlujoService.cambiarEstado(
        nuevoEventoflujo.id,
        estado,
        usuarioAuditoria,
        undefined,
        transaccion
      )
    } else {
      await this.eventoFlujoService.cambiarEstado(
        flujo.eventoFlujo[0].id,
        estado,
        usuarioAuditoria,
        eventoFlujo.observacion,
        transaccion
      )
    }
  }

  async obtenerFlujoDeUnaSolicitud(
    idSolicitud: string,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerFlujoDeUnaSolicitud(
      idSolicitud,
      transaccion
    )
  }

  async obtenerUltimoRegistroFlujoDeUnaSolicitud(
    idSolicitud: string,
    transaction: EntityManager
  ) {
    return await this.flujoRepository.obtenerUltimoRegistroFlujoDeUnaSolicitud(
      idSolicitud,
      transaction
    )
  }

  async actualizarFlujo(
    flujoAActualisar: CrearFlujoDtoGenerico,
    transaction?: EntityManager
  ) {
    const flujo = new Flujo({
      id: flujoAActualisar.id,
      idSolicitudSalida: flujoAActualisar.idSolicitudSalida,
      idUsuarioRol: flujoAActualisar.idUsuarioRol,
      estadoBandeja: flujoAActualisar.estadoBandeja,
      ordenParticipacion: flujoAActualisar.ordenParticipacion,
      tipoParticipacion: flujoAActualisar.tipoParticipacion,
      idAsignacionPuesto: flujoAActualisar.idAsignacionPuesto,
      idAsignacionPuestoEventual: flujoAActualisar.idAsignacionPuestoEventual,
    })
    return await this.flujoRepository.actualizarFlujo(flujo, transaction)
  }

  async crearSiguenteFlujo(
    nuevoFlujo: CrearFlujoDtoGenerico,
    usuarioAudiria: string,
    transaction: EntityManager
  ) {
    const flujo = new Flujo({
      idSolicitudSalida: nuevoFlujo.idSolicitudSalida,
      estadoBandeja: nuevoFlujo.estadoBandeja,
      idUsuarioRol: nuevoFlujo.idUsuarioRol,
      ordenParticipacion: nuevoFlujo.ordenParticipacion,
      tipoParticipacion: nuevoFlujo.tipoParticipacion,
      usuarioCreacion: usuarioAudiria,
      idRol: nuevoFlujo.idRol,
      ciclo: nuevoFlujo.ciclo,
    })

    return await this.flujoRepository.crearFlujoCasGenerico(flujo, transaction)
  }

  async obtenerNumeroCicloMayorDeUnaSolicitud(
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerCicloMayorDeUnaSolicitud(
      idSolicitudSalida,
      transaccion
    )
  }

  async verSiUnFlujoCicloDeUnaSolicitudEmpezo(
    idSolicitudSalida: string,
    cicloFlujo: number,
    transaccion?: EntityManager,
    EnNuevosDestinatariosHayVia?: boolean
  ) {
    const flujoDeUnaSolicitud =
      await this.flujoRepository.obtenerEventosFlujoDeUnCicloDeUnaSolicitud(
        idSolicitudSalida,
        cicloFlujo,
        transaccion
      )

    if (!flujoDeUnaSolicitud) {
      const ultimoCiclo = await this.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
        idSolicitudSalida,
        cicloFlujo,
        transaccion
      )
      const ultimoCicloTieneVia = ultimoCiclo.find(
        (flujo) => flujo.tipoParticipacion === ParticipacionFlujo.VIA
      )

      if (!ultimoCicloTieneVia && EnNuevosDestinatariosHayVia) {
        return true
      }
      if (ultimoCicloTieneVia && !EnNuevosDestinatariosHayVia) {
        return true
      }
      return false
    }
    const verSiAyPendientesEnElFlujo = flujoDeUnaSolicitud.find(
      (flujo) =>
        flujo.estadoBandeja === EstadoDocumentoBandeja.PENDIENTE &&
        flujo.eventoFlujo[0].estado === EstadoSolicitudSalida.REGISTRADO
    )

    if (verSiAyPendientesEnElFlujo) {
      return false
    }
    return true
  }

  async obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
    idSolicitudSalida: string,
    ciclo: number,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
      idSolicitudSalida,
      ciclo,
      transaccion
    )
  }

  async crearCrearEventoEnviarYActivarElSiguienteFlujo(
    idSolicitudSalida: string,
    ciclo: number,
    idUsuarioRolCrearEvento: string,
    Accion: EstadoSolicitudSalida,
    usuarioAuditoria: string,
    observacion?: string | null,
    transaccion?: EntityManager
  ) {
    const participantesFlujo =
      await this.flujoRepository.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
        idSolicitudSalida,
        ciclo,
        transaccion
      )
    if (participantesFlujo.length === 0) {
      throw new PreconditionFailedException(
        'No hay flujo de esta solicitud y con ese ciclo.'
      )
    }

    const flujoDelUsuarioRol = participantesFlujo.find(
      (flujo) => flujo.idUsuarioRol === idUsuarioRolCrearEvento
    )
    const IndexflujoDelUsuarioRol = participantesFlujo.findIndex(
      (flujo) => flujo.idUsuarioRol === idUsuarioRolCrearEvento
    )

    if (!flujoDelUsuarioRol) {
      throw new PreconditionFailedException(
        Messages.INVALID_PARTICIPACION_FLUJO
      )
    }

    if (
      flujoDelUsuarioRol.estadoBandeja === EstadoDocumentoBandeja.PROCESADO &&
      flujoDelUsuarioRol.eventoFlujo &&
      flujoDelUsuarioRol.eventoFlujo.length > 0
    ) {
      throw new PreconditionFailedException(
        'Tu participación en el flujo ya fue registrada'
      )
    }

    if (
      participantesFlujo[IndexflujoDelUsuarioRol - 1] &&
      (participantesFlujo[IndexflujoDelUsuarioRol - 1].estadoBandeja ===
        EstadoDocumentoBandeja.PENDIENTE ||
        !participantesFlujo[IndexflujoDelUsuarioRol - 1].estadoBandeja)
    ) {
      throw new PreconditionFailedException(
        'Existen participaciones pendientes'
      )
    }

    if (
      participantesFlujo[IndexflujoDelUsuarioRol - 1] &&
      participantesFlujo[IndexflujoDelUsuarioRol - 1].estadoBandeja ===
        EstadoDocumentoBandeja.PROCESADO &&
      [EstadoSolicitudSalida.OBSERVADO, EstadoSolicitudSalida.ANULADO].includes(
        participantesFlujo[IndexflujoDelUsuarioRol - 1].eventoFlujo[0]
          .estado as EstadoSolicitudSalida
      )
    ) {
      throw new PreconditionFailedException(
        'El último paso del flujo ha sido observado o anulado'
      )
    }

    const eventoFlujo =
      flujoDelUsuarioRol.eventoFlujo &&
      flujoDelUsuarioRol.eventoFlujo.length > 0
        ? flujoDelUsuarioRol.eventoFlujo[0]
        : await this.eventoFlujoService.crearEventoFlujoCasGenerico(
            {
              idFlujo: flujoDelUsuarioRol.id,
              ciclo: flujoDelUsuarioRol.ciclo,
              observacion: observacion ? observacion : null,
              ordenParticipacion: flujoDelUsuarioRol.ordenParticipacion,
              estado: Accion,
            },
            usuarioAuditoria,
            transaccion
          )
    await this.flujoRepository.cambiarEstadoBandeja(
      flujoDelUsuarioRol.id,
      EstadoDocumentoBandeja.PROCESADO,
      usuarioAuditoria,
      idUsuarioRolCrearEvento,
      transaccion
    )
    await this.eventoFlujoService.cambiarEstado(
      eventoFlujo.id,
      Accion,
      usuarioAuditoria,
      observacion,
      transaccion
    )
    if (
      participantesFlujo[IndexflujoDelUsuarioRol + 1] &&
      ![
        EstadoSolicitudSalida.OBSERVADO,
        EstadoSolicitudSalida.RECHAZADO,
      ].includes(Accion)
    ) {
      if (
        !participantesFlujo[IndexflujoDelUsuarioRol + 1].eventoFlujo ||
        participantesFlujo[IndexflujoDelUsuarioRol + 1].eventoFlujo.length === 0
      ) {
        await this.eventoFlujoService.crearEventoFlujoCasGenerico(
          {
            idFlujo: participantesFlujo[IndexflujoDelUsuarioRol + 1].id,
            ciclo: participantesFlujo[IndexflujoDelUsuarioRol + 1].ciclo,
            observacion: null,
            ordenParticipacion:
              participantesFlujo[IndexflujoDelUsuarioRol + 1]
                .ordenParticipacion,
            estado: EstadoSolicitudSalida.REGISTRADO,
          },
          usuarioAuditoria,
          transaccion
        )
      }
      await this.flujoRepository.cambiarEstadoBandeja(
        participantesFlujo[IndexflujoDelUsuarioRol + 1].id,
        EstadoDocumentoBandeja.PENDIENTE,
        usuarioAuditoria,
        undefined,
        transaccion
      )
      if (
        participantesFlujo[IndexflujoDelUsuarioRol + 1].tipoParticipacion ===
        ParticipacionFlujo.RECURSOS_HUMANOS
      ) {
        await this.flujoRepository.actualizarIdRolFlujo(
          participantesFlujo[IndexflujoDelUsuarioRol + 1].id,
          '2',
          transaccion
        )
      }
    }

    await this.solicitudSalidaRepository.actualizar(
      idSolicitudSalida,
      {
        estado: Accion,
      },
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerUltimoPuntoDondeSequedoElFlujo(
    idSolicitudSalida: string,
    ciclo: number,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerUltimoPuntoDondeSeQuedoElFlujo(
      idSolicitudSalida,
      ciclo,
      transaccion
    )
  }

  async crearFlujoCasCompleto(
    idCas: string,
    usuarioAuditoria: string,
    rolToken: string,
    ciclo?: number,
    transaccion?: EntityManager
  ) {
    const usuarioRolPropietario =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken,
        transaccion
      )
    if (!usuarioRolPropietario) {
      throw new PreconditionFailedException('No existe el usuario con ese rol')
    }
    const puesto = await this.obtenerPuestoVigenteDeUnUsuario(
      String(usuarioRolPropietario.id),
      transaccion
    )
    if (!puesto) {
      throw new PreconditionFailedException(
        'El usuario propietario no tiene puesto'
      )
    }
    const cas: CrearFlujoDtoGenerico = {
      estadoBandeja: EstadoDocumentoBandeja.PENDIENTE,
      idUsuario: usuarioAuditoria,
      ordenParticipacion: 1000,
      tipoParticipacion: ParticipacionFlujo.DE,
      ciclo: ciclo,
      idCas: idCas,
      idUsuarioRol: String(usuarioRolPropietario.id),
    }
    await this.crearFlujoDeTipoCas(
      {
        ...cas,
        idAsignacionPuesto: puesto.idAsigancionPuesto
          ? puesto.idAsigancionPuesto
          : undefined,
        idAsignacionPuestoEventual: puesto.idAsignacionPuestoEventual
          ? puesto.idAsignacionPuestoEventual
          : undefined,
      },
      transaccion
    )
    cas.tipoParticipacion = ParticipacionFlujo.RECURSOS_HUMANOS
    cas.ordenParticipacion = 2000
    cas.idRol = '2'
    await this.crearFlujoDeTipoCas(cas, transaccion)
  }

  async crearFlujoDeTipoCas(cas: CrearFlujoDtoGenerico, transaccion) {
    const flujo = new Flujo({
      idCas: cas.idCas ? cas.idCas : null,
      idUsuarioRol: String(cas.idUsuarioRol),
      ciclo: cas.ciclo ? cas.ciclo : 1,
      tipoParticipacion: cas.tipoParticipacion,
      ordenParticipacion: cas.ordenParticipacion,
      usuarioCreacion: cas.idUsuario,
      idRol: cas.idRol ? cas.idRol : null,
      estadoBandeja: cas.estadoBandeja,
      idAsignacionPuesto: cas.idAsignacionPuesto,
      idAsignacionPuestoEventual: cas.idAsignacionPuestoEventual,
    })
    await this.flujoRepository.crearFlujoCasGenerico(flujo, transaccion)
  }

  async obtenerCicloMayorDeUnCas(idCas: string, transaccion?: EntityManager) {
    return await this.flujoRepository.obtenerCicloMayorDeUnCas(
      idCas,
      transaccion
    )
  }

  async obtenerFlujoDeUnCasDeUnCiclo(
    idCas: string,
    ciclo: number,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepository.obtenerFlujoDeUnCasDeUnCiclo(
      idCas,
      ciclo,
      transaccion
    )
  }

  async desifrarFlujoCas(
    EstadoSolicitud: EstadoSolicitudSalida,
    usuarioAudiria: string,
    rolToken: string,
    idCas: string,
    observacion?: string,
    transaction?: EntityManager
  ) {
    const usuariRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAudiria,
        rolToken,
        transaction
      )
    if (!usuariRol) {
      throw new PreconditionFailedException('No existe el usuario con ese rol')
    }
    const ultimoCicloFlujo = await this.obtenerCicloMayorDeUnCas(
      idCas,
      transaction
    )
    if (!ultimoCicloFlujo) {
      throw new PreconditionFailedException('El cas no tiene Ciclo')
    }

    const flujoCasDeUnCiclo = await this.obtenerFlujoDeUnCasDeUnCiclo(
      idCas,
      ultimoCicloFlujo.ciclo,
      transaction
    )

    let flujoUsuario: Flujo | undefined = undefined
    let flujoUsuarioIndex: number | null = null
    if (usuariRol.rol.rol === RolEnum.RECURSOS_HUMANOS) {
      flujoUsuario = flujoCasDeUnCiclo.find(
        (flujo) => flujo.rol && flujo.rol.rol === usuariRol.rol.rol
      )
      flujoUsuarioIndex = flujoCasDeUnCiclo.findIndex(
        (flujo) => flujo.rol && flujo.rol.rol === usuariRol.rol.rol
      )
    } else {
      flujoUsuario = flujoCasDeUnCiclo.find(
        (flujo) => flujo.idUsuarioRol === String(usuariRol.id)
      )
      flujoUsuarioIndex = flujoCasDeUnCiclo.findIndex(
        (flujo) => flujo.idUsuarioRol === String(usuariRol.id)
      )
    }

    if (!flujoUsuario || flujoUsuarioIndex === null) {
      throw new PreconditionFailedException(
        'No tienes paticipacion en el flujo'
      )
    }
    const puesto = await this.obtenerPuestoVigenteDeUnUsuario(
      String(usuariRol.id),
      transaction
    )
    if (!puesto) {
      throw new PreconditionFailedException('El usuario no tiene puesto')
    }
    await this.actualizarFlujo(
      {
        id: flujoUsuario.id,
        estadoBandeja: EstadoDocumentoBandeja.PROCESADO,
        idUsuario: flujoUsuario.usuarioCreacion,
        ordenParticipacion: flujoUsuario.ordenParticipacion,
        tipoParticipacion: flujoUsuario.tipoParticipacion,
        idUsuarioRol: String(usuariRol.id),
        idAsignacionPuesto: puesto.idAsigancionPuesto
          ? puesto.idAsigancionPuesto
          : undefined,
        idAsignacionPuestoEventual: puesto.idAsignacionPuestoEventual
          ? puesto.idAsignacionPuestoEventual
          : undefined,
      },
      transaction
    )

    if (flujoUsuario.eventoFlujo && flujoUsuario.eventoFlujo.length > 0) {
      await this.eventoFlujoService.actualizarEventoFlujo(
        {
          id: flujoUsuario.eventoFlujo[0].id,
          ciclo: 1,
          estado: EstadoSolicitud,
          idFlujo: flujoUsuario.id,
          observacion: observacion ? observacion : null,
          ordenParticipacion: flujoUsuario.ordenParticipacion,
        },
        transaction
      )
    } else {
      const result = await this.eventoFlujoService.crearEventoFlujoCasGenerico(
        {
          ciclo: 1,
          estado: EstadoSolicitud,
          idFlujo: flujoUsuario.id,
          observacion: observacion ? observacion : null,
          ordenParticipacion: flujoUsuario.ordenParticipacion,
        },
        usuarioAudiria,
        transaction
      )
      await this.eventoFlujoService.actualizarEventoFlujo(
        {
          id: result.id,
          ciclo: 1,
          estado: EstadoSolicitud,
          idFlujo: flujoUsuario.id,
          observacion: observacion ? observacion : null,
          ordenParticipacion: flujoUsuario.ordenParticipacion,
        },
        transaction
      )
    }

    if (flujoCasDeUnCiclo[flujoUsuarioIndex + 1]) {
      if (
        flujoCasDeUnCiclo[flujoUsuarioIndex + 1].eventoFlujo &&
        flujoCasDeUnCiclo[flujoUsuarioIndex + 1].eventoFlujo.length > 0
      ) {
        await this.eventoFlujoService.actualizarEventoFlujo(
          {
            id: flujoCasDeUnCiclo[flujoUsuarioIndex + 1].eventoFlujo[0].id,
            ciclo: 1,
            estado: EstadoSolicitudSalida.REGISTRADO,
            idFlujo: flujoCasDeUnCiclo[flujoUsuarioIndex + 1].id,
            observacion: null,
            ordenParticipacion:
              flujoCasDeUnCiclo[flujoUsuarioIndex + 1].ordenParticipacion,
          },
          transaction
        )
      } else {
        await this.eventoFlujoService.crearEventoFlujoCasGenerico(
          {
            ciclo: flujoCasDeUnCiclo[flujoUsuarioIndex + 1].ciclo,
            estado: EstadoSolicitudSalida.REGISTRADO,
            idFlujo: flujoCasDeUnCiclo[flujoUsuarioIndex + 1].id,
            observacion: null,
            ordenParticipacion:
              flujoCasDeUnCiclo[flujoUsuarioIndex + 1].ordenParticipacion,
          },
          usuarioAudiria,
          transaction
        )
      }
    }
  }

  async verSiUnFlujoCicloDeUnCasEmpezo(
    idCas: string,
    cicloFlujo: number,
    transaccion?: EntityManager
  ) {
    const flujoDeUnaSolicitud =
      await this.flujoRepository.obtenerEventosFlujoDeUnCicloDeUnCas(
        idCas,
        cicloFlujo,
        transaccion
      )
    if (!flujoDeUnaSolicitud) {
      return false
    }
    return true
  }

  async obtenerPuestoVigenteDeUnUsuario(
    idUsuarioRol: string,
    transaccion?: EntityManager
  ) {
    const puesto: {
      idAsigancionPuesto: string | null
      idAsignacionPuestoEventual: string | null
    } = {
      idAsigancionPuesto: null,
      idAsignacionPuestoEventual: null,
    }
    const usuarioRol = await this.usuarioRolRepository.buscarPorId(
      idUsuarioRol,
      transaccion
    )
    if (!usuarioRol) {
      throw new PreconditionFailedException('No existe ese Id usuario rol.')
    }

    const asignacionPuestoItem =
      await this.asignacionPuesto.obtenerPuestoPorRol(
        String(usuarioRol.idUsuario),
        idUsuarioRol
      )
    if (asignacionPuestoItem) {
      puesto.idAsigancionPuesto = asignacionPuestoItem.id
      return puesto
    }
    if (!asignacionPuestoItem) {
      const asignacionPuesto =
        await this.asignacionPuesto.obtenerPuestoItemPorUsuario(
          String(usuarioRol.idUsuario)
        )
      if (asignacionPuesto) {
        puesto.idAsigancionPuesto = asignacionPuesto.id
        return puesto
      }
    }
    const asignacionPuestoEventual =
      await this.asignacionPuestoEventual.obtenerAsignacionPuestoEventualPorIdUsuario(
        String(usuarioRol.idUsuario)
      )
    if (asignacionPuestoEventual) {
      puesto.idAsignacionPuestoEventual = asignacionPuestoEventual.id
      return puesto
    }

    if (!puesto.idAsigancionPuesto && !puesto.idAsignacionPuestoEventual) {
      throw new PreconditionFailedException(
        'Usuario no tiene puesto de item, ni puesto eventual.'
      )
    }
  }

  async actualizarFlujoCrearEventoFlujo(
    flujoSolicitudesParticipantes: flujoParticipantesVerificados[],
    usuarioAuditoria: string,
    accion: EstadoSolicitudSalida,
    transaction?: EntityManager,
    observacion?: string
  ) {
    const idsSolicitudSalida: string[] = []
    const idsflujoUsuarioRol: string[] = []
    const idsflujoEventos: string[] = []
    if (
      ![
        EstadoSolicitudSalida.OBSERVADO,
        EstadoSolicitudSalida.RECHAZADO,
      ].includes(accion)
    ) {
      const eventosFlujoInsertar: EventoFlujo[] = []
      const idsflujoSiguiente: string[] = []
      for (const flujoSolicitud of flujoSolicitudesParticipantes) {
        const flujoAprobante = flujoSolicitud.flujos[1]
        if (
          !flujoAprobante.eventoFlujo ||
          flujoAprobante.eventoFlujo.length === 0
        ) {
          eventosFlujoInsertar.push(
            new EventoFlujo({
              idFlujo: flujoAprobante.id,
              observacion: null,
              ordenParticipacion: flujoAprobante.ordenParticipacion,
              estado: EstadoSolicitudSalida.REGISTRADO,
              usuarioCreacion: usuarioAuditoria,
            })
          )
        }
        if (
          flujoAprobante.tipoParticipacion ===
          ParticipacionFlujo.RECURSOS_HUMANOS
        ) {
          await this.flujoRepository.actualizarIdRolFlujo(
            flujoAprobante.id,
            '2',
            transaction
          )
        }
        idsSolicitudSalida.push(flujoSolicitud.idSolicitudSalida)
        idsflujoUsuarioRol.push(flujoSolicitud.flujos[0].id)
        idsflujoSiguiente.push(flujoSolicitud.flujos[1].id)
        idsflujoEventos.push(flujoSolicitud.flujos[0].eventoFlujo[0].id)
      }

      await this.flujoRepository.actualizarEstadoMasivoFlujo(
        idsflujoSiguiente,
        EstadoDocumentoBandeja.PENDIENTE,
        usuarioAuditoria,
        transaction
      )

      await this.eventoFlujoService.insertEventoFlujoMasivo(
        eventosFlujoInsertar,
        transaction
      )
    } else {
      for (const flujoSolicitud of flujoSolicitudesParticipantes) {
        idsSolicitudSalida.push(flujoSolicitud.idSolicitudSalida)
        idsflujoUsuarioRol.push(flujoSolicitud.flujos[0].id)
        idsflujoEventos.push(flujoSolicitud.flujos[0].eventoFlujo[0].id)
      }
    }
    await this.flujoRepository.actualizarEstadoMasivoFlujo(
      idsflujoUsuarioRol,
      EstadoDocumentoBandeja.PROCESADO,
      usuarioAuditoria,
      transaction
    )
    await this.eventoFlujoService.actualizarEstadoMasivoEventoFlujo(
      idsflujoEventos,
      accion,
      observacion,
      transaction
    )

    return idsSolicitudSalida
  }

  async actualizarFlujoInsertarEventoFlujoRRHH(
    flujosSolicitudSalida: flujoParticipantesVerificados[],
    usuarioAuditoria: string,
    idUsuariRolAccion: string,
    accion: EstadoSolicitudSalida,
    observacion?: string,
    idAsigancionPuesto?: string,
    idAsignacionPuestoEventual?: string,
    transaction?: EntityManager
  ) {
    const idsSolicitudSalida: string[] = []
    if (flujosSolicitudSalida.length === 0) return idsSolicitudSalida
    const idsFlujo: string[] = []
    const insertarEventosFlujo: EventoFlujo[] = []
    const actualizarEventosFlujo: EventoFlujo[] = []
    for (const participanteFlujo of flujosSolicitudSalida) {
      const flujoRecursosHumanos = participanteFlujo.flujos[0]
      if (participanteFlujo.flujos[0].eventoFlujo.length > 0) {
        actualizarEventosFlujo.push(
          new EventoFlujo({
            id: participanteFlujo.flujos[0].eventoFlujo[0].id,
            usuarioCreacion: usuarioAuditoria,
            usuarioModificacion: usuarioAuditoria,
          })
        )
      } else {
        insertarEventosFlujo.push(
          new EventoFlujo({
            idFlujo: flujoRecursosHumanos.id,
            estado: accion,
            ordenParticipacion: Number(flujoRecursosHumanos.ordenParticipacion),
            observacion: observacion ?? null,
            usuarioCreacion: usuarioAuditoria,
            usuarioModificacion: usuarioAuditoria,
          })
        )
      }
      idsFlujo.push(flujoRecursosHumanos.id)
      idsSolicitudSalida.push(participanteFlujo.idSolicitudSalida)
    }

    await this.flujoRepository.actualizarEstadoFlujoMasivo(
      idsFlujo,
      EstadoDocumentoBandeja.PROCESADO,
      usuarioAuditoria,
      idUsuariRolAccion,
      transaction,
      idAsigancionPuesto,
      idAsignacionPuestoEventual
    )
    if (actualizarEventosFlujo.length > 0) {
      await this.eventoFlujoService.actualizarEstadoMasivoEventoFlujo(
        actualizarEventosFlujo.map((itemEventoFlujo) => {
          return itemEventoFlujo.id
        }),
        accion,
        observacion,
        transaction
      )
    }
    if (insertarEventosFlujo.length > 0) {
      await this.eventoFlujoService.insertEventoFlujoMasivo(
        insertarEventosFlujo,
        transaction
      )
    }
    return idsSolicitudSalida
  }

  async verificarFlujo(idsSolicitudSalida: string[], idUsuarioRol: string) {
    const flujosSolicitudSalida: flujoParticipantesVerificados[] = []
    let tipoParticipante = ''
    for (const idSolicitudSalida of idsSolicitudSalida) {
      const ultimoFlujo = await this.obtenerNumeroCicloMayorDeUnaSolicitud(
        idSolicitudSalida
      )
      if (!ultimoFlujo) continue

      const participantesFlujo =
        await this.flujoRepository.obtenerFlujoPorIdSolicitudSalidaDeUnCiclo(
          idSolicitudSalida,
          ultimoFlujo.ciclo
        )
      if (participantesFlujo.length === 0) continue
      const flujoDelUsuarioRol = participantesFlujo.find(
        (flujo) => flujo.idUsuarioRol === idUsuarioRol
      )
      if (!flujoDelUsuarioRol) continue
      const IndexflujoDelUsuarioRol = participantesFlujo.findIndex(
        (flujo) => flujo.idUsuarioRol === idUsuarioRol
      )

      if (
        flujoDelUsuarioRol.estadoBandeja === EstadoDocumentoBandeja.PROCESADO &&
        flujoDelUsuarioRol.eventoFlujo &&
        flujoDelUsuarioRol.eventoFlujo.length > 0
      ) {
        continue
      }

      if (
        flujoDelUsuarioRol.estadoBandeja === null &&
        flujoDelUsuarioRol.eventoFlujo.length === 0
      ) {
        continue
      }

      const flujoRolSiguiente = participantesFlujo[IndexflujoDelUsuarioRol + 1]
      flujosSolicitudSalida.push({
        idSolicitudSalida,
        flujos: [flujoDelUsuarioRol, flujoRolSiguiente],
      })
      tipoParticipante = flujoDelUsuarioRol.tipoParticipacion
    }
    return { flujosSolicitudSalida, tipoParticipante }
  }

  async verificarFlujoRRHH(idsSolicitudSalida: string[]) {
    const flujosSolicitudSalida: flujoParticipantesVerificados[] = []

    for (const idSolicitudSalida of idsSolicitudSalida) {
      const ultimoFlujo = await this.obtenerNumeroCicloMayorDeUnaSolicitud(
        idSolicitudSalida
      )
      if (!ultimoFlujo) continue

      const recursosHumanos = await this.obtenerParticipanteRRHH(
        idSolicitudSalida,
        ultimoFlujo.ciclo
      )
      if (!recursosHumanos) continue

      if (
        recursosHumanos.estadoBandeja === EstadoDocumentoBandeja.PROCESADO &&
        recursosHumanos.eventoFlujo &&
        recursosHumanos.eventoFlujo.length > 0
      ) {
        continue
      }

      if (
        recursosHumanos.estadoBandeja === null &&
        recursosHumanos.eventoFlujo.length === 0
      ) {
        continue
      }
      flujosSolicitudSalida.push({
        idSolicitudSalida,
        flujos: [recursosHumanos],
      })
    }
    return flujosSolicitudSalida
  }

  async observarFlujo(
    idsFlujo: string[],
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.flujoRepository.observarFlujo(
      idsFlujo,
      usuarioAuditoria,
      transaction
    )
  }
}
