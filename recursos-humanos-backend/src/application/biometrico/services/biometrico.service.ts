import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  Query,
} from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import {
  EstadosConexionBiometricos,
  Status,
  TiposBiometricos,
  Transaccion,
} from '../../../common/constants'
import { Messages } from '../../../common/constants/response-messages'
import { ActualizarBiometricoDto } from '../dto/actualizar-biometrico.dto'
import { BiometricoDto } from '../dto/biometrico.dto'
import { CrearBiometricoDto } from '../dto/crear-biometrico.dto'
import { BiometricoRepository } from '../repository/biometrico.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  UsuarioDto,
  HuellaPorUsuarioDto,
  UsuarioBiometricoHuellaDto,
} from '../dto/solicitar-huella.dto'
import { BiometricoAgeticService } from '../../../core/external-services/biometrico/biometrico.service'
import { ActualizarUsuarioContraseniaDto } from '../dto/actualizar-credenciales.dto'
import { ObtenerListaBiometricoFiltro } from '../dto/obtener-lista-biometricos.dto'
import { Biometrico } from '../entity/biometrico.entity'
import {
  UsuarioDatoBiometricoDto,
  UsuarioDtov2,
  UsuarioDto as usuarioPrueba,
  UsuarioHuellaDto,
} from '../../../core/external-services/biometrico/dto/usuario.dto'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { DataSource } from 'typeorm'
import { Huella } from '../../../core/usuario/entity/huella.entity'
import { BiometricoUsuario } from '../../../core/usuario/entity/biometrico-usuario.entity'
import { FiltrosBiometricosUsuarioDto } from '../dto/filtros-biometricos-usuario.dto'
import { EncriptacionService } from '../../../common/lib/encriptacion.service'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { UsuarioRolRepository } from '../../../core/authorization/repository/usuario-rol.repository'
import { ZKTecoService } from '../../../core/external-services/zkteco/zkteco.service'
import { ZKTecoHuellaDto } from '../../../core/external-services/zkteco/dto/zkteco.dto'

@Injectable()
export class BiometricoService extends BaseService {
  constructor(
    private dataSource: DataSource,
    @Inject(BiometricoRepository)
    private biometricoRepository: BiometricoRepository,
    @Inject(BiometricoAgeticService)
    private biometricoAgeticService: BiometricoAgeticService,
    @Inject(UsuarioRepository)
    private usuarioRepository: UsuarioRepository,
    @Inject(UsuarioRolRepository)
    private usuarioRolRepository: UsuarioRolRepository,
    @Inject(ZKTecoService)
    private zktecoService: ZKTecoService
  ) {
    super()
  }

  async listar(@Query() paginacionQueryDto: ObtenerListaBiometricoFiltro) {
    const [biometricos] = await this.biometricoRepository.listar(
      paginacionQueryDto
    )
    const biometricosConectados: Biometrico[] = []
    let mensajeErrorConexionTipoBiometrico = ''
    for await (const biometrico of biometricos) {
      const biometricoLimpio = {
        id: biometrico.id,
        nombre: biometrico.nombre,
        url: biometrico.url,
        tipo: biometrico.tipo,
        modelo: biometrico.modelo,
        ubicacion: biometrico.ubicacion,
        estado: biometrico.estado,
        usuario: biometrico.usuario,
        puerto: biometrico.puerto,
        online: EstadosConexionBiometricos.OFF_LINE,
        cantidadUsuarios: biometrico.cantidadUsuarios,
      }

      try {
        const online = await this.verificarConexionABiometrico(biometrico)
        biometricoLimpio.online = online
      } catch (error) {
        const mensaje = error?.message || 'Error desconocido'
        const codigo = error?.code || ''

        if (codigo === 'ECONNREFUSED' || mensaje.includes('ECONNREFUSED')) {
          mensajeErrorConexionTipoBiometrico =
            'Error con el componente de comunicación: No se pudo listar los biométricos ZKTECO'
        }

        this.logger.warn(
          `Biométrico tipo: ${biometrico.tipo} con id ${biometrico.id} omitido por error: ${mensaje}`
        )
      }

      biometricosConectados.push(new Biometrico(biometricoLimpio))
    }

    return [
      {
        biometricosConectados,
        mensaje: mensajeErrorConexionTipoBiometrico,
      },
      biometricosConectados.length,
    ]
  }

  async verificarConexionABiometrico(biometrico: Biometrico) {
    if (biometrico.tipo === TiposBiometricos.ZKTECO) {
      const biometricoEnLinea = await this.zktecoService.verificarConexion({
        ip: biometrico.url,
        puerto: biometrico.puerto,
        password: Number(
          EncriptacionService.desencriptarText(biometrico.contrasenia)
        ),
      })
      return biometricoEnLinea.finalizado
        ? EstadosConexionBiometricos.ON_LINE
        : EstadosConexionBiometricos.OFF_LINE
    } else {
      const biometricoEnLinea = await this.verificarConexionBiometrico(
        biometrico.id
      )
      return biometricoEnLinea &&
        biometricoEnLinea.estado === EstadosConexionBiometricos.ON_LINE
        ? EstadosConexionBiometricos.ON_LINE
        : EstadosConexionBiometricos.OFF_LINE
    }
  }

  async listarUsuariosActivosEnBiometricos(
    @Query() paginacionQueryDto: PaginacionQueryDto
  ) {
    return await this.biometricoRepository.listarUsuariosActivosEnBiometricos(
      paginacionQueryDto
    )
  }

  async solicitarHuellaParaRegistro(huellaDto: UsuarioDto, idUsuario: string) {
    try {
      const biometrico = await this.obtenerBiometricoPorId(
        huellaDto.idBiometrico
      )
      if (!biometrico) {
        throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
      }

      const usuarioRegistrado =
        await this.usuarioRepository.buscarUsuarioPorIdParaBiometrico(
          huellaDto.idUsuarioBiometrico
        )

      if (!usuarioRegistrado) {
        throw new PreconditionFailedException(
          'No existe usuario para registrar la huella.'
        )
      }

      const usuario = {
        usuario: usuarioRegistrado.nombreUsuario,
        id_usuario_al_marcar: usuarioRegistrado.id,
      }

      const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)

      let estaRegistrado = false

      while (!estaRegistrado) {
        const verificacion =
          await this.biometricoAgeticService.verificarUsuario(usuario, auth)

        if (verificacion) {
          const huellaRegistrada =
            await this.biometricoAgeticService.solicitarHuellaParaRegistro(
              usuario.id_usuario_al_marcar,
              auth
            )
          estaRegistrado = true

          const usuarioBiometrico = {
            idUsuario: huellaDto.idUsuarioBiometrico,
            idBiometrico: biometrico.id,
            huellaImagen: huellaRegistrada?.data.data.imagen_huella,
            huellaPlantilla: huellaRegistrada?.data.data.plantilla_huella,
          }

          await this.registrarHuellaUsuarioBiometrico(
            usuarioBiometrico,
            idUsuario
          )
        } else {
          await this.biometricoAgeticService.crearUsuario(usuario, auth)
        }
      }
    } catch (error) {
      this.logger.error(error)
      throw new Error(Messages.FINGERPRINT_CONNECTION_ERROR)
    }
  }

  async borrarUnRegistroBiometrico(usuarioBiometrico: UsuarioDto) {
    const { idUsuarioBiometrico, idBiometrico } = usuarioBiometrico
    const biometrico = await this.obtenerBiometricoPorId(idBiometrico)

    if (!biometrico) {
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
    }

    const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)

    const usuarioDB =
      await this.usuarioRepository.buscarUsuarioPorIdParaBiometrico(
        idUsuarioBiometrico
      )
    const res = await this.biometricoAgeticService.verificarUsuario(
      {
        usuario: usuarioDB?.nombreUsuario ?? '',
        id_usuario_al_marcar: idUsuarioBiometrico,
      },
      auth
    )

    if (res) {
      await this.biometricoAgeticService.borrarHuella(idUsuarioBiometrico, auth)
    } else {
      throw new PreconditionFailedException(
        Messages.FINGERPRINT_CONNECTION_ERROR
      )
    }
  }

  async borrarHuellaBiometricos(usuarioBiometrico: UsuarioBiometricoHuellaDto) {
    try {
      const { idUsuarioHuella, idBiometricos } = usuarioBiometrico

      const biometricos =
        await this.biometricoRepository.obtenerBiometricosActivosPorIds(
          idBiometricos
        )

      if (biometricos.length === 0) {
        throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
      }

      const respuestas: any[] = []

      for await (const biometrico of biometricos) {
        const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)
        const respuesta =
          await this.biometricoAgeticService.borrarHuellaYUsuario(
            idUsuarioHuella,
            auth
          )
        respuestas.push({
          ...respuesta,
          url: biometrico.url,
          puerto: biometrico.puerto,
        })
      }

      return respuestas
    } catch (error) {
      this.logger.error(error)
      throw new PreconditionFailedException(error)
    }
  }

  async borrarHuellaYUsuario(
    idUsuarioHuella: string,
    idUsuarioAuditoria: string
  ) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    try {
      const biometricos = await this.obtenerBiometricosPorEstadoYTipo(
        Status.ACTIVE,
        TiposBiometricos.AGETIC
      )

      if (biometricos.length === 0) {
        throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
      }

      for await (const biometrico of biometricos) {
        const online = await this.verificarConexionABiometrico(biometrico)

        if (EstadosConexionBiometricos.OFF_LINE === online) {
          continue
        }

        const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)
        const respuesta =
          await this.biometricoAgeticService.borrarHuellaYUsuario(
            idUsuarioHuella,
            auth
          )

        if (respuesta === 200) {
          await this.usuarioRepository.borrarUsuarioBiometrico(
            idUsuarioHuella,
            biometrico.id,
            idUsuarioAuditoria,
            transaction.manager
          )
        }
      }
      await this.usuarioRepository.updateEstadoHuellaTabla(
        idUsuarioHuella,
        Status.INACTIVE,
        idUsuarioAuditoria,
        transaction.manager
      )
      await transaction.commitTransaction()
      return true
    } catch (error) {
      await transaction.rollbackTransaction()
      this.logger.error(error)
      throw new PreconditionFailedException(error)
    } finally {
      await transaction.release()
    }
  }

  async crear(
    crearBiometricoDto: CrearBiometricoDto,
    usuarioAuditoria: string
  ) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()
    try {
      this.validarTamanoContrasena(crearBiometricoDto.contrasenia)
      await this.biometricoRepository.crear(
        crearBiometricoDto,
        usuarioAuditoria,
        transaction.manager
      )
      await transaction.commitTransaction()
    } catch (error) {
      await transaction.rollbackTransaction()
      throw new PreconditionFailedException(error)
    } finally {
      await transaction.release()
    }
  }

  async actualizar(
    id: string,
    actualizarBiometricoDto: ActualizarBiometricoDto,
    usuarioAuditoria: string
  ): Promise<void | NotFoundException> {
    const biometrico = await this.biometricoRepository.buscarPorId(id)
    if (!biometrico) {
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
    }
    await this.biometricoRepository.actualizar(
      id,
      {
        nombre: actualizarBiometricoDto.nombre,
        url: actualizarBiometricoDto.url,
        tipo: actualizarBiometricoDto.tipo,
        modelo: actualizarBiometricoDto.modelo,
        ubicacion: actualizarBiometricoDto.ubicacion,
        usuario: actualizarBiometricoDto.usuario,
        puerto: actualizarBiometricoDto.puerto,
      },
      usuarioAuditoria
    )
  }

  async actualizarContrasena(
    actualizarCredencialesDto: ActualizarUsuarioContraseniaDto,
    usuarioAuditoria: string,
    rolToken: string
  ) {
    if (rolToken !== RolEnum.TECNICO) {
      throw new PreconditionFailedException('Rol No válido')
    }
    const usuarioRol =
      await this.usuarioRolRepository.obtenerUsuarioRolPorIdUsuarioNombreRol(
        usuarioAuditoria,
        RolEnum.TECNICO
      )
    if (!usuarioRol) {
      throw new PreconditionFailedException('No cuenta con rol válido')
    }
    const { id, contrasenaNueva } = actualizarCredencialesDto

    this.validarTamanoContrasena(contrasenaNueva)

    const biometrico = await this.biometricoRepository.buscarActivoPorId(id)

    if (!biometrico) {
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)
    }

    return await this.biometricoRepository.actualizar(
      id,
      {
        contrasenia: EncriptacionService.encriptarText(contrasenaNueva),
      },
      usuarioAuditoria
    )
  }

  async inactivarBiometrico(idBiometrico: string, idUsuarioAuditoria: string) {
    const biometrico = await this.biometricoRepository.buscarPorIdX(
      idBiometrico
    )

    if (!biometrico)
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)

    await this.biometricoRepository.actualizar(
      idBiometrico,
      {
        estado: Status.INACTIVE,
      },
      idUsuarioAuditoria
    )
  }

  async activarBiometrico(idBiometrico: string, idUsuarioAuditoria: string) {
    const biometrico = await this.biometricoRepository.buscarPorIdSinEstado(
      idBiometrico
    )

    if (!biometrico)
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)

    await this.biometricoRepository.actualizar(
      idBiometrico,
      {
        estado: Status.ACTIVE,
      },
      idUsuarioAuditoria
    )
  }

  async usuariosParaRegistrarEnBiometricos() {
    return await this.biometricoRepository.usuariosParaRegistrarEnBiometricos()
  }

  async obtenerBiometricoPorId(idbiometrico: string) {
    return await this.biometricoRepository.buscarActivoPorId(idbiometrico)
  }

  async obtenerBiometricosPorEstadoYTipo(estado: string, tipo: string) {
    return await this.biometricoRepository.obtenerBiometricosPorEstadoTipo(
      estado,
      tipo
    )
  }

  async obtenerBiometricosActivos() {
    return await this.biometricoRepository.obtenerBiometricosActivos()
  }

  async obteneUsuarioYContrasenaBiometrico(biometrico: Biometrico) {
    const { url, puerto, usuario, contrasenia } = biometrico
    if (url && puerto && usuario && contrasenia) {
      const datos: UsuarioDatoBiometricoDto = {
        url: url,
        puerto: String(puerto),
        login: {
          username: usuario,
          password: EncriptacionService.desencriptarText(contrasenia),
        },
      }
      return datos
    } else {
      throw new PreconditionFailedException(
        'Los datos del lector biométrico están incompletos.'
      )
    }
  }

  async eliminarBiometrico(idBiometrico: string, idUsuarioAuditoria: string) {
    const biometrico = await this.biometricoRepository.buscarPorIdSinEstado(
      idBiometrico
    )

    if (!biometrico)
      throw new NotFoundException(Messages.FINGERPRINT_SCANNER_NOT_FOUND)

    await this.biometricoRepository.eliminar(idBiometrico, idUsuarioAuditoria)
  }

  validarTamanoContrasena(contrasenia: string) {
    if (contrasenia.includes(' ')) {
      throw new PreconditionFailedException(
        'La contraseña no debe contener espacios en blanco.'
      )
    }
    if (contrasenia.length < 1) {
      throw new PreconditionFailedException(
        'La longitud de la contraseña es muy corta.'
      )
    }
    if (contrasenia.length > 15) {
      throw new PreconditionFailedException(
        'La longitud de la contraseña es muy larga.'
      )
    }
  }

  async listarBiometricos(
    @Query() paginacionQueryDto: ObtenerListaBiometricoFiltro
  ) {
    const [biometricos] = await this.biometricoRepository.listarBiometricos(
      paginacionQueryDto
    )
    const biometricosConectados: Biometrico[] = []
    for await (const biometrico of biometricos) {
      const biometricoLimpio = {
        id: biometrico.id,
        nombre: biometrico.nombre,
        url: biometrico.url,
        modelo: biometrico.modelo,
        ubicacion: biometrico.ubicacion,
        puerto: biometrico.puerto,
        online: EstadosConexionBiometricos.OFF_LINE,
      }

      try {
        const online = await this.verificarConexionABiometrico(biometrico)
        biometricoLimpio.online = online
      } catch (error) {
        const mensaje = error?.message || 'Error desconocido'
        this.logger.warn(
          `Biométrico tipo: ${biometrico.tipo} con id ${biometrico.id} omitido por error: ${mensaje}`
        )
      }

      biometricosConectados.push(new Biometrico(biometricoLimpio))
    }

    return [
      {
        biometricosConectados,
      },
      biometricosConectados.length,
    ]
  }

  async verificarConexionBiometrico(id: string, idUsuarioMarcacion?: string) {
    let ip: null | string = null
    let nombre: null | string = null
    let tipo: null | string = null
    try {
      const biometrico = await this.biometricoRepository.biometricosEnLinea(id)
      if (!biometrico)
        throw new PreconditionFailedException(
          `El lector biométrico (id: ${id}) no está activo.`
        )

      ip = biometrico.url
      nombre = biometrico.nombre
      tipo = biometrico.tipo

      if (biometrico.tipo === TiposBiometricos.AGETIC && !idUsuarioMarcacion) {
        const tokenSesion = await this.obtenerTokenSesion(biometrico)
        return {
          estado: tokenSesion.estado,
        }
      } else if (
        biometrico.tipo === TiposBiometricos.AGETIC &&
        idUsuarioMarcacion
      ) {
        const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)
        const tokenSesion = await this.obtenerTokenSesion(biometrico)

        const buscarUsuario = await this.usuarioRepository.buscarUsuarioPorId(
          idUsuarioMarcacion
        )

        const usuarioVerificar: usuarioPrueba = {
          id_usuario_al_marcar: idUsuarioMarcacion,
          usuario: buscarUsuario?.nombreUsuario || '',
        }

        const estaResgistradaHuella =
          await this.biometricoAgeticService.obtenerHuellaUsuario(
            idUsuarioMarcacion,
            auth
          )
        const estaRegistradaUsuario =
          await this.biometricoAgeticService.verificarUsuario(
            usuarioVerificar,
            auth
          )

        return {
          estado: tokenSesion.estado,
          estaRegistradaHuella:
            estaRegistradaUsuario && estaResgistradaHuella.status_code !== 404,
        }
      } else if (biometrico.tipo === TiposBiometricos.ZKTECO) {
        if (!idUsuarioMarcacion) {
          this.logger.warn(
            `[ZKTECO ${ip}] El 'idUsuarioMarcacion' es requerido para la verificación de usuario.`
          )
        }

        const datosZKTeco = {
          ip: biometrico.url,
          puerto: biometrico.puerto,
          password: Number(
            EncriptacionService.desencriptarText(biometrico.contrasenia)
          ),
          idUsuario: Number(idUsuarioMarcacion),
        }

        let estaRegistradaHuella = false

        const huellaRegistrada = await this.verificarHuellaRegistrada(
          datosZKTeco
        )

        if (huellaRegistrada) {
          estaRegistradaHuella = true
        }

        const biometricoEnLinea = await this.zktecoService.verificarConexion(
          datosZKTeco
        )

        const { datos: usuarioSincronizados } =
          await this.zktecoService.obtenerUsuarios(datosZKTeco)

        let estaSincronizadoUsuario = false

        for (const usuarioSincronizado of usuarioSincronizados) {
          if (usuarioSincronizado.user_id === idUsuarioMarcacion) {
            estaSincronizadoUsuario = true
          }
        }

        return {
          estado:
            biometricoEnLinea.finalizado === true
              ? EstadosConexionBiometricos.ON_LINE
              : EstadosConexionBiometricos.OFF_LINE,
          estaRegistradaHuella,
          estaSincronizadoUsuario,
        }
      } else {
        throw new PreconditionFailedException(
          `El lector biométrico (id: ${biometrico.id}) es de tipo '${biometrico.tipo}' no permitido.`
        )
      }
    } catch (error) {
      this.logger.warn(
        `[${tipo}][${ip} ${nombre}] ${Messages.FINGERPRINT_CONNECTION_ERROR}: ${error}`
      )
      return { estado: EstadosConexionBiometricos.OFF_LINE }
    }
  }

  async obtenerTokenSesion(biometrico: Biometrico) {
    const auth = await this.obteneUsuarioYContrasenaBiometrico(biometrico)
    const token =
      await this.biometricoAgeticService.obtenerTokenAutenticacionOnline(auth)
    return {
      estado: token
        ? EstadosConexionBiometricos.ON_LINE
        : EstadosConexionBiometricos.OFF_LINE,
    }
  }

  async verificarHuellaRegistrada(datosZKTeco: ZKTecoHuellaDto) {
    const huella = await this.zktecoService.obtenerHuella(datosZKTeco)
    if (huella.datos.length > 0) {
      return true
    } else {
      return false
    }
  }

  async registrarHuellaUsuarioBiometrico(data: any, idUsuario: string) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    try {
      const huella = new Huella()
      huella.idUsuario = data.idUsuario
      huella.huellaImagen = data.huellaImagen
      huella.huellaPlantilla = data.huellaPlantilla
      huella.usuarioCreacion = idUsuario
      huella.fechaCreacion = new Date()
      huella.estado = Status.ACTIVE

      await this.usuarioRepository.updateEstadoHuellaTabla(
        data.idUsuario,
        Status.INACTIVE,
        idUsuario,
        transaction.manager
      )
      const biometricoUsuario = new BiometricoUsuario()
      biometricoUsuario.idUsuario = data.idUsuario
      biometricoUsuario.idBiometrico = data.idBiometrico
      biometricoUsuario.usuarioCreacion = idUsuario
      biometricoUsuario.fechaCreacion = new Date()
      biometricoUsuario.estado = Status.ACTIVE

      await this.usuarioRepository.huella(huella, transaction.manager)
      await this.usuarioRepository.biometricoUsuario(
        [biometricoUsuario],
        transaction.manager
      )

      await transaction.commitTransaction()

      return true
    } catch (error) {
      await transaction.rollbackTransaction()
      this.logger.error(error)
      throw new NotFoundException(Messages.FINGERPRINT_CONNECTION_ERROR)
    } finally {
      await transaction.release()
    }
  }

  async obtenerEstadosActivosHuellaUsuarioBiometrico(id: string) {
    const result =
      await this.biometricoRepository.obtenerEstadosActivosHuellaUsuarioBiometrico(
        id
      )
    if (!result)
      throw new NotFoundException('No se puede validar el estado de la huella.')
    return result
  }

  async obtenerBiometricosUsuarios(params: FiltrosBiometricosUsuarioDto) {
    const { id: idUsuarioMarcacion } = params

    const verificarHuellaCapibara =
      await this.biometricoRepository.verificarRegistroHuella(
        idUsuarioMarcacion
      )

    const { 0: biometricos, 1: cantidad } =
      await this.biometricoRepository.obtenerBiometricosUsuarios(params)

    const biometricosEnLinea: BiometricoDto[] = []

    for await (const biometrico of biometricos) {
      const biometricoEnLinea = await this.verificarConexionBiometrico(
        biometrico.id,
        idUsuarioMarcacion
      )

      biometricosEnLinea.push({
        ...biometrico,
        online:
          biometricoEnLinea &&
          biometricoEnLinea.estado === EstadosConexionBiometricos.ON_LINE
            ? EstadosConexionBiometricos.ON_LINE
            : EstadosConexionBiometricos.OFF_LINE,
        estaRegistradaHuella: biometricoEnLinea.estaRegistradaHuella ?? false,
        estaSincronizadoUsuario:
          biometricoEnLinea.estaSincronizadoUsuario ?? false,
      })
    }
    return [{ biometricosEnLinea, verificarHuellaCapibara }, cantidad]
  }

  async sicronizarUsuarioBiometrico(
    idUsuario: string,
    datosIdSeleccionados: string[]
  ) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    const datosUsuarioHuella: UsuarioHuellaDto[] = []
    const listaIdUsuarios: UsuarioDtov2[] = []
    const biometricosUsuarios: BiometricoUsuario[] = []
    const biometricosUsuarioFinal: BiometricoUsuario[] = []
    const idUsuariosSyncFinal: string[] = []

    try {
      const huellasUsuarios = await this.usuarioRepository.getHuellasUsuarios(
        transaction.manager
      )

      if (!huellasUsuarios)
        throw new PreconditionFailedException('No existen huellas registradas')

      if (huellasUsuarios.length > 0) {
        for await (const huellaUsuario of huellasUsuarios) {
          const nuevoUsuarioHuella = new UsuarioHuellaDto()
          nuevoUsuarioHuella.id_usuario_al_marcar = huellaUsuario.idUsuario
          nuevoUsuarioHuella.usuario = huellaUsuario.usuario.nombreUsuario
          nuevoUsuarioHuella.huella_imagen = huellaUsuario.huellaImagen
          nuevoUsuarioHuella.huella_plantilla = huellaUsuario.huellaPlantilla

          const usuario = new UsuarioDtov2()
          usuario.id_usuario_al_marcar = Number(huellaUsuario.idUsuario)
          usuario.usuario = huellaUsuario.usuario.nombreUsuario

          const nuevoBiometricoUsuario = new BiometricoUsuario()
          nuevoBiometricoUsuario.idBiometrico = '1'
          nuevoBiometricoUsuario.idUsuario = huellaUsuario.idUsuario
          nuevoBiometricoUsuario.estado = Status.ACTIVE
          nuevoBiometricoUsuario.transaccion = Transaccion.CREAR
          nuevoBiometricoUsuario.usuarioCreacion = idUsuario
          nuevoBiometricoUsuario.fechaCreacion = new Date()

          listaIdUsuarios.push(usuario)
          datosUsuarioHuella.push(nuevoUsuarioHuella)
          biometricosUsuarios.push(nuevoBiometricoUsuario)
        }

        let biometricosDatos: Biometrico[] = []

        if (datosIdSeleccionados.length > 0) {
          const resultados = await Promise.all(
            datosIdSeleccionados.map(async (id: string) => {
              return await this.obtenerBiometricoPorId(id)
            })
          )
          biometricosDatos = resultados.filter(
            (biometrico): biometrico is Biometrico => biometrico !== null
          )
        } else {
          biometricosDatos =
            await this.biometricoRepository.obtenerBiometricosActivos()
        }
        if (biometricosDatos.length > 0) {
          for await (const biometrico of biometricosDatos) {
            const auth = await this.obteneUsuarioYContrasenaBiometrico(
              biometrico
            )

            if (!auth) throw new Error('Autenticación con biométrico')
            const verificacion =
              await this.biometricoAgeticService.verificarHuellas(
                listaIdUsuarios,
                auth
              )
            if (!verificacion)
              throw new Error('Error al verificar huella en biométrico')

            if (verificacion.finalizacion) {
              const dataARegistrar: UsuarioDtov2[] =
                verificacion.datos as UsuarioDtov2[]
              const idUsuarios: string[] = dataARegistrar.map((item) =>
                item.id_usuario_al_marcar.toString()
              )
              const huellasASync = datosUsuarioHuella.filter((item) =>
                idUsuarios.includes(item.id_usuario_al_marcar)
              )
              if (!huellasASync)
                throw new PreconditionFailedException(
                  `Nada para sincronizar ${biometrico.id}`
                )

              if (huellasASync.length > 0) {
                const respSyncHuella =
                  await this.biometricoAgeticService.sincronizarHuellas(
                    huellasASync,
                    auth
                  )
                if (!respSyncHuella)
                  throw new Error('Error al sincronizar biometrico')

                if (respSyncHuella.finalizacion) {
                  const lnewBioUser: BiometricoUsuario[] =
                    biometricosUsuarios.filter((item) =>
                      idUsuarios.includes(item.idUsuario)
                    )
                  const lnewBioUserv2: BiometricoUsuario[] = lnewBioUser.map(
                    (di: BiometricoUsuario) =>
                      new BiometricoUsuario({
                        ...di,
                        idBiometrico: biometrico.id,
                      })
                  )
                  biometricosUsuarioFinal.push(...lnewBioUserv2)
                  const idUsuarioSyncFinal = lnewBioUserv2.map(
                    (df) => df.idUsuario
                  )
                  idUsuariosSyncFinal.concat(idUsuarioSyncFinal)
                }
              }
            }
          }
        } else {
          throw new PreconditionFailedException(
            'No existen biométricos registrados o activos'
          )
        }
      } else {
        throw new PreconditionFailedException(
          'No existen huellas registrados o activos'
        )
      }

      if (biometricosUsuarioFinal.length > 0) {
        await this.usuarioRepository.biometricoUsuario(
          biometricosUsuarioFinal,
          transaction.manager
        )
      }

      await transaction.commitTransaction()
      return true
    } catch (error) {
      await transaction.rollbackTransaction()
      throw new NotFoundException(error)
    } finally {
      await transaction.release()
    }
  }

  async sincronizarHuellaPorUsuario(
    datosSincronizacion: HuellaPorUsuarioDto,
    idUsuario: string
  ) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    const arrayUsuariosHuellas: UsuarioHuellaDto[] = []
    const arrayBiometricosUsuarios: BiometricoUsuario[] = []
    const lBiometricoUsuarioFinal: BiometricoUsuario[] = []
    const idUsuariosSyncFinal: string[] = []
    const { tipoBiometrico, idUsuarioBiometrico, idBiometricos } =
      datosSincronizacion
    let nombreBiometrico = ''
    try {
      if (tipoBiometrico === TiposBiometricos.AGETIC) {
        const usuariosHuellas =
          await this.usuarioRepository.obtenerHuellasPorUsuario(
            idUsuarioBiometrico,
            transaction.manager
          )

        if (usuariosHuellas.length > 0) {
          for await (const usuarioHuella of usuariosHuellas) {
            const nuevoUsuarioHuella = new UsuarioHuellaDto()
            nuevoUsuarioHuella.id_usuario_al_marcar = usuarioHuella.idUsuario
            nuevoUsuarioHuella.usuario = usuarioHuella.usuario.nombreUsuario
            nuevoUsuarioHuella.huella_imagen = usuarioHuella.huellaImagen
            nuevoUsuarioHuella.huella_plantilla = usuarioHuella.huellaPlantilla

            const nuevoBiometricoUsuario = new BiometricoUsuario({
              idUsuario: usuarioHuella.idUsuario,
              estado: Status.ACTIVE,
              transaccion: Transaccion.CREAR,
              usuarioCreacion: idUsuario,
              fechaCreacion: new Date(),
            })

            arrayUsuariosHuellas.push(nuevoUsuarioHuella)
            arrayBiometricosUsuarios.push(nuevoBiometricoUsuario)
          }

          const biometricos =
            await this.biometricoRepository.obtenerBiometricosActivosPorIds(
              idBiometricos
            )

          if (biometricos.length > 0) {
            for await (const biometrico of biometricos) {
              nombreBiometrico = biometrico.nombre
              const auth = await this.obteneUsuarioYContrasenaBiometrico(
                biometrico
              )
              if (!auth)
                throw new PreconditionFailedException(
                  Messages.FINGERPRINT_ERROR_TOKEN_AUTHENTICATION
                )
              let sincronizarHUellaUsuario = true
              if (arrayUsuariosHuellas.length > 0) {
                if (biometrico.modelo === 'Raspberry Pi 3') {
                  if (arrayUsuariosHuellas[0].huella_plantilla.length > 1024) {
                    sincronizarHUellaUsuario = false
                  }
                }

                let respSyncHuella
                if (sincronizarHUellaUsuario) {
                  respSyncHuella =
                    await this.biometricoAgeticService.sincronizarHuellas(
                      arrayUsuariosHuellas,
                      auth
                    )
                } else {
                  throw new PreconditionFailedException(
                    `La huella excede el tamaño máximo permitido por el lector biométrico`
                  )
                }
                if (respSyncHuella.finalizacion) {
                  const lnewBioUserv2: BiometricoUsuario[] =
                    arrayBiometricosUsuarios.map(
                      (di: BiometricoUsuario) =>
                        new BiometricoUsuario({
                          ...di,
                          idBiometrico: biometrico.id,
                        })
                    )
                  lBiometricoUsuarioFinal.push(...lnewBioUserv2)

                  const idUsuarioSyncFinal = lnewBioUserv2.map(
                    (df) => df.idUsuario
                  )
                  idUsuariosSyncFinal.concat(idUsuarioSyncFinal)
                }
              }
            }
          } else {
            throw new PreconditionFailedException(
              'No existen biométricos registrados o activos.'
            )
          }
        } else {
          throw new PreconditionFailedException(
            'No existen huellas registradas o activas.'
          )
        }
      } else if (tipoBiometrico === TiposBiometricos.ZKTECO) {
        const zktecos =
          await this.biometricoRepository.obtenerBiometricosActivosPorTipoIds(
            TiposBiometricos.ZKTECO,
            idBiometricos
          )

        const usuario =
          await this.usuarioRepository.buscarUsuarioPorIdParaBiometrico(
            idUsuarioBiometrico
          )

        if (usuario && usuario.estado === Status.ACTIVE) {
          for (const zkteco of zktecos) {
            const datosZKTeco = {
              ip: zkteco.url,
              puerto: zkteco.puerto,
              password: Number(
                EncriptacionService.desencriptarText(zkteco.contrasenia)
              ),
            }
            const datosUsuario = {
              id: Number(usuario.id),
              nombre: usuario.nombreUsuario,
            }
            const respuesta = await this.zktecoService.registrarUsuario(
              datosZKTeco,
              datosUsuario
            )
            if (!respuesta.finalizado) {
              throw new PreconditionFailedException(
                `[ZKTeco] ${zkteco.url} Ocurrió un error sincronizando los datos de usuario: ${respuesta.mensaje}.`
              )
            }
          }
        } else {
          throw new PreconditionFailedException(
            'El usuario no está activo para la sincronización de datos.'
          )
        }
      } else {
        throw new PreconditionFailedException(
          'El tipo de lector biométrico para la sincronización es desconocido.'
        )
      }
    } catch (error) {
      await transaction.rollbackTransaction()
      const mensaje =
        error?.response?.data?.description || error.message || error
      throw new NotFoundException(`${nombreBiometrico}: ${mensaje}`)
    } finally {
      await transaction.release()
    }
  }

  async borrarHuellasEnBiometricosPorUsuario(
    datosSincronizacion: HuellaPorUsuarioDto,
    usuarioAuditoria: string
  ): Promise<void | PreconditionFailedException> {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()
    const lBiometricoUsuarioFinal: BiometricoUsuario[] = []

    try {
      const { idUsuarioBiometrico, idBiometricos } = datosSincronizacion

      const usuariosBiometricos =
        await this.usuarioRepository.obtenerUsuarioBiometrico(
          idUsuarioBiometrico,
          transaction.manager
        )

      const idsUsuariosBiometricos = usuariosBiometricos.map(
        (usuarioBiometrico) => usuarioBiometrico.idBiometrico
      )

      const lIdBiometricoEliminar = idsUsuariosBiometricos.filter(
        (dat) => !idBiometricos.includes(dat)
      )

      if (lIdBiometricoEliminar.length > 0) {
        for (let i = 0; i < lIdBiometricoEliminar.length; i++) {
          const usuario = new UsuarioDto()
          usuario.idBiometrico = lIdBiometricoEliminar[i]
          usuario.idUsuarioBiometrico = idUsuarioBiometrico
          await this.borrarUnRegistroBiometrico(usuario)
        }
        await this.usuarioRepository.updateEstadoUsuarioBiometrico(
          lIdBiometricoEliminar,
          idUsuarioBiometrico,
          usuarioAuditoria,
          transaction.manager
        )
      }
      if (lBiometricoUsuarioFinal.length > 0) {
        for await (const data of lBiometricoUsuarioFinal) {
          await this.usuarioRepository.updateEstadoUsuarioBiometrico(
            [data.idBiometrico],
            data.idUsuario,
            usuarioAuditoria,
            transaction.manager
          )
        }
        await this.usuarioRepository.biometricoUsuario(
          lBiometricoUsuarioFinal,
          transaction.manager
        )
      }

      await transaction.commitTransaction()
    } catch (error) {
      await transaction.rollbackTransaction()
      throw new PreconditionFailedException(error?.message || error)
    } finally {
      await transaction.release()
    }
  }
}
