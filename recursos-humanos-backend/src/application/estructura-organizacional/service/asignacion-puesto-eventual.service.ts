import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { AsignarPuestoEventualDto } from '../dto/asignacion-puesto-eventual.dto'
import { AsignacionPuestoEventualRepository } from '../repository/asignacion-puesto-eventual.repository'
import { AsignacionPuestoRepository } from '../repository/asignacion-puesto.repository'

@Injectable()
export class AsignacionPuestoEventualService extends BaseService {
  constructor(
    @Inject(AsignacionPuestoEventualRepository)
    private asignacionPuestoEventualRepositorio: AsignacionPuestoEventualRepository,
    @Inject(AsignacionPuestoRepository)
    private asignacionPuestoRepositorio: AsignacionPuestoRepository
  ) {
    super()
  }

  async asignarPuestoEventual(
    asignarPuestoEventualDto: AsignarPuestoEventualDto,
    usuarioAuditoria: string
  ) {
    const asignacionPuestoExistente =
      await this.asignacionPuestoRepositorio.obtenerAsignacionPuestoPorIdUsuario(
        asignarPuestoEventualDto.idUsuario
      )
    if (asignacionPuestoExistente) {
      throw new PreconditionFailedException(
        'El usuario ya tiene un puesto asignado.'
      )
    }
    const asignacionPuestoEventualExistente =
      await this.asignacionPuestoEventualRepositorio.buscarPorIdUsuario(
        asignarPuestoEventualDto.idUsuario
      )

    if (asignacionPuestoEventualExistente) {
      throw new PreconditionFailedException(
        'El usuario ya tiene un puesto eventual asignado.'
      )
    }
    // cramos la fecha de inicio el momento de crear la asignacion
    asignarPuestoEventualDto.fechaInicio = new Date()
    return await this.asignacionPuestoEventualRepositorio.asignarPuestoEventual(
      asignarPuestoEventualDto,
      usuarioAuditoria
    )
  }

  async removerAsignacionPuestoEventual(id: string, usuarioAuditoria: string) {
    return await this.asignacionPuestoEventualRepositorio.removerAsignacionPuestoEventual(
      id,
      usuarioAuditoria
    )
  }

  async obtenerDeEventual(idUsuario: string) {
    const resultados = await this.obtenerResultados(idUsuario)

    const deEv =
      resultados.length > 0 ? this.procesarResultado(resultados[0]) : null

    return { deEv }
  }

  private async obtenerResultados(idUsuario: string) {
    return this.asignacionPuestoEventualRepositorio.obtenerResultados(idUsuario)
  }

  private procesarResultado(primerResultado: any) {
    return {
      estado: primerResultado.estado ?? '',
      usuario: {
        estado: primerResultado.usuario?.estado ?? '',
        usuarioRol: (primerResultado.usuario?.usuarioRol || []).map(
          (usuarioRolItem: any) => ({
            estado: usuarioRolItem?.estado ?? '',
            rol: { rol: usuarioRolItem?.rol?.rol ?? '' },
          })
        ),
        persona: {
          nombres: primerResultado.usuario?.persona?.nombres ?? '',
          primerApellido:
            primerResultado.usuario?.persona?.primerApellido ?? '',
          segundoApellido:
            primerResultado.usuario?.persona?.segundoApellido ?? '',
        },
      },
      puesto: {
        nombre: primerResultado.puestoEventual?.nombre ?? '',
        unidadOrganizacional: {
          nombre:
            primerResultado.puestoEventual?.unidadOrganizacional?.nombre ?? '',
          idDependencia:
            primerResultado.puestoEventual?.unidadOrganizacional
              ?.idOrganismoPadre ?? '',
          nivel: 2,
        },
      },
    }
  }
}
