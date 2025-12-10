import { BaseService } from '../../../common/base/base-service'
import {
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
  CodigoParametricas,
  Status,
  TiposDocumento,
  USUARIO_NORMAL,
  formatoValidoImagen,
  DIMENSION_FOTO_REPORTE_USUARIOS,
  USUARIO_SISTEMA,
} from '../../../common/constants'
import { CrearUsuarioDto } from '../dto/crear-usuario.dto'
import { TextService } from '../../../common/lib/text.service'
import { MensajeriaService } from '../../external-services/mensajeria/mensajeria.service'
import { Messages } from '../../../common/constants/response-messages'
import { AuthorizationService } from '../../authorization/controller/authorization.service'
import { PersonaDto } from '../dto/persona.dto'
import { UsuarioRolRepository } from '../../authorization/repository/usuario-rol.repository'
import { ActualizarUsuarioRolDto } from '../dto/actualizar-usuario-rol.dto'
import { ConfigService } from '@nestjs/config'
import { TemplateEmailService } from '../../../common/templates/templates-email.service'
import {
  FiltrosUsuarioDto,
  FiltrosUsuarioSancionDto,
} from '../dto/filtros-usuario.dto'
import { RolRepository } from '../../authorization/repository/rol.repository'
import { EntityManager } from 'typeorm'
import {
  NuevaContrasenaDto,
  RecuperarCuentaDto,
  ValidarRecuperarCuentaDto,
} from '../dto/recuperar-cuenta.dto'
import { FrontEndConfig } from '../../../common/interfaces/frontend.config'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { FichaPersonalService } from '../../../application/ficha-personal/services/ficha-personal.service'
import { AsignacionPuestoService } from '../../../application/estructura-organizacional/service/asignacion-puesto.service'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { RolEnum } from '../../authorization/rol.enum'
import { CadenaService } from '../../../common/lib/cadena.service'
import { UnidadOrganizacionalService } from '../../../application/estructura-organizacional/service/unidad-organizacional.service'
import { Configurations } from '../../../common/params'
import { UsuarioRol } from '../../../core/authorization/entity/usuario-rol.entity'
import { filtroListarUsuarioReporteAsistencia } from '../dto/filtroUsuarioPuestoReporteAsistencia.dto'
import { ParametroRepository } from '../../../application/parametro/parametro.repository'
import { Usuario } from '../entity/usuario.entity'
import { FechaCorteRepository } from '../../../application/control-asistencia/repository/fecha-corte.repository'
import { DateService } from '../../../common/lib/date.service'
import { AsignacionPuestoRepository } from '../../../application/estructura-organizacional/repository/asignacion-puesto.repository'
import { AsignacionPuestoEventualRepository } from '../../../application/estructura-organizacional/repository/asignacion-puesto-eventual.repository'
import { FiltroReportePersonalDto } from '../../../application/reportes/dto/personal.dto'
import { EntidadService } from '../../../application/estructura-organizacional/service/entidad.service'
import { TokensProcesados } from 'src/core/authentication/entity/tokens-procesados.entity'
import { AccionesTokensProcesados } from 'src/core/authentication/dto/index.dto'
import { TokensProcesadosRepository } from 'src/core/authentication/repository/tokensProcesados.repository'

@Injectable()
export class UsuarioService extends BaseService {
  constructor(
    @Inject(UsuarioRepository)
    private usuarioRepositorio: UsuarioRepository,
    @Inject(UsuarioRolRepository)
    private usuarioRolRepositorio: UsuarioRolRepository,
    @Inject(RolRepository)
    private rolRepositorio: RolRepository,
    @Inject(UnidadOrganizacionalService)
    private unidadOrganizacionalService: UnidadOrganizacionalService,
    private readonly mensajeriaService: MensajeriaService,
    private readonly authorizationService: AuthorizationService,
    private configService: ConfigService<FrontEndConfig>,
    private documentoService: DocumentoService,
    private fichaPersonalService: FichaPersonalService,
    private asignacionPuestoService: AsignacionPuestoService,
    private archivoService: ArchivoService,
    private parametroRepository: ParametroRepository,
    private fechaCorte: FechaCorteRepository,
    private asignacionPuestoRepository: AsignacionPuestoRepository,
    private asignacionPuestoEventualRepository: AsignacionPuestoEventualRepository,
    private entidadService: EntidadService,
    @Inject(TokensProcesadosRepository)
    private tokensProcesadosRepository: TokensProcesadosRepository
  ) {
    super()
  }

  async listar(
    @Query() paginacionQueryDto: FiltrosUsuarioDto,
    idUsuario?: string
  ) {
    const respuesta = await this.usuarioRepositorio.listar(
      paginacionQueryDto,
      idUsuario
    )
    const resultado: Array<any> = [...respuesta]
    if (!process.env.STORAGE_NFS_FOTOS_PATH) {
      throw new PreconditionFailedException(
        'Variable de entorno para archivos no configurada'
      )
    }
    for await (const usuario of resultado[0]) {
      if (usuario.fotografia[0]) {
        usuario.foto = await this.obtenerImagenRedimensionadaBase64(
          usuario.fotografia[0].nombre
        )
      }
    }
    return resultado
  }

  async obtenerUsuarioPerfil(idUsuario: string) {
    const respuesta: any = await this.usuarioRepositorio.obtenerUsuarioPerfil(
      idUsuario
    )
    const entidad = await this.entidadService.entidadActiva()
    if (respuesta) {
      if (!process.env.STORAGE_NFS_FOTOS_PATH) {
        throw new PreconditionFailedException('Usuario no encontrado.')
      }
      respuesta.entidad = entidad
      if (respuesta.fotografia[0]) {
        const nombreArchivo = respuesta?.fotografia[0].nombre
        const buffer = await this.archivoService.obtenerArchivoBase64(
          process.env.STORAGE_NFS_FOTOS_PATH,
          nombreArchivo
        )
        respuesta.foto = buffer
      }
    }
    return respuesta
  }

  async obtenerUsuariosPorEstado(estado: string) {
    return await this.usuarioRepositorio.obtenerUsuariosPorEstado(estado)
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

  async obtenerImagenBase64(idUsuario: string) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioPorId(idUsuario)
    if (!usuario) {
      throw new PreconditionFailedException('archivo no encontrado')
    }
    if (!usuario?.fotografia[0]) {
      return ''
    }
    const nombreArchivo = usuario?.fotografia[0].nombre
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

  async listarUsuariosListaPersonalizado(
    paginacionQueryDto: FiltrosUsuarioSancionDto
  ) {
    return await this.usuarioRepositorio.obtenerUsuarios(paginacionQueryDto)
  }

  async listarUsuariosFuncionarios(
    idUsuarioPeticion: string,
    rolUsuarioPeticion: string
  ): Promise<[Usuario[], number]> {
    const rolesConDependencias = [
      RolEnum.INMEDIATO_SUPERIOR,
      RolEnum.SUPERIOR_JERARQUICO,
      RolEnum.DIRECTOR,
    ]
    if (rolesConDependencias.includes(rolUsuarioPeticion as RolEnum)) {
      const asignacionPuesto =
        await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
          idUsuarioPeticion
        )

      if (!asignacionPuesto) {
        throw new PreconditionFailedException(
          Messages.SIN_PUESTO_ASIGNADO_ASISTENCIAS_UNIDAD
        )
      }

      const { puesto } = asignacionPuesto
      if (!puesto) {
        throw new PreconditionFailedException(Messages.USUARIO_SIN_PUESTO)
      }
      const { idUnidadOrganizacional } = puesto

      const idsUnidadesOrganizacionales =
        await this.unidadOrganizacionalService.obtenerDependenciasPorIdUnidadOrganizacional(
          idUnidadOrganizacional
        )
      const funcionariosDependientes =
        await this.obtenerUsuariosDeUnidadOrganizacional(
          idsUnidadesOrganizacionales
        )

      if (funcionariosDependientes.length === 0) {
        return [[], 0]
      }
      const idsFuncionariosDependientes = funcionariosDependientes.map(
        (funcionario) => funcionario.id
      )
      return await this.usuarioRepositorio.listarUsuariosFuncionarios(
        idsFuncionariosDependientes
      )
    }
    return await this.usuarioRepositorio.listarUsuariosFuncionarios(
      undefined,
      rolUsuarioPeticion
    )
  }
  /*
  async listarTodos(@Query() paginacionQueryDto: FiltrosUsuarioDto) {
    const respuesta = await this.usuarioRepositorio.listarTodos(
      paginacionQueryDto
    )
    const resultado: Array<any> = [...respuesta]
    for await (const usuario of resultado[0]) {
      if (usuario.fotografia[0]) {
        const foto = await this.documentoService.obtenerPorNombreBase64(
          usuario.fotografia[0].nombre,
          process.env.STORAGE_NFS_FOTOS_PATH ?? ''
        )
        usuario.foto = foto
      }
    }
    return resultado
  } */

  async buscarUsuario(usuario: string) {
    return await this.usuarioRepositorio.buscarUsuario(usuario)
  }

  async validacionesUsuarioPorCI(usuarioDto: CrearUsuarioDto) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioPorCI(
      usuarioDto.persona
    )

    if (usuario) {
      throw new PreconditionFailedException(Messages.EXISTING_USER)
    }

    const nombreUsuario =
      await this.usuarioRepositorio.buscarUsuarioPorNombreUsuario(
        usuarioDto.nombreUsuario
      )

    if (nombreUsuario) {
      throw new PreconditionFailedException(Messages.EXISTING_USER_NAME)
    }

    const correoPersonal =
      await this.usuarioRepositorio.buscarUsuarioPorCorreoPersonal(
        usuarioDto.persona.correoElectronicoPersonal
      )

    if (correoPersonal) {
      throw new PreconditionFailedException(Messages.EXISTING_PERSONAL_EMAIL)
    }

    const correoInstitucional =
      await this.usuarioRepositorio.buscarUsuarioPorCorreo(
        usuarioDto.correoElectronicoInstitucional
      )

    if (correoInstitucional) {
      throw new PreconditionFailedException(Messages.EXISTING_EMAIL)
    }

    if (process.env.NODE_ENV === 'production') {
      if (
        this.verificarCorreoValido(usuarioDto.persona.correoElectronicoPersonal)
      ) {
        throw new PreconditionFailedException(Messages.ERROR_EMAIL_NO_VALIDO)
      }

      if (
        this.verificarCorreoValido(usuarioDto.correoElectronicoInstitucional)
      ) {
        throw new PreconditionFailedException(Messages.ERROR_EMAIL_NO_VALIDO)
      }
    }
  }

  async crearUsuario(
    usuarioDto: CrearUsuarioDto,
    fotografia: Express.Multer.File,
    usuarioAuditoria: string
  ) {
    if (!usuarioDto.roles.includes('3')) {
      usuarioDto.roles.push('3')
    }

    await this.crear(
      this.removerEspaciosDatosUsuario(usuarioDto),
      fotografia,
      usuarioAuditoria
    )
  }

  async crearUsuarioCiudadaniaDigital(personaDto: PersonaDto) {
    try {
      const rolCiudadano = await this.rolRepositorio.buscarPorNombreRol(
        RolEnum.CIUDADANO_DIGITAL
      )
      if (!rolCiudadano) {
        throw new PreconditionFailedException(
          'No existe el rol Ciudadano Digital'
        )
      }
      const departamentoPorDefectoLaPaz = '2'
      const crearUsuarioDto: CrearUsuarioDto = {
        nombreUsuario: '',
        persona: { ...personaDto },
        correoElectronicoInstitucional: '',
        ciudadaniaDigital: true,
        roles: [rolCiudadano.id],
        idDepartamento: departamentoPorDefectoLaPaz,
        estado: Status.NEW_USER,
      }

      await this.registrarCiudadano(crearUsuarioDto, USUARIO_SISTEMA)
      return await this.usuarioRepositorio.buscarUsuarioPorNroDocumento(
        personaDto.nroDocumento
      )
    } catch (error) {
      throw new UnauthorizedException(Messages.ERROR_CIUDADANIA_USER)
    }
  }

  async crear(
    usuarioDto: CrearUsuarioDto,
    fotografia: Express.Multer.File,
    usuarioAuditoria: string
  ) {
    await this.validacionesUsuarioPorCI(usuarioDto)
    const contrasenaGenerada = TextService.generateShortRandomText()
    const op = async (transaction: EntityManager) => {
      usuarioDto.contrasena = await TextService.encrypt(
        contrasenaGenerada
      )
      usuarioDto.estado = Status.ACTIVE
      const usuarioCreado = await this.usuarioRepositorio.crear(
        usuarioDto,
        usuarioAuditoria,
        transaction
      )

      if (fotografia) {
        const tipoExtensionImagen = fotografia.mimetype.split('/')[1]

        if (!formatoValidoImagen.includes(tipoExtensionImagen)) {
          throw new PreconditionFailedException(Messages.EXTENSION_NO_VALIDA)
        }

        const fotografiaUsuario = await this.documentoService.crear(
          {
            nombrePublico: cleanText(fotografia.originalname),
            nombre: `${TextService.generateUuid()}.jpg`,
            idUsuario: usuarioCreado.id,
            tipo: TiposDocumento.FOTOGRAFIA,
          },
          usuarioAuditoria,
          transaction
        )

        CadenaService.verificarVariableEntorno(
          process.env.STORAGE_NFS_FOTOS_PATH
        )

        await this.archivoService.escribirArchivoImagen(
          process.env.STORAGE_NFS_FOTOS_PATH,
          fotografiaUsuario.nombre,
          fotografia.buffer
        )
      }

      await this.fichaPersonalService.crear(
        { idPersona: usuarioCreado.idPersona },
        usuarioAuditoria,
        transaction
      )

      await this.usuarioRepositorio.crearRoles(
        usuarioCreado.id,
        usuarioDto.roles,
        usuarioAuditoria,
        transaction
      )

      return { ...usuarioCreado, contrasenaGenerada }
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async registrarCiudadano(
    usuarioDto: CrearUsuarioDto,
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      usuarioDto.contrasena = await TextService.encrypt(
        TextService.generateShortRandomText()
      )

      const usuarioCreado = await this.usuarioRepositorio.crear(
        usuarioDto,
        usuarioAuditoria,
        transaction
      )
      await this.usuarioRepositorio.crearRoles(
        usuarioCreado.id,
        usuarioDto.roles,
        usuarioAuditoria,
        transaction
      )
      await this.fichaPersonalService.crear(
        { idPersona: usuarioCreado.idPersona },
        usuarioAuditoria,
        transaction
      )

      return usuarioCreado
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async activarCuenta(codigo: string) {
    const usuario = await this.usuarioRepositorio.buscarPorCodigoActivacion(
      codigo
    )

    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    await this.usuarioRepositorio.actualizarUsuario(
      usuario?.id,
      {
        estado: Status.ACTIVE,
        codigoActivacion: null,
      },
      usuario?.id
    )

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )

    if (!usuarioActualizado) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    return { id: usuarioActualizado.id, estado: usuarioActualizado.estado }
  }

  async recuperarCuenta(recuperarCuentaDto: RecuperarCuentaDto) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioPorCorreo(
      recuperarCuentaDto.correoElectronico
    )

    if (!usuario) {
      this.logger.info(`Usuario no encontrado`)
      return 'Búsqueda terminada'
    }

    const codigo = TextService.generateUuid()
    const urlRecuperacion = `${this.configService.get(
      'URL_FRONTEND'
    )}/recuperacion?q=${codigo}`

    this.logger.info(`📩 urlRecuperacion: ${urlRecuperacion}`)

    await this.actualizarDatosRecuperacion(usuario.id, codigo)

    const template =
      TemplateEmailService.armarPlantillaRecuperacionCuenta(urlRecuperacion)

    if (usuario.correoElectronicoInstitucional) {
      await this.mensajeriaService
        .sendEmail(
          usuario.correoElectronicoInstitucional,
          Messages.SUBJECT_EMAIL_ACCOUNT_LOCKED,
          template
        )
        .catch((err) => this.logger.error(err))
    }
    return 'Búsqueda terminada'
  }

  async validarRecuperar(validarRecuperarCuentaDto: ValidarRecuperarCuentaDto) {
    const usuario = await this.usuarioRepositorio.buscarPorCodigoRecuperacion(
      validarRecuperarCuentaDto.codigo
    )

    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    const codigo = TextService.generateUuid()

    await this.actualizarDatosTransaccionRecuperacion(usuario.id, codigo)

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )

    if (!usuarioActualizado) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    return { code: usuarioActualizado.codigoTransaccion }
  }

  async nuevaContrasenaTransaccion(nuevaContrasenaDto: NuevaContrasenaDto) {
    const usuario = await this.usuarioRepositorio.buscarPorCodigoTransaccion(
      nuevaContrasenaDto.codigo
    )

    if (!usuario) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    if (
      !TextService.validateLevelPassword(nuevaContrasenaDto.contrasenaNueva)
    ) {
      throw new PreconditionFailedException(Messages.INVALID_PASSWORD_SCORE)
    }

    await this.usuarioRepositorio.actualizarUsuario(
      usuario.id,
      {
        fechaBloqueo: null,
        intentos: 0,
        codigoDesbloqueo: null,
        codigoTransaccion: null,
        codigoRecuperacion: null,
        contrasena: await TextService.encrypt(
          TextService.decodeBase64(nuevaContrasenaDto.contrasenaNueva)
        ),
        estado: Status.ACTIVE,
      },
      usuario.id
    )

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )

    if (!usuarioActualizado) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    return { id: usuarioActualizado.id }
  }

  async activar(
    idUsuario: string,
    usuarioAuditoria: string,
    configApp: string
  ) {
    this.verificarPermisos(idUsuario, usuarioAuditoria)
    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)
    const statusValid = [Status.CREATE, Status.INACTIVE, Status.PENDING]

    if (!(usuario && statusValid.includes(usuario.estado as Status))) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const contrasena = TextService.generateShortRandomText()

    await this.usuarioRepositorio.actualizarUsuario(
      idUsuario,
      {
        contrasena: await TextService.encrypt(contrasena),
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

    if (usuarioActualizado.correoElectronicoInstitucional) {
      const datosCorreo = {
        correo: usuarioActualizado.correoElectronicoInstitucional,
        asunto: Messages.SUBJECT_EMAIL_ACCOUNT_ACTIVE,
      }
      if (configApp === 'BASE') {
        await this.enviarCorreoContrasenia(
          datosCorreo,
          usuario.nombreUsuario,
          contrasena
        ).catch((err) => this.logger.error(err))
      }
    }

    return { id: usuarioActualizado.id, estado: usuarioActualizado.estado }
  }

  async inactivar(idUsuario: string, usuarioAuditoria: string) {
    this.verificarPermisos(idUsuario, usuarioAuditoria)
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

  async enviarCorreoContrasenia(
    datosCorreo: { correo: string; asunto: Messages },
    usuario: string,
    contrasena: string
  ) {
    const url = this.configService.get('URL_FRONTEND', { infer: true })
    if (!url) throw new NotFoundException('URL del servicio web no es valido')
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

  async validarRolesAEditar(roles: string[], rolUsuarioActual?: string) {
    // Si es ADMINISTRADOR, puede asignar cualquier rol
    if (rolUsuarioActual === RolEnum.ADMINISTRADOR) {
      return
    }

    // Para otros roles (ej: RECURSOS_HUMANOS), no pueden asignar roles jerárquicos
    const rolesNoAsignables = [
      RolEnum.DIRECTOR,
      RolEnum.INMEDIATO_SUPERIOR,
      RolEnum.SUPERIOR_JERARQUICO,
    ]
    const rolesObtenidos = await this.rolRepositorio.listarSolicitantes(
      rolesNoAsignables
    )
    const idsRolesNoAsignables = rolesObtenidos.map((rol) => rol.id)
    for (const rol of roles) {
      if (idsRolesNoAsignables.includes(rol)) {
        throw new PreconditionFailedException(Messages.INVALID_ROL_ASIGNATION)
      }
    }
  }

  async actualizarContrasena(
    idUsuario: string,
    contrasenaActual: string,
    contrasenaNueva: string
  ) {
    const hash = TextService.decodeBase64(contrasenaActual)
    const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(
      idUsuario
    )

    if (!(usuario && (await TextService.compare(hash, usuario.contrasena)))) {
      throw new PreconditionFailedException(Messages.INVALID_CREDENTIALS)
    }
    const contrasena = TextService.decodeBase64(contrasenaNueva)

    if (!TextService.validateLevelPassword(contrasena)) {
      throw new PreconditionFailedException(Messages.INVALID_PASSWORD_SCORE)
    }

    await this.usuarioRepositorio.actualizarUsuario(
      idUsuario,
      {
        contrasena: await TextService.encrypt(contrasena),
        estado: Status.ACTIVE,
      },
      idUsuario
    )

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
      usuario.id
    )

    if (!usuarioActualizado) {
      throw new PreconditionFailedException(Messages.INVALID_USER)
    }

    return {
      id: usuarioActualizado.id,
      estado: usuarioActualizado.estado,
    }
  }

  async restaurarContrasena(idUsuario: string, usuarioAuditoria: string) {
    this.verificarPermisos(idUsuario, usuarioAuditoria)
    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)
    const statusValid = [Status.ACTIVE, Status.PENDING]

    if (!(usuario && statusValid.includes(usuario.estado as Status))) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const contrasenaGenerada = TextService.generateShortRandomText()
    const op = async (transaccion: EntityManager) => {
      await this.usuarioRepositorio.actualizar(
        idUsuario,
        {
          contrasena: await TextService.encrypt(contrasenaGenerada),
        },
        usuarioAuditoria,
        transaccion
      )

      const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
        idUsuario,
        transaccion
      )

      if (!usuarioActualizado) {
        throw new NotFoundException(Messages.INVALID_USER)
      }

      if (usuarioActualizado.correoElectronicoInstitucional) {
        const datosCorreo = {
          correo: usuarioActualizado.correoElectronicoInstitucional,
          asunto: Messages.SUBJECT_EMAIL_ACCOUNT_RESET,
        }

        await this.enviarCorreoContrasenia(
          datosCorreo,
          usuarioActualizado.nombreUsuario,
          contrasenaGenerada
        ).catch((err) => this.logger.error(err))
      }

      return usuarioActualizado
    }

    const usuarioResult = await this.usuarioRepositorio.runTransaction(op)

    return { id: usuarioResult.id, estado: usuarioResult.estado, contrasenaGenerada }
  }

  async reenviarCorreoActivacion(idUsuario: string, usuarioAuditoria: string) {
    const usuario = await this.usuarioRepositorio.buscarPorId(idUsuario)
    const statusValid = [Status.PENDING]

    if (!(usuario && statusValid.includes(usuario.estado as Status))) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const op = async (transaction: EntityManager) => {
      const codigo = TextService.generateUuid()
      const urlActivacion = `${this.configService.get(
        'URL_FRONTEND'
      )}/activacion?q=${codigo}`

      this.logger.info(`📩 urlActivacion nuevo: ${urlActivacion}`)

      await this.actualizarDatosActivacion(
        usuario.id,
        codigo,
        usuarioAuditoria,
        transaction
      )

      const template =
        TemplateEmailService.armarPlantillaActivacionCuentaManual(urlActivacion)

      if (usuario.correoElectronicoInstitucional) {
        await this.mensajeriaService
          .sendEmail(
            usuario.correoElectronicoInstitucional,
            Messages.NEW_USER_ACCOUNT_VERIFY,
            template
          )
          .catch((err) => this.logger.error(err))
      }

      const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(
        idUsuario,
        transaction
      )

      if (!usuarioActualizado) {
        throw new NotFoundException(Messages.INVALID_USER)
      }

      return usuarioActualizado
    }

    const usuarioResult = await this.usuarioRepositorio.runTransaction(op)

    return { id: idUsuario, estado: usuarioResult.estado }
  }

  async validarActualizacionUsuario(
    idUsuario: string,
    usuarioDto: ActualizarUsuarioRolDto,
    rol: string
  ) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioPorCI(
      usuarioDto.persona
    )
    if (usuario && usuario.id !== idUsuario) {
      throw new PreconditionFailedException(Messages.EXISTING_USER)
    }

    if (rol === RolEnum.RECURSOS_HUMANOS) {
      const rolesDelUsuario =
        await this.usuarioRolRepositorio.obtenerRolesPorUsuario(idUsuario)
      const elUsuarioTieneRolArministrador = rolesDelUsuario.find(
        (usuarioRol) => String(usuarioRol.rol.rol) === RolEnum.ADMINISTRADOR
      )
      if (!elUsuarioTieneRolArministrador && usuarioDto.roles.includes('1')) {
        throw new PreconditionFailedException(
          'No tienes permiso para asignar ese rol'
        )
      }
      if (elUsuarioTieneRolArministrador && !usuarioDto.roles.includes('1')) {
        throw new PreconditionFailedException(
          'No tienes permiso para quitar ese rol'
        )
      }
    }

    const nombreUsuario =
      await this.usuarioRepositorio.buscarUsuarioPorNombreUsuario(
        usuarioDto.nombreUsuario
      )

    if (nombreUsuario && nombreUsuario.id !== idUsuario) {
      throw new PreconditionFailedException(Messages.EXISTING_USER_NAME)
    }

    const correoPersonal =
      await this.usuarioRepositorio.buscarUsuarioPorCorreoPersonal(
        usuarioDto.persona.correoElectronicoPersonal
      )

    if (correoPersonal && correoPersonal.id !== idUsuario) {
      throw new PreconditionFailedException(Messages.EXISTING_PERSONAL_EMAIL)
    }

    const correoInstitucional =
      await this.usuarioRepositorio.buscarUsuarioPorCorreo(
        usuarioDto.correoElectronicoInstitucional
      )

    if (correoInstitucional && correoInstitucional.id !== idUsuario) {
      throw new PreconditionFailedException(Messages.EXISTING_EMAIL)
    }
    if (process.env.NODE_ENV === 'production') {
      if (
        this.verificarCorreoValido(usuarioDto.persona.correoElectronicoPersonal)
      ) {
        throw new PreconditionFailedException(Messages.ERROR_EMAIL_NO_VALIDO)
      }

      if (
        this.verificarCorreoValido(usuarioDto.correoElectronicoInstitucional)
      ) {
        throw new PreconditionFailedException(Messages.ERROR_EMAIL_NO_VALIDO)
      }
    }
  }

  async actualizarDatos(
    idUsuario: string,
    usuarioDto: ActualizarUsuarioRolDto,
    usuarioAuditoria: string,
    rol: string,
    fotografia?: Express.Multer.File
  ) {
    this.verificarPermisos(idUsuario, usuarioAuditoria, rol)
    await this.validarRolesAEditar(usuarioDto.roles, rol)
    const usuario = await this.usuarioRepositorio.buscarUsuarioPersonaPorId(
      idUsuario
    )
    if (!usuario || usuario.estado === Status.INACTIVE) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    await this.validarActualizacionUsuario(idUsuario, usuarioDto, rol)

    const op = async (transaction: EntityManager) => {
      await this.usuarioRepositorio.actualizarUsuario(
        idUsuario,
        {
          estado: Status.ACTIVE,
          correoElectronicoInstitucional:
            usuarioDto.correoElectronicoInstitucional,
          nombreUsuario: usuarioDto.nombreUsuario,
          idDepartamento: usuarioDto?.idDepartamento,
        },
        usuarioAuditoria,
        transaction
      )
      await this.usuarioRepositorio.actualizarDatosPersona({
        nroDocumento: usuario.persona.nroDocumento,
        genero: usuarioDto.persona?.genero,
        correoElectronicoPersonal:
          usuarioDto?.persona?.correoElectronicoPersonal ?? '',
        telefono: usuarioDto?.persona?.telefono,
      })

      if (fotografia) {
        let fotografiaUsuario = await this.documentoService.obtenerPorUsuario(
          idUsuario
        )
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
    }
    await this.usuarioRepositorio.runTransaction(op)
    const { roles } = usuarioDto
    if (roles && roles.length > 0) {
      await this.validarExistenciaDeUsuariosAdministradores(idUsuario, roles)
      await this.actualizarRoles(idUsuario, roles, usuarioAuditoria)
    }
    return { id: 'usuario actualizado' }
  }

  async actualizarRoles(
    idUsuario: string,
    roles: string[],
    usuarioAuditoria: string
  ) {
    const rolesActivosArray: string[] = []
    for (const rolId of roles) {
      const rol = await this.rolRepositorio.buscarPorId(rolId)
      if (rol) {
        const usuarioRol =
          await this.usuarioRolRepositorio.obtenerArrayUsuarioRolPorRolYIdUsuario(
            idUsuario,
            rol.rol as RolEnum
          )
        if (usuarioRol.length > 0) {
          await this.usuarioRolRepositorio.activarIdUsuarioRol(
            String(usuarioRol[0].id)
          )
          rolesActivosArray.push(String(usuarioRol[0].id))
        } else {
          const nuevoRol = await this.usuarioRolRepositorio.crearUsuarioRol(
            idUsuario,
            rol.id,
            usuarioAuditoria
          )
          rolesActivosArray.push(String(nuevoRol.id))
        }
      }
    }

    await this.usuarioRolRepositorio.inactivarRolesDeUnUsuario(
      rolesActivosArray,
      idUsuario,
      usuarioAuditoria
    )
  }

  verificarUsuarioRoles(usuarioRoles: UsuarioRol[], roles: string[]) {
    const inactivos = roles.filter((rol) =>
      usuarioRoles.some(
        (usuarioRol) =>
          usuarioRol.rol.id === rol && usuarioRol.estado === Status.INACTIVE
      )
    )

    const activos = usuarioRoles
      .map((usuarioRol) =>
        roles.every(
          (rol) =>
            rol !== usuarioRol.rol.id && usuarioRol.estado === Status.ACTIVE
        )
          ? usuarioRol.rol.id
          : null
      )
      .filter(Boolean)
    const activosSinNull: string[] = []
    activos.map((registroActivo) => {
      if (registroActivo) {
        activosSinNull.push(registroActivo)
      }
    })

    const nuevos = roles.filter((rol) =>
      usuarioRoles.every((usuarioRol) => usuarioRol.rol.id !== rol)
    )

    return {
      activos: activosSinNull,
      inactivos,
      nuevos,
    }
  }

  async buscarUsuarioPerfil(id: string, idRol: string) {
    const perfil = await this.buscarUsuarioId(id)
    return { ...perfil, idRol }
  }

  async buscarUsuarioId(id: string) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(id)
    let puesto = ''
    let nroItem
    let tipoAsignacion = ''
    if (!usuario) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    let foto: string | undefined = ''

    if (usuario.fotografia[0]) {
      try {
        foto = await this.documentoService.obtenerPorNombreBase64(
          usuario.fotografia[0].nombre,
          process.env.STORAGE_NFS_FOTOS_PATH ?? ''
        )
      } catch (error) {
        this.logger.error(
          `Ocurrió un error obteniendo la fotografía de ${usuario.nombreUsuario}: ${error}`
        )
        foto = ''
      }
    }
    const puestoItem =
      await this.asignacionPuestoRepository.obtenerAsignacionPuestoPorIdUsuario(
        usuario.id
      )

    if (puestoItem) {
      puesto = puestoItem.puesto.nombre
      tipoAsignacion = puestoItem.tipoAsignacion
      nroItem = puestoItem.nroItem
    } else {
      const puestoEventual =
        await this.asignacionPuestoEventualRepository.obtenerAsignacionPuestoEventualPorIdUsuario(
          usuario.id
        )
      if (puestoEventual) {
        puesto = puestoEventual.puestoEventual.nombre
        tipoAsignacion = puestoEventual.puestoEventual.tipoPuesto
      }
    }

    return {
      id: usuario.id,
      usuario: usuario.nombreUsuario,
      ciudadania_digital: usuario.ciudadaniaDigital,
      estado: usuario.estado,
      roles: await Promise.all(
        usuario.usuarioRol
          .filter((value) => value.estado === Status.ACTIVE)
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
      puesto: puesto,
      nroItem: nroItem,
      tipoAsignacion: tipoAsignacion,
      foto,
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

  async actualizarDatosBloqueo(idUsuario, codigo, fechaBloqueo) {
    return await this.usuarioRepositorio.actualizarDatosBloqueo(
      idUsuario,
      codigo,
      fechaBloqueo
    )
  }

  async actualizarDatosRecuperacion(idUsuario, codigo) {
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
    const usuario = await this.usuarioRepositorio.buscarPorCodigoDesbloqueo(
      codigo
    )
    if (usuario?.fechaBloqueo) {
      await this.usuarioRepositorio.actualizarUsuario(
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

  async obtenerDestinatariosPara() {
    return await this.asignacionPuestoService.obtenerDestinatariosPara()
  }

  async obtenerFlujoAprobacion(idUsuario: string) {
    return await this.asignacionPuestoService.obtenerDeViaPara(idUsuario)
  }

  async obtenerFlujoAprobacionOmision(idUsuario: string) {
    const de =
      await this.asignacionPuestoService.obtenerPuestoItemOEventualPorUsuario(
        idUsuario
      )
    const usuario = await this.usuarioRepositorio.buscarUsuarioPersonaPorId(
      idUsuario
    )
    const datosUsuario = {
      usuario: usuario,
      puesto: de?.puesto ?? null,
    }
    const via = await this.usuarioRepositorio.obtenerUsuariosPorRol(
      RolEnum.REVISOR
    )
    const para = await this.usuarioRepositorio.obtenerUsuariosPorRol(
      RolEnum.RECURSOS_HUMANOS
    )
    return {
      de: datosUsuario,
      via: via,
      para: para,
    }
  }

  async listarEscalaSalarialConsultor() {
    return await this.usuarioRepositorio.listarEscalaSalarialConsultor()
  }

  async bucarUsuarioPersonsPorId(
    usuarioAuditoria: string,
    rolToken: string,
    idUsuarioABuscar: string
  ) {
    await this.validarUsuarioTieneRolUsuarioYRRHH(usuarioAuditoria, rolToken)
    if (rolToken === RolEnum.USUARIO && usuarioAuditoria !== idUsuarioABuscar) {
      throw new PreconditionFailedException('Acción no valida.')
    }
    return await this.usuarioRepositorio.buscarUsuarioPersonaPorId(
      idUsuarioABuscar
    )
  }

  async buscarRolPorId(idRol: string) {
    return this.rolRepositorio.buscarPorId(idRol)
  }

  async obtenerUsuariosSinPuesto() {
    const usuarioSinPuesto =
      await this.usuarioRepositorio.obtenerUsuariosSinPuesto()
    return usuarioSinPuesto
  }

  async obtenerUsuariosConPuesto(filtro: filtroListarUsuarioReporteAsistencia) {
    if (!filtro.periodoId && (!filtro.fechaInicio || !filtro.fechaFin)) {
      throw new PreconditionFailedException(
        'Es necesario un período o un rango de fechas para poder obtener funcionarios.'
      )
    }

    const tipoFuncionario = await this.parametroRepository.buscarPorId(
      filtro.idParametricaTipoFuncionario
    )
    const arrayTiposFunciorioPermitidos = [
      CodigoParametricas.CONSULTORIA,
      CodigoParametricas.ITEM,
      CodigoParametricas.TODOS,
    ]
    if (
      !tipoFuncionario ||
      !arrayTiposFunciorioPermitidos.includes(
        tipoFuncionario.codigo as CodigoParametricas
      )
    ) {
      throw new PreconditionFailedException('Tipo funcionario no valido')
    }
    let fechaInicio: string | null = null
    let fechaFin: string | null = null

    if (filtro.periodoId) {
      const fechaCorte = await this.fechaCorte.buscarPorId(filtro.periodoId)
      if (!fechaCorte) {
        throw new PreconditionFailedException('No existe el mes de Cierre')
      }
      fechaInicio = DateService.formatearFechaYYYYMMDD(fechaCorte.fechaInicial)
      fechaFin = DateService.formatearFechaYYYYMMDD(fechaCorte.fechaFinal)
    }
    if (filtro.fechaInicio && filtro.fechaFin) {
      fechaInicio = DateService.formatearFechaYYYYMMDD(filtro.fechaInicio)
      fechaFin = DateService.formatearFechaYYYYMMDD(filtro.fechaFin)
    }

    if (!fechaInicio || !fechaFin) {
      throw new PreconditionFailedException('Error al formater fechas')
    }
    if (
      filtro.idsUnidadOrganizacional &&
      filtro.idsUnidadOrganizacional.length > 1 &&
      filtro.idsUnidadOrganizacional.includes('-1')
    ) {
      throw new PreconditionFailedException(
        `No puedes seleccionar la opción 'Todos' y una unidad organizacional específica en Unidades Organizacionales.`
      )
    }
    const funcionarios: Usuario[] = []
    if (
      tipoFuncionario.codigo === CodigoParametricas.ITEM ||
      tipoFuncionario.codigo === CodigoParametricas.TODOS
    ) {
      const usuariosConPuesto =
        await this.usuarioRepositorio.obtenerUsuariosConPuestoReporte(
          fechaInicio,
          fechaFin,
          filtro.idsUnidadOrganizacional
        )
      funcionarios.push(...usuariosConPuesto)
    }
    if (
      tipoFuncionario.codigo === CodigoParametricas.CONSULTORIA ||
      tipoFuncionario.codigo === CodigoParametricas.TODOS
    ) {
      const usuariosConPuesto =
        await this.usuarioRepositorio.obtenerUsuariosConPuestoEventualReporte(
          fechaInicio,
          fechaFin,
          filtro.idsUnidadOrganizacional
        )
      funcionarios.push(...usuariosConPuesto)
    }
    if (tipoFuncionario.codigo === CodigoParametricas.TODOS) {
      const usuariosSinRepetidos = funcionarios.filter(
        (usuario, index, array) => {
          return (
            array.findIndex(
              (otherUsuario) => otherUsuario.id === usuario.id
            ) === index
          )
        }
      )
      return usuariosSinRepetidos
    }
    return funcionarios
  }

  async obtenerUsuarioParaFichaPersonal(idUsuario: string) {
    return await this.usuarioRepositorio.obtenerUsuarioParaFichaPersonal(
      idUsuario
    )
  }

  async obtenerTipoAsignacionPuesto(idUsuario: string) {
    const asignacionPuestoUsuario =
      await this.usuarioRepositorio.obtenerPuestoUsuario(idUsuario)
    if (asignacionPuestoUsuario) {
      const { asignacionPuesto, asignacionPuestoEventual } =
        asignacionPuestoUsuario

      if (asignacionPuesto && asignacionPuesto.length > 0) {
        return asignacionPuesto[0].tipoAsignacion
      }

      if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
        const puestoEventual = asignacionPuestoEventual[0].puestoEventual
        if (puestoEventual) {
          return puestoEventual.tipoPuesto
        }
      }
    }
    return null
  }

  async obtenerUsuariosConPuestoItem() {
    return await this.usuarioRepositorio.obtenerUsuariosConPuestoItem()
  }

  verificarCorreoValido(correo: string) {
    if (!Configurations.BLACK_LIST_EMAILS)
      throw new PreconditionFailedException(
        Messages.BLACK_LIST_EMAILS_NOT_FOUND
      )
    const extensionCorreo = correo.split('@')
    return Configurations.BLACK_LIST_EMAILS.includes(extensionCorreo[1])
  }

  async obtenerUsuariosDeUnidadOrganizacional(
    idsUnidadOrganizacional: string[]
  ) {
    return await this.usuarioRepositorio.obtenerUsuariosDeUnidadOrganizacional(
      idsUnidadOrganizacional
    )
  }

  async obtenerDatosUsuarios(
    filtro: FiltroReportePersonalDto,
    tipoDeFuncionario?: string,
    idsUnidadesOrganizacionales?: string[]
  ) {
    const resultado = await this.usuarioRepositorio.obtenerDatosUsuarios(
      filtro,
      tipoDeFuncionario,
      idsUnidadesOrganizacionales
    )
    return resultado
  }

  async buscarUsuarioRolPorId(idUsuario: string) {
    return await this.usuarioRepositorio.buscarUsuarioRolPorId(idUsuario)
  }

  removerEspaciosDatosUsuario(usuarioDto: CrearUsuarioDto) {
    usuarioDto.nombreUsuario = TextService.removerEspaciosExcedentes(
      usuarioDto.nombreUsuario
    )
    usuarioDto.correoElectronicoInstitucional =
      TextService.removerEspaciosExcedentes(
        usuarioDto.correoElectronicoInstitucional
      )
    usuarioDto.persona.nroDocumento = TextService.removerEspaciosExcedentes(
      usuarioDto.persona.nroDocumento
    )
    usuarioDto.persona.nombres = TextService.removerEspaciosExcedentes(
      usuarioDto.persona.nombres
    )
    usuarioDto.persona.primerApellido = TextService.removerEspaciosExcedentes(
      usuarioDto.persona.primerApellido || ''
    )
    usuarioDto.persona.segundoApellido = TextService.removerEspaciosExcedentes(
      usuarioDto.persona.segundoApellido || ''
    )
    usuarioDto.persona.telefono = TextService.removerEspaciosExcedentes(
      usuarioDto.persona.telefono || ''
    )
    usuarioDto.persona.correoElectronicoPersonal =
      TextService.removerEspaciosExcedentes(
        usuarioDto.persona.correoElectronicoPersonal
      )
    return usuarioDto
  }

  async validarExistenciaDeUsuariosAdministradores(
    idUsuario: string,
    rolesIds: string[]
  ) {
    const tieneRolAdminstrador =
      await this.usuarioRolRepositorio.obtenerUsuarioRolPorIdUsuarioNombreRol(
        idUsuario,
        RolEnum.ADMINISTRADOR
      )
    const rolAdmin = await this.rolRepositorio.buscarPorNombreRol(
      RolEnum.ADMINISTRADOR
    )
    if (tieneRolAdminstrador && rolAdmin && !rolesIds.includes(rolAdmin.id)) {
      const usuariosConRolAdministrador =
        await this.usuarioRolRepositorio.obtenerUsuariosConRolAdministrador()
      if (usuariosConRolAdministrador.length <= 1) {
        throw new PreconditionFailedException(
          'Debe haber al menos un usuario con el rol de Administrador. Asigna el rol de Administrador a otro usuario autorizado antes de quitarlo a este usuario.'
        )
      }
    }
  }

  async validarUsuarioTieneRolUsuarioYRRHH(
    usuarioAuditoria: string,
    rolToken: string
  ) {
    const rolesValidos = [RolEnum.USUARIO, RolEnum.RECURSOS_HUMANOS]
    if (!rolesValidos.includes(rolToken as RolEnum)) {
      throw new PreconditionFailedException('Rol no valido.')
    }

    const ElUsuarioTieneElRol =
      await this.usuarioRolRepositorio.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        rolToken
      )
    if (!ElUsuarioTieneElRol) {
      throw new PreconditionFailedException('No cuentas con el rol valido.')
    }
  }

  async ObtenerUsuariosSinFinchaDeAsistenciaEnUnaDeterminadaFecha(
    fecha: string,
    transaccion?: EntityManager,
    idsUsuarios?: string[]
  ) {
    return await this.usuarioRepositorio.ObtnerUsuariosSinFichaDeAsistenciaEnUnaFecha(
      fecha,
      transaccion,
      idsUsuarios
    )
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
}
