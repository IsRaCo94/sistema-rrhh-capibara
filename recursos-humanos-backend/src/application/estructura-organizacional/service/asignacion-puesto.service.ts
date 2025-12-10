import { BaseService } from '../../../common/base/base-service'
import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { AsignacionPuestoRepository } from '../repository/asignacion-puesto.repository'
import {
  ActualizarAsignacionPuestoDto,
  ActualizarInterinatoComisionDto,
  CrearActualizarAsignacionPuestoComisionDto,
  CrearActualizarAsignacionPuestoDto,
  CrearActualizarAsignacionPuestoInterinatoDto,
} from '../dto/actualizar-asignacion-puesto.dto'
import { AsignacionPuestoEventualRepository } from '../repository/asignacion-puesto-eventual.repository'
import { UnidadOrganizacionalService } from './unidad-organizacional.service'
import { AsignacionPuesto } from '../entity/asignacion-puesto.entity'
import { TextService } from '../../../common/lib/text.service'
import { RolEnum } from '../../../core/authorization/rol.enum'
import {
  AsignacionPuestoEstado,
  TiposAdicionalesAsignacionPuesto,
  TiposAsignacionPuesto,
} from '../../../common/constants'
import { AsignacionPuestoEventualDto } from '../dto/asignacion-puesto-eventual.dto'
import { Messages } from '../../../common/constants/response-messages'
import { EntityManager } from 'typeorm'
import { PuestoRepository } from '../repository/puesto.repository'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'
import { RolRepository } from '../../../core/authorization/repository/rol.repository'
import { Rol } from '../../../core/authorization/entity/rol.entity'
import { DateService } from '../../../common/lib/date.service'
@Injectable()
export class AsignacionPuestoService extends BaseService {
  constructor(
    @Inject(AsignacionPuestoRepository)
    private asignacionPuestoRepository: AsignacionPuestoRepository,
    @Inject(AsignacionPuestoEventualRepository)
    private asignacionPuestoEventualRepository: AsignacionPuestoEventualRepository,
    private unidadesOrganizacionalesService: UnidadOrganizacionalService,
    private puestoRepository: PuestoRepository,
    private usuarioRolRepository: UsuarioRolRepository,
    private rolRepository: RolRepository
  ) {
    super()
  }

  async asignarPuestoParaUsuario(
    asignacionPuesto: CrearActualizarAsignacionPuestoDto,
    usuarioAuditoria: string
  ) {
    await this.validarRolPorUnidad(
      asignacionPuesto.idPuesto,
      asignacionPuesto.idRol
    )
    const op = async (transaccion: EntityManager) => {
      const asignacionPuestoExistente =
        await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorIdUsuario(
          asignacionPuesto.idUsuario
        )

      if (asignacionPuestoExistente) {
        const tieneAsignacionPuestoInactivo =
          await this.asignacionPuestoRepository.verificarAsignacionPuestoInactivo(
            asignacionPuesto.idUsuario
          )
        if (tieneAsignacionPuestoInactivo) {
          await this.asignacionPuestoRepository.removerAsignacionPuesto(
            tieneAsignacionPuestoInactivo.id,
            usuarioAuditoria
          )
        } else
          throw new PreconditionFailedException(
            'El usuario ya tiene asignado un puesto.'
          )
      }

      const asignacionPuestoEventualExistente =
        await this.asignacionPuestoEventualRepository.buscarPorIdUsuario(
          asignacionPuesto.idUsuario
        )

      if (asignacionPuestoEventualExistente) {
        throw new PreconditionFailedException(
          'El usuario ya tiene asignado un puesto eventual.'
        )
      }
      const asignacionPuestoNroItem =
        await this.asignacionPuestoRepository.buscarAsignacionPuestoPorNroItem(
          asignacionPuesto.nroItem
        )

      if (asignacionPuestoNroItem) {
        throw new PreconditionFailedException(
          'El número de item ya se encuentra asignado.'
        )
      }

      // crear rol de INMEDIATO SUPERIO,SUPERIOR GERARQUICO,DIRECTOR si corresponde el puesto
      const usuarioRol = await this.crearOInactivarUsarioRolDependiendoElPuesto(
        asignacionPuesto.idRol,
        asignacionPuesto.idUsuario,
        usuarioAuditoria,
        false,
        transaccion
      )

      return await this.asignacionPuestoRepository.crearActualizarAsignacionPuesto(
        {
          ...asignacionPuesto,
          asignacion: TiposAdicionalesAsignacionPuesto.TITULAR,
          idUsuarioRol: usuarioRol.idUsuarioRol
            ? usuarioRol.idUsuarioRol
            : undefined,
          usuarioCreacion: usuarioAuditoria,
          fechaInicio: new Date(), /// si se asigna un pueso se le agregea la fecha que inicio o se registro
        },
        transaccion
      )
    }
    return await this.asignacionPuestoRepository.runTransaction(op)
  }

  async editarAsignacionPuesto(
    id: string,
    asignacionPuestoDto: ActualizarAsignacionPuestoDto,
    usuarioActualizacion: string
  ) {
    const asignacionPuestoRegistrada =
      await this.asignacionPuestoRepository.obtenerAsignacionPorId(
        id,
        AsignacionPuestoEstado.ACTIVE
      )

    if (!asignacionPuestoRegistrada) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_ASIGNACION)
    }

    await this.validarRolPorUnidad(
      asignacionPuestoRegistrada.idPuesto,
      asignacionPuestoDto.idRol
    )

    const asignacionPuestoNroItem =
      await this.asignacionPuestoRepository.buscarAsignacionPuestoPorNroItem(
        asignacionPuestoDto.nroItem
      )

    if (asignacionPuestoNroItem && id !== asignacionPuestoNroItem.id) {
      throw new PreconditionFailedException(
        'El número de item ya se encuentra asignado.'
      )
    }

    let idUsuarioRol: string | null = null
    const usuarioRol = await this.crearOInactivarUsarioRolDependiendoElPuesto(
      asignacionPuestoDto.idRol,
      asignacionPuestoRegistrada.idUsuario,
      usuarioActualizacion,
      false
    )
    if (usuarioRol) idUsuarioRol = usuarioRol.idUsuarioRol

    const asignacionPuesto: Partial<AsignacionPuesto> = {
      id,
      nroItem: asignacionPuestoDto.nroItem,
      idUsuarioRol: idUsuarioRol,
      usuarioModificacion: usuarioActualizacion,
    }
    return await this.asignacionPuestoRepository.crearActualizarAsignacionPuesto(
      asignacionPuesto
    )
  }

  validacionAsignacion(asignacionPuesto: AsignacionPuesto) {
    if (
      asignacionPuesto &&
      asignacionPuesto.asignacion ===
        TiposAdicionalesAsignacionPuesto.INTERINATO
    ) {
      throw new PreconditionFailedException(
        Messages.EXISTING_ASIGNACION_INTERINATO
      )
    }
    if (
      asignacionPuesto &&
      asignacionPuesto.asignacion === TiposAdicionalesAsignacionPuesto.COMISION
    ) {
      throw new PreconditionFailedException(
        Messages.EXISTING_ASIGNACION_COMISION
      )
    }
  }

  async asignarPuestoParaInterinato(
    asignacionPuesto: CrearActualizarAsignacionPuestoInterinatoDto,
    usuarioAuditoria: string
  ) {
    this.validarFechaFin(asignacionPuesto.fechaFin)
    const op = async (transaction: EntityManager) => {
      const asignacionPuestoExistente =
        await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorIdUsuario(
          asignacionPuesto.idUsuario
        )

      if (!asignacionPuestoExistente) {
        throw new PreconditionFailedException(Messages.NOT_FOUND_ASIGNACION)
      }

      this.validacionAsignacion(asignacionPuestoExistente)

      // Asignar asignacion puesto con interinato (a la asignacion )
      if (asignacionPuesto.idAsignacionPuesto) {
        const asignacionPuestoOriginal =
          await this.asignacionPuestoRepository.obtenerAsignacionPorId(
            asignacionPuesto.idAsignacionPuesto,
            AsignacionPuestoEstado.ACTIVE,
            transaction
          )

        asignacionPuesto.idRol = asignacionPuestoOriginal
          ? asignacionPuestoOriginal.usuarioRol?.rol?.id
          : undefined
        await this.asignarConInterinato(
          asignacionPuesto.idAsignacionPuesto,
          usuarioAuditoria,
          transaction
        )
      } else {
        await this.validarRolPorUnidad(
          asignacionPuesto.idPuesto,
          asignacionPuesto.idRol
        )
      }

      // Crear rol de INMEDIATO SUPERIO,SUPERIOR GERARQUICO,DIRECTOR si corresponde el puesto
      const usuarioRol = await this.crearOInactivarUsarioRolDependiendoElPuesto(
        asignacionPuesto.idRol,
        asignacionPuesto.idUsuario,
        usuarioAuditoria,
        false,
        transaction
      )

      const asignacionPuestoInterino: Partial<AsignacionPuesto> = {
        idPuesto: asignacionPuesto.idPuesto,
        idUsuario: asignacionPuesto.idUsuario,
        tipoAsignacion: TiposAsignacionPuesto.ITEM,
        asignacion: TiposAdicionalesAsignacionPuesto.INTERINATO,
        fechaInicio: asignacionPuesto.fechaInicio,
        fechaFin: asignacionPuesto.fechaFin,
        nroItem: asignacionPuestoExistente.nroItem,
        idAsignacionOriginal: asignacionPuesto.idAsignacionPuesto,
        idUsuarioRol: usuarioRol.idUsuarioRol,
        usuarioCreacion: usuarioAuditoria,
      }

      return await this.asignacionPuestoRepository.crearActualizarAsignacionPuesto(
        asignacionPuestoInterino,
        transaction
      )
    }
    return await this.asignacionPuestoRepository.runTransaction(op)
  }

  async asignarPuestoParaComision(
    asignacionPuesto: CrearActualizarAsignacionPuestoComisionDto,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const asignacionPuestoExistente =
        await this.asignacionPuestoRepository.obtenerAsignacionPorId(
          asignacionPuesto.idAsignacionPuesto,
          AsignacionPuestoEstado.ACTIVE
        )

      if (!asignacionPuestoExistente) {
        throw new PreconditionFailedException(Messages.NOT_FOUND_ASIGNACION)
      }
      this.validacionAsignacion(asignacionPuestoExistente)

      // Al asignar con comision se inactiva la asignacion original.
      await this.asignacionPuestoRepository.cambiarEstadoAsignacionPuesto(
        asignacionPuesto.idAsignacionPuesto,
        usuarioAuditoria,
        AsignacionPuestoEstado.INACTIVE,
        null,
        null,
        transaction
      )

      const asignacionPuestoComision: Partial<AsignacionPuesto> = {
        idPuesto: asignacionPuestoExistente.idPuesto,
        idUsuario: asignacionPuestoExistente.idUsuario,
        idUnidadComision: asignacionPuesto.idUnidadOrganizacional,
        tipoAsignacion: TiposAsignacionPuesto.ITEM,
        asignacion: TiposAdicionalesAsignacionPuesto.COMISION,
        fechaInicio: asignacionPuesto.fechaInicio,
        fechaFin: asignacionPuesto.fechaFin,
        nroItem: asignacionPuestoExistente.nroItem,
        idAsignacionOriginal: asignacionPuestoExistente.id,
        usuarioCreacion: usuarioAuditoria,
      }
      return await this.asignacionPuestoRepository.crearActualizarAsignacionPuesto(
        asignacionPuestoComision,
        transaction
      )
    }
    return await this.asignacionPuestoRepository.runTransaction(op)
  }

  async editarAsignacionInterinatoComision(
    id: string,
    asignacionPuestoDto: ActualizarInterinatoComisionDto,
    usuarioActualizacion: string
  ) {
    this.validarFechaFin(asignacionPuestoDto.fechaFin)
    const asignacionPuestoRegistrada =
      await this.asignacionPuestoRepository.obtenerAsignacionPorId(
        id,
        AsignacionPuestoEstado.ACTIVE
      )

    if (!asignacionPuestoRegistrada) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_ASIGNACION)
    }

    const asignacionPuesto: Partial<AsignacionPuesto> = {
      id,
      fechaInicio: asignacionPuestoDto.fechaInicio,
      fechaFin: asignacionPuestoDto.fechaFin,
      usuarioModificacion: usuarioActualizacion,
    }
    return await this.asignacionPuestoRepository.crearActualizarAsignacionPuesto(
      asignacionPuesto
    )
  }

  validarFechaFin(fecha: Date) {
    const fechaActual = DateService.obtenerFechaActualYYYYMMDD()
    const fechaFinal = DateService.formatearFechaYYYYMMDD(fecha)
    if (DateService.fechaMenorA(fechaFinal, fechaActual)) {
      throw new PreconditionFailedException(
        `La fecha fin de la asignación no puede ser anterior a la fecha actual.`
      )
    }
  }

  async validarRolPorUnidad(idPuesto: string, idRol: string | undefined) {
    const puesto = await this.puestoRepository.buscarPorIdPuesto(idPuesto)
    if (!puesto) {
      throw new PreconditionFailedException('No existe el puesto seleccionado.')
    }
    // Se obtienen todas las personas con el puesto en la unidad
    if (idRol) {
      const asignacionPuestoConMismoRol: AsignacionPuesto | null =
        await this.asignacionPuestoRepository.obtenerAsignacionPorUnidad(
          puesto.idUnidadOrganizacional,
          idRol
        )
      if (asignacionPuestoConMismoRol)
        throw new PreconditionFailedException(
          `El usuario ${asignacionPuestoConMismoRol.usuario?.persona.nombres} ya tiene asignado el mismo rol.`
        )
    }
  }

  async removerAsignacionPuesto(id: string, usuarioActualizacion: string) {
    return await this.asignacionPuestoRepository.removerAsignacionPuesto(
      id,
      usuarioActualizacion
    )
  }

  async activarAsignacionPuestoTitular(
    idInterinato: string,
    asignacion: string,
    usuarioActualizacion: string,
    transaction?: EntityManager
  ) {
    const estado =
      asignacion === TiposAdicionalesAsignacionPuesto.INTERINATO
        ? AsignacionPuestoEstado.AUSENTE
        : AsignacionPuestoEstado.INACTIVE
    const asignacionConInterinato =
      await this.asignacionPuestoRepository.obtenerAsignacionPorId(
        idInterinato,
        estado,
        transaction
      )
    if (asignacionConInterinato)
      await this.asignacionPuestoRepository.cambiarEstadoAsignacionPuesto(
        asignacionConInterinato.id,
        usuarioActualizacion,
        AsignacionPuestoEstado.ACTIVE,
        null,
        null,
        transaction
      )
  }

  async inactivarAsignacionPuestoInterino(
    idAsignacionPuesto: string,
    usuarioActualizacion: string
  ) {
    const op = async (transaction: EntityManager) => {
      await this.inactivarPuesto(
        idAsignacionPuesto,
        usuarioActualizacion,
        transaction
      )
    }
    return await this.asignacionPuestoRepository.runTransaction(op)
  }

  async inactivarPuesto(
    idAsignacionPuesto: string,
    usuarioActualizacion: string,
    transaction?: EntityManager
  ) {
    const asignacionPuesto =
      await this.asignacionPuestoRepository.obtenerAsignacionPorId(
        idAsignacionPuesto,
        AsignacionPuestoEstado.ACTIVE,
        transaction
      )
    if (!asignacionPuesto) {
      throw new PreconditionFailedException(
        'No existe la asignacion de puesto.'
      )
    }

    if (asignacionPuesto.idAsignacionOriginal) {
      await this.activarAsignacionPuestoTitular(
        asignacionPuesto.idAsignacionOriginal,
        asignacionPuesto.asignacion,
        usuarioActualizacion,
        transaction
      )
    }
    // Inactivamos el rol de INMEDIATO SUPERIO,SUPERIOR GERARQUICO,DIRECTOR si corresponde el puesto
    const puesto = await this.puestoRepository.buscarPorIdPuesto(
      asignacionPuesto.idPuesto,
      transaction
    )
    if (!puesto) {
      throw new PreconditionFailedException('No existe el puesto.')
    }
    if (asignacionPuesto.idUsuarioRol) {
      const rol = await this.usuarioRolRepository.buscarPorId(
        asignacionPuesto.idUsuarioRol,
        transaction
      )
      if (rol && rol.idRol) {
        await this.crearOInactivarUsarioRolDependiendoElPuesto(
          String(rol.idRol),
          asignacionPuesto.idUsuario,
          usuarioActualizacion,
          true,
          transaction
        )
      }
    }

    return await this.asignacionPuestoRepository.cambiarEstadoAsignacionPuesto(
      idAsignacionPuesto,
      usuarioActualizacion,
      AsignacionPuestoEstado.INACTIVE,
      null,
      new Date(),
      transaction
    )
  }

  async asignarConInterinato(
    id: string,
    usuarioActualizacion: string,
    transaccion?: EntityManager
  ) {
    return await this.asignacionPuestoRepository.cambiarEstadoAsignacionPuesto(
      id,
      usuarioActualizacion,
      AsignacionPuestoEstado.AUSENTE,
      null,
      null,
      transaccion
    )
  }

  async obtenerPuestoEventual(
    idUsuario: string,
    transaccion?: EntityManager
  ): Promise<Partial<AsignacionPuestoEventualDto> | null> {
    const asignacionEventual =
      await this.asignacionPuestoRepository.obtenerPuestoEventualUnidadOrganizacionalPorUsuario(
        idUsuario,
        transaccion
      )
    if (asignacionEventual) {
      return {
        tipoAsignacion: asignacionEventual.puestoEventual.tipoPuesto,
        usuario: asignacionEventual.usuario,
        puesto: asignacionEventual.puestoEventual,
        idUnidadComision: null,
        idUsuarioRol: String(asignacionEventual.usuario.usuarioRol[0].id),
      }
    }
    return null
  }

  async obtenerPuestoItemPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ): Promise<Partial<AsignacionPuesto> | null> {
    const asignacionPuesto =
      await this.asignacionPuestoRepository.obtenerPuestoItemPorUsuario(
        idUsuario,
        transaccion
      )
    if (asignacionPuesto) {
      return {
        tipoAsignacion: asignacionPuesto.tipoAsignacion,
        usuario: asignacionPuesto.usuario,
        puesto: asignacionPuesto.puesto,
        idUnidadComision: asignacionPuesto.idUnidadComision,
        idUsuarioRol: asignacionPuesto.idUsuarioRol,
      }
    }
    return null
  }

  async obtenerPuestoItemOEventualPorUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const asignacionPuestoEventual = await this.obtenerPuestoEventual(
      idUsuario,
      transaccion
    )
    if (asignacionPuestoEventual) return asignacionPuestoEventual
    const asignacionPuestoItem = await this.obtenerPuestoItemPorUsuario(
      idUsuario,
      transaccion
    )
    return asignacionPuestoItem
  }

  async obtenerDestinatariosPara() {
    return this.asignacionPuestoRepository.listarPermisoEpecialPara()
  }

  //TODO: SANTOS ANALIZAR ESTO
  async obtenerDeViaPara(idUsuario: string) {
    let de: AsignacionPuesto[] = []
    const usuario = await this.obtenerPuestoItemOEventualPorUsuario(idUsuario)
    if (!usuario || !usuario.usuario)
      throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
    const idsUsuarioRol = usuario.usuario.usuarioRol.map((usuarioRol) => {
      return String(usuarioRol.id)
    })
    de =
      await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorUsuarioRol(
        idsUsuarioRol
      )
    if (!de.length) {
      de =
        await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorUsuariosYRoles(
          [idUsuario],
          idsUsuarioRol
        )
    }
    const nuevoDe = {
      ...usuario,
      idUsuarioRol:
        de[0]?.idUsuarioRol ?? String(de[0]?.usuario?.usuarioRol[0]?.id),
    }

    const esDirector = usuario.usuario.usuarioRol.find((usuarioRol) => {
      return usuarioRol.rol.rol === RolEnum.DIRECTOR
    })

    if (esDirector) {
      // En caso de Director se deriva a la unidad organizacional definida como RRHH en el sistema Wara
      let para: AsignacionPuesto[] = []
      const unidadOrganizacional =
        await this.unidadesOrganizacionalesService.obtenerUnidadOrganizacionalDeRecursosHumanos()

      if (!unidadOrganizacional)
        throw new PreconditionFailedException(
          'No hay una unidad organizacional definida como Recursos Humanos en el sistema Wara.'
        )

      const unidadOrganizacionalAsignadaDirectorInterino =
        await this.asignacionPuestoRepository.obtenerAsignacionPuestoSuperiorJerarquicoRRHHPorIdUsuario(
          idUsuario
        )

      if (unidadOrganizacionalAsignadaDirectorInterino) {
        para =
          await this.asignacionPuestoRepository.obtenerAsignacionPuestoUnidadOrganizacionalParaSuperiorJerarquicoRRHH(
            [3],
            unidadOrganizacional.id
          )
      } else {
        // El PARA puede ser SUPERIOR_JERARQUICO o INMEDIATO_SUPERIOR
        para = await this.obtenerViaPara(idUsuario, unidadOrganizacional.id, [
          RolEnum.SUPERIOR_JERARQUICO,
          RolEnum.INMEDIATO_SUPERIOR,
        ])
      }

      if (para.length === 0) {
        throw new PreconditionFailedException(
          'El funcionario asignado al puesto no tiene asignado el rol correspondiente.'
        )
      }
      return {
        de: nuevoDe,
        via: [],
        para: para,
      }
    }

    if (!usuario.puesto || !usuario.usuario) {
      throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
    }

    let idUnidadOrganizacional = usuario?.puesto?.unidadOrganizacional.id
    if (usuario.idUnidadComision)
      idUnidadOrganizacional = usuario?.idUnidadComision
    const { via, para } = await this.obtenerFlujoDeViaPara(
      idUsuario,
      idUnidadOrganizacional
    )

    return {
      de: nuevoDe,
      via: via,
      para: para,
    }
  }

  /**
   * @param idUsuario
   * @param idUnidadOrganizacional
   * @param rol
   * @returns
   */
  async obtenerViaPara(
    idUsuario: string,
    idUnidadOrganizacional: string | null,
    roles: string[]
  ) {
    if (!idUnidadOrganizacional) return []

    // Se obtienen todas las personas con puestos en la unidad
    return await this.asignacionPuestoRepository.obtenerAsignacionPuestoUnidadOrganizacional(
      idUsuario,
      idUnidadOrganizacional,
      roles
    )
  }

  async obtenerFlujoDeViaPara(
    idUsuario: string,
    idUnidadOrganizacional: string
  ) {
    const rolesVia = [RolEnum.INMEDIATO_SUPERIOR]
    const rolesPara = [RolEnum.SUPERIOR_JERARQUICO, RolEnum.DIRECTOR]
    let para: AsignacionPuesto[] = []
    let via: AsignacionPuesto[] = []
    let idUnidad: string | null = null
    idUnidad = idUnidadOrganizacional
    const idUnidadOriginal = idUnidadOrganizacional
    while (!para.length && idUnidad) {
      para = await this.obtenerViaPara(idUsuario, idUnidad, rolesPara)
      if (!para.length) {
        const unidadPadre =
          await this.unidadesOrganizacionalesService.obtenerUnidadPadre(
            idUnidad
          )
        if (unidadPadre) {
          idUnidad = unidadPadre.idOrganismoPadre
        }
      }
    }

    if (para.length === 0) {
      throw new PreconditionFailedException(
        'Su superior jerárquico no tiene asignado el rol o puesto correspondiente.'
      )
    }
    if (idUnidad !== idUnidadOriginal)
      via = await this.obtenerViaPara(
        idUsuario,
        idUnidadOrganizacional,
        rolesVia
      )

    return this.filtrarViaParaSiSonIguales(via, para)
  }

  filtrarViaParaSiSonIguales(
    vias: AsignacionPuesto[],
    paras: AsignacionPuesto[]
  ) {
    const newVias: AsignacionPuesto[] = []
    for (const via of vias) {
      const existeElViaEnElPara = paras.find(
        (para) => para.usuarioRol.usuario.id === via.usuarioRol.usuario.id
      )
      if (!existeElViaEnElPara) {
        newVias.push(via)
      }
    }
    return {
      via: newVias,
      para: paras,
    }
  }

  esSuperiorJerarquicoOInmediatoSuperior(
    roles: any[],
    rolSuperiorJerarquicoOInmediatoSuperior: RolEnum
  ): boolean {
    for (const rol of roles) {
      if (rol.rol.rol === rolSuperiorJerarquicoOInmediatoSuperior) {
        return true
      }
    }
    return false
  }

  obtenerUsuariosPorRol(
    asignacionesPuestos: Record<string, any>,
    roles: string[]
  ) {
    const idsUsuariosPorRol: string[] = asignacionesPuestos.map(
      (asignacionPuesto) => {
        for (const usuarioRol of asignacionPuesto.usuario.usuarioRol) {
          if (roles.includes(usuarioRol.rol.rol)) {
            return String(asignacionPuesto.usuario.id)
          }
        }
        return ''
      }
    )
    return TextService.removerCadenasVaciasEnArray(idsUsuariosPorRol)
  }

  async obtenerTipoAsignacionFuncionarioPorUsuario(idUsuario: string) {
    return await this.obtenerPuestoItemOEventualPorUsuario(idUsuario)
  }

  async obtenerInterinosComisionesActivos(
    fechaActual: string,
    tiposPuesto: string[],
    transaction?: EntityManager
  ) {
    return this.asignacionPuestoRepository.obtenerInterinosComisionesActivos(
      fechaActual,
      tiposPuesto,
      transaction
    )
  }

  async crearOInactivarUsarioRolDependiendoElPuesto(
    idRol: string | undefined,
    idUsuario: string,
    usuarioAuditoria: string,
    inactivar: boolean,
    transaction?: EntityManager
  ) {
    let rol: Rol | null = null
    if (!idRol) {
      rol = await this.rolRepository.buscarPorNombreRol(RolEnum.USUARIO)
    } else {
      rol = await this.rolRepository.buscarPorId(idRol)
    }

    if (!rol) {
      throw new PreconditionFailedException('No existe el Rol con ese id.')
    }
    const usuarioRolRespuesta: {
      idUsuarioRol: string | null
      rol: string | null
    } = {
      idUsuarioRol: null,
      rol: null,
    }

    let tieneElRol =
      await this.usuarioRolRepository.obtenerArrayUsuarioRolPorRolYIdUsuario(
        idUsuario,
        rol.rol as RolEnum
      )
    if (rol.rol !== RolEnum.USUARIO) {
      if (tieneElRol.length > 0) {
        tieneElRol.map(async (usuarioRol, index) => {
          await this.activarInactivarUsuarioRolPorId(
            String(usuarioRol.id),
            index === 0 ? inactivar : true,
            transaction
          )
        })
      } else {
        tieneElRol = [
          await this.usuarioRolRepository.crearUsuarioRol(
            idUsuario,
            rol.id,
            usuarioAuditoria,
            transaction
          ),
        ]
      }
    }
    usuarioRolRespuesta.idUsuarioRol = tieneElRol[0]?.id
      ? String(tieneElRol[0].id)
      : null
    usuarioRolRespuesta.rol = tieneElRol[0]?.id ? rol.rol : null
    return usuarioRolRespuesta
  }

  async activarInactivarUsuarioRolPorId(
    idUsuarioRol: string,
    inactivar: boolean,
    transaccion?: EntityManager
  ) {
    if (inactivar) {
      await this.usuarioRolRepository.inactivarIdUsuarioRol(
        idUsuarioRol,
        transaccion
      )
    } else {
      await this.usuarioRolRepository.activarIdUsuarioRol(
        idUsuarioRol,
        transaccion
      )
    }
  }

  //historico
  async listarAsignacionesPuestoDeUnPuesto(
    idPuesto: string,
    tiposAsignacionAdicional: TiposAdicionalesAsignacionPuesto[]
  ) {
    if (tiposAsignacionAdicional?.length === 0 || !tiposAsignacionAdicional) {
      throw new PreconditionFailedException(
        'Es necesario los tipos de asignación de puestos.'
      )
    }
    return await this.asignacionPuestoRepository.obtenerHistoricoAsignacionPuestoDeUnPuesto(
      idPuesto,
      tiposAsignacionAdicional
    )
  }

  async obtenerAsignacionPuestoPorIDyRol(
    idAsigancionPuesto: string,
    roles: RolEnum[],
    transaccion?: EntityManager
  ) {
    return await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorIDyRol(
      idAsigancionPuesto,
      roles,
      transaccion
    )
  }

  async obtenerPuestoDeRecursosHumanos(
    idUsuario: number,
    transaccion?: EntityManager
  ) {
    return await this.puestoRepository.obtenerPuestoDeRecursosHumanos(
      idUsuario,
      transaccion
    )
  }

  async obtenerInterinatosDePuestoDirector(
    idPuesto: string,
    tiposPuesto: string[],
    transaction?: EntityManager
  ) {
    return this.asignacionPuestoRepository.obtenerInterinatosDePuestoDirector(
      idPuesto,
      tiposPuesto,
      transaction
    )
  }

  async obtenerIdPuestoPorNombre(
    nombrePuesto: string,
    transaction?: EntityManager
  ) {
    return this.puestoRepository.obtenerIdPuestoPorNombre(
      nombrePuesto,
      transaction
    )
  }
}
