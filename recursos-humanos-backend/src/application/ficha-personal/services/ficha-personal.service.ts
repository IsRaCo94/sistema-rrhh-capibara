import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { EntityManager } from 'typeorm'
import { FichaPersonalRepository } from '../repositories/ficha-personal.repository'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'

@Injectable()
export class FichaPersonalService extends BaseService {
  constructor(
    @Inject(FichaPersonalRepository)
    private fichaPersonalRepository: FichaPersonalRepository,
    private usuarioRepository: UsuarioRepository
  ) {
    super()
  }

  async crear(
    fichaPersonalDto: { idPersona: string },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const resultado = await this.fichaPersonalRepository.crear(
      fichaPersonalDto,
      usuarioAuditoria,
      transaction
    )
    return resultado
  }

  async obtenerPorPersona(
    usuarioAuditoria: string,
    rolToken: string,
    idPersonaABuscar: string
  ) {
    this.validacionSiUnUsuarioQuiereConsutalInfoQueNoLePertenece(
      usuarioAuditoria,
      rolToken,
      idPersonaABuscar
    )
    const resultado = await this.fichaPersonalRepository.obtenerPorPersona(
      idPersonaABuscar
    )
    return resultado
  }

  async obtenerPorId(idFichaPersonal: string) {
    const resultado = await this.fichaPersonalRepository.obtenerPorId(
      idFichaPersonal
    )
    return resultado
  }

  async validacionSiUnUsuarioQuiereConsutalInfoQueNoLePertenece(
    usuarioAuditoria: string,
    rolToken: string,
    idPersonaABuscar: string
  ) {
    if (rolToken === RolEnum.USUARIO) {
      const constUsuarioPersonaAbuscar =
        await this.usuarioRepository.buscarPorIdPersonaYIdUsuario(
          usuarioAuditoria,
          idPersonaABuscar
        )
      if (!constUsuarioPersonaAbuscar)
        throw new PreconditionFailedException('Información No Disponible')
    }
  }

  async verificarAccesoUsuarioFichaPersonal(
    usuarioAuditoria: string,
    rolToken: string,
    idFichaPersonal: string
  ) {
    const rolesValidos = [
      RolEnum.USUARIO,
      RolEnum.RECURSOS_HUMANOS,
      RolEnum.ADMINISTRADOR,
    ]
    if (!rolesValidos.includes(rolToken as RolEnum)) {
      throw new PreconditionFailedException(
        'No puede acceder a la ficha de personal solicitada.'
      )
    }
    if (
      [RolEnum.RECURSOS_HUMANOS, RolEnum.ADMINISTRADOR].includes(
        rolToken as RolEnum
      )
    ) {
      return
    }

    const esFichaPersonalDelSolicitante =
      await this.fichaPersonalRepository.obtenerFichaPersonalPorIdUsuariYIDFichaPersonal(
        usuarioAuditoria,
        idFichaPersonal
      )
    if (!esFichaPersonalDelSolicitante) {
      throw new PreconditionFailedException(
        'El solicitante no tiene acceso al recurso solicitado.'
      )
    }
  }

  async validarSiUsuarioPuedeCrearModificarDependenciaDeFichaPersonal(
    usuarioAuditoria: string,
    rolToken: string,
    idFichaPersonal: string
  ) {
    const rolesValidos = [RolEnum.USUARIO]
    if (!rolesValidos.includes(rolToken as RolEnum)) {
      throw new PreconditionFailedException('Rol No Valido')
    }

    const EsSuFichaDePersonal =
      await this.fichaPersonalRepository.obtenerFichaPersonalPorIdUsuariYIDFichaPersonal(
        usuarioAuditoria,
        idFichaPersonal
      )
    if (!EsSuFichaDePersonal) {
      throw new PreconditionFailedException(
        'No se puede acceder a esa información'
      )
    }
  }

  async obtenerTipoFuncionarioFichaPersonal(idFichaPersonal: string) {
    return await this.fichaPersonalRepository.obtenerTipoFuncionarioFichaPersonal(
      idFichaPersonal
    )
  }
}
