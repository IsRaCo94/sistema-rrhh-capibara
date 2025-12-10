import { BaseService } from '../../../common/base'
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  Query,
  UnauthorizedException,
} from '@nestjs/common'
import { UsuarioRepository } from '../repository/usuario.repository'
import {
  AccionesTokensProcesados,
  DIMENSION_FOTO_REPORTE_USUARIOS,
  estaHabilitadaValidacionDominioCorreos,
  formatoValidoImagen,
  RolesParaActualizarDatosUsuario,
  Status,
  USUARIO_NORMAL,
} from '../../../common/constants'
import { CrearUsuarioDto } from '../dto/crear-usuario.dto'
import { TextService } from '../../../common/lib/text.service'
import { MensajeriaService } from '../../external-services/mensajeria/mensajeria.service'
import { Messages } from '../../../common/constants/response-messages'
import { AuthorizationService } from '../../authorization/controller/authorization.service'
import { PersonaDto } from '../dto/persona.dto'
import { UsuarioRolRepository } from '../../authorization/repository/usuario-rol.repository'
import { ActualizarUsuarioRolDto } from '../dto/actualizar-usuario-rol.dto'
import { SegipService } from '../../external-services/iop/segip/segip.service'
import { ConfigService } from '@nestjs/config'
import { TemplateEmailService } from '../../../common/templates/templates-email.service'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { RolRepository } from '../../authorization/repository/rol.repository'
import { EntityManager } from 'typeorm'
import { PersonaRepository } from '../repository/persona.repository'
import { RolEnum } from 'src/core/authorization/rol.enum'
import { Configurations } from 'src/common/params'
import { JwtService } from '@nestjs/jwt'
import { TokensProcesadosRepository } from 'src/core/authentication/repository/tokensProcesados.repository'
import { TokensProcesados } from 'src/core/authentication/entity/tokens-procesados.entity'
import { ArchivoService } from 'src/common/lib/archivo.service'
import { DocumentoService } from 'src/application/admin/documentos/documentos.service'
import { TiposDocumento } from '../entity/persona.entity'
import { cleanText } from 'src/common/utils/file-upload.utils'
@Injectable()
export class UsuarioService extends BaseService {
  constructor(
    @Inject(UsuarioRepository)
    private usuarioRepositorio: UsuarioRepository,
    @Inject(UsuarioRolRepository)
    private usuarioRolRepositorio: UsuarioRolRepository,
    @Inject(RolRepository)
    private rolRepositorio: RolRepository,
    @Inject(PersonaRepository)
    private personaRepositorio: PersonaRepository,
    private readonly mensajeriaService: MensajeriaService,
    private readonly authorizationService: AuthorizationService,
    private readonly segipServices: SegipService,
    private configService: ConfigService,
    @Inject(JwtService)
    private readonly jwtService: JwtService,
    @Inject(TokensProcesadosRepository)
    private tokensProcesadosRepository: TokensProcesadosRepository,
    private archivoService: ArchivoService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async listar(
    @Query() paginacionQueryDto: FiltrosUsuarioDto
  ): Promise<[any[], number]> {
    const [listaUsuarios, total] =
      await this.usuarioRepositorio.listar(paginacionQueryDto)
    const resultado: any[] = [...listaUsuarios]
    for await (const usuario of resultado) {
      try {
        const documento = await this.obtenerImagenBase64(usuario.id)
        usuario.foto = documento ? documento : null
      } catch (error) {
        usuario.foto = null
      }
    }
    return [resultado, total] as [any[], number]
  }

  async obtenerImagenRedimensionadaBase64(nombreArchivo: string) {
    if (
      this.archivoService.existeArchivoFisico(
        `${process.env.STORAGE_NFS_FOTOS_PATH}`,
        nombreArchivo
      )
    ) {
      const ruta = `${process.env.STORAGE_NFS_FOTOS_PATH}${nombreArchivo}`
      const buffer = await this.archivoService.redimensionarImagen(
        ruta,
        DIMENSION_FOTO_REPORTE_USUARIOS,
        DIMENSION_FOTO_REPORTE_USUARIOS
      )
      return buffer.toString('base64')
    }
    return ''
  }

  async buscarUsuario(usuario: string) {
    return await this.usuarioRepositorio.buscarUsuario(usuario)
  }

  async crear(usuarioDto: CrearUsuarioDto, usuarioAuditoria: string) {
    // verificar si el usuario ya fue registrado
    const usuario = await this.usuarioRepositorio.buscarUsuarioPorCI(
      usuarioDto.persona
    )

    if (usuario) {
      throw new PreconditionFailedException(Messages.EXISTING_USER)
    }

    // verificar si el correo no esta registrado
    const correo = await this.usuarioRepositorio.buscarUsuarioPorCorreo(
      usuarioDto.correoElectronico
    )

    if (correo) {
      throw new PreconditionFailedException(Messages.EXISTING_EMAIL)
    }

    const { roles } = usuarioDto
    // Constrastación SEGIP (comentado para omitir validación)
    // const { persona } = usuarioDto
    // const contrastaSegip = await this.segipServices.contrastar(persona)

    // if (!contrastaSegip?.finalizado) {
    //   throw new PreconditionFailedException(contrastaSegip?.mensaje)
    // }

    const contrasena = TextService.generateShortRandomText()
    const datosCorreo = {
      correo: usuarioDto.correoElectronico,
      asunto: Messages.SUBJECT_EMAIL_ACCOUNT_ACTIVE,
    }

    const op = async (transaction: EntityManager) => {
      usuarioDto.contrasena = await TextService.encrypt(contrasena)
      usuarioDto.estado = Status.ACTIVE

      const persona = await this.personaRepositorio.crear(
        usuarioDto.persona,
        usuarioAuditoria,
        transaction
      )

      const usuario = await this.usuarioRepositorio.crear(
        persona.id,
        {
          ...usuarioDto,
          usuario: usuarioDto.usuario ?? usuarioDto?.persona?.nroDocumento,
        },
        usuarioAuditoria,
        transaction
      )

      await this.usuarioRolRepositorio.crear(
        usuario.id,
        roles,
        usuarioAuditoria,
        transaction
      )

      return { ...usuario, contrasenaGenerada: contrasena }
    }

    const crearResult = await this.usuarioRepositorio.runTransaction(op)

    await this.enviarCorreoContrasenia(
      datosCorreo,
      usuarioDto.persona.nroDocumento,
      contrasena
    ).catch((error) => {
      const mensaje = `Falló al enviar la contraseña del usuario por correo electrónico`
      this.logger.error(error, mensaje)
    })

    return crearResult
  }

  async crearConPersonaExistente(
    idPersona: string,
    nroDocumento: string,
    otrosDatos: { correoElectronico: string },
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      // verificar si el usuario ya fue registrado
      const usuario = await this.usuarioRepositorio.verificarExisteUsuarioPorCI(
        nroDocumento,
        transaction
      )

      if (usuario) {
        throw new PreconditionFailedException(Messages.EXISTING_USER)
      }

      const usuarioResult = await this.usuarioRepositorio.crear(
        idPersona,
        {
          estado: Status.ACTIVE,
          correoElectronico: otrosDatos?.correoElectronico,
          ciudadaniaDigital: true,
        },
        usuarioAuditoria,
        transaction
      )

      const rol = await this.rolRepositorio.buscarPorNombreRol(
        'USUARIO',
        transaction
      )

      if (!rol) {
        throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
      }

      await this.usuarioRolRepositorio.crear(
        usuarioResult.id,
        [rol.id],
        usuarioAuditoria,
        transaction
      )

      return usuarioResult
    }

    const result = await this.usuarioRepositorio.runTransaction(op)

    return { id: result.id, estado: result.estado }
  }

  async crearConCiudadaniaV2(
    personaCiudadania: PersonaDto,
    otrosDatos: { correoElectronico: string },
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const persona = new PersonaDto()
      // completar campos de Ciudadanía
      persona.tipoDocumento = personaCiudadania.tipoDocumento
      persona.nroDocumento = personaCiudadania.nroDocumento
      persona.fechaNacimiento = personaCiudadania.fechaNacimiento
      persona.nombres = personaCiudadania.nombres
      persona.primerApellido = personaCiudadania.primerApellido
      persona.segundoApellido = personaCiudadania.segundoApellido

      const usuario = await this.usuarioRepositorio.verificarExisteUsuarioPorCI(
        persona.nroDocumento,
        transaction
      )

      if (usuario) throw new PreconditionFailedException(Messages.EXISTING_USER)

      const rol = await this.rolRepositorio.buscarPorNombreRol(
        RolEnum.CIUDADANO_DIGITAL,
        transaction
      )

      if (!rol) {
        throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
      }

      const nuevaPersona = await this.personaRepositorio.crear(
        persona,
        usuarioAuditoria,
        transaction
      )

      const nuevoUsuario = await this.usuarioRepositorio.crear(
        nuevaPersona.id,
        {
          usuario: personaCiudadania.nroDocumento,
          estado: Status.NEW_USER,
          correoElectronico: otrosDatos?.correoElectronico,
          ciudadaniaDigital: true,
        },
        usuarioAuditoria,
        transaction
      )

      await this.usuarioRolRepositorio.crear(
        nuevoUsuario.id,
        [rol.id],
        usuarioAuditoria,
        transaction
      )

      return nuevoUsuario
    }

    const result = await this.usuarioRepositorio.runTransaction(op)

    return { id: result.id, estado: result.estado }
  }

  async activar(idUsuario: string, usuarioAuditoria: string) {
    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)
    const statusValid = [Status.CREATE, Status.INACTIVE, Status.PENDING]

    if (!(usuario && statusValid.includes(usuario.estado as Status))) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    await this.usuarioRepositorio.actualizarUsuario(
      idUsuario,
      {
        estado: Status.ACTIVE,
      },
      usuarioAuditoria
    )
    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )
    if (!usuarioActualizado) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }
    return { id: usuarioActualizado.id, estado: usuarioActualizado.estado }
  }

  async inactivar(idUsuario: string, usuarioAuditoria: string) {
    if (idUsuario === usuarioAuditoria) {
      throw new PreconditionFailedException(Messages.INACTIVATION_NOT_ALLOWED)
    }

    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)

    if (!usuario) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    await this.usuarioRepositorio.actualizarUsuario(
      idUsuario,
      {
        estado: Status.INACTIVE,
      },

      usuarioAuditoria
    )

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )

    if (!usuarioActualizado) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    return {
      id: usuarioActualizado.id,
      estado: usuarioActualizado.estado,
    }
  }

  async enviarCorreoContrasenia(
    datosCorreo: { correo: string; asunto: Messages },
    usuario: string,
    contrasena: string
  ) {
    const url = this.configService.get('URL_FRONTEND')
    const template = TemplateEmailService.armarPlantillaActivacionCuenta(
      url,
      usuario,
      contrasena
    )

    const result = await this.mensajeriaService.sendEmail(
      datosCorreo.correo,
      datosCorreo.asunto,
      template
    )
    return result.finalizado
  }

  async actualizarDatos(
    idUsuario: string,
    usuarioDto: ActualizarUsuarioRolDto,
    usuarioAuditoria: string,
    fotografia?: Express.Multer.File
  ) {
    const op = async (transaction: EntityManager) => {
      const usuario = await this.usuarioRepositorio.buscarPorId(
        idUsuario,
        transaction
      )

      if (!usuario) {
        throw new NotFoundException(Messages.INVALID_USER)
      }

      const { persona } = usuarioDto

      if (persona) {
        const personaResult = await this.personaRepositorio.buscarPersonaId(
          usuario.idPersona,
          transaction
        )
        if (!personaResult) {
          throw new PreconditionFailedException(Messages.INVALID_USER)
        }
      }
      const { correoElectronico, roles } = usuarioDto

      if (correoElectronico) {
        const existe = await this.usuarioRepositorio.buscarPorUsuarioYCorreo(
          idUsuario,
          correoElectronico,
          transaction
        )

        if (existe) {
          throw new PreconditionFailedException(Messages.EXISTING_EMAIL)
        }

        if (estaHabilitadaValidacionDominioCorreos()) {
          if (this.verificarCorreoValido(correoElectronico)) {
            throw new PreconditionFailedException(Messages.INVALID_EMAIL)
          }
        }

        await this.usuarioRepositorio.actualizarUsuario(
          idUsuario,
          {
            correoElectronico: correoElectronico,
            estado: Status.ACTIVE,
          },
          usuarioAuditoria,
          transaction
        )
      }

      if (fotografia) {
        let fotografiaUsuario =
          await this.documentoService.obtenerPorUsuario(idUsuario)
        if (!fotografiaUsuario) {
          const tipoExtensionImagen = fotografia.mimetype.split('/')[1]
          if (!formatoValidoImagen.includes(tipoExtensionImagen)) {
            throw new PreconditionFailedException(Messages.EXTENSION_NO_VALIDA)
          }
          fotografiaUsuario = await this.documentoService.crear(
            {
              nombrePublico: cleanText(fotografia.originalname),
              nombre: `${TextService.generateUuid()}.${tipoExtensionImagen}`,
              idUsuario: idUsuario,
              tipo: TiposDocumento.FOTOGRAFIA,
            },
            usuarioAuditoria,
            transaction
          )
        }
        if (!process.env.STORAGE_NFS_FOTOS_PATH) {
          throw new PreconditionFailedException(
            'No se ha configurado el directorio de fotografias.'
          )
        }
        await this.archivoService.escribirArchivoImagen(
          process.env.STORAGE_NFS_FOTOS_PATH,
          fotografiaUsuario.nombre,
          fotografia.buffer
        )
      }

      const rolesValidos = await this.rolRepositorio.listarRolesValidos(
        RolesParaActualizarDatosUsuario
      )
      const idsValidos = rolesValidos.map((r) => r.id)
      const rolesFiltrados = roles.filter((rolId) => idsValidos.includes(rolId))
      const rolesNoValidos = roles.filter(
        (rolId) => !idsValidos.includes(rolId)
      )
      if (rolesNoValidos.length > 0) {
        throw new BadRequestException(
          `Los roles proporcionados no corresponden a los permitidos`
        )
      }
      if (rolesFiltrados.length > 0) {
        await this.actualizarRoles(
          idUsuario,
          rolesFiltrados,
          usuarioAuditoria,
          transaction
        )
      }
      return { id: usuario.id }
    }

    const usuarioResult = await this.usuarioRepositorio.runTransaction(op)
    return { id: usuarioResult.id }
  }

  async actualizarRoles(
    id: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const usuarioRoles =
      await this.usuarioRolRepositorio.obtenerRolesPorUsuario(id, transaccion)

    const { inactivos, activos, nuevos } = this.verificarUsuarioRoles(
      usuarioRoles,
      roles
    )

    // ACTIVAR roles inactivos
    if (inactivos.length > 0) {
      await this.usuarioRolRepositorio.activar(
        id,
        inactivos,
        usuarioAuditoria,
        transaccion
      )
    }
    // INACTIVAR roles activos
    if (activos.length > 0) {
      await this.validarExistenciaDeUsuariosAdministradores(activos)
      await this.usuarioRolRepositorio.inactivar(
        id,
        activos,
        usuarioAuditoria,
        transaccion
      )
    }
    // CREAR nuevos roles
    if (nuevos.length > 0) {
      await this.usuarioRolRepositorio.crear(
        id,
        nuevos,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  verificarUsuarioRoles(
    usuarioRoles: Array<{
      rol: { id: string }
      estado: string
    }>,
    roles: Array<string>
  ) {
    const inactivos = roles.filter((rol) =>
      usuarioRoles.some(
        (usuarioRol) =>
          usuarioRol.rol.id === rol && usuarioRol.estado === Status.INACTIVE
      )
    )

    const activos = usuarioRoles
      .filter(
        (usuarioRol) =>
          !roles.includes(usuarioRol.rol.id) &&
          usuarioRol.estado === Status.ACTIVE
      )
      .map((usuarioRol) => usuarioRol.rol.id)

    const nuevos = roles.filter((rol) =>
      usuarioRoles.every((usuarioRol) => usuarioRol.rol.id !== rol)
    )

    return {
      activos,
      inactivos,
      nuevos,
    }
  }

  verificarCorreoValido(correo: string) {
    if (!Configurations.BLACK_LIST_EMAILS)
      throw new PreconditionFailedException(Messages.EXCEPTION_NOT_FOUND)
    const extensionCorreo = correo.split('@')
    return Configurations.BLACK_LIST_EMAILS.includes(extensionCorreo[1])
  }

  async buscarUsuarioPerfil(id: string, idRol: string) {
    const perfil = await this.buscarUsuarioId(id)

    let foto: string | null = null
    if (perfil) {
      const documento = await this.obtenerImagenBase64(perfil.id)
      foto = documento ? documento : null
    }

    return { ...perfil, idRol, foto }
  }

  async buscarUsuarioId(id: string) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(id)

    if (!usuario) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    return {
      id: usuario.id,
      usuario: usuario.usuario,
      ciudadania_digital: usuario.ciudadaniaDigital,
      estado: usuario.estado,
      roles: await Promise.all(
        usuario.usuarioRol
          .filter(
            (value) =>
              value.estado === Status.NEW_USER || value.estado === Status.ACTIVE
          )
          .map(async (usuarioRol) => {
            const { id, rol, nombre } = usuarioRol.rol
            const modulos =
              await this.authorizationService.obtenerPermisosPorRol(rol)
            return {
              idRol: id,
              rol,
              nombre,
              modulos,
            }
          })
      ),
      persona: usuario.persona,
    }
  }

  async buscarUsuarioPorCI(persona: PersonaDto) {
    return await this.usuarioRepositorio.buscarUsuarioPorCI(persona)
  }

  async actualizarContadorBloqueos(idUsuario: string, intento: number) {
    return await this.usuarioRepositorio.actualizarContadorBloqueos(
      idUsuario,
      intento
    )
  }

  async actualizarDatosBloqueo(
    idUsuario: string,
    codigo: string | null,
    fechaBloqueo: Date | null
  ) {
    return await this.usuarioRepositorio.actualizarDatosBloqueo(
      idUsuario,
      codigo,
      fechaBloqueo
    )
  }

  async actualizarDatosRecuperacion(idUsuario: string, codigo: string) {
    return await this.usuarioRepositorio.actualizarDatosRecuperacion(
      idUsuario,
      codigo
    )
  }

  async actualizarDatosActivacion(
    idUsuario: string,
    codigo: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    return await this.usuarioRepositorio.actualizarDatosActivacion(
      idUsuario,
      codigo,
      usuarioAuditoria,
      transaction
    )
  }

  async actualizarDatosTransaccionRecuperacion(
    idUsuario: string,
    codigo: string
  ) {
    return await this.usuarioRepositorio.actualizarDatosTransaccion(
      idUsuario,
      codigo
    )
  }

  async desbloquearCuenta(codigo: string) {
    const usuario =
      await this.usuarioRepositorio.buscarPorCodigoDesbloqueo(codigo)
    if (usuario?.fechaBloqueo) {
      await this.usuarioRepositorio.actualizar(
        usuario.id,
        {
          fechaBloqueo: null,
          intentos: 0,
          codigoDesbloqueo: null,
        },
        USUARIO_NORMAL
      )
    }
    return { codigo }
  }

  async actualizarDatosPersona(datosPersona: PersonaDto) {
    return await this.usuarioRepositorio.actualizarDatosPersona(datosPersona)
  }

  obtenerRolActual(
    roles: Array<{ idRol: string; rol: string }>,
    idRol: string | null | undefined
  ) {
    if (roles.length < 1) {
      throw new UnauthorizedException(`El usuario no cuenta con roles.`)
    }

    if (!idRol) {
      return roles[0]
    }

    const rol = roles.find((item) => item.idRol === idRol)
    if (!rol) {
      throw new UnauthorizedException(`Rol no permitido.`)
    }
    return rol
  }

  async obtenerCodigoTest(idUser: string) {
    return await this.usuarioRepositorio.obtenerCodigoTest(idUser)
  }

  async buscarRolPorId(idRol: string) {
    return await this.rolRepositorio.buscarPorId(idRol)
  }

  async validarExistenciaDeUsuariosAdministradores(
    rolesIdsAInactivar: string[]
  ) {
    const rolAdmin = await this.rolRepositorio.buscarPorNombreRol(
      RolEnum.ADMINISTRADOR
    )
    if (rolAdmin && rolesIdsAInactivar.includes(rolAdmin.id)) {
      const usuariosConRolAdministrador =
        await this.usuarioRolRepositorio.obtenerUsuariosConRolAdministrador()
      if (usuariosConRolAdministrador.length <= 1) {
        throw new PreconditionFailedException(
          'Debe haber al menos un usuario con el rol de Administrador. Asigna el rol de Administrador a otro usuario autorizado antes de quitarlo a este usuario.'
        )
      }
    }
  }

  async registrarTokenGenerado(
    token: string,
    hashToken: string,
    usuarioAuditoria: string
  ) {
    const tokenRefrescado = new TokensProcesados({
      accion: AccionesTokensProcesados.GENERARDO,
      usuarioCreacion: usuarioAuditoria,
      fechaCreacion: new Date(),
      hashToken,
      contador: 1,
      token,
    })

    await this.tokensProcesadosRepository.registrarTokenRefrescado(
      tokenRefrescado
    )
  }

  async activarNuevo(idUsuario: string, usuarioAuditoria: string) {
    this.verificarPermisos(idUsuario, usuarioAuditoria)
    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)
    if (!usuario) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    await this.usuarioRepositorio.actualizarUsuario(
      idUsuario,
      {
        estado: Status.NEW_USER,
      },

      usuarioAuditoria
    )
    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )
    if (!usuarioActualizado) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    return {
      id: usuarioActualizado.id,
      estado: usuarioActualizado.estado,
    }
  }

  verificarPermisos(usuarioAuditoria: string, id: string, rol?: string) {
    if (
      rol &&
      ![RolEnum.ADMINISTRADOR, RolEnum.RECURSOS_HUMANOS].includes(
        rol as RolEnum
      )
    ) {
      throw new ForbiddenException(
        'No tienes permiso para editar usuarios y roles'
      )
    }

    if (usuarioAuditoria === id) {
      throw new ForbiddenException(
        'No tienes permiso para modificar tu propia cuenta.'
      )
    }
  }

  async obtenerImagenBase64(idUsuario: string) {
    const fotografia =
      await this.usuarioRepositorio.buscarFotografiaPorIdUsuario(idUsuario)
    if (!fotografia) {
      return ''
    }
    const nombreArchivo = fotografia.nombre
    if (
      process.env.STORAGE_NFS_FOTOS_PATH &&
      this.archivoService.existeArchivoFisico(
        `${process.env.STORAGE_NFS_FOTOS_PATH}`,
        nombreArchivo
      )
    ) {
      const buffer = await this.archivoService.obtenerArchivoBase64(
        process.env.STORAGE_NFS_FOTOS_PATH,
        nombreArchivo
      )
      return buffer
    }
    return ''
  }
}
