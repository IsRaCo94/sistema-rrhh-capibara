import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from 'src/common/base'
import { Messages } from 'src/common/constants/response-messages'
import { EntityManager } from 'typeorm'
import { EntidadRepository } from '../../entidades/repository'
import { EscalaSalarialRepository } from '../../escala-salarial/repository'
import { UnidadOrganizacionalRepository } from '../../unidad-organizacional/repository'
import { GestionEstado } from '../constant'
import { ClonarGestionDto, CrearGestionDto } from '../dto'
import { FiltroGestionDto } from '../dto/filtro-gestion.dto'
import { GestionRepository } from '../repository'
import { RegionalRepository } from '../../regionales/repository'
import { ESCALA_SALARIAL_POR_DEFECTO } from 'src/common/constants'
import {
  ColorGestionNacionalDto,
  CrearRegionalDto,
} from '../../regionales/dto/crear-regional.dto'
import { PaginacionQueryDto } from '../../../../common/dto/paginacion-query.dto'
import { RegionalService } from '../../regionales/service'
import { REGIONAL_CENTRAL } from '../../regionales/constant'
import { NODO_PADRE } from '../../unidad-organizacional/constant'
import { NIVEL_INICIAL } from '../../niveles/constants'
import { NivelRepository } from '../../niveles/repository'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { PuestoRepository } from '../../puesto/repository'

export type gestionItem = {
  gestion_periodo: string
}
//TODO: Borrar
export type listaGestionesResponseType = {
  periodo: string
  versiones: {
    id: string
    version: number
    estado: string
  }[]
}

export type IdsNuevosYOriginales = {
  idOriginal: string
  idNueva: string
}

@Injectable()
export class GestionService extends BaseService {
  constructor(
    @Inject(GestionRepository)
    private gestionRepositorio: GestionRepository,
    @Inject(EscalaSalarialRepository)
    private escalaSalarialRepositorio: EscalaSalarialRepository,
    @Inject(UnidadOrganizacionalRepository)
    private unidadorganizacionalRepositorio: UnidadOrganizacionalRepository,
    @Inject(EntidadRepository)
    private entidadRepositorio: EntidadRepository,
    @Inject(RegionalRepository)
    private regionalRepositorio: RegionalRepository,
    @Inject(RegionalService)
    private regionalServicio: RegionalService,
    @Inject(NivelRepository)
    private nivelRepositorio: NivelRepository,
    @Inject(PuestoRepository)
    private puestoRepositorio: PuestoRepository
  ) {
    super()
  }

  async crearGestion(gestionDto: CrearGestionDto, usuarioAuditoria: string) {
    const op = async (transaction: EntityManager) => {
      await this.buscarEntidad(transaction)
      const { id: idGestion } = await this.gestionRepositorio.crear(
        gestionDto,
        usuarioAuditoria,
        transaction
      )
      await this.gestionRepositorio.desactivarGestionesAnteriores(
        idGestion,
        usuarioAuditoria,
        transaction
      )

      await this.escalaSalarialRepositorio.crear(
        ESCALA_SALARIAL_POR_DEFECTO,
        idGestion,
        usuarioAuditoria,
        transaction
      )

      const nivel = await this.nivelRepositorio.crear(
        NIVEL_INICIAL,
        idGestion,
        usuarioAuditoria,
        transaction
      )
      const regional = await this.regionalRepositorio.crear(
        {
          ...REGIONAL_CENTRAL,
          idGestion: idGestion,
        },
        usuarioAuditoria,
        transaction
      )

      await this.unidadorganizacionalRepositorio.crearUnidadOrganizacional(
        {
          ...NODO_PADRE,
          idGestion: idGestion,
          idNivel: nivel.id,
          idRegional: regional.id,
          esUnidadRecursosHumanos: false,
        },
        usuarioAuditoria,
        transaction
      )
    }

    return await this.gestionRepositorio.runTransaction(op)
  }

  private async buscarEntidad(transaction?: EntityManager) {
    const entidad = await this.entidadRepositorio.buscarEntidad(transaction)
    if (!entidad) {
      throw new NotFoundException(Messages.ENTIDAD_NOT_FOUND)
    }
    return entidad
  }

  async listar(
    paginacionQueryDto: FiltroGestionDto
  ): Promise<[listaGestionesResponseType[], number]> {
    const gestionesLista =
      await this.gestionRepositorio.listar(paginacionQueryDto)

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
    return [response, total]
  }

  async crearRegional(
    datos: CrearRegionalDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await this.regionalServicio.crearRegional(
      datos,
      idGestion,
      usuarioAuditoria,
      transaction
    )
  }

  async listarEscalasSalarialPorGestion(
    paginacionQueryDto: PaginacionQueryDto,
    idGestion: string
  ) {
    return await this.escalaSalarialRepositorio.listarPorGestion(
      idGestion,
      paginacionQueryDto
    )
  }

  //Metodo para cambiar de coloro una gestion de tipo nacaional
  async cambiarColorGestionNacional(
    id: string,
    datos: ColorGestionNacionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const gestionExistente = await this.gestionRepositorio.buscarPorId(id)
    if (!gestionExistente) {
      throw new NotFoundException(Messages.GESTION_NOT_FOUND)
    }
    if (gestionExistente.tipo !== 'NACIONAL') {
      throw new NotFoundException(Messages.GESTION_TIPE_NACIONAL)
    }
    const op = async (transaction: EntityManager) => {
      await this.regionalRepositorio.actualizarColorNacional(
        id,
        {
          color: datos.color,
        },
        usuarioAuditoria,
        transaction
      )
      return { id }
    }

    return transaction
      ? await op(transaction)
      : await this.gestionRepositorio.runTransaction(op)
  }

  async activar(idGestion: string, usuarioAuditoria: string) {
    const op = async (transaction: EntityManager) => {
      await this.gestionRepositorio.desactivarGestionesAnteriores(
        idGestion,
        usuarioAuditoria,
        transaction
      )

      return await this.gestionRepositorio.actualizarEstado(
        idGestion,
        { estado: GestionEstado.ACTIVO },
        usuarioAuditoria,
        transaction
      )
    }

    return await this.gestionRepositorio.runTransaction(op)
  }

  async clonarGestion(
    idGestion: string,
    usuarioAuditoria: string,
    clonarGestionDto: ClonarGestionDto
  ) {
    const {
      clonarTodo,
      clonarEscalaSalarial,
      clonarOrganigrama,
      clonarPuestos,
    } = clonarGestionDto
    const gestion = await this.gestionRepositorio.buscarPorId(idGestion)
    if (!gestion) {
      throw new NotFoundException(Messages.NOT_FOUND_GESTION)
    }
    const op = async (transaction: EntityManager) => {
      const { id: idNuevaGestion } = await this.gestionRepositorio.crear(
        {
          periodo: clonarGestionDto.periodo,
          tipo: gestion.tipo,
        },
        usuarioAuditoria,
        transaction
      )
      await this.gestionRepositorio.desactivarGestionesAnteriores(
        idNuevaGestion,
        usuarioAuditoria,
        transaction
      )

      if (clonarTodo || clonarPuestos) {
        const idsEscalaSalarial = await this.clonarEscalaSalarialPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )
        const unidadOrganizacionalConDependientes =
          await this.obtenerUnidadConDependientesPorIdGestion(
            idGestion,
            transaction
          )

        const idsRegional = await this.clonarRegionalesPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )

        const idsNiveles = await this.clonarNivelesPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )

        await this.clonarPuestosConUnidadesPorEscalaSalarial(
          unidadOrganizacionalConDependientes,
          idNuevaGestion,
          idsEscalaSalarial,
          idsRegional,
          idsNiveles,
          usuarioAuditoria,
          transaction
        )
      } else if (clonarOrganigrama && clonarEscalaSalarial) {
        await this.clonarUnidadesOrganizacionalesPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )
        await this.clonarEscalaSalarialPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )
      } else if (clonarOrganigrama) {
        await this.clonarUnidadesOrganizacionalesPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )
      } else if (clonarEscalaSalarial) {
        const entidad = await this.buscarEntidad(transaction)
        await this.unidadorganizacionalRepositorio.crearUnidadOrganizacional(
          {
            nombre: entidad.nombre,
            sigla: entidad.sigla,
            idOrganismoPadre: null,
            idRegional: null,
            idNivel: null,
            idGestion: idNuevaGestion,
            esUnidadRecursosHumanos: false,
          },
          usuarioAuditoria,
          transaction
        )
        await this.clonarEscalaSalarialPorIdGestion(
          idGestion,
          idNuevaGestion,
          usuarioAuditoria,
          transaction
        )
      }
      return { id: idNuevaGestion }
    }

    return await this.gestionRepositorio.runTransaction(op)
  }

  private async clonarNivelesPorIdGestion(
    idGestion: string,
    idNuevaGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const idsNiveles: IdsNuevosYOriginales[] = []
    const niveles = await this.nivelRepositorio.obtenerNivelesPorIdGestion(
      idGestion,
      transaction
    )
    const { identifiers: nuevosNiveles } =
      await this.nivelRepositorio.insertarMuchos(
        niveles,
        idNuevaGestion,
        usuarioAuditoria,
        transaction
      )
    for (let i = 0; i < niveles.length; i++) {
      idsNiveles.push({
        idOriginal: niveles[i].id,
        idNueva: nuevosNiveles[i].id,
      })
    }
    return idsNiveles
  }

  private async clonarRegionalesPorIdGestion(
    idGestion: string,
    idNuevaGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const idsRegionales: IdsNuevosYOriginales[] = []
    const regionales =
      await this.regionalRepositorio.obtenerRegionalesPorIdGestion(
        idGestion,
        transaction
      )
    const { identifiers: nuevasRegionales } =
      await this.regionalRepositorio.insertarMuchos(
        regionales,
        idNuevaGestion,
        usuarioAuditoria,
        transaction
      )

    for (let i = 0; i < regionales.length; i++) {
      idsRegionales.push({
        idOriginal: regionales[i].id,
        idNueva: nuevasRegionales[i].id,
      })
    }
    return idsRegionales
  }

  private async clonarUnidadesOrganizacionalesPorIdGestion(
    idGestionActual: string,
    idNuevoGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const dependenciasDeLaEntidad =
      await this.obtenerUnidadConDependientesPorIdGestion(
        idGestionActual,
        transaction
      )

    const idsRegional = await this.clonarRegionalesPorIdGestion(
      idGestionActual,
      idNuevoGestion,
      usuarioAuditoria,
      transaction
    )

    const idsNiveles = await this.clonarNivelesPorIdGestion(
      idGestionActual,
      idNuevoGestion,
      usuarioAuditoria,
      transaction
    )

    await this.clonarDependencias(
      dependenciasDeLaEntidad,
      idNuevoGestion,
      idsRegional,
      idsNiveles,
      usuarioAuditoria,
      transaction
    )
  }

  private async insertarDependencias(
    children: UnidadOrganizacional,
    idGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager,
    idPadre?: string
  ) {
    const {
      nombre,
      sigla,
      idRegional,
      dependencias,
      idNivel,
      esUnidadRecursosHumanos,
    } = children
    const { id: idUnidadOrganizacional } =
      await this.unidadorganizacionalRepositorio.crearUnidadOrganizacional(
        {
          idGestion,
          nombre,
          sigla,
          idRegional,
          idNivel,
          idOrganismoPadre: idPadre ? idPadre : null,
          esUnidadRecursosHumanos,
        },
        usuarioAuditoria,
        transaction
      )
    if (dependencias.length > 0) {
      await Promise.all(
        dependencias.map(async (dependencia) => {
          await this.insertarDependencias(
            dependencia,
            idGestion,
            usuarioAuditoria,
            transaction,
            idUnidadOrganizacional
          )
        })
      )
    }
  }

  private async clonarDependencias(
    unidad: UnidadOrganizacional,
    idGestion: string,
    idsRegional: IdsNuevosYOriginales[],
    idsNiveles: IdsNuevosYOriginales[],
    usuarioAuditoria: string,
    transaction: EntityManager,
    idPadre?: string
  ) {
    const {
      nombre,
      sigla,
      idRegional,
      dependencias,
      idNivel,
      esUnidadRecursosHumanos,
    } = unidad
    const { id: idUnidadOrganizacional } =
      await this.unidadorganizacionalRepositorio.crearUnidadOrganizacional(
        {
          idGestion,
          nombre,
          sigla,
          idRegional: idRegional ? idRegional : null,
          idNivel: idNivel ? idNivel : null,
          idOrganismoPadre: idPadre ? idPadre : null,
          esUnidadRecursosHumanos,
        },
        usuarioAuditoria,
        transaction
      )
    if (dependencias.length > 0) {
      await Promise.all(
        dependencias.map(async (dependencia) => {
          await this.clonarDependencias(
            dependencia,
            idGestion,
            idsRegional,
            idsNiveles,
            usuarioAuditoria,
            transaction,
            idUnidadOrganizacional
          )
        })
      )
    }
  }

  private async clonarEscalaSalarialPorIdGestion(
    idGestionAnterior: string,
    idNuevaGestion: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const idsEscalaSalarial: IdsNuevosYOriginales[] = []
    const escalasSalariales =
      await this.escalaSalarialRepositorio.obtenerEscalasSalarialesPorGestion(
        idGestionAnterior,
        transaction
      )
    const { identifiers: nuevasEscalasSalariales } =
      await this.escalaSalarialRepositorio.insertarMuchos(
        escalasSalariales,
        idNuevaGestion,
        usuarioAuditoria,
        transaction
      )

    for (let i = 0; i < escalasSalariales.length; i++) {
      idsEscalaSalarial.push({
        idOriginal: escalasSalariales[i].id,
        idNueva: nuevasEscalasSalariales[i].id,
      })
    }

    return idsEscalaSalarial
  }

  private async obtenerUnidadConDependientesPorIdGestion(
    idGestion: string,
    transaction: EntityManager
  ) {
    const unidadPadre =
      await this.unidadorganizacionalRepositorio.buscarNodoPadrePorIdGestion(
        idGestion,
        transaction
      )
    if (!unidadPadre) {
      throw new NotFoundException(Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND)
    }
    return await this.unidadorganizacionalRepositorio.listarOrganigramaConPuestos(
      unidadPadre,
      transaction
    )
  }

  private async clonarPuestosConUnidadesPorEscalaSalarial(
    unidadOrganizacionalConDependientes: UnidadOrganizacional,
    idGestion: string,
    idsEscalaSalarial: IdsNuevosYOriginales[],
    idsRegional: IdsNuevosYOriginales[],
    idsNiveles: IdsNuevosYOriginales[],
    usuarioAuditoria: string,
    transaction: EntityManager,
    idPadre?: string
  ) {
    const {
      nombre,
      sigla,
      idRegional,
      dependencias,
      puestos,
      esUnidadRecursosHumanos,
    } = unidadOrganizacionalConDependientes
    const { id: idUnidadOrganizacional } =
      await this.unidadorganizacionalRepositorio.crearUnidadOrganizacional(
        {
          idGestion,
          nombre,
          sigla,
          idRegional: idsRegional.find(
            (regional) => regional.idOriginal === idRegional
          )?.idNueva as string,
          idNivel: idsNiveles.find(
            (nivel) =>
              nivel.idOriginal === unidadOrganizacionalConDependientes.idNivel
          )?.idNueva as string,
          idOrganismoPadre: idPadre ? idPadre : null,
          esUnidadRecursosHumanos,
        },
        usuarioAuditoria,
        transaction
      )
    if (puestos && puestos.length > 0) {
      const insertarPuestos = puestos.map((puesto) => {
        return {
          nombre: puesto.nombre,
          idEscalaSalarial: idsEscalaSalarial.find(
            (escala) => escala.idOriginal === puesto.idEscalaSalarial
          )?.idNueva as string,
        }
      })
      await this.puestoRepositorio.insertarMuchos(
        insertarPuestos,
        idUnidadOrganizacional,
        usuarioAuditoria,
        transaction
      )
    }
    if (dependencias.length > 0) {
      await Promise.all(
        dependencias.map(async (dependencia) => {
          await this.clonarPuestosConUnidadesPorEscalaSalarial(
            dependencia,
            idGestion,
            idsEscalaSalarial,
            idsRegional,
            idsNiveles,
            usuarioAuditoria,
            transaction,
            idUnidadOrganizacional
          )
        })
      )
    }
  }
}
