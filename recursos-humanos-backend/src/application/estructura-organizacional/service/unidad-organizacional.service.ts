import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { Messages } from '../../../common/constants/response-messages'
import { EntityManager } from 'typeorm'
import { BaseService } from '../../../common/base/base-service'
import { FiltrosUnidadesOrganizacionalesDto } from '../dto/filtro-listar-unidades-organizacionales.dto'
import {
  nodoConsumibleType,
  nodoPuestoType,
  respuestaConsumibleType,
  respuestaPuestoType,
} from '../dto/respuesta-consumible.dto'
import { UnidadOrganizacional } from '../entity'
import { UnidadOrganizacionalRepository } from '../repository/unidad-organizacional.repository'
import { DocumentoService } from '../../solicitud-salida/service/documento.service'
import {
  Status,
  TipoAsignacionPuesto,
  TiposDocumento,
} from '../../../common/constants'
import path from 'path'
import { readFileSync } from 'fs'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { GestionRepository } from '../repository/gestion.repository'
import { RespuestaUnidadOrganizacionalParaPuesto } from '../dto/respuesta-unidad-organizacional.dto'

export type listaOrganismo = UnidadOrganizacional & {
  ubicacion: string
  idRegional: string
  tipoEntidad?: string
  nombreRegional: string
  colorRegional: string
  padre?: UnidadOrganizacional
  puestos: respuestaPuestoType[] | []
}

@Injectable()
export class UnidadOrganizacionalService extends BaseService {
  constructor(
    @Inject(UnidadOrganizacionalRepository)
    private unidadesOrganizacionalesRepositorio: UnidadOrganizacionalRepository,
    @Inject(DocumentoService)
    private documentoService: DocumentoService,
    @Inject(GestionRepository)
    private gestionRepositorio: GestionRepository
  ) {
    super()
  }

  async obtenerUnidadOrganizacionalDeRecursosHumanos(
    transaction?: EntityManager
  ) {
    return await this.unidadesOrganizacionalesRepositorio.obtenerUnidadOrganizacionalDeRecursosHumanos(
      transaction
    )
  }

  async listarUnidadesOrganizacionalesEnTablaPorIdGestion(
    idGestion: string,
    paginacionQueryDto: FiltrosUnidadesOrganizacionalesDto,
    transaction?: EntityManager
  ) {
    const op = async (transaction: EntityManager) => {
      const gestionObtenidaPorId = await this.gestionRepositorio.obtenerPorId(
        idGestion
      )
      let estadoGestion
      if (gestionObtenidaPorId) {
        estadoGestion = gestionObtenidaPorId.estado
      }
      await this._buscarGestionPorId(idGestion)
      await this._buscarUnidadOrganizacionalInicialPorGestion(idGestion)
      const unidadesOrganizacionales =
        await this.unidadesOrganizacionalesRepositorio.listarUnidadesOrganizacionalesPorGestion(
          idGestion,
          paginacionQueryDto,
          transaction
        )

      const response = await Promise.all(
        unidadesOrganizacionales[0].map(
          async (unidadOrganizacional: UnidadOrganizacional) => {
            const unidadOrganizacionalParaPuesto: RespuestaUnidadOrganizacionalParaPuesto =
              {
                estado: unidadOrganizacional.estado,
                id: unidadOrganizacional.id,
                nombre: unidadOrganizacional.nombre,
                sigla: unidadOrganizacional.sigla,
                idOrganismoPadre: unidadOrganizacional.idOrganismoPadre,
                nivel: unidadOrganizacional.nivel,
              }

            return {
              estado: unidadOrganizacional.estado,
              id: unidadOrganizacional.id,
              nombre: unidadOrganizacional.nombre,
              sigla: unidadOrganizacional.sigla,
              idGestion: unidadOrganizacional.idGestion,
              idOrganismoPadre: unidadOrganizacional.idOrganismoPadre,
              esUnidadRecursosHumanos:
                unidadOrganizacional.esUnidadRecursosHumanos,
              idRegional: unidadOrganizacional.regional?.id,
              nombreRegional: unidadOrganizacional.regional?.nombre,
              colorRegional: unidadOrganizacional.regional.color,
              tipoEntidad: unidadOrganizacional.gestion.tipo,
              ubicacion: await this.generarSiglaRaiz(unidadOrganizacional.id),
              puestos:
                unidadOrganizacional.puestos &&
                unidadOrganizacional.puestos.length > 0
                  ? this._darFormatoPuesto(
                      unidadOrganizacional.puestos,
                      unidadOrganizacional.id,
                      estadoGestion,
                      unidadOrganizacionalParaPuesto
                    )
                  : [],
              padre: {
                id: unidadOrganizacional.padre?.id,
                sigla: unidadOrganizacional.padre?.sigla,
                nombre: unidadOrganizacional.padre?.nombre,
              },
            } as listaOrganismo
          }
        )
      )
      const unidadesOrganizacionalesPorGestion: [listaOrganismo[], number] = [
        response,
        unidadesOrganizacionales[1],
      ]
      return unidadesOrganizacionalesPorGestion
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  async listarOrganigramaConPuestos(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const gestionObtenidaPorId = await this.gestionRepositorio.obtenerPorId(
      idGestion
    )
    let estadoGestion
    if (gestionObtenidaPorId) {
      estadoGestion = gestionObtenidaPorId.estado
    }
    const gestion = await this._buscarGestionPorId(idGestion)
    const op = async (transaction: EntityManager) => {
      const organismoInicial =
        await this._buscarUnidadOrganizacionalInicialPorGestion(
          idGestion,
          transaction
        )

      const dataOrganigrama =
        await this.unidadesOrganizacionalesRepositorio.listarOrganigramaConPuestos(
          organismoInicial,
          transaction
        )
      type MixedType = nodoConsumibleType | nodoPuestoType
      const nuevasDependencias: MixedType[] = []
      if (dataOrganigrama.puestos && dataOrganigrama.puestos?.length > 0) {
        const puestosActivos = dataOrganigrama.puestos.filter(
          (puesto) => puesto.estado !== Status.INACTIVE
        )
        const nodoFalso = this.crearNodoFalso(
          puestosActivos,
          dataOrganigrama,
          estadoGestion
        )
        nuevasDependencias.push(nodoFalso)
      }

      for (const organismo of dataOrganigrama.dependencias.sort((a, b) => {
        return a.sigla.localeCompare(b.sigla)
      })) {
        const data = this.darFormatoOrganismoConPuestos(
          organismo as unknown as respuestaConsumibleType,
          estadoGestion
        )
        nuevasDependencias.push(data)
      }

      return {
        id: dataOrganigrama.id,
        sigla: dataOrganigrama.sigla,
        nombre: dataOrganigrama.nombre,
        esUnidadRecursosHumanos: dataOrganigrama?.esUnidadRecursosHumanos,
        estado: dataOrganigrama.estado,
        tipoEntidad: gestion.gestion.tipo,
        dependencias: nuevasDependencias,
        idNivel: dataOrganigrama.nivel?.id,
        nombreNivel: dataOrganigrama.nivel?.nombre,
        gradoNivel: dataOrganigrama.nivel?.grado,
        permisoAgregar: true,
        permisoEditar: true,
        permisoActualizarEstado: false,
      }
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  async listarSoloUnidadesOrganizacionesPorIdGestion(idGestion: string) {
    await this._buscarGestionPorId(idGestion)
    return await this.unidadesOrganizacionalesRepositorio.listarSoloUnidadesOrganizacionalesPorIdGestion(
      idGestion
    )
  }

  darFormatoOrganismoConPuestos(
    dataOrganigrama: respuestaConsumibleType,
    estadoGestion: string
  ) {
    const nuevoObjeto = this.crearNuevoObjeto(dataOrganigrama)

    if (dataOrganigrama.puestos?.length > 0) {
      const puestosActivos = dataOrganigrama.puestos.filter(
        (puesto) => puesto.estado === Status.ACTIVE
      )
      const nodoFalso = this.crearNodoFalso(
        puestosActivos,
        dataOrganigrama as any,
        estadoGestion
      )
      nuevoObjeto.dependencias?.push(nodoFalso)
    }

    if (dataOrganigrama.dependencias?.length > 0) {
      for (const child of dataOrganigrama.dependencias.sort((a, b) =>
        a.nombre.localeCompare(b.nombre)
      )) {
        const nuevaDependencia = this.darFormatoOrganismoConPuestos(
          child,
          estadoGestion
        )
        if (nuevaDependencia.estado === 'ACTIVO') {
          nuevoObjeto.dependencias?.push(nuevaDependencia)
        }
      }
    }

    return nuevoObjeto
  }

  async _buscarGestionPorId(idGestion: string) {
    const gestion =
      await this.unidadesOrganizacionalesRepositorio.buscarPorIdGestion(
        idGestion
      )
    if (!gestion) {
      throw new PreconditionFailedException(Messages.GESTION_NOT_FOUND)
    }
    return gestion
  }

  async buscarPorNombre(
    nombre: string,
    sigla: string,
    transaction?: EntityManager
  ) {
    const gestion =
      await this.unidadesOrganizacionalesRepositorio.buscarUnidadOrganizacionalPorNombreOSigla(
        nombre,
        sigla,
        transaction
      )
    if (!gestion) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return gestion
  }

  private crearNuevoObjeto(
    dataOrganigrama: respuestaConsumibleType
  ): nodoConsumibleType {
    return {
      tipo: 'UNIDAD',
      id: dataOrganigrama.id,
      sigla: dataOrganigrama.sigla,
      nombre: dataOrganigrama.nombre,
      estado: dataOrganigrama.estado,
      permisoAgregar: true,
      permisoEditar: true,
      permisoActualizarEstado: true,
      dependencias: [],
      color: dataOrganigrama.regional?.color,
      padre: {
        id: dataOrganigrama.padre.id,
        sigla: dataOrganigrama.padre.sigla,
        nombre: dataOrganigrama.padre.nombre,
      },
      idRegional: dataOrganigrama.regional?.id,
      nombreRegional: dataOrganigrama.regional?.nombre,
      idNivel: dataOrganigrama.nivel?.id,
      gradoNivel: dataOrganigrama.nivel?.grado,
      nombreNivel: dataOrganigrama.nivel?.nombre,
      esUnidadRecursosHumanos: dataOrganigrama.esUnidadRecursosHumanos,
    }
  }

  private _darFormatoPuesto(
    puestos: respuestaPuestoType[],
    idUnidadPadre: string,
    estadoGestion: string,
    unidadOrganizacionalParaPuesto?: any
  ) {
    return puestos.map((puesto) => {
      const asignacionActiva = puesto.asignacionesPuestos?.filter(
        (asignacion) => asignacion.estado !== Status.INACTIVE
      )
      const asignacionInactiva = puesto.asignacionesPuestos?.filter(
        (asignacion) => asignacion.estado === Status.INACTIVE
      )
      const ultimaAsignacionInactiva =
        asignacionInactiva && asignacionInactiva.length > 0
          ? asignacionInactiva[asignacionInactiva.length - 1]
          : null
      const formatearAsignacion = (asignacion) => {
        let fotoFuncionario = ''
        if (
          asignacion.usuario?.fotografia &&
          asignacion.usuario?.fotografia.length > 0 &&
          asignacion.usuario?.fotografia[0].estado === Status.ACTIVE &&
          asignacion.usuario?.fotografia[0].tipo === TiposDocumento.FOTOGRAFIA
        ) {
          const ruta = path.join(
            process.env.STORAGE_NFS_FOTOS_PATH ?? '',
            asignacion.usuario.fotografia[0].nombre
          )
          try {
            const fileBuffer = readFileSync(ruta)
            fotoFuncionario = fileBuffer.toString('base64')
          } catch (error) {
            this.logger.error(
              `Ocurrió un error obteniendo la foto de perfil de usuario (${asignacion.usuario.nombreUsuario}): ${error}`
            )
          }
        }
        return {
          id: asignacion.id,
          nroItem: asignacion.nroItem,
          tipoAsignacion: asignacion.tipoAsignacion,
          asignacion: asignacion.asignacion,
          estado: asignacion.estado,
          funcionario: {
            idUsuario: asignacion.usuario.id,
            nombres: asignacion.usuario.persona.nombres,
            primerApellido: asignacion.usuario.persona.primerApellido,
            segundoApellido: asignacion.usuario.persona.segundoApellido,
            nroDocumento: asignacion.usuario.persona.nroDocumento,
            correo: asignacion.usuario.correoElectronicoInstitucional,
            telefono: asignacion.usuario.persona.telefono,
            foto: fotoFuncionario,
          },
          unidadOrganizacionalComision: asignacion.unidadOrganizacional,
        }
      }
      return {
        id: puesto.id,
        nombre: puesto.nombre,
        idUnidadPadre: idUnidadPadre,
        estado: puesto.estado,
        escalaSalarial: puesto.escalaSalarial,
        unidadOrganizacional: unidadOrganizacionalParaPuesto,
        asignacion:
          estadoGestion === 'ACTIVO'
            ? !asignacionActiva || asignacionActiva.length === 0
              ? TipoAsignacionPuesto.ACEFALO
              : asignacionActiva.map((asignacion) =>
                  formatearAsignacion(asignacion)
                )
            : !asignacionActiva || asignacionActiva.length === 0
            ? !asignacionInactiva || asignacionInactiva.length === 0
              ? TipoAsignacionPuesto.ACEFALO
              : ultimaAsignacionInactiva
              ? [formatearAsignacion(ultimaAsignacionInactiva)]
              : TipoAsignacionPuesto.ACEFALO
            : asignacionActiva.map((asignacion) =>
                formatearAsignacion(asignacion)
              ),
      }
    })
  }

  private crearNodoFalso(
    puestos: respuestaPuestoType[],
    unidadPadre: UnidadOrganizacional,
    estadoGestion: string
  ): nodoPuestoType {
    return {
      tipo: 'PUESTO',
      puestos: this._darFormatoPuesto(puestos, unidadPadre.id, estadoGestion),
    }
  }

  private async _buscarUnidadOrganizacionalInicialPorGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const unidadOrganizacionalInicial =
      await this.unidadesOrganizacionalesRepositorio.buscarNodoPadrePorIdGestion(
        idGestion,
        transaction
      )
    if (!unidadOrganizacionalInicial) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return unidadOrganizacionalInicial
  }

  private async generarSiglaRaiz(
    idOrganismo: string,
    transaction?: EntityManager
  ) {
    const organismo = await this._buscarUnidadOrganizacionalPorId(
      idOrganismo,
      transaction
    )
    if (!organismo) {
      return ''
    }
    const padres = await this._listarPadresTree(organismo, transaction)
    const concatenar = (organismo: UnidadOrganizacional) => {
      return organismo.padre
        ? concatenar(organismo.padre) + '/' + organismo.sigla
        : organismo.sigla
    }
    return concatenar(padres)
  }

  async _buscarUnidadOrganizacionalPorId(
    idUnidadOrganizacional: string,
    transaction?: EntityManager
  ) {
    const unidadOrganizacional =
      await this.unidadesOrganizacionalesRepositorio.buscarUnidadOrganizacionalPorId(
        idUnidadOrganizacional,
        transaction
      )
    if (!unidadOrganizacional) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return unidadOrganizacional
  }

  private async _listarPadresTree(
    organismo: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    return await this.unidadesOrganizacionalesRepositorio.listarPadresTree(
      organismo,
      transaction
    )
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    return await this.unidadesOrganizacionalesRepositorio.listar(
      paginacionQueryDto
    )
  }

  async listarPorIds(ids: string[]) {
    return await this.unidadesOrganizacionalesRepositorio.listarPorIds(ids)
  }

  async listarEspecifico(paginacionQueryDto: PaginacionQueryDto) {
    return await this.unidadesOrganizacionalesRepositorio.listarEspecifico(
      paginacionQueryDto
    )
  }

  async obtenerUnidadOrganizacionalConPuestos(id: string) {
    const unidadOrganizacionalConPuestos =
      await this.unidadesOrganizacionalesRepositorio.obtenerUnidadOrganizacionalConPuestos(
        id
      )

    if (!unidadOrganizacionalConPuestos) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }

    const puestosConAsignacion = unidadOrganizacionalConPuestos.puestos
      ?.map((puesto) => {
        if (
          puesto.asignacionesPuestos &&
          puesto.asignacionesPuestos.length > 0
        ) {
          return {
            id: puesto.id,
            nombre: puesto.nombre,
            asignacionesPuestos: puesto.asignacionesPuestos.map(
              (asignacion) => {
                return {
                  id: asignacion.id,
                  tipoAsignacion: asignacion.tipoAsignacion,
                  usuario: asignacion.usuario,
                }
              }
            ),
          }
        }
      })
      .filter(Boolean)

    const puestosEventualesConAsignacion =
      unidadOrganizacionalConPuestos.puestosEventuales
        ?.map((puestoEventual) => {
          if (
            puestoEventual.asignacionPuestoEventual &&
            puestoEventual.asignacionPuestoEventual.length > 0
          ) {
            return {
              id: puestoEventual.id,
              nombre: puestoEventual.nombre,
              asignacionesPuestos: puestoEventual.asignacionPuestoEventual.map(
                (asignacion) => {
                  return {
                    id: asignacion.id,
                    tipoAsignacion: puestoEventual.tipoPuesto,
                    usuario: asignacion.usuario,
                  }
                }
              ),
            }
          }
        })
        .filter(Boolean)

    return {
      id: unidadOrganizacionalConPuestos.id,
      nombre: unidadOrganizacionalConPuestos.nombre,
      sigla: unidadOrganizacionalConPuestos.sigla,
      puestos: puestosConAsignacion?.concat(puestosEventualesConAsignacion),
    }
  }

  async obtenerUnidadesConDependencias() {
    return await this.unidadesOrganizacionalesRepositorio.obtenerUnidadesConDependencias()
  }

  async listarUnidadesActiva() {
    return await this.unidadesOrganizacionalesRepositorio.listarUnidadesActiva()
  }

  async obtenerUnidadesSinDependencias(
    idsUnidadesConDependencias: (string | undefined | null)[],
    nivelOperativo: string
  ) {
    return await this.unidadesOrganizacionalesRepositorio.obtenerUnidadesSinDependencias(
      idsUnidadesConDependencias,
      nivelOperativo
    )
  }

  async obtenerDependencias(idUnidadOrganizacional: string) {
    return await this.unidadesOrganizacionalesRepositorio.obtenerDependencias(
      idUnidadOrganizacional
    )
  }

  async obtenerOrganismoPadre(idUnidadOrganizacional: string) {
    return await this.unidadesOrganizacionalesRepositorio.obtenerOrganismoPadre(
      idUnidadOrganizacional
    )
  }

  async obtenerUnidadPadre(idUnidadOrganizacional: string) {
    return await this.unidadesOrganizacionalesRepositorio.obtenerUnidadPadre(
      idUnidadOrganizacional
    )
  }

  async obtenerDependenciasPorIdUnidadOrganizacional(
    idUnidadOrganizacional: string
  ) {
    const obtenerIdsUnidadesOrganizacionales = (
      arbol: UnidadOrganizacional | null
    ): string[] => {
      const ids: string[] = []
      if (!arbol) {
        return ids
      }
      ids.push(arbol.id)
      if (arbol.dependencias.length > 0) {
        arbol.dependencias.forEach((dependencia) => {
          ids.push(...obtenerIdsUnidadesOrganizacionales(dependencia))
        })
      }
      return ids
    }
    const unidadesOrganizacionales =
      await this.unidadesOrganizacionalesRepositorio.obtenerDependenciasPorIdUnidadOrganizacional(
        idUnidadOrganizacional
      )
    return obtenerIdsUnidadesOrganizacionales(unidadesOrganizacionales)
  }

  async obtenerUnidadesOrganizacionesActivasPorGestion(idGestion: string) {
    return await this.unidadesOrganizacionalesRepositorio.listarSoloUnidadesOrganizacionalesPorIdGestion(
      idGestion
    )
  }

  async listarUnidadesAreas(idGestion: string) {
    const unidades =
      await this.unidadesOrganizacionalesRepositorio.listarUnidadesAreas(
        idGestion
      )
    return unidades
  }

  async buscarUnidadesOrganizacionesPorIds(
    idUnidadOrganizacional: string[],
    transaction?: EntityManager
  ) {
    const unidadOrganizacional =
      await this.unidadesOrganizacionalesRepositorio.buscarUnidadesOrganizacionalesPorIds(
        idUnidadOrganizacional,
        transaction
      )
    if (!unidadOrganizacional) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return unidadOrganizacional
  }

  async buscarUnidadesYAreasPorIds(
    idUnidadOrganizacional: string[],
    transaction?: EntityManager
  ) {
    const unidadOrganizacional =
      await this.unidadesOrganizacionalesRepositorio.buscarUnidadesYAreasPorIds(
        idUnidadOrganizacional,
        transaction
      )
    if (!unidadOrganizacional) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return unidadOrganizacional
  }
}
