import { Inject, Injectable } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { UsuarioSolicitudSalidaRepository } from '../repository/usuario-solicitud-salida.repository'
import { EntityManager } from 'typeorm'
import { ParametroRepository } from '../../../application/parametro/parametro.repository'
import { FiltroBoletasSalidaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { DateService } from '../../../common/lib/date.service'
import { UsuarioSolicitudSalida } from '../entities/usuario-solicitud-salida.entity'

@Injectable()
export class UsuarioSolicitudSalidaService extends BaseService {
  constructor(
    @Inject(UsuarioSolicitudSalidaRepository)
    private solicitudSalidaUsuarioRepository: UsuarioSolicitudSalidaRepository,
    private readonly parametroRepository: ParametroRepository,
    private usuarioService: UsuarioService
  ) {
    super()
  }

  async crear({
    idUsuario,
    idSolicitudSalida,
    usuarioAuditoria,
    transaction,
  }: {
    idUsuario: string
    idSolicitudSalida: string
    usuarioAuditoria: string
    transaction?: EntityManager
  }) {
    const result = await this.solicitudSalidaUsuarioRepository.crear(
      idUsuario,
      idSolicitudSalida,
      usuarioAuditoria,
      transaction
    )
    return result
  }

  async listarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaccion?: EntityManager
  ) {
    const result =
      await this.solicitudSalidaUsuarioRepository.listarPorIdSolicitudSalida(
        idSolicitudSalida,
        transaccion
      )
    return result
  }

  /*  async obtenerBoletasSalida(filtroQueryDto: FiltroAsistenciaDto) {
    const result =
      await this.solicitudSalidaUsuarioRepository.obtenerBoletasSalida(
        filtroQueryDto
      )

    return result
  } */

  async obtenerBoletasSalida(filtroQueryDto: FiltroBoletasSalidaDto) {
    if (
      filtroQueryDto.usuarios?.includes('-1') &&
      filtroQueryDto.tipoFuncionario
    ) {
      filtroQueryDto.usuarios = (
        await this.usuarioService.obtenerUsuariosConPuesto({
          idParametricaTipoFuncionario: filtroQueryDto.tipoFuncionario[0],
          periodoId: filtroQueryDto.periodo,
          fechaFin: filtroQueryDto.fechaHasta
            ? DateService.obtenerFormatoYYYYMMDD(filtroQueryDto.fechaHasta)
            : undefined,
          fechaInicio: filtroQueryDto.fechaDesde
            ? DateService.obtenerFormatoYYYYMMDD(filtroQueryDto.fechaDesde)
            : undefined,
          idsUnidadOrganizacional: filtroQueryDto.unidadOrganizacional,
        })
      ).map((usuario) => {
        return usuario.id
      })
    }
    if (filtroQueryDto.tipoFuncionario) {
      return await this.solicitudSalidaUsuarioRepository.obtenerBoletasSalida(
        filtroQueryDto
      )
    }

    return await this.solicitudSalidaUsuarioRepository.obtenerBoletasSalida(
      filtroQueryDto
    )
  }

  async eliminarPorIdSolicitudSalida(
    idSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    const result =
      await this.solicitudSalidaUsuarioRepository.eliminarPorIdSolicitudSalida(
        idSolicitudSalida,
        transaction
      )
    return result
  }

  async eliminarPorIdSolicitudSalidaYIdUsuario(
    idSolicitudSalida: string,
    idUsuario: string,
    transaction?: EntityManager
  ) {
    return await this.solicitudSalidaUsuarioRepository.eliminarPorIdSolicitudSalidaYIdUsuario(
      idSolicitudSalida,
      idUsuario,
      transaction
    )
  }

  async listarPorIdsSolicitudSalida(
    idsSolicitudSalida: string[],
    transaction?: EntityManager
  ) {
    const result =
      await this.solicitudSalidaUsuarioRepository.listarPorIdsSolicitudSalida(
        idsSolicitudSalida,
        transaction
      )
    return result
  }

  async crearUsuarioSolicitudMasivo(
    usuariosSolicitud: UsuarioSolicitudSalida[],
    transaccion?: EntityManager
  ) {
    return await this.solicitudSalidaUsuarioRepository.crearUsuarioSolicitudMasivo(
      usuariosSolicitud,
      transaccion
    )
  }

  async eliminarUsusarioSolicitudPorId(
    idUsuarioSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await this.solicitudSalidaUsuarioRepository.eliminarUsuarioSolicitudPorId(
      idUsuarioSolicitudSalida,
      transaction
    )
  }

  async obtenerUsuariosSolicitudPorId(
    idUsuarioSolicitudSalida: string,
    transaction?: EntityManager
  ) {
    return await this.solicitudSalidaUsuarioRepository.obtenerUsuariosSolicitudPorId(
      idUsuarioSolicitudSalida,
      transaction
    )
  }
}
