import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import {
  ActualizarUnidadOrganizacionalDto,
  CrearUnidadOrganizacionalDto,
  FiltrosUnidadesOrganizacionalesDto,
  nodoConsumibleType,
  respuestaConsumibleType,
} from '../dto'
import { BaseService } from '../../../../common/base'
import { Messages } from '../../../../common/constants/response-messages'
import { ValidacionesCrearActualizarOrganismoDto } from '../dto/crear-unidad-organizacional.dto'
import { UnidadOrganizacional } from '../entity'
import { UnidadOrganizacionalRepository } from '../repository'
import { GestionRepository } from '../../gestion/repository'
import { nodoPuestoType } from '../dto/respuesta-consumible.dto'
import { UnidadOrganizacionalEstado } from '../constant'
import { TipoEntidad, TipoNivel } from '../../../../common/constants'
import { RegionalRepository } from '../../regionales/repository'
import { NivelRepository } from '../../niveles/repository'
import { PuestoEstado } from '../../puesto/constant'
import { TextService } from '../../../../common/lib/text.service'

export type listaOrganismo = UnidadOrganizacional & {
  ubicacion: string
  idRegional: string
  tipoEntidad?: string
  nombreRegional: string
  colorRegional: string
  padre?: UnidadOrganizacional
  idNivel: string
  gradoNivel: number
  nombreNivel: string
}

@Injectable()
export class UnidadOrganizacionalService extends BaseService {
  constructor(
    @Inject(UnidadOrganizacionalRepository)
    private unidadesOrganizacionalesRepositorio: UnidadOrganizacionalRepository,
    @Inject(GestionRepository)
    private gestionRepositorio: GestionRepository,
    @Inject(RegionalRepository)
    private regionalRepositorio: RegionalRepository,
    @Inject(NivelRepository)
    private nivelRepositorio: NivelRepository
  ) {
    super()
  }

  //Metodos privados propios del servicio
  // Devuelve el listado de hijos en base a una unidad Organizacional
  private async _listarDependenciasUnidadOrganizacional(
    idUnidadOrganizacional: string,
    transaction?: EntityManager
  ) {
    const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
      idUnidadOrganizacional,
      transaction
    )
    return await this.unidadesOrganizacionalesRepositorio.listarDependientes(
      unidadOrganizacional,
      transaction
    )
  }

  // Devulve el listado de padres en base a una unidad Organizacional
  private async _listarPadresUnidadOrganizacional(
    idUnidadOrganizacional: string,
    transaction: EntityManager
  ) {
    const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
      idUnidadOrganizacional,
      transaction
    )
    return await this.unidadesOrganizacionalesRepositorio.listarPadres(
      unidadOrganizacional,
      transaction
    )
  }

  //Todo: revisar (permanencia) Devulve ena  arbol delos padres
  private async _listarPadresTree(
    organismo: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    return await this.unidadesOrganizacionalesRepositorio.listarPadresTree(
      organismo,
      transaction
    )
  }

  //Devuelve la unidad organizacional inicial de una gestion
  private async _buscarUnidadOrganizacionalInicialPorGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const unidadInicial =
      await this.unidadesOrganizacionalesRepositorio.buscarNodoPadrePorIdGestion(
        idGestion,
        transaction
      )
    if (!unidadInicial) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    return unidadInicial
  }

  //Todo: En caso de que no se desee inactivar los hijos en conjunto del padre remover esta funcion y cambiar el metodo inactivar
  private async _inactivar(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
      idUnidadOrganizacional
    )

    if (unidadOrganizacional.estado === UnidadOrganizacionalEstado.INACTIVO) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_ALREADY_INACTIVE
      )
    }

    return await this.unidadesOrganizacionalesRepositorio.actualizarEstadoUnidadOrganizacional(
      idUnidadOrganizacional,
      usuarioAuditoria,
      UnidadOrganizacionalEstado.INACTIVO,
      transaction
    )
  }

  //Todo: En caso de separar la validacion de busqueda refactotrizar funcion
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

  //Todo: en caso de que no se actulicen os hijos en cnojunte del padre remover esta funcion
  private async _actualizarUnidadOrganizacional(
    idUnidadOrganizacional: string,
    datos: ActualizarUnidadOrganizacionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // VALIDACIONES

    if (idUnidadOrganizacional === datos.idOrganismoPadre) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_SAME_FATHER
      )
    }

    const unidadExiste =
      await this.unidadesOrganizacionalesRepositorio.buscarUnidadOrganizacionalPorId(
        idUnidadOrganizacional,
        transaction
      )

    if (!unidadExiste) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }

    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      if (
        datos.idOrganismoPadre &&
        datos.idOrganismoPadre !== unidadExiste.idOrganismoPadre
      ) {
        // BUSCAMOS SI EL PADRE EXISTE PARA PERMITIR LA ACTULIZACIN EN CASO DEL PADRE
        const unidadPadre = await this._buscarUnidadOrganizacionalPorId(
          datos.idOrganismoPadre,
          transaction
        )
        if (!unidadPadre) {
          throw new PreconditionFailedException(
            Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
          )
        }
        // BUSCMAOS SI ES UNA DEPENDECIA CILICA
        const ruta = unidadPadre.mpath.split('.')
        if (ruta.includes(unidadExiste.id)) {
          throw new PreconditionFailedException(
            Messages.UNIDAD_ORGANIZACIONAL_CYCLIC_DEPENDENCY
          )
        }
        // Actualiza el mpath
        datos.idOrganismoPadre = unidadPadre.id
        datos.mpath = `${unidadPadre.mpath}${unidadExiste.id}.`

        await this.actualizarMPathDeDescendientes(
          unidadExiste,
          datos.mpath,
          usuarioAuditoria,
          transaction
        )
      }
      return await this.unidadesOrganizacionalesRepositorio.actualizarUnidadOrganizacional(
        idUnidadOrganizacional,
        usuarioAuditoria,
        {
          nombre: datos.nombre,
          sigla: datos.sigla,
          mpath: datos.mpath,
          idOrganismoPadre: datos.idOrganismoPadre
            ? datos.idOrganismoPadre
            : null,
          idRegional: datos.idRegional,
          idNivel: datos.idNivel,
          esUnidadRecursosHumanos: datos.esUnidadRecursosHumanos,
        },
        transaction
      )
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  async cambiarEstadoUnidadOrganizacional(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string
  ) {
    const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
      idUnidadOrganizacional
    )
    if (unidadOrganizacional.estado === UnidadOrganizacionalEstado.ACTIVO) {
      return await this.inactivar(idUnidadOrganizacional, usuarioAuditoria)
    }
    return await this.activar(idUnidadOrganizacional, usuarioAuditoria)
  }

  //Metodos publicos
  //Todo: En caso de que se quiera activar todos los hijos de una unidad organizacional se debe implementar otro metodo similar a inactivar
  async activar(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      //1. Verifica si existe la unidad Organizacional
      const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
        idUnidadOrganizacional
      )
      //2. Verifica si la unidad Organizacional ya esta activa
      if (unidadOrganizacional.estado === UnidadOrganizacionalEstado.ACTIVO) {
        throw new PreconditionFailedException(
          Messages.UNIDAD_ORGANIZACIONAL_ALREADY_ACTIVE
        )
      }
      //2. Verificar si los padres estan activos
      //Todo: en caso de que se pueda activar una unidad independiente de que sus padres esten inactivos se debe cambiar la logica
      const unidadesOrganizacionalPadres =
        await this._listarPadresUnidadOrganizacional(
          idUnidadOrganizacional,
          transaction
        )
      const padreInactivo = unidadesOrganizacionalPadres
        .filter(
          (UnidadOrganizacional) =>
            UnidadOrganizacional.id !== idUnidadOrganizacional
        )
        .find((item) => item.estado === UnidadOrganizacionalEstado.INACTIVO)

      if (padreInactivo) {
        throw new PreconditionFailedException(
          Messages.UNIDAD_ORGANIZACIONAL_PADRE_INACTIVO
        )
      }

      return await this.unidadesOrganizacionalesRepositorio.actualizarEstadoUnidadOrganizacional(
        idUnidadOrganizacional,
        usuarioAuditoria,
        UnidadOrganizacionalEstado.ACTIVO,
        transaction
      )
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  //Todo: En el caso de inactivar solo la unidad organizacional y no los hijos se debe crear otro metodo
  async inactivar(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES

    //1. Verifica si existe la unidad Organizacional
    const op = async (transaction: EntityManager) => {
      const dependencias = await this._listarDependenciasUnidadOrganizacional(
        idUnidadOrganizacional,
        transaction
      )

      if (dependencias.length > 0) {
        for (const unidad_organizacional of dependencias.filter(
          (itemUnidadOrganizacional) =>
            itemUnidadOrganizacional.id !== idUnidadOrganizacional
        )) {
          await this._inactivar(
            unidad_organizacional.id,
            usuarioAuditoria,
            transaction
          )
        }
      }
      return this._inactivar(
        idUnidadOrganizacional,
        usuarioAuditoria,
        transaction
      )
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  //Todo: implementar mas validaciones en caso de que se requieran mas validaciones
  private async validacionesCrearActualizarUnidadOrganizacional(
    datos: ValidacionesCrearActualizarOrganismoDto,
    idGestion: string,
    transaction: EntityManager,
    idUnidadOrganizacional?: string
  ) {
    //--Validaciones de gestion
    const { nombre, sigla, idRegional, idOrganismoPadre, idNivel } = datos

    //VALIDAR EL SI EXISTE LA GESTION
    const gestion = await this._buscarGestionPorId(idGestion)

    //2- VALIDAR SI LA GESTION TIENE REGIONALES
    if (gestion.regionales && gestion.regionales.length === 0) {
      throw new PreconditionFailedException(Messages.NOT_SOMEONE_REGIONAL)
    }
    //3- VALIDAMOS SI LA REGIONAL PERTENECE A LA GESTION
    if (
      gestion.tipo === TipoEntidad.REGIONAL &&
      !(await this.regionalRepositorio.buscarRegionalPorIdYGestion(
        idRegional,
        idGestion
      ))
    ) {
      throw new PreconditionFailedException(Messages.REGIONAL_NOT_PROPERTY)
    }
    const nivel = await this.nivelRepositorio.buscarPorIdYGestion(
      idNivel,
      idGestion
    )
    if (!nivel) {
      throw new PreconditionFailedException(
        'No se encontro el nivel en la gestion seleccionada'
      )
    }

    //4- VALIDAMOS QUE EL ORGANISMO PADRE EXISTA Y QUE ESTE PERTENESCA A LA MISMA GESTION
    if (idOrganismoPadre) {
      const unidadOrganizacionalPadre =
        await this.unidadesOrganizacionalesRepositorio.obtenerUnidadOrganizacionalPorIdYGestion(
          idOrganismoPadre,
          idGestion
        )
      if (!unidadOrganizacionalPadre) {
        throw new PreconditionFailedException(
          Messages.UNIDAD_ORGANIZACIONAL_WRONG_FATHER
        )
      }
    }

    const nombreExiste =
      await this.unidadesOrganizacionalesRepositorio.buscarPorNombre(
        idGestion,
        nombre,
        idUnidadOrganizacional,
        transaction
      )

    if (nombreExiste && nombreExiste.idRegional === idRegional) {
      throw new PreconditionFailedException(
        Messages.NAME_ALREADY_EXISTS_UNIDAD_ORGANIZACIONAL
      )
    }

    //5- VALIDAR QUE SOLO EXISTA UNA UNIDAD DE CON NIVEL 1
    const unidadOrganizacionalNivel1 =
      await this.unidadesOrganizacionalesRepositorio.obtenerUnidadOrganizacionalPorNivel(
        TipoNivel.NIVEL_EJECUTIVO,
        idGestion
      )

    if (idUnidadOrganizacional) {
      if (
        unidadOrganizacionalNivel1.length > 0 &&
        idUnidadOrganizacional !== unidadOrganizacionalNivel1[0].id
      ) {
        if (
          unidadOrganizacionalNivel1.length > 0 &&
          nivel.grado === TipoNivel.NIVEL_EJECUTIVO
        ) {
          throw new PreconditionFailedException(
            Messages.UNIDAD_ORGANIZACIONAL_NIVEL_EJECUTIVO_EXISTS_.replace(
              '%',
              nivel.nombre
            )
          )
        }
      }
    } else if (
      unidadOrganizacionalNivel1.length > 0 &&
      nivel.grado === TipoNivel.NIVEL_EJECUTIVO
    ) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NIVEL_EJECUTIVO_EXISTS_.replace(
          '%',
          nivel.nombre
        )
      )
    }

    const siglaExiste =
      await this.unidadesOrganizacionalesRepositorio.buscarPorSigla(
        idGestion,
        sigla,
        idUnidadOrganizacional,
        transaction
      )
    if (siglaExiste && siglaExiste.idRegional === idRegional) {
      throw new PreconditionFailedException(
        Messages.SIGLA_ALREADY_EXISTS_UNIDAD_ORGANIZACIONAL
      )
    }
    return gestion
  }

  async crearUnidadOrganizacional(
    unidadOrganizacional: CrearUnidadOrganizacionalDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      const gestion =
        await this.validacionesCrearActualizarUnidadOrganizacional(
          unidadOrganizacional,
          idGestion,
          transaction
        )
      //Asignamos el valor de la regional en caso de que sea tipo Nacional
      if (gestion.tipo === TipoEntidad.NACIONAL) {
        unidadOrganizacional.idRegional = gestion.regionales[0].id
      }

      if (unidadOrganizacional.esUnidadRecursosHumanos) {
        const unidadRecursosHumanos =
          await this.unidadesOrganizacionalesRepositorio.obtenerUnidadRecursosHumanos(
            idGestion,
            gestion.version
          )
        if (unidadRecursosHumanos) {
          await this.unidadesOrganizacionalesRepositorio.actualizarEstadoUnidadRecursosHumanos(
            unidadRecursosHumanos.id,
            usuarioAuditoria,
            false,
            transaction
          )
        }
      }

      unidadOrganizacional.sigla = TextService.removerEspacios(
        unidadOrganizacional.sigla
      ).toUpperCase()
      unidadOrganizacional.nombre = TextService.removerEspaciosExcedentes(
        unidadOrganizacional.nombre
      ).toUpperCase()

      if (unidadOrganizacional.nombre.length === 0)
        throw new PreconditionFailedException(
          'El nombre de la unidad organizacional es requerido.'
        )
      if (unidadOrganizacional.sigla.length === 0)
        throw new PreconditionFailedException(
          'La sigla de la unidad organizacional es requerida.'
        )

      return await this.unidadesOrganizacionalesRepositorio.crearUnidadOrganizacional(
        {
          ...unidadOrganizacional,
          idGestion,
        },
        usuarioAuditoria,
        transaction
      )
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  async actualizarUnidadOrganizacional(
    idUnidadOrganizacional: string,
    idGestion: string,
    unidadOrganizacionalEditada: ActualizarUnidadOrganizacionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // VALIDACIONES

    //1- VALIDAR SI EL ORGANISMO EXISTE
    const unidadOrganizacional = await this._buscarUnidadOrganizacionalPorId(
      idUnidadOrganizacional
    )
    if (!unidadOrganizacional) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_FOUND
      )
    }
    //VALIDAR SI LO QUE SE ACTULIZA ES EL NODO PADRE
    const unidadOrganizacionalPadre =
      await this.unidadesOrganizacionalesRepositorio.buscarNodoPadrePorIdGestion(
        idGestion
      )

    if (
      unidadOrganizacionalPadre &&
      unidadOrganizacionalPadre.id !== idUnidadOrganizacional &&
      !unidadOrganizacionalEditada.idOrganismoPadre
    ) {
      throw new PreconditionFailedException(
        Messages.UNIDAD_ORGANIZACIONAL_NOT_ID_FATHER
      )
    }

    unidadOrganizacionalEditada.sigla = TextService.removerEspacios(
      unidadOrganizacionalEditada.sigla
    ).toUpperCase()

    unidadOrganizacionalEditada.nombre = TextService.removerEspaciosExcedentes(
      unidadOrganizacionalEditada.nombre
    ).toUpperCase()

    if (unidadOrganizacionalEditada.nombre.length === 0)
      throw new PreconditionFailedException(
        'El nombre de la unidad organizacional es requerido.'
      )
    if (unidadOrganizacionalEditada.sigla.length === 0)
      throw new PreconditionFailedException(
        'La sigla de la unidad organizacional es requerida'
      )

    const op = async (transaction: EntityManager) => {
      const gestion =
        await this.validacionesCrearActualizarUnidadOrganizacional(
          {
            nombre: unidadOrganizacionalEditada.nombre,
            sigla: unidadOrganizacionalEditada.sigla,
            idRegional: unidadOrganizacionalEditada.idRegional,
            idOrganismoPadre: unidadOrganizacionalEditada.idOrganismoPadre,
            idNivel: unidadOrganizacionalEditada.idNivel,
            esUnidadRecursosHumanos:
              unidadOrganizacionalEditada.esUnidadRecursosHumanos,
          },
          idGestion,
          transaction,
          idUnidadOrganizacional
        )

      if (unidadOrganizacionalEditada.esUnidadRecursosHumanos) {
        const unidadRecursosHumanos =
          await this.unidadesOrganizacionalesRepositorio.obtenerUnidadRecursosHumanos(
            idGestion,
            gestion.version
          )
        if (
          unidadRecursosHumanos &&
          unidadRecursosHumanos.id !== idUnidadOrganizacional
        ) {
          await this.unidadesOrganizacionalesRepositorio.actualizarEstadoUnidadRecursosHumanos(
            unidadRecursosHumanos.id,
            usuarioAuditoria,
            false,
            transaction
          )
        }
      }

      return this._actualizarUnidadOrganizacional(
        idUnidadOrganizacional,
        {
          ...unidadOrganizacionalEditada,
        },
        usuarioAuditoria,
        transaction
      )
    }
    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  //Todo: implementar fucion privada de actualizacion para este metodo en ese caso separar la logica de actualizar
  //Para actualizar la ruta de los descendientes
  private async actualizarMPathDeDescendientes(
    organismoInicial: UnidadOrganizacional,
    nuevoMPath: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ): Promise<void> {
    const descendientes =
      await this.unidadesOrganizacionalesRepositorio.listarDependientes(
        organismoInicial,
        transaction
      )
    if (descendientes.length > 0) {
      for (const descendiente of descendientes.filter(
        (organismo) => organismo.id !== organismoInicial.id
      )) {
        const cadena = descendiente.mpath.split('.')
        const index = cadena.indexOf(organismoInicial.id)
        const nuevoSubMPath = `${nuevoMPath}${cadena.slice(index + 1, -1).join('.')}.`
        descendiente.mpath = nuevoSubMPath
        await this.unidadesOrganizacionalesRepositorio.actualizarUnidadOrganizacional(
          descendiente.id,
          usuarioAuditoria,

          {
            ...descendiente,
            mpath: nuevoSubMPath,
          },
          transaction
        )
      }
    }
  }

  //Utiliza para generar la ruta en cadena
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

  //---Devolver organigrama a cliente En Vista Organigrana

  async listarOrganigramaConPuestos(
    idGestion: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES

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
        const nodoFalso = this.crearNodoFalso(dataOrganigrama.puestos)
        nuevasDependencias.push(nodoFalso)
      }

      for (const organismo of dataOrganigrama.dependencias.sort((a, b) => {
        return a.sigla.localeCompare(b.sigla)
      })) {
        const data = await this.darFormatoOrganismoConPuestos(
          organismo as unknown as respuestaConsumibleType
        )
        nuevasDependencias.push(data)
      }

      return {
        id: dataOrganigrama?.id,
        sigla: dataOrganigrama?.sigla,
        nombre: dataOrganigrama?.nombre,
        estado: dataOrganigrama?.estado,
        esUnidadRecursosHumanos: dataOrganigrama?.esUnidadRecursosHumanos,
        tipoEntidad: gestion?.tipo,
        dependencias: nuevasDependencias,
        permisoAgregar: true,
        permisoEditar: true,
        permisoActualizarEstado: true,
        idNivel: dataOrganigrama.nivel?.id,
        nombreNivel: dataOrganigrama.nivel?.nombre,
        gradoNivel: dataOrganigrama.nivel?.grado,
        color: dataOrganigrama.regional?.color,
        idRegional: dataOrganigrama.regional?.id,
        nombreRegional: dataOrganigrama.regional?.nombre,
      }
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  async darFormatoOrganismoConPuestos(
    dataOrganigrama: respuestaConsumibleType
  ) {
    const nuevoObjeto = this.crearNuevoObjeto(dataOrganigrama)

    if (dataOrganigrama.puestos?.length > 0) {
      const nodoFalso = this.crearNodoFalso(dataOrganigrama.puestos)
      nuevoObjeto.dependencias?.push(nodoFalso)
    }

    if (dataOrganigrama.dependencias?.length > 0) {
      for (const child of dataOrganigrama.dependencias.sort((a, b) =>
        a.nombre.localeCompare(b.nombre)
      )) {
        const nuevaDependencia = await this.darFormatoOrganismoConPuestos(child)
        nuevoObjeto.dependencias?.push(nuevaDependencia)
      }
    }

    return nuevoObjeto
  }

  //Nodo de De Unidad Organizacional
  private crearNuevoObjeto(
    unidadOrganizacional: respuestaConsumibleType
  ): nodoConsumibleType {
    return {
      tipo: 'UNIDAD',
      id: unidadOrganizacional.id,
      sigla: unidadOrganizacional.sigla,
      nombre: unidadOrganizacional.nombre,
      estado: unidadOrganizacional.estado,
      permisoAgregar: true,
      permisoEditar: true,
      permisoActualizarEstado: true,
      dependencias: [],
      color: unidadOrganizacional.regional?.color,
      padre: {
        id: unidadOrganizacional.padre.id,
        sigla: unidadOrganizacional.padre.sigla,
        nombre: unidadOrganizacional.padre.nombre,
      },
      idRegional: unidadOrganizacional.regional?.id,
      nombreRegional: unidadOrganizacional.regional?.nombre,
      idNivel: unidadOrganizacional.nivel?.id,
      gradoNivel: unidadOrganizacional.nivel?.grado,
      nombreNivel: unidadOrganizacional.nivel?.nombre,
      esUnidadRecursosHumanos: unidadOrganizacional.esUnidadRecursosHumanos,
    }
  }

  //Nodo Falso para puesto
  private crearNodoFalso(puestos: any[]): nodoPuestoType {
    return {
      tipo: 'PUESTO',
      puestos: puestos
        .filter((puesto) => puesto.estado === PuestoEstado.ACTIVO)
        .map((puesto) => ({
          id: puesto?.id,
          nombre: puesto?.nombre,
          cargo: puesto.escalaSalarial?.cargo,
          avatar: '/d',
          haberMensual: puesto.escalaSalarial?.haberMensual.toString(),
        })),
    }
  }

  //Devolucion de unidades Organizacionale en formato tabla
  async listarUnidadesEnTablaPorIdGestion(
    idGestion: string,
    paginacionQueryDto: FiltrosUnidadesOrganizacionalesDto,
    transaction?: EntityManager
  ) {
    const op = async (transaction: EntityManager) => {
      await this._buscarGestionPorId(idGestion)
      await this._buscarUnidadOrganizacionalInicialPorGestion(idGestion)
      const organismosLista =
        await this.unidadesOrganizacionalesRepositorio.listarUnidadesOrganizacionalesPorGestion(
          idGestion,
          paginacionQueryDto,
          transaction
        )

      const response = await Promise.all(
        organismosLista[0].map(async (item: UnidadOrganizacional) => {
          return {
            estado: item.estado,
            id: item.id,
            nombre: item.nombre,
            sigla: item.sigla,
            esUnidadRecursosHumanos: item.esUnidadRecursosHumanos,
            idGestion: item.idGestion,
            idOrganismoPadre: item.idOrganismoPadre,
            idRegional: item.regional?.id,
            nombreRegional: item.regional?.nombre,
            colorRegional: item.regional.color,
            tipoEntidad: item.gestion.tipo,
            ubicacion: await this.generarSiglaRaiz(item.id),
            padre: {
              id: item.padre?.id,
              sigla: item.padre?.sigla,
              nombre: item.padre?.nombre,
            },
            idNivel: item.nivel?.id,
            gradoNivel: item.nivel?.grado,
            nombreNivel: item.nivel?.nombre,
          } as listaOrganismo
        })
      )
      const respuesta: [listaOrganismo[], number] = [
        response,
        organismosLista[1],
      ]
      return respuesta
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  //Devolucion de Datos para asigancion de padre
  async listarUnidadesSinFiltrosPorGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      const gestion = await this._buscarGestionPorId(idGestion)
      return await this.unidadesOrganizacionalesRepositorio.listarUnidadesOrganizacionalesSinRelaciones(
        gestion.id,
        transaction
      )
    }

    return transaction
      ? await op(transaction)
      : await this.unidadesOrganizacionalesRepositorio.runTransaction(op)
  }

  //Metodos privados de otros modulos
  //Todo: revisar implementacion de transacciones en repositorios externos
  async _buscarGestionPorId(idGestion: string) {
    const gestion =
      await this.gestionRepositorio.buscarPorIdConRegionales(idGestion)
    if (!gestion) {
      throw new PreconditionFailedException(Messages.GESTION_NOT_FOUND)
    }
    return gestion
  }
}
