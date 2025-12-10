import { AsignacionHorarioRepository } from '../repository/asignacion-horarios.repository'
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  forwardRef,
} from '@nestjs/common'
import {
  CrearAsignacionHorarioDto,
  CreateAsignacionHorarioDto,
  UsuarioSinAsignacion,
} from '../dto/asignaciones-horarios.dto'
import { UpdateAsignacionHorarioDto } from '../dto/asignaciones-horarios.dto'
import { Messages } from '../../../common/constants/response-messages'
import { BaseService } from '../../../common/base/base-service'
import {
  HorarioPorDefecto,
  IdentificacionAsignacionHorario,
  Status,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { AsignacionHorario } from '../entity/asignacion-horario.entity'
import { AsistenciaService } from '../service/asistencia.service'
import { UnidadOrganizacional } from '../../../application/estructura-organizacional/entity/unidad-organizacional.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { FechaCorteService } from '../service/fecha-corte.service'
import { DateService } from '../../../common/lib/date.service'
import { EntityManager } from 'typeorm'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { UnidadOrganizacionalRepository } from '../../../application/estructura-organizacional/repository/unidad-organizacional.repository'
import { FiltrosHorarioDto } from '../dto/filtro-asignacion-horarios'

@Injectable()
export class AsignacionHorariosService extends BaseService {
  constructor(
    @Inject(AsignacionHorarioRepository)
    private asignacionHorarioRepository: AsignacionHorarioRepository,
    @Inject(UsuarioRepository)
    private usuarioRepositorio: UsuarioRepository,
    @Inject(UnidadOrganizacionalRepository)
    private unidadOrganizacionalRepository: UnidadOrganizacionalRepository,
    @Inject(forwardRef(() => AsistenciaService))
    private asistenciaService: AsistenciaService,
    private fechaCorteService: FechaCorteService
  ) {
    super()
  }
  async obtenerAsignacionDeUsuario(
    fecha: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    const query =
      await this.asignacionHorarioRepository.obtenerAsignacionDeUsuario(
        fecha,
        transaction,
        idsUsuarios
      )
    query.forEach((usuario) => {
      usuario.asignacionesHorarios.sort((a, b) => b.prioritario - a.prioritario)
    })
    return query
  }

  async crear(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    return await this.asignacionHorarioRepository.crear(
      asignacionHorarioDto,
      usuarioAuditoria
    )
  }

  async guardarActualizarAsignacion(
    asignacion: Partial<AsignacionHorario>,
    transaction?: EntityManager
  ) {
    return await this.asignacionHorarioRepository.guardarAsignacion(
      asignacion,
      transaction
    )
  }

  async guardarAsignacionHorario(
    usuarios: Array<UsuarioSinAsignacion>,
    asignacion: CrearAsignacionHorarioDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await Promise.all(
      usuarios.map(async (usuario) => {
        const asignacionHorario = new AsignacionHorario({
          lunes: asignacion.lunes,
          martes: asignacion.martes,
          miercoles: asignacion.miercoles,
          jueves: asignacion.jueves,
          viernes: asignacion.viernes,
          sabado: asignacion.sabado,
          domingo: asignacion.domingo,
          prioritario: asignacion.prioritario,
          idHorarios: asignacion.horarioid,
          idUsuarios: usuario.idUsuario,
          usuarioCreacion: usuarioAuditoria,
        })
        return await this.asignacionHorarioRepository.guardarAsignacion(
          asignacionHorario,
          transaccion
        )
      })
    )
  }

  async obtenerHorarioPrincipal(transaction?: EntityManager) {
    return await this.asignacionHorarioRepository.obtenerHorarioPrincipal(
      transaction
    )
  }

  async obtenerUsuariosSinHorarioAsignado(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager,
    filtroIdsUsuarios?: string[]
  ) {
    const usuariosConHorarioAsignado =
      await this.asignacionHorarioRepository.obtenerUsuariosConHorarioAsignado(
        fechaActualYYYYMMDD,
        transaction,
        filtroIdsUsuarios
      )

    const usuariosConAsignacionPuestoActivo =
      await this.usuarioRepositorio.listarUsuariosConAsignacionPuestoActivo(
        filtroIdsUsuarios,
        transaction
      )

    const arrayUsuariosConAsignacionPuestoActivo =
      usuariosConAsignacionPuestoActivo.map(
        (usuarioConAsignacionPuestoActivo) => [
          usuarioConAsignacionPuestoActivo.id,
          `${usuarioConAsignacionPuestoActivo.persona.nombres} ${usuarioConAsignacionPuestoActivo.persona.primerApellido} ${usuarioConAsignacionPuestoActivo.persona.segundoApellido}`,
        ]
      )

    const usuariosFaltantes = arrayUsuariosConAsignacionPuestoActivo.filter(
      (usuario) => {
        return !usuariosConHorarioAsignado.some((asignacionHorario) => {
          return asignacionHorario.idUsuarios === usuario[0]
        })
      }
    )

    const usuariosSinHorario = usuariosFaltantes.map((usuario) => {
      const [idUsuario, nombreUsuario] = usuario
      const usuarioFaltante: {
        idUsuario: string | undefined
        nombreUsuario: string | undefined
      } = {
        idUsuario: idUsuario,
        nombreUsuario: '',
      }
      if (
        usuariosConHorarioAsignado.every((asignacionHorario) => {
          return asignacionHorario.idUsuarios !== idUsuario
        })
      ) {
        usuarioFaltante.nombreUsuario = nombreUsuario
      }
      return usuarioFaltante
    })

    return {
      usuariosFaltantes: usuariosSinHorario,
      cantidadUsuariosFaltantes: usuariosSinHorario.length,
    }
  }

  async obtenerUsuariosConHorarioNoVigente(
    fechaActualYYYYMMDD: string,
    transaction?: EntityManager
  ) {
    return await this.asignacionHorarioRepository.obtenerUsuariosConHorarioNoVigente(
      fechaActualYYYYMMDD,
      transaction
    )
  }

  async crearConOrganizacion(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    return await this.asignacionHorarioRepository.crearConOrganizacion(
      asignacionHorarioDto,
      usuarioAuditoria
    )
  }

  async crearTodo(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const fechaCorteActivo =
        await this.fechaCorteService.obtenerFechaCorteEnCursoPorFecha(
          DateService.obtenerFechaActualYYYYMMDD(),
          transaction
        )

      if (!fechaCorteActivo)
        throw new PreconditionFailedException(Messages.FECHA_CORTE_NO_EN_CURSO)

      const asignacion = await this.registroMasivo(
        asignacionHorarioDto,
        usuarioAuditoria,
        transaction
      )
      const fecha = DateService.obtenerFechaActualYYYYMMDD()
      await this.asistenciaService.generarFicha(fecha, transaction)
      return asignacion
    }
    await this.asignacionHorarioRepository.runTransaction(op)
  }

  async registroMasivo(
    asignacionHorarioDto: CreateAsignacionHorarioDto,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const {
      lunes,
      martes,
      miercoles,
      jueves,
      viernes,
      sabado,
      domingo,
      prioritario,
      horarioid,
      destinatarios,
      usuariosExcluidos,
    } = asignacionHorarioDto

    const usuariosDestinatarios = destinatarios.filter(
      (destinatario) => destinatario.split('-')[1] === 'U'
    )

    const organizacionesDestinatarios = destinatarios.filter(
      (destinatario) => destinatario.split('-')[1] === 'O'
    )

    if (
      usuariosDestinatarios.length === 0 &&
      organizacionesDestinatarios.length === 0 &&
      destinatarios.some((destinatario) => destinatario.split('-')[1] !== 'T')
    ) {
      throw new BadRequestException('Debe seleccionar al menos un usuario.')
    }

    if (
      organizacionesDestinatarios.length === 0 &&
      usuariosDestinatarios.length === 0 &&
      destinatarios.some((destinatario) => destinatario.split('-')[1] !== 'T')
    ) {
      throw new BadRequestException(
        'Debe seleccionar al menos una organización.'
      )
    }

    if (
      destinatarios.some(
        (destinatario) => destinatario.split('-')[1] !== 'T'
      ) &&
      usuariosDestinatarios.length > 0
    ) {
      const usuariosConHorarioAsignado =
        await this.asignacionHorarioRepository.destinatariosExistentes(
          usuariosDestinatarios.map((usuario) => usuario.split('-')[0]),
          horarioid,
          transaction
        )

      if (usuariosConHorarioAsignado[1] > 0) {
        throw new BadRequestException(
          'Uno o más usuarios ya tienen asignada un horario.'
        )
      }

      const usuariosOrganizacionConHorarioAsignado = await Promise.all(
        organizacionesDestinatarios.map(async (organizacion) => {
          const usuariosOrganizacion =
            await this.asignacionHorarioRepository.usuariosOrganizacion(
              organizacion.split('-')[0],
              usuariosExcluidos,
              transaction
            )
          const usuariosConHorarioAsignado =
            await this.asignacionHorarioRepository.destinatariosExistentes(
              usuariosOrganizacion.map((usuario) => usuario.id),
              horarioid,
              transaction
            )
          return usuariosConHorarioAsignado
        })
      )

      const usuariosConHorarioAsignadoOrganizacion =
        usuariosOrganizacionConHorarioAsignado.filter(
          (usuariosConHorarioAsignado) => usuariosConHorarioAsignado[1] > 0
        )

      if (usuariosConHorarioAsignadoOrganizacion.length > 0) {
        throw new BadRequestException(
          'Uno o más usuarios de las organizaciones seleccionadas ya tienen asignada un horario.'
        )
      }
    }

    const horario = await this.asignacionHorarioRepository.horario(
      horarioid,
      transaction
    )
    const usuarios: Usuario[] = []
    const organizaciones: UnidadOrganizacional[] = []
    for (const destinatario of destinatarios) {
      const [id, tipo] = destinatario.split('-')
      if (tipo === 'O') {
        const organizacion =
          await this.asignacionHorarioRepository.organizacion(id, transaction)
        if (organizacion) {
          organizaciones.push(organizacion)
        }
      } else if (tipo === 'U') {
        const usuario = await this.asignacionHorarioRepository.usuario(
          id,
          transaction
        )
        if (usuario) {
          usuarios.push(usuario)
        }
      } else if (tipo === 'T') {
        const todosUsuarios = await this.obtenerSinHorario(
          usuariosExcluidos,
          transaction
        )
        usuarios.push(...todosUsuarios)
      }
    }

    const asignacionHorarios = await Promise.all(
      organizaciones.map(async (unidadOrganizacional) => {
        const usuariosOrganizacion =
          await this.asignacionHorarioRepository.usuariosOrganizacion(
            unidadOrganizacional.id,
            usuariosExcluidos,
            transaction
          )
        return await Promise.all(
          usuariosOrganizacion.map(async (usuario) => {
            if (horario) {
              const asignacionHorario = new AsignacionHorario({
                lunes: lunes,
                martes: martes,
                miercoles: miercoles,
                jueves: jueves,
                viernes: viernes,
                sabado: sabado,
                domingo: domingo,
                prioritario: prioritario,
                horario: horario,
                usuario: usuario,
                usuarioCreacion: usuarioAuditoria,
              })
              return await this.guardarAsignacion(
                asignacionHorario,
                transaction
              )
            }
            return null
          })
        )
      })
    )

    const usuariosIndividuales = await Promise.all(
      usuarios.map(async (usuario) => {
        if (horario) {
          const asignacionHorario = new AsignacionHorario({
            lunes: lunes,
            martes: martes,
            miercoles: miercoles,
            jueves: jueves,
            viernes: viernes,
            sabado: sabado,
            domingo: domingo,
            prioritario: prioritario,
            horario: horario,
            usuario: usuario,
            usuarioCreacion: usuarioAuditoria,
          })
          return await this.guardarAsignacion(asignacionHorario, transaction)
        }
        return null
      })
    )

    const allAsignacionHorarios = asignacionHorarios.flat()
    const filteredAsignacionHorarios = allAsignacionHorarios.filter(
      (asignacionHorario) => asignacionHorario !== null
    )
    return [...filteredAsignacionHorarios, ...usuariosIndividuales]
  }

  async guardarAsignacion(
    asignacionHorario: AsignacionHorario,
    transaction?: EntityManager
  ) {
    const maximaAsignacion =
      await this.asignacionHorarioRepository.obtenerAsignacionMaxima(
        Number(asignacionHorario.usuario.id),
        DateService.obtenerFechaActualYYYYMMDD(),
        transaction
      )
    const asignacionHorarioNuevaPrioridad = new AsignacionHorario({
      ...asignacionHorario,
      prioritario: 1 + (maximaAsignacion ? maximaAsignacion.max : 0),
    })
    return await this.asignacionHorarioRepository.guardarAsignacion(
      asignacionHorarioNuevaPrioridad,
      transaction
    )
  }

  async listarAsignacionesHorario(paginacionQueryDto: FiltrosHorarioDto) {
    const asignacionesHorario = await this.asignacionHorarioRepository.listar(
      paginacionQueryDto
    )
    const asignacionesHorarioOrdenadas = asignacionesHorario[0].map(
      (asignacionHorario) => {
        const periodosOrdenado = asignacionHorario.horario?.periodos?.sort(
          (primerPeriodo, segundoPeriodo) => {
            const horaEntradaPrimerPeriodo = DateService.convertirHora(
              primerPeriodo.horaEntrada
            )
            const horaEntradaSegundoPeriodo = DateService.convertirHora(
              segundoPeriodo.horaEntrada
            )
            if (horaEntradaPrimerPeriodo.isBefore(horaEntradaSegundoPeriodo))
              return -1
            return 1
          }
        )
        return {
          ...asignacionHorario,
          horario: {
            ...asignacionHorario.horario,
            periodos: periodosOrdenado,
          },
        }
      }
    )
    return [asignacionesHorarioOrdenadas, asignacionesHorario[1]]
  }

  async listarPorGrupo(grupo: string) {
    return await this.asignacionHorarioRepository.listarPorGrupo(grupo)
  }

  async actualizarDatos(
    id: string,
    asignacionHorarioDto: UpdateAsignacionHorarioDto,
    usuarioAuditoria: string
  ) {
    const asignacionHorario =
      await this.asignacionHorarioRepository.buscarPorId(id)
    if (!asignacionHorario) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }
    await this.asignacionHorarioRepository.actualizar(
      id,
      asignacionHorarioDto,
      usuarioAuditoria
    )
    return { id }
  }

  async inactivarTodos(
    excluidos: string[],
    usuarioAuditoria: string,
    filtro: string
  ) {
    let desigHoras: AsignacionHorario[]

    if (filtro) {
      desigHoras = await this.asignacionHorarioRepository.buscarPorFiltro(
        filtro
      )
    } else {
      desigHoras = await this.asignacionHorarioRepository.buscarTodos()
    }

    const desigHoraIds = desigHoras
      .filter((desigHora) => !excluidos.includes(desigHora.id))
      .map((desigHora) => desigHora.id)

    return await this.inactivarMultiple(desigHoraIds, usuarioAuditoria)
  }

  async inactivarAsignacionesPorIdHorario(ids: string[]) {
    return await this.asignacionHorarioRepository.inactivarAsignacionesPorIdsHorario(
      ids
    )
  }

  async inactivarMultiple(desigHoraIds: string[], usuarioAuditoria: string) {
    const results: { id: string; estado: string }[] = await Promise.all(
      desigHoraIds.map(async (id) => {
        const result = await this.inactivar(id, usuarioAuditoria)
        return result
      })
    )

    return results
  }

  async inactivar(idDesigHora: string, usuarioAuditoria: string) {
    const desigHora = await this.asignacionHorarioRepository.buscarPorId(
      idDesigHora
    )
    if (!desigHora) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const desigHoraDto = new CreateAsignacionHorarioDto()
    desigHoraDto.estado = Status.INACTIVE
    await this.asignacionHorarioRepository.actualizar(
      idDesigHora,
      desigHoraDto,
      usuarioAuditoria
    )
    return { id: idDesigHora, estado: desigHoraDto.estado }
  }

  async activarTodos(
    excluidos: string[],
    usuarioAuditoria: string,
    filtro: string
  ) {
    let desigHoras: AsignacionHorario[]

    if (filtro) {
      desigHoras = await this.asignacionHorarioRepository.buscarPorFiltro(
        filtro
      )
    } else {
      desigHoras = await this.asignacionHorarioRepository.buscarTodos()
    }

    const desigHoraIds = desigHoras
      .filter((desigHora) => !excluidos.includes(desigHora.id))
      .map((desigHora) => desigHora.id)

    return await this.activarMultiple(desigHoraIds, usuarioAuditoria)
  }

  async activarMultiple(desigHoraIds: string[], usuarioAuditoria: string) {
    const results: { id: string; estado: string }[] = await Promise.all(
      desigHoraIds.map(async (id) => {
        const result = await this.activar(id, usuarioAuditoria)
        return result
      })
    )

    return results
  }

  async activar(idDesigHora: string, usuarioAuditoria: string) {
    const desigHora = await this.asignacionHorarioRepository.buscarPorId(
      idDesigHora
    )
    if (!desigHora) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const desigHoraDto = new CreateAsignacionHorarioDto()
    desigHoraDto.estado = Status.ACTIVE
    await this.asignacionHorarioRepository.actualizar(
      idDesigHora,
      desigHoraDto,
      usuarioAuditoria
    )
    return { id: idDesigHora, estado: desigHoraDto.estado }
  }

  async obtenerSinHorario(idUsuarios: string[], transaction: EntityManager) {
    return await this.usuarioRepositorio.listarUsuariosParaAsignarHorarios(
      idUsuarios,
      transaction
    )
  }

  async obtenerUsuariosSinHorario() {
    const usuariosDatos =
      await this.usuarioRepositorio.listarUsuariosParaAsignarHorarios([])
    const usuariosConIdModificado = usuariosDatos.map((usuario) => {
      const nombresCompletos = `${usuario.persona.nombres} ${usuario.persona.primerApellido} ${usuario.persona.segundoApellido}`
      return {
        id: usuario.id,
        nombres: nombresCompletos,
      }
    })
    return usuariosConIdModificado
  }

  async usuarioOrganizacion() {
    const usuariosDatos =
      await this.usuarioRepositorio.listarUsuariosParaAsignarHorarios([])
    const usuariosConIdModificado = usuariosDatos.map((usuario) => {
      const idModificado =
        `${usuario.id}` + IdentificacionAsignacionHorario.USUARIO
      const nombresCompletos = `${usuario.persona.nombres} ${usuario.persona.primerApellido} ${usuario.persona.segundoApellido}`
      return {
        id: idModificado,
        nombres: nombresCompletos,
        nroDocumento: usuario.persona.nroDocumento,
        unidad:
          usuario.asignacionPuesto && usuario.asignacionPuesto.length > 0
            ? usuario.asignacionPuesto[0].puesto.unidadOrganizacional.nombre
            : usuario.asignacionPuestoEventual &&
              usuario.asignacionPuestoEventual.length > 0
            ? usuario.asignacionPuestoEventual[0].puestoEventual
                .unidadOrganizacional.nombre
            : '',
      }
    })

    const unidadOrganizacionalesdatos =
      await this.unidadOrganizacionalRepository.listarUnidadesConUsuariosSinAsignacionDeHorario()

    const unidadOrganizacionalConIdModificado = unidadOrganizacionalesdatos.map(
      (unidadOrganizacional) => {
        const idModificado =
          `${unidadOrganizacional.id}` +
          IdentificacionAsignacionHorario.ORGANZACION
        return {
          id: idModificado,
          nombres: unidadOrganizacional.nombre,
          sigla: unidadOrganizacional.sigla,
        }
      }
    )

    return {
      usuarios: usuariosConIdModificado,
      unidades: unidadOrganizacionalConIdModificado,
    }
  }

  async obtenerAsignacionMaxima(
    idUsuario: number,
    dia: string,
    transaccion?: EntityManager
  ) {
    return await this.asignacionHorarioRepository.obtenerAsignacionMaxima(
      idUsuario,
      dia,
      transaccion
    )
  }

  async usuarioTieneRelacionConHorarioPorDefecto(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const horarioPrincipal = await this.obtenerHorarioPrincipal(transaccion)
    if (!horarioPrincipal) {
      throw new BadRequestException('No existe el horario por defecto.')
    }

    return await this.asignacionHorarioRepository.obtenerAsignaconPorIdUsuarioEIdHorario(
      idUsuario,
      horarioPrincipal.id,
      transaccion
    )
  }

  async crearAsignacionPorDefectoDefecto(
    idUsuario: string,
    estado: string,
    transaccion?: EntityManager
  ) {
    const horarioPrincipal = await this.obtenerHorarioPrincipal(transaccion)
    if (!horarioPrincipal) {
      throw new BadRequestException('No Existe el horario por defecto.')
    }
    const asignacionHorario = new AsignacionHorario({
      lunes: HorarioPorDefecto.lunes,
      martes: HorarioPorDefecto.lunes,
      miercoles: HorarioPorDefecto.miercoles,
      jueves: HorarioPorDefecto.jueves,
      viernes: HorarioPorDefecto.viernes,
      sabado: HorarioPorDefecto.sabado,
      domingo: HorarioPorDefecto.domingo,
      prioritario: 0,
      idHorarios: horarioPrincipal.id,
      usuarioCreacion: USUARIO_SISTEMA,
      estado: estado,
      idUsuarios: idUsuario,
    })
    return await this.asignacionHorarioRepository.guardarAsignacionDefecto(
      asignacionHorario,
      transaccion
    )
  }
}
