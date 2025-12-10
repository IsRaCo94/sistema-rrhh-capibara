import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PermisoRepository } from '../repository/permiso.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  CrearPermisoDto,
  CrearTipoPermisoDto,
} from '../dto/crear-tipo-permiso.dto'
import { Messages } from '../../../common/constants/response-messages'
import { Status } from '../../../common/constants'
import { PermisosMessages } from '../../../common/constants/permisos.messages'
import { EntityNotFoundException } from '../../../common/exceptions/entity-not-found.exception'
import { ActualizarPermisoDto } from '../dto/actualizar-tipo-permiso.dto'
import { AsignacionPuestoService } from '../../../application/estructura-organizacional/service/asignacion-puesto.service'
import { PermisoJustificacion } from '../entities/permiso-justificacion.entity'
import { EntityManager } from 'typeorm'

@Injectable()
export class PermisoService extends BaseService {
  constructor(
    @Inject(PermisoRepository)
    private permisoRepository: PermisoRepository,
    private asignacionPuestoService: AsignacionPuestoService
  ) {
    super()
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    return await this.permisoRepository.obtenerPorId(id, transaccion)
  }

  async obtenerOmisionMarcado() {
    return await this.permisoRepository.obtenerOmisionMarcado()
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.permisoRepository.listar(paginacionQueryDto)
    const registrosPermisos = respuesta[0].map((r) => {
      const justificaciones = r.permisoJustificacion.map(
        (pj) => pj.idJustificacion
      )
      return {
        ...r,
        justificaciones,
      }
    })
    return [registrosPermisos, respuesta[1]]
  }

  async listarUnidadesDescendentes(idUnidad: string) {
    const respuesta = await this.permisoRepository.listarUnidadesDescendentes(
      idUnidad
    )
    if (!respuesta)
      throw new NotFoundException('No se tiene registradas unidades')

    const result = respuesta
      .filter(
        (unidad) =>
          unidad.nivel.grado === 3 &&
          unidad.id !== idUnidad &&
          unidad.estado === Status.ACTIVE
      )
      .map((elemt) => ({
        id: elemt.id,
        estado: elemt.estado,
        uuid: elemt.uuid,
        nombre: elemt.nombre,
        sigla: elemt.sigla,
        idOrganismoPadre: elemt.idOrganismoPadre,
        idRegional: elemt.idRegional,
        idGestion: elemt.idGestion,
        idNivel: elemt.idNivel,
        padreId: elemt.padreId,
        mpath: elemt.mpath,
      }))

    if (!result)
      throw new NotFoundException('No se encontraron unidades en este nivel')

    return { dependientes: result, ids: result.map((id) => id.id) }
  }

  async listarUnidadesAscendentes(idUnidad: string) {
    const respuesta = await this.permisoRepository.listarUnidadesAscendentes(
      idUnidad
    )
    return respuesta
  }

  async listarActivo(paginacionQueryDto: PaginacionQueryDto) {
    const respuesta = await this.permisoRepository.listarActivo(
      paginacionQueryDto
    )

    return respuesta
  }

  async listaPermisosSaldo() {
    const respuesta = await this.permisoRepository.listaPermisosSaldo()
    return respuesta
  }

  async obtenerPermisoVacacion() {
    const respuesta = await this.permisoRepository.obtenerPermisoVacacion()
    return respuesta
  }

  async listarPorTipo(
    idUsuario: string,
    esOmision: boolean,
    esRespaldoSalida: boolean
  ) {
    const asignacionPuesto =
      await this.asignacionPuestoService.obtenerTipoAsignacionFuncionarioPorUsuario(
        idUsuario
      )
    if (!asignacionPuesto || !asignacionPuesto.tipoAsignacion)
      throw new PreconditionFailedException(Messages.NOT_FOUND_ASIGNACION)

    const tipoFuncionario = [asignacionPuesto.tipoAsignacion]

    const permisos = await this.permisoRepository.listarParaSolicitud(
      tipoFuncionario,
      esOmision,
      esRespaldoSalida
    )

    // Si no hay permisos disponibles, retornar array vacío
    if (!permisos[0] || permisos[0].length === 0) {
      return [[], permisos[1]]
    }

    const permisosJustificaciones = permisos[0].map((permiso) => {
      const permisoJustificacion = permiso.permisoJustificacion.map(
        (permisoJustifacion) => permisoJustifacion.justificacion
      )
      return {
        ...permiso,
        permisoJustificacion,
      }
    })

    const cantidadPermitidas = await this.obtenerPorId(
      permisosJustificaciones[0].id
    )

    const cantidadDeOmisionesPermitidas = cantidadPermitidas?.cantidad

    const permisosJustificacionesConCantidad = permisos[0].map((permiso) => {
      const permisoJustificacion = permiso.permisoJustificacion.map(
        (permisoJustifacion) => permisoJustifacion.justificacion
      )
      return {
        ...permiso,
        permisoJustificacion,
        cantidadDeOmisionesPermitidas,
      }
    })
    return [permisosJustificacionesConCantidad, permisos[1]]
  }

  async crearJustificaciones(
    id: string,
    idsJustificaciones: string[] | undefined,
    usuarioAuditoria: string
  ) {
    if (idsJustificaciones && idsJustificaciones?.length > 0) {
      const justificaciones: Array<PermisoJustificacion> = []
      for (const idJustificacion of idsJustificaciones) {
        const justificacion = new PermisoJustificacion({
          idJustificacion,
          idPermiso: id,
          estado: Status.ACTIVE,
          usuarioCreacion: usuarioAuditoria,
        })
        justificaciones.push(justificacion)
      }

      await this.permisoRepository.crearPermisoJustificacion(justificaciones)
    }
  }

  async actualizarJustificaciones(
    id: string,
    idsJustificaciones: string[] | undefined,
    usuarioAuditoria: string
  ) {
    if (idsJustificaciones && idsJustificaciones.length === 0) {
      await this.permisoRepository.borrarPermisoJustificacion(id)
    }
    const justificacionesPermisos =
      await this.permisoRepository.obtenerJustificacionesPorIdPermiso(id)

    const justificacionesNuevas = idsJustificaciones?.filter(
      (idJustificacion) =>
        !justificacionesPermisos.some(
          (jp) => jp.idJustificacion === idJustificacion
        )
    )

    const justificacionesEliminar = justificacionesPermisos?.filter(
      (jp) => !idsJustificaciones?.includes(jp.idJustificacion)
    )

    if (justificacionesEliminar.length > 0) {
      await this.permisoRepository.borrarJustificacionesPorIdpermisoIdsJustifiaciones(
        id,
        justificacionesEliminar.map((jp) => jp.id)
      )
    }

    if (justificacionesNuevas && justificacionesNuevas.length > 0) {
      await this.crearJustificaciones(
        id,
        justificacionesNuevas,
        usuarioAuditoria
      )
    }
  }

  async crear(tipoPermisoDto: CrearPermisoDto, usuarioAuditoria: string) {
    const { tipoPermiso, justificaciones } = tipoPermisoDto
    const { sigla, nombre } = tipoPermiso

    try {
      const nombreFiltro = await this.permisoRepository.buscarPorNombre(nombre)

      if (nombreFiltro) {
        throw new PreconditionFailedException(PermisosMessages.NAME_DUPLICATE)
      }

      const tipoPermisoSigla = await this.permisoRepository.buscarPorSigla(
        sigla
      )

      if (tipoPermisoSigla) {
        throw new PreconditionFailedException(PermisosMessages.SIGLA_DUPLICATE)
      }

      const permiso = await this.permisoRepository.crear(
        tipoPermiso,
        usuarioAuditoria
      )
      await this.crearJustificaciones(
        permiso.id,
        justificaciones,
        usuarioAuditoria
      )
      return permiso
    } catch (error) {
      if (error instanceof PreconditionFailedException) {
        throw new NotFoundException(error.message)
      } else {
        throw new Error(error)
      }
    }
  }

  async actualizar(
    id: string,
    permisoDto: ActualizarPermisoDto,
    usuarioAuditoria: string
  ) {
    const { tipoPermiso, justificaciones } = permisoDto
    const { sigla, nombre } = tipoPermiso
    const permiso = await this.permisoRepository.obtenerPorId(id)
    if (!permiso) {
      throw new EntityNotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    const permisoPorNombre = await this.permisoRepository.buscarPorNombre(
      nombre
    )

    if (permisoPorNombre && permiso.id !== permisoPorNombre.id) {
      throw new PreconditionFailedException(PermisosMessages.NAME_DUPLICATE)
    }

    const permisoPorSigla = await this.permisoRepository.buscarPorSigla(sigla)

    if (permisoPorSigla && permiso.id !== permisoPorSigla.id) {
      throw new PreconditionFailedException(PermisosMessages.SIGLA_DUPLICATE)
    }

    if (!permiso.esEditable) {
      if (permiso.nombre !== nombre || permiso.sigla !== sigla) {
        throw new PreconditionFailedException(PermisosMessages.NOT_EDITABLE)
      }
    }

    await this.permisoRepository.actualizar(id, tipoPermiso, usuarioAuditoria)
    await this.actualizarJustificaciones(id, justificaciones, usuarioAuditoria)
    return { id }
  }

  async activar(idPermiso: string, usuarioAuditoria: string) {
    const tipoPermiso = await this.permisoRepository.obtenerPorId(idPermiso)
    if (!tipoPermiso) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const tipoPermisoDto = new CrearTipoPermisoDto()
    tipoPermisoDto.estado = Status.ACTIVE
    await this.permisoRepository.actualizar(
      idPermiso,
      tipoPermisoDto,
      usuarioAuditoria
    )
    return { id: idPermiso, estado: tipoPermisoDto.estado }
  }

  async inactivar(idPermiso: string, usuarioAuditoria: string) {
    const tipoPermiso = await this.permisoRepository.obtenerPorId(idPermiso)
    if (!tipoPermiso) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const tipoPermisoDto = new CrearTipoPermisoDto()
    tipoPermisoDto.estado = Status.INACTIVE
    await this.permisoRepository.actualizar(
      idPermiso,
      tipoPermisoDto,
      usuarioAuditoria
    )
    return { id: idPermiso, estado: tipoPermisoDto.estado }
  }

  async obtenerPermisoPorNombre(nombre: string) {
    return await this.permisoRepository.buscarPorNombre(nombre)
  }
}
