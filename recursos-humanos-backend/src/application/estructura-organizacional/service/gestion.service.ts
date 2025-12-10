import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { GestionRepository } from '../repository/gestion.repository'
import {
  OrganigramaVigente,
  WaraService,
} from '../../../core/external-services/wara/wara.service'
import { EntityManager } from 'typeorm'
import { EscalaSalarialRepository } from '../repository/escala-salarial.repository'
import { RegionalRepository } from '../repository/regional.repository'
import { EscalaSalarial, UnidadOrganizacional } from '../entity'
import { UnidadOrganizacionalRepository } from '../repository/unidad-organizacional.repository'
import { PuestoRepository } from '../repository/puesto.repository'
import { FiltroGestionDto } from '../dto/filtro-gestion.dto'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { NivelRepository } from '../repository/nivel.repository'
import { EscalaSalarialSincroDto } from '../dto/escala-salarial.dto'
import { DateService } from '../../../common/lib/date.service'
import { UnidadOrganizacionalSincronizadaDto } from '../dto/unidad-organizacional.dto'
import { PuestoSincronizadoDto } from '../dto/puesto.dto'
import { NivelSincronizadoDto } from '../dto/nivel.dto'
import { RegionalSincronizadoDto } from '../dto/regional.dto'
import { AsignacionPuestoRepository } from '../repository/asignacion-puesto.repository'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'

export type gestionItem = {
  gestion_periodo: string
}

export type Sincronizar = {
  idWara: string
  idCapibara: string
}

export type listaGestionesResponseType = {
  periodo: string
  versiones: {
    id: string
    version: number
    estado: string
  }[]
}

@Injectable()
export class GestionService extends BaseService {
  private static DEFAULT_VERSION = 1
  constructor(
    private gestionRepositorio: GestionRepository,
    private waraServicio: WaraService,
    @Inject(EscalaSalarialRepository)
    private escalaSalarialRepositorio: EscalaSalarialRepository,
    @Inject(RegionalRepository)
    private regionalRepositorio: RegionalRepository,
    @Inject(UnidadOrganizacionalRepository)
    private unidadOrganizacionalRepositorio: UnidadOrganizacionalRepository,
    @Inject(PuestoRepository)
    private puestoRepositorio: PuestoRepository,
    @Inject(AsignacionPuestoRepository)
    private asignacionPuestoRepositorio: AsignacionPuestoRepository,
    @Inject(NivelRepository)
    private nivelRepositorio: NivelRepository,
    @Inject(UsuarioRolRepository)
    private usuarioRolRepository: UsuarioRolRepository
  ) {
    super()
  }

  async listar(
    paginacionQueryDto: FiltroGestionDto
  ): Promise<[listaGestionesResponseType[], number]> {
    const gestionesLista = await this.gestionRepositorio.listar(
      paginacionQueryDto
    )

    const { total } = await this.gestionRepositorio.totalPeriodos()

    const response = await Promise.all(
      gestionesLista.map(async (gestion: gestionItem) => {
        return {
          periodo: gestion.gestion_periodo,
          versiones: await this.gestionRepositorio.obtenerVersionPorPeriodo(
            gestion.gestion_periodo
          ),
        } as listaGestionesResponseType
      })
    )
    const respuesta: [listaGestionesResponseType[], number] = [response, total]

    return respuesta
  }

  async listarEscalasSalarialPorGestion(
    paginacionQueryDto: PaginacionQueryDto,
    idGestion: string
  ) {
    try {
      return await this.escalaSalarialRepositorio.listarPorGestion(
        idGestion,
        paginacionQueryDto
      )
    } catch (error) {
      throw new Error(error)
    }
  }

  async obtenerGestionPorId(id: string) {
    return this.gestionRepositorio.obtenerPorId(id)
  }
  async obtenerVersionGestion() {
    const gestionEntrante = await this.waraServicio.obtenerVersionGestion()
    const gestionActual = await this.gestionRepositorio.obtenerGestionActiva()
    if (!gestionEntrante) {
      throw new Error('No se pudo obtener la información del organigrama')
    }
    if (
      gestionActual &&
      gestionActual.periodo === gestionEntrante.periodo &&
      gestionActual.version === gestionEntrante.version
    ) {
      return { mensaje: 'Se actualizará el organigrama actual', data: true }
    } else {
      return {
        mensaje: 'Se encontro una nueva version del organigrama',
        data: false,
      }
    }
  }

  async sincronizarGestion(usuarioAuditoria: string) {
    const op = async (transaction: EntityManager) => {
      const gestionActiva = await this.gestionRepositorio.obtenerGestionActiva()
      const organigrama = await this.waraServicio.obtenerOrganigramaVigente()

      const {
        gestion,
        escalaSalarial,
        regionales,
        unidadesOrganizacionales,
        niveles,
        puestos,
      } = organigrama

      if (
        !gestion ||
        !escalaSalarial ||
        !regionales ||
        !unidadesOrganizacionales ||
        !niveles ||
        !puestos
      ) {
        throw new PreconditionFailedException(
          'No se pudo obtener la información del organigrama'
        )
      }
      if (
        gestionActiva &&
        gestionActiva.periodo === gestion.periodo &&
        gestionActiva.version === gestion.version
      ) {
        await this.sincronizarOrganigramaVigente(
          gestionActiva.id,
          organigrama,
          usuarioAuditoria,
          transaction
        )
      } else {
        const posibleGestionInactiva =
          await this.gestionRepositorio.obtenerGestionPorVersion(
            gestion.version,
            gestion.periodo
          )
        if (posibleGestionInactiva) {
          this.logger.info(
            'se encontro una version de esta gestion inactiva se procede a actualizar...'
          )
          await this.gestionRepositorio.inactivarGestionesAnteriores(
            posibleGestionInactiva.id,
            usuarioAuditoria,
            transaction
          )
          await this.gestionRepositorio.activarGestion(
            posibleGestionInactiva.id,
            usuarioAuditoria,
            transaction
          )
          await this.sincronizarOrganigramaVigente(
            posibleGestionInactiva.id,
            organigrama,
            usuarioAuditoria,
            transaction
          )
        } else {
          await this.generarNuevaVersionOrganigrama(
            organigrama,
            usuarioAuditoria,
            transaction
          )
        }
      }
    }
    return this.gestionRepositorio.runTransaction(op)
  }
  async generarNuevaVersionOrganigrama(
    organigrama: OrganigramaVigente,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const {
      gestion,
      escalaSalarial,
      regionales,
      unidadesOrganizacionales,
      niveles,
      puestos,
    } = organigrama

    const { id: idGestionNuevo } = await this.gestionRepositorio.insertar(
      gestion,
      usuarioAuditoria,
      transaction
    )
    await this.gestionRepositorio.inactivarGestionesAnteriores(
      idGestionNuevo,
      usuarioAuditoria,
      transaction
    )

    await this.asignacionPuestoRepositorio.inactivarAsignacionesPuestoDeGestionId(
      idGestionNuevo,
      transaction
    )

    const idsNiveles = await this.nivelRepositorio.insertarNiveles(
      niveles,
      idGestionNuevo,
      usuarioAuditoria,
      transaction
    )

    const idsRegionales = await this.regionalRepositorio.insertarRegiones(
      regionales,
      idGestionNuevo,
      usuarioAuditoria,
      transaction
    )

    const idsEscalasSalariales =
      await this.escalaSalarialRepositorio.insertarEscalaSalariales(
        escalaSalarial,
        idGestionNuevo,
        usuarioAuditoria,
        transaction
      )

    const padre = unidadesOrganizacionales.find(
      (unidad) => unidad.idOrganismoPadre === null
    )
    const unidadOrganizacionalSinPadre = unidadesOrganizacionales.filter(
      (unidad) => unidad.idOrganismoPadre !== null
    )
    const idsUnidades =
      await this.unidadOrganizacionalRepositorio.insertarUnidadesOrganizacionales(
        unidadOrganizacionalSinPadre,
        idsNiveles,
        idsRegionales,
        idGestionNuevo,
        padre,
        usuarioAuditoria,
        transaction
      )

    await this.puestoRepositorio.insertarPuestos(
      puestos,
      idsUnidades,
      idsEscalasSalariales,
      usuarioAuditoria,
      transaction
    )
  }

  async sincronizarOrganigramaVigente(
    idGestion: string,
    organigrama: OrganigramaVigente,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const {
      escalaSalarial,
      regionales,
      unidadesOrganizacionales,
      niveles,
      puestos,
    } = organigrama

    const idsRegionales = await this.sincronizarRegiones(
      regionales,
      idGestion,
      usuarioAuditoria,
      transaction
    )
    const idsNiveles = await this.sincronizarNiveles(
      niveles,
      idGestion,
      usuarioAuditoria,
      transaction
    )

    const idsEscalasSalariales = await this.sincronizarEscalaSalarial(
      escalaSalarial,
      idGestion,
      usuarioAuditoria,
      transaction
    )

    const idsUnidades = await this.sincronizarUnidadesOrganizacionales(
      unidadesOrganizacionales,
      idsRegionales,
      idsNiveles,
      idGestion,
      usuarioAuditoria,
      transaction
    )
    await this.sincronizarPuestos(
      puestos,
      idsEscalasSalariales,
      idsUnidades,
      idGestion,
      usuarioAuditoria,
      transaction
    )
  }

  async sincronizarEscalaSalarial(
    escalasSalarialesEntrantes: EscalaSalarialSincroDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const escalasSalarialesActuales: EscalaSalarial[] =
      await this.escalaSalarialRepositorio.obtenerEscalasSalarialesPorGestion(
        idGestion
      )
    const idsEscalasSalariales = this.idsUnionUuidEntidades(
      escalasSalarialesEntrantes,
      escalasSalarialesActuales
    )
    for (const escalaSalarialEntrante of escalasSalarialesEntrantes) {
      escalaSalarialEntrante.idGestion = idGestion
      let indice = -1
      const escalaSalarialActual = escalasSalarialesActuales.find(
        (escalaSalarial) => {
          indice += 1
          return escalaSalarial.uuid === escalaSalarialEntrante.uuid
        }
      )
      if (escalaSalarialActual) {
        escalasSalarialesActuales.splice(indice, 1)
        await this.escalaSalarialRepositorio.actualizar(
          escalaSalarialActual.id,
          escalaSalarialEntrante,
          usuarioAuditoria,
          transaction
        )
      } else {
        const idNuevoEscalaSalarial =
          await this.escalaSalarialRepositorio.crear(
            escalaSalarialEntrante,
            usuarioAuditoria,
            transaction
          )
        idsEscalasSalariales[escalaSalarialEntrante.id] = idNuevoEscalaSalarial
      }
    }

    if (escalasSalarialesActuales.length > 0) {
      for (const escala of escalasSalarialesActuales) {
        await this.escalaSalarialRepositorio.inactivarEstado(
          escala.id,
          usuarioAuditoria,
          transaction
        )
      }
    }

    return idsEscalasSalariales
  }

  async sincronizarUnidadesOrganizacionales(
    unidadesOrganizacionalesEntrantes: UnidadOrganizacionalSincronizadaDto[],
    idsRegionales: any,
    idsNiveles: any,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const unidadesOrganizacionalesActuales: UnidadOrganizacional[] =
      await this.unidadOrganizacionalRepositorio.obtenerUnidadesOrganizacionalesPorGestion(
        idGestion
      )
    const idsUnidades = this.idsUnionUuidEntidades(
      unidadesOrganizacionalesEntrantes,
      unidadesOrganizacionalesActuales
    )

    for (const unidadOrganizacionalEntrante of unidadesOrganizacionalesEntrantes) {
      let indice = -1
      unidadOrganizacionalEntrante.idGestion = idGestion

      const unidadOrganizacionalActual = unidadesOrganizacionalesActuales.find(
        (unidadOrganizacional) => {
          indice += 1
          return unidadOrganizacional.uuid === unidadOrganizacionalEntrante.uuid
        }
      )
      if (unidadOrganizacionalActual) {
        await this.unidadOrganizacionalRepositorio.actualizar(
          unidadOrganizacionalActual.id,
          unidadOrganizacionalEntrante,
          idsRegionales,
          idsNiveles,
          idsUnidades,
          usuarioAuditoria,
          transaction
        )
        unidadesOrganizacionalesActuales.splice(indice, 1)
      } else {
        const idNuevaUnidad = await this.unidadOrganizacionalRepositorio.crear(
          unidadOrganizacionalEntrante,
          idsRegionales,
          idsNiveles,
          idsUnidades,
          usuarioAuditoria,
          transaction
        )
        idsUnidades[unidadOrganizacionalEntrante.id] = idNuevaUnidad
      }
    }

    if (unidadesOrganizacionalesActuales.length > 0) {
      for (const unidad of unidadesOrganizacionalesActuales) {
        await this.unidadOrganizacionalRepositorio.inactivarEstado(
          unidad.id,
          usuarioAuditoria,
          transaction
        )
      }
    }

    return idsUnidades
  }

  async sincronizarPuestos(
    puestosEntrantes: PuestoSincronizadoDto[],
    idsEscalasSalariales: any,
    idsUnidades: any,
    idGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const puestosActuales = await this.puestoRepositorio.obtenerPuestosActivos(
      idGestion
    )
    for (const puestoEntrante of puestosEntrantes) {
      let indice = -1
      const puestoActual = puestosActuales.find((puesto) => {
        indice += 1
        return puesto.uuid === puestoEntrante.uuid
      })
      if (puestoActual) {
        puestosActuales.splice(indice, 1)
        if (
          !DateService.sonFechasSimilares(
            puestoEntrante.fechaModificacion,
            puestoActual.fechaModificacion
          )
        ) {
          puestoEntrante.id = puestoActual.id
          await this.puestoRepositorio.actualizar(
            puestoActual.id,
            idsEscalasSalariales,
            idsUnidades,
            puestoEntrante,
            usuarioAuditoria,
            transaction
          )
        }
      } else {
        await this.puestoRepositorio.crear(
          puestoEntrante,
          idsEscalasSalariales,
          idsUnidades,
          usuarioAuditoria,
          transaction
        )
      }
    }

    if (puestosActuales.length > 0) {
      for (const puesto of puestosActuales) {
        await this.puestoRepositorio.inactivarEstado(
          puesto.id,
          usuarioAuditoria,
          transaction
        )

        await this.inactivarAsignacionesPuestoYRolesSuperiores(
          puesto.id,
          usuarioAuditoria,
          transaction
        )
      }
    }
  }

  async sincronizarNiveles(
    nivelesEntrantes: NivelSincronizadoDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const nivelesActuales =
      await this.nivelRepositorio.obtenerNivelesPorGestion(idGestion)
    const idsNiveles = this.idsUnionUuidEntidades(
      nivelesEntrantes,
      nivelesActuales
    )
    for (const nivelEntrante of nivelesEntrantes) {
      let indice = -1
      nivelEntrante.idGestion = idGestion

      const nivelActual = nivelesActuales.find((nivel) => {
        indice += 1
        return nivel.uuid === nivelEntrante.uuid
      })
      if (nivelActual) {
        nivelesActuales.splice(indice, 1)
        if (
          !DateService.sonFechasSimilares(
            nivelEntrante.fechaModificacion,
            nivelActual.fechaModificacion
          )
        ) {
          await this.nivelRepositorio.actualizar(
            nivelActual.id,
            nivelEntrante,
            usuarioAuditoria,
            transaction
          )
        }
      } else {
        const idNivel = await this.nivelRepositorio.crear(
          nivelEntrante,
          usuarioAuditoria,
          transaction
        )
        idsNiveles[nivelEntrante.id] = idNivel
      }
    }

    if (nivelesActuales.length > 0) {
      for (const nivel of nivelesActuales) {
        await this.nivelRepositorio.inactivarEstado(
          nivel.id,
          usuarioAuditoria,
          transaction
        )
      }
    }
    return idsNiveles
  }

  async sincronizarRegiones(
    regionesEntrantes: RegionalSincronizadoDto[],
    idGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const regionesActuales =
      await this.regionalRepositorio.obtenerRegionesPorGestion(idGestion)

    const idsRegionales = this.idsUnionUuidEntidades(
      regionesEntrantes,
      regionesActuales
    )
    for (const nivelEntrante of regionesEntrantes) {
      let indice = -1
      nivelEntrante.idGestion = idGestion
      const regionActual = regionesActuales.find((region) => {
        indice += 1
        return region.uuid === nivelEntrante.uuid
      })
      if (regionActual) {
        idsRegionales[nivelEntrante.id] = regionActual.id
        regionesActuales.splice(indice, 1)
        await this.regionalRepositorio.actualizar(
          regionActual.id,
          nivelEntrante,
          usuarioAuditoria,
          transaction
        )
      } else {
        const idNuevo = await this.regionalRepositorio.crear(
          nivelEntrante,
          usuarioAuditoria,
          transaction
        )
        idsRegionales[nivelEntrante.id] = idNuevo
      }
    }
    if (regionesActuales.length > 0) {
      regionesActuales.forEach(async (regional) => {
        await this.regionalRepositorio.inactivarEstado(
          regional.id,
          usuarioAuditoria,
          transaction
        )
      })
    }
    return idsRegionales
  }

  idsUnionUuidEntidades(entidadesEntrantes: any[], entidadesActuales: any[]) {
    const idsEntidad = {}
    for (const entidadEntrante of entidadesEntrantes) {
      const entidadBuscada = entidadesActuales.find(
        (e) => e.uuid === entidadEntrante.uuid
      )
      if (entidadBuscada) {
        idsEntidad[entidadEntrante.id] = entidadBuscada.id
      }
    }
    return idsEntidad
  }

  async inactivarAsignacionesPuestoYRolesSuperiores(
    idPuesto: string,
    usuarioAuditoria: string,
    transaccion: EntityManager
  ) {
    const asignacionesPuestos =
      await this.asignacionPuestoRepositorio.obtenerAsignacionetoPuestoYUsuarioRolPorIdPuesto(
        idPuesto,
        transaccion
      )
    const IdsUsuarioRolADesactivar: string[] = []
    const rolesADesactivar = [
      RolEnum.INMEDIATO_SUPERIOR,
      RolEnum.SUPERIOR_JERARQUICO,
      RolEnum.DIRECTOR,
    ]
    for (const asignacionPuesto of asignacionesPuestos) {
      if (
        rolesADesactivar.includes(
          asignacionPuesto?.usuarioRol?.rol?.rol as RolEnum
        )
      ) {
        IdsUsuarioRolADesactivar.push(asignacionPuesto.id)
      }
    }
    if (IdsUsuarioRolADesactivar.length > 0) {
      await this.usuarioRolRepository.inactivarUsuariosRolPorIds(
        IdsUsuarioRolADesactivar,
        usuarioAuditoria,
        transaccion
      )
    }
    await this.asignacionPuestoRepositorio.inactivarAsignacionPuestos(
      idPuesto,
      usuarioAuditoria,
      transaccion
    )
  }

  async listarGestionVersion() {
    return await this.gestionRepositorio.listarGestionesVersion()
  }
}
