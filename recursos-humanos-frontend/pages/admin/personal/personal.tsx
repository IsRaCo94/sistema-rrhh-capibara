import type { NextPage } from 'next'
import {
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  Tab,
  Tabs,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { LayoutUser } from '../../../common/components/layouts'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../common/components/ui'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import {
  Constantes,
  ConfiguracionAplicacion,
  EstadosCas,
  TipoBiometrico,
  EstadosUsuario,
  NombreRoles,
} from '../../../config'
import {
  delay,
  InterpreteMensajes,
  siteName,
  titleUpperCase,
} from '../../../common/utils'
import { useAuth } from '../../../context/auth'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import {
  FiltroUsuarios,
  ModalFichaPersonal,
} from '../../../modules/admin/usuarios/ui'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import {
  RolType,
  UsuarioCRUDType,
} from '../../../modules/admin/usuarios/types/usuariosCRUDTypes'
import React from 'react'
import { VistaModalStepUsuario } from '../../../modules/admin/usuarios/ui/ModalStepUsuarios'
import HuellaModal from '../../../modules/admin/usuarios/ui/huellaModal'
import { convertBase64ToBlob } from '../../../common/utils/images'
import { useThemeContext } from '../../../context/ui/ThemeContext'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import { CrearEditarCAS } from '../../../modules/admin/usuarios/types/ficha-personal/fichaPersonalType'
import { IconoTooltipBadge } from '../../../common/components/ui/IconoTooltipBadge'
import { BiometricoRegistradoCRUDType } from '@/modules/biometricos/types/biometricosCRUDTypes'
import { ModalFotoUsuario } from '@/modules/admin/usuarios/ui/ModalFotoUsuario'
import ModalSaldoVacaciones from '@/modules/admin/usuarios/ui/ModalSaldoVacaciones'
import BeachAccessIcon from '@mui/icons-material/BeachAccess'
import { PermisoSimpleType } from '@/modules/admin/permisos/types/tipoPermisoCRUDType'
import SincronizarHuellas from '@/modules/admin/usuarios/ui/SincronizarHuellas'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'

const Personal: NextPage = () => {
  const [usuariosRegistradosData, setUsuariosRegistradosData] = useState<
    UsuarioCRUDType[]
  >([])
  const [usuariosNuevosData, setUsuariosNuevosData] = useState<
    UsuarioCRUDType[]
  >([])

  const [departamentos, setDepartamentosData] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { Alerta } = useAlerts()
  const [errorData, setErrorData] = useState<any>()
  const [modalHuella, setModalHuella] = useState<boolean>(false)
  const [modalFichaPersonal, setModalFichaPersonal] = useState<boolean>(false)

  const [modalSaldoPermisos, setModalSaldoPermisos] = useState<boolean>(false)

  const [FichaPersonal, setFichaPersonal] = useState<UsuarioCRUDType | null>(
    null
  )
  const [usuarioFoto, setUsuarioFoto] = useState<UsuarioCRUDType>()
  const [usuarioHuella, setUsuarioHuella] = useState<UsuarioCRUDType>()
  const [usuarioSaldoVacaciones, setUsuarioSaldoVacaciones] =
    useState<UsuarioCRUDType>()
  const [modalUsuario, setModalUsuario] = useState(false)
  const [mostrarAlertaEstadoUsuario, setMostrarAlertaEstadoUsuario] =
    useState(false)
  const [mostrarAlertaRestablecerUsuario, setMostrarAlertaRestablecerUsuario] =
    useState(false)
  const [mostrarAlertaReenvioCorreo, setMostrarAlertaReenvioCorreo] =
    useState(false)
  const [usuarioEdicion, setUsuarioEdicion] = useState<
    UsuarioCRUDType | undefined | null
  >()
  const [rolesData, setRolesData] = useState<RolType[]>([])
  const [permisosData, setPermisosData] = useState<PermisoSimpleType>()
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [filtroUsuario, setFiltroUsuario] = useState<string>('')
  const [filtroRoles, setFiltroRoles] = useState<string[]>([])
  const [filtroEstado, setFiltroEstado] = useState<Array<string>>([])
  const [filtroDepartamento, setFiltroDepartamento] = useState<string>('')
  const [filtroCorreo, setFiltroCorreo] = useState<string>('')

  const [mostrarFiltroUsuarios, setMostrarFiltroUsuarios] = useState(false)
  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario, rolUsuario } = useAuth()
  const [verAlertSincronisacion, setVerAlertSincronisacion] =
    useState<boolean>(false)

  const [biometricosData, setBiometricosData] = useState<
    BiometricoRegistradoCRUDType[]
  >([])

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const { themeMode } = useThemeContext()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const contarCasEnviadosPorUsuario = (cas?: CrearEditarCAS[]) => {
    if (cas && cas.length > 0) {
      const num = cas.filter((cas) => cas.estado === EstadosCas.ENVIADO)
      return num.length
    }
    return undefined
  }

  const [visualizarFoto, setVisualizarFoto] = useState(false)
  const cerrarModolFoto = () => {
    setVisualizarFoto(false)
  }

  const verFotoUsuarioModal = (usuario: UsuarioCRUDType) => {
    setUsuarioFoto(usuario)
    setVisualizarFoto(true)
  }

  const router = useRouter()

  const columnasPersonalRegistrado: Array<ColumnaType> = [
    { campo: 'nombres-apellidos', nombre: 'Nombres y apellidos' },
    { campo: 'correo', nombre: 'Correo electrónico institucional' },
    { campo: 'departamento', nombre: 'Departamento' },
    { campo: 'rol', nombre: 'Roles' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const columnasPersonalNuevo: Array<ColumnaType> = [
    { campo: 'nombres-apellidos', nombre: 'Nombres y apellidos' },
    { campo: 'nro-documento', nombre: 'Nro. de documento' },
    { campo: 'correo', nombre: 'Correo electrónico' },
    { campo: 'telefono', nombre: 'Teléfono' },
    { campo: 'rol', nombre: 'Rol' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const [columnasTabla, setColumnasTabla] = useState<Array<ColumnaType>>(
    columnasPersonalRegistrado
  )

  const [valueTabPersonal, setValueTabPersonal] = useState(0)

  const contenidoTablaPersonalRegistrado: Array<Array<ReactNode>> =
    usuariosRegistradosData.map((usuarioData, indexUsuario) => [
      <Grid
        container
        direction="row"
        alignItems={'center'}
        spacing={1}
        key={`${usuarioData.id}-${indexUsuario}-nombres`}
      >
        <Grid item>
          <Button
            size="small"
            onClick={() => {
              verFotoUsuarioModal(usuarioData)
            }}
            color="primary"
          >
            <Avatar
              src={
                usuarioData.foto
                  ? URL.createObjectURL(convertBase64ToBlob(usuarioData?.foto))
                  : ''
              }
            />
          </Button>
        </Grid>
        <Grid item>
          <Typography
            key={`${usuarioData.id}-${indexUsuario}-nombres`}
            variant={'subtitle2'}
          >
            {LibreriaCadena.concatenarElementos(
              [
                usuarioData.persona.nombres,
                usuarioData.persona.primerApellido,
                usuarioData.persona.segundoApellido,
              ],
              true
            )}
          </Typography>
          <Typography
            key={`${usuarioData.id}-${indexUsuario}-tipoDoc`}
            variant={'subtitle2'}
            color={'text.secondary'}
          >
            {`${usuarioData.persona.tipoDocumento}: ${usuarioData.persona.nroDocumento}`}{' '}
            - TEL:{' '}
            {!usuarioData.persona.telefono ? '-' : usuarioData.persona.telefono}
          </Typography>
          <Typography
            key={`${usuarioData.id}-${indexUsuario}-correo`}
            variant={'subtitle2'}
            color={'teal'}
          >
            {usuarioData.persona.correoElectronicoPersonal}
          </Typography>
        </Grid>
      </Grid>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-contacto`}
        variant={'subtitle2'}
      >
        {usuarioData.correoElectronicoInstitucional}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-departamento`}
        variant={'subtitle2'}
      >
        {LibreriaCadena.convertitAMayusculas(usuarioData.departamento.nombre)}
      </Typography>,
      <Grid key={`${usuarioData.id}-${indexUsuario}-roles`}>
        {usuarioData.usuarioRol.map((itemUsuarioRol, indexUsuarioRol) => (
          <React.Fragment key={`usuario-rol-${indexUsuarioRol}`}>
            <Box sx={{ my: '4px', mr: '4px' }}>
              <Chip
                size={'small'}
                label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
                  itemUsuarioRol.rol.rol
                )}
              />
            </Box>
          </React.Fragment>
        ))}
      </Grid>,

      <Typography
        key={`${usuarioData.id}-${indexUsuario}-estado`}
        variant="subtitle2"
      >
        {usuarioData.estado}
      </Typography>,
      <Grid key={`${usuarioData.id}-${indexUsuario}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={'editarEstadoUsuario'}
            titulo={
              usuarioData.estado == EstadosUsuario.ACTIVO
                ? 'Inactivar'
                : 'Activar'
            }
            color={
              usuarioData.estado == EstadosUsuario.ACTIVO ? 'success' : 'error'
            }
            accion={async () => {
              await editarEstadoUsuarioModal(usuarioData)
            }}
            desactivado={usuarioData.estado == 'PENDIENTE'}
            icono={
              usuarioData.estado == EstadosUsuario.ACTIVO
                ? 'toggle_on'
                : 'toggle_off'
            }
            name={
              usuarioData.estado == EstadosUsuario.ACTIVO
                ? 'Inactivar Usuario'
                : 'Activar Usuario'
            }
          />
        )}
        {(usuarioData.estado == EstadosUsuario.ACTIVO ||
          usuarioData.estado == EstadosUsuario.INACTIVO) &&
          Constantes.configuracionAplicacion ===
            ConfiguracionAplicacion.BASE && (
            <IconoTooltip
              id={'restablecerContrasena'}
              titulo={
                usuarioData.ciudadaniaDigital
                  ? 'No puede restablecer la contraseña'
                  : 'Restablecer contraseña'
              }
              color={'info'}
              accion={async () => {
                await restablecimientoPassUsuarioModal(usuarioData)
              }}
              icono={'vpn_key'}
              name={'Restablecer contraseña'}
            />
          )}
        {usuarioData.estado == 'PENDIENTE' && (
          <IconoTooltip
            id={'reenviarCorreoActivacion'}
            titulo={'Reenviar correo de activación'}
            color={'info'}
            accion={async () => {
              await reenvioCorreoModal(usuarioData)
            }}
            desactivado={usuarioData.ciudadaniaDigital}
            icono={'forward_to_inbox'}
            name={'Reenviar correo de activación'}
          />
        )}
        {permisos.update && (
          <IconoTooltip
            id={'editarUsusario'}
            titulo={'Editar'}
            color={'primary'}
            accion={async () => {
              imprimir(`Editaremos`, usuarioData)
              await obtenerImagenUsuario(usuarioData.id)
              editarUsuarioModal(usuarioData)
            }}
            icono={'edit'}
            name={'Editar usuario'}
            desactivado={usuarioData.estado === EstadosUsuario.INACTIVO}
          />
        )}
        {permisos.update &&
          rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS && (
            <IconoTooltip
              id={'huellaPersonal'}
              titulo={'Administrar huella'}
              color={'primary'}
              accion={() => {
                imprimir(`Administrar huella`, usuarioData)
                huellasModal(usuarioData)
              }}
              icono={'fingerprint'}
              name={'Administrar huella'}
              desactivado={
                usuarioData.estado === EstadosUsuario.INACTIVO ? true : false
              }
            />
          )}
        {permisos.update &&
          rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS && (
            <IconoTooltipBadge
              colorbadge="error"
              cantidad={contarCasEnviadosPorUsuario(
                usuarioData.persona.fichaPersonal?.cas
              )}
              id={'fichaPersonal'}
              titulo={'Ver ficha de personal'}
              color={'primary'}
              accion={() => {
                imprimir(`Ficha Personal`, usuarioData)
                setFichaPersonal(usuarioData)
                setModalFichaPersonal(true)
              }}
              icono={'folder_shared'}
              name={'Ver ficha de personal'}
            />
          )}
        {permisos.update &&
          rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS && (
            <IconoTooltip
              id={'saldoPermisosUsuario'}
              titulo={'Administrar vacaciones'}
              color={'primary'}
              accion={() => {
                saldoVacionesModal(usuarioData)
                setModalSaldoPermisos(true)
              }}
              icono={<BeachAccessIcon />}
              name={'Administrar vacaciones'}
            />
          )}
      </Grid>,
    ])

  const contenidoTablaPersonalNuevo: Array<Array<ReactNode>> =
    usuariosNuevosData.map((usuarioData, indexUsuario) => [
      <Grid
        container
        direction="row"
        alignItems={'center'}
        spacing={1}
        key={`${usuarioData.id}-${indexUsuario}-nombres`}
      >
        <Typography
          key={`${usuarioData.id}-${indexUsuario}-nombres`}
          variant={'subtitle2'}
        >
          {LibreriaCadena.concatenarElementos(
            [
              usuarioData.persona.nombres,
              usuarioData.persona.primerApellido,
              usuarioData.persona.segundoApellido,
            ],
            true
          )}
        </Typography>
      </Grid>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-tipoDoc`}
        variant={'subtitle2'}
        color={'text.secondary'}
      >
        {`${usuarioData.persona.tipoDocumento}: ${usuarioData.persona.nroDocumento}`}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-correo`}
        variant={'subtitle2'}
        color={'text.secondary'}
      >
        {usuarioData.persona.correoElectronicoPersonal}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-correo`}
        variant={'subtitle2'}
        color={'text.secondary'}
      >
        {!usuarioData.persona.telefono ? '-' : usuarioData.persona.telefono}
      </Typography>,
      <Grid key={`${usuarioData.id}-${indexUsuario}-roles`}>
        {usuarioData.usuarioRol.map((itemUsuarioRol, indexUsuarioRol) => (
          <React.Fragment key={`usuario-rol-${indexUsuarioRol}`}>
            <Box sx={{ my: '4px', mr: '4px' }}>
              <Chip
                size={'small'}
                label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
                  itemUsuarioRol.rol.rol
                )}
              />
            </Box>
          </React.Fragment>
        ))}
      </Grid>,
      <Typography
        component={'div'}
        key={`${usuarioData.id}-${indexUsuario}-estado`}
      >
        {usuarioData.estado === EstadosUsuario.NUEVO_USUARIO
          ? EstadosUsuario.ACTIVO
          : EstadosUsuario.INACTIVO}
      </Typography>,

      <Grid key={`${usuarioData.id}-${indexUsuario}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`editarEstadoUsuario-${usuarioData.id}`}
            titulo={
              usuarioData.estado == EstadosUsuario.NUEVO_USUARIO
                ? 'Inactivar'
                : 'Activar'
            }
            color={
              usuarioData.estado == EstadosUsuario.NUEVO_USUARIO
                ? 'success'
                : 'error'
            }
            accion={async () => {
              await editarEstadoUsuarioModal(usuarioData)
            }}
            icono={
              usuarioData.estado == EstadosUsuario.NUEVO_USUARIO
                ? 'toggle_on'
                : 'toggle_off'
            }
            name={
              usuarioData.estado == EstadosUsuario.NUEVO_USUARIO
                ? 'Inactivar Usuario'
                : 'Activar Usuario'
            }
          />
        )}
        {permisos.update && (
          <IconoTooltip
            id={'editarUsuario'}
            titulo={'Editar'}
            color={'primary'}
            accion={async () => {
              imprimir(`Editaremos`, usuarioData)
              await obtenerImagenUsuario(usuarioData.id)
              editarUsuarioModal(usuarioData)
            }}
            icono={'edit'}
            name={'Editar usuario'}
            desactivado={usuarioData.estado === EstadosUsuario.INACTIVO}
          />
        )}
      </Grid>,
    ])
  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarUsuarioToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltroUsuarios}
      onChange={() => {
        setMostrarFiltroUsuarios(!mostrarFiltroUsuarios)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarUsuario'}
      titulo={'Actualizar'}
      key={`actualizarUsuario`}
      accion={async () => {
        await obtenerUsuariosPeticion()
        if (rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS)
          await obtenerBiometricosPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de usuario'}
    />,
    permisos.create &&
      rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS &&
      valueTabPersonal === 0 && (
        <IconoTooltip
          id={'sincronizarBiometrico'}
          titulo={'Sincronizar biometricos'}
          key={`sincronizarBiometrico`}
          accion={() => {
            biometricosData.length === 0
              ? Alerta({
                  mensaje: `No hay lectores biométricos activos.`,
                  variant: 'error',
                })
              : setVerAlertSincronisacion(true)
          }}
          icono={'sync_alt'}
          name={'Sincronizar biometricos'}
        />
      ),
    permisos.create &&
      valueTabPersonal === 0 &&
      Constantes.configuracionAplicacion !==
        ConfiguracionAplicacion.CIUDADANIA && (
        <IconoBoton
          key={`agregarUsuario`}
          id={'agregarUsuario'}
          texto={'Agregar'}
          descripcion={'Agregar usuario'}
          variante={xs ? 'icono' : 'boton'}
          icono={'add_circle_outline'}
          accion={() => {
            agregarUsuarioModal()
          }}
        />
      ),
  ]

  const huellasModal = (usuario: UsuarioCRUDType) => {
    setUsuarioHuella(usuario)
    setModalHuella(true)
  }

  const saldoVacionesModal = (usuario: UsuarioCRUDType) => {
    setUsuarioSaldoVacaciones(usuario)
    setModalSaldoPermisos(true)
  }

  const cerrarModalHuella = async () => {
    setModalHuella(false)
  }

  const cerrarModalFichaPersonal = async () => {
    setModalFichaPersonal(false)
  }

  const cerrarModalSaldoVacaciones = async () => {
    setModalSaldoPermisos(false)
  }

  const cambiarEstadoANuevoUsuario = async (usuario: UsuarioCRUDType) => {
    if (usuario.estado === EstadosUsuario.NUEVO_USUARIO) {
      await cambiarEstadoUsuarioPeticion(usuario)
    } else {
      await cambiarEstadoANuevoUsuarioPeticion(usuario)
    }
  }

  const obtenerUsuariosPeticion = async () => {
    try {
      await obtenerDepartamentosPeticion()
        .catch(() => {})
        .finally(() => {})
      setLoading(true)
      await delay(200)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroUsuario.length == 0 ? {} : { filtro: filtroUsuario }),
          ...(filtroRoles.length == 0 ? {} : { rol: filtroRoles.join(',') }),
          ...(filtroCorreo.length == 0 ? {} : { correo: filtroCorreo }),
          ...(filtroDepartamento.length == 0
            ? {}
            : { departamento: filtroDepartamento }),
          ...(filtroEstado.length == 0
            ? {}
            : { filtroEstado: filtroEstado.join(',') }),
          nuevo: valueTabPersonal === 1 ? true : {},
        },
      })
      if (valueTabPersonal === 0) {
        setUsuariosRegistradosData(respuesta.datos?.filas)
      } else {
        setUsuariosNuevosData(respuesta.datos?.filas)
      }
      setTimeout(() => {
        setLoading(false)
      }, 2000)
      setTotal(respuesta.datos?.total)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerDepartamentosPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/departamentos`,
        params: {
          pagina: 1,
          limite: 10,
        },
      })
      setDepartamentosData(respuesta.datos?.filas)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerRolesPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/roles`,
      })
      setRolesData(respuesta.datos)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener roles`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    } finally {
      setLoading(false)
    }
  }

  const obtenerPermisosPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/vacacion`,
      })
      setPermisosData(respuesta.datos)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener permisos saldo`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    } finally {
      setLoading(false)
    }
  }

  const cambiarEstadoUsuarioPeticion = async (usuario: UsuarioCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/${
          usuario.estado == EstadosUsuario.INACTIVO
            ? 'activacion'
            : 'inactivacion'
        }`,
        body: {
          configuracionAplicacion:
            process.env.NEXT_PUBLIC_CONFIGURACION_APLICACION,
        },
        tipo: 'patch',
      })
      imprimir(`respuesta inactivar usuario: ${respuesta}`)
      Alerta({
        mensaje: `Se ${
          usuario.estado == EstadosUsuario.INACTIVO ? 'activó' : 'inactivó'
        } exitosamente el usuario`,
        variant: 'success',
      })
      await obtenerUsuariosPeticion()
    } catch (e) {
      imprimir(`Error al inactivar usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const restablecerPassUsuarioPeticion = async (usuario: UsuarioCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/restauracion`,
        tipo: 'patch',
      })
      imprimir(`respuesta restablecer usuario: ${respuesta}`)
      
      // Mostrar contraseña generada si existe
      if (respuesta?.datos?.contrasenaGenerada) {
        Alerta({
          mensaje: `${InterpreteMensajes(respuesta)}\n\n🔑 Contraseña temporal: ${respuesta.datos.contrasenaGenerada}\n\n⚠️ IMPORTANTE: Copia esta contraseña y comunícala al usuario. No se volverá a mostrar.`,
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
      }
      
      await obtenerUsuariosPeticion()
    } catch (e) {
      imprimir(`Error al restablecer usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const reenviarCorreoActivacionPeticion = async (usuario: UsuarioCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/reenviar`,
        tipo: 'patch',
      })
      imprimir(`respuesta reenviar correo usuario: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerUsuariosPeticion()
    } catch (e) {
      imprimir(`Error al reenvio correo usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const cambiarEstadoANuevoUsuarioPeticion = async (
    usuario: UsuarioCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/activar-nuevo`,
        tipo: 'patch',
      })
      imprimir(`respuesta activar usuario nuevo: ${respuesta}`)
      Alerta({
        mensaje: `Se activó exitosamente el usuario`,
        variant: 'success',
      })
      await obtenerUsuariosPeticion()
    } catch (e) {
      imprimir(`Error al activar usuario nuevo`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerBiometricosPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos-agetic`,
        params: {
          pagina: pagina,
          limite: limite,
          tipo: TipoBiometrico.AGETIC,
        },
      })
      setBiometricosData(respuesta.datos[0].biometricosConectados)
    } catch (e) {
      imprimir(`Error al obtener biometricos.`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const [fotoUsuario, setFotoUsuario] = useState('')
  const obtenerImagenUsuario = async (idUsuario: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/obtener-archivo/${idUsuario}`,
      })
      setFotoUsuario(respuesta.datos)
    } catch (e) {
      imprimir(`Error al foto de perfil del usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const agregarUsuarioModal = () => {
    setUsuarioEdicion(null)
    setModalUsuario(true)
  }

  const editarUsuarioModal = (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario)
    setModalUsuario(true)
  }

  const cerrarModalUsuario = async () => {
    setModalUsuario(false)
    await delay(500)
    setUsuarioEdicion(null)
  }

  const editarEstadoUsuarioModal = async (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario)
    setMostrarAlertaEstadoUsuario(true)
  }

  const restablecimientoPassUsuarioModal = async (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario)
    setMostrarAlertaRestablecerUsuario(true)
  }

  const reenvioCorreoModal = async (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario)
    setMostrarAlertaReenvioCorreo(true)
  }

  const cancelarAlertaEstadoUsuario = async () => {
    setMostrarAlertaEstadoUsuario(false)
    await delay(500)
    setUsuarioEdicion(null)
  }

  const aceptarAlertaEstadoUsuario = async () => {
    setMostrarAlertaEstadoUsuario(false)
    if (usuarioEdicion) {
      if (valueTabPersonal === 0) {
        await cambiarEstadoUsuarioPeticion(usuarioEdicion)
      } else {
        await cambiarEstadoANuevoUsuario(usuarioEdicion)
      }
    }
    setUsuarioEdicion(null)
  }

  const cancelarAlertaRestablecerUsuario = async () => {
    setMostrarAlertaRestablecerUsuario(false)
    await delay(500)
    setUsuarioEdicion(null)
  }

  const aceptarAlertaRestablecerUsuario = async () => {
    setMostrarAlertaRestablecerUsuario(false)
    if (usuarioEdicion) {
      await restablecerPassUsuarioPeticion(usuarioEdicion)
    }
    setUsuarioEdicion(null)
  }

  const cancelarAlertaReenvioCorreo = async () => {
    setMostrarAlertaReenvioCorreo(false)
    await delay(500)
    setUsuarioEdicion(null)
  }

  const aceptarAlertaReenvioCorreo = async () => {
    setMostrarAlertaReenvioCorreo(false)
    if (usuarioEdicion) {
      await reenviarCorreoActivacionPeticion(usuarioEdicion)
    }
    setUsuarioEdicion(null)
  }

  const definirPermisos = async () => {
    const result = await permisoUsuario(router.pathname)
    setPermisos(result)
  }

  useEffect(() => {
    if (rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS)
      obtenerBiometricosPeticion()
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerRolesPeticion()
      obtenerUsuariosPeticion()

      if (rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS)
        obtenerPermisosPeticion()
    }
    if (valueTabPersonal === 0) {
      setColumnasTabla(columnasPersonalRegistrado)
    } else {
      setColumnasTabla(columnasPersonalNuevo)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroRoles),
    filtroUsuario,
    filtroCorreo,
    filtroDepartamento,
    filtroEstado,
    valueTabPersonal,
  ])
  const refreshFichaPersonal = async () => {
    cerrarModalFichaPersonal()
    await obtenerUsuariosPeticion()
    obtenerUsuariosPeticion()
  }
  useEffect(() => {
    if (!mostrarFiltroUsuarios) {
      setFiltroUsuario('')
      setFiltroCorreo('')
      setFiltroDepartamento('')
      setFiltroEstado([])
      setFiltroRoles([])
    }
  }, [mostrarFiltroUsuarios])

  const handleCambiarTabPersonal = (
    event: React.SyntheticEvent,
    nuevoValor: number
  ) => {
    setMostrarFiltroUsuarios(false)
    setPagina(1)
    setLimite(10)
    setValueTabPersonal(nuevoValor)
  }

  return (
    <>
      <CustomDialog
        isOpen={verAlertSincronisacion}
        handleClose={() => setVerAlertSincronisacion(false)}
        title={'Sincronizar Biométricos'}
        maxWidth={'md'}
        disableEscapeKeyDown
        disableBackdropClick
      >
        <SincronizarHuellas
          accionCorrecta={async () => {
            await obtenerUsuariosPeticion().finally()
            await obtenerBiometricosPeticion()
            cerrarModalHuella().finally()
            setVerAlertSincronisacion(false)
          }}
          accionCancelar={() => setVerAlertSincronisacion(false)}
          datosBiometricos={biometricosData}
        />
      </CustomDialog>

      <AlertDialog
        isOpen={mostrarAlertaEstadoUsuario}
        titulo={
          valueTabPersonal === 0
            ? 'Confirmar acción'
            : usuarioEdicion?.estado === EstadosUsuario.INACTIVO
            ? 'Activar usuario'
            : 'Inactivar usuario no identificado'
        }
        texto={
          valueTabPersonal === 0
            ? `¿Está seguro de ${
                usuarioEdicion?.estado == EstadosUsuario.ACTIVO
                  ? 'inactivar'
                  : 'activar'
              } a ${LibreriaCadena.capitalizarTexto(
                LibreriaCadena.concatenarElementos(
                  [
                    usuarioEdicion?.persona.nombres ?? '',
                    usuarioEdicion?.persona.primerApellido ?? '',
                    usuarioEdicion?.persona.segundoApellido ?? '',
                  ],
                  false
                )
              )}?`
            : `¿Está seguro de ${
                usuarioEdicion?.estado == EstadosUsuario.ACTIVO ||
                usuarioEdicion?.estado == EstadosUsuario.NUEVO_USUARIO
                  ? 'inactivar al usuario seleccionado, esto hará que el usuario no pueda ingresar al sistema CAPIBARA'
                  : 'activar al usuario seleccionado, esto hará que se habilite el icono de editar para luego asignarle el rol correspondiente'
              }?`
        }
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarAlertaEstadoUsuario}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={aceptarAlertaEstadoUsuario}
          >
            {`Si, ${
              usuarioEdicion?.estado == EstadosUsuario.ACTIVO ||
              usuarioEdicion?.estado === EstadosUsuario.NUEVO_USUARIO
                ? 'inactivar'
                : 'activar'
            }`}
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={mostrarAlertaRestablecerUsuario}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de restablecer la contraseña de
        ${titleUpperCase(usuarioEdicion?.persona.nombres ?? '')} ${titleUpperCase(
          usuarioEdicion?.persona.primerApellido ?? ''
        )} ${titleUpperCase(usuarioEdicion?.persona.segundoApellido ?? '')}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarAlertaRestablecerUsuario}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={aceptarAlertaRestablecerUsuario}
          >
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={mostrarAlertaReenvioCorreo}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de reenviar el correo de activación de
        ${titleUpperCase(usuarioEdicion?.persona.nombres ?? '')}  ${titleUpperCase(
          usuarioEdicion?.persona.primerApellido ?? ''
        )} ${titleUpperCase(usuarioEdicion?.persona.segundoApellido ?? '')}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarAlertaReenvioCorreo}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={aceptarAlertaReenvioCorreo}
          >
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={modalFichaPersonal}
        handleClose={cerrarModalFichaPersonal}
        title={`FICHA DE PERSONAL DE ${
          FichaPersonal
            ? `${FichaPersonal.persona.nombres} ${FichaPersonal.persona.primerApellido} ${FichaPersonal.persona.segundoApellido}`
            : 'SIN DATOS'
        }`}
        maxWidth="xl"
        disableBackdropClick
        disableEscapeKeyDown
        paperProps={{
          sx: { background: themeMode === 'light' ? '#f0f2f5' : '#21201f' },
        }}
      >
        <Grid sx={{ height: '910px' }}>
          <ModalFichaPersonal
            FichaPersonal={FichaPersonal}
            functionRefresh={refreshFichaPersonal}
          />
        </Grid>
      </CustomDialog>

      <CustomDialog
        isOpen={modalHuella}
        handleClose={cerrarModalHuella}
        title={'Administrar huella'}
        maxWidth={'md'}
        disableEscapeKeyDown
        disableBackdropClick
      >
        <HuellaModal
          biometricosData={biometricosData}
          usuarioHuella={usuarioHuella}
          accionCorrecta={async () => {
            await obtenerUsuariosPeticion().finally()
            await obtenerBiometricosPeticion()
            cerrarModalHuella().finally()
          }}
          accionCancelar={cerrarModalHuella}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalUsuario}
        handleClose={cerrarModalUsuario}
        title={usuarioEdicion ? 'Editar usuario' : 'Nuevo usuario'}
        maxWidth="md"
        disableBackdropClick={true}
      >
        <VistaModalStepUsuario
          usuario={usuarioEdicion}
          roles={rolesData}
          departamentos={departamentos}
          fotoUsuario={fotoUsuario}
          accionCorrecta={() => {
            cerrarModalUsuario().finally()
            obtenerUsuariosPeticion().finally()
          }}
          accionCancelar={cerrarModalUsuario}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={visualizarFoto}
        title={'Foto de perfil de usuario'}
        handleClose={cerrarModolFoto}
        maxWidth="sm"
      >
        <ModalFotoUsuario
          usuario={usuarioFoto}
          accionCancelar={cerrarModolFoto}
        />
      </CustomDialog>

      <CustomDialog
        isOpen={modalSaldoPermisos}
        handleClose={cerrarModalSaldoVacaciones}
        title={'Administración de vacaciones'}
        maxWidth="md"
        disableBackdropClick
        disableEscapeKeyDown
      >
        <Grid sx={{ minHeight: '600px' }}>
          {usuarioSaldoVacaciones && permisosData && (
            <ModalSaldoVacaciones
              usuarioSaldoVacaciones={usuarioSaldoVacaciones}
              permisoSaldo={permisosData}
              accionCancelar={cerrarModalSaldoVacaciones}
              accionCorrecta={cerrarModalSaldoVacaciones}
            />
          )}
        </Grid>
      </CustomDialog>

      <LayoutUser title={`Personal - ${siteName()}`}>
        <Grid
          item
          sx={{
            marginBottom: '20px',
            borderBottom: 1,
            borderBottomColor: 'divider',
            width: { lg: '40%', md: '50%', xs: '100%' },
            mb: { xs: -1, md: -5 },
          }}
        >
          <Typography
            variant={xs ? 'h6' : 'h5'}
            sx={{ fontWeight: 'medium', mb: 2 }}
          >
            Personal
          </Typography>
          <Tabs
            value={valueTabPersonal}
            onChange={handleCambiarTabPersonal}
            aria-label="nav tabs example"
            variant="fullWidth"
            orientation="horizontal"
          >
            <Tab
              label={'Personal Registrado'}
              sx={{
                transition: 'background-color 1s linear',
              }}
            />
            {Constantes.configuracionAplicacion ===
              ConfiguracionAplicacion.CIUDADANIA && (
              <Tab
                label={'Personal Nuevo'}
                sx={{
                  transition: 'background-color 1s linear',
                }}
              />
            )}
          </Tabs>
        </Grid>

        <CustomDataTable
          titulo={''}
          error={!!errorData}
          cargando={loading}
          acciones={acciones}
          columnas={columnasTabla}
          contenidoTabla={
            valueTabPersonal === 0
              ? contenidoTablaPersonalRegistrado
              : contenidoTablaPersonalNuevo
          }
          filtros={
            mostrarFiltroUsuarios && (
              <FiltroUsuarios
                personalRegistrado={valueTabPersonal === 0}
                rolesDisponibles={rolesData}
                filtroRoles={filtroRoles}
                filtroUsuario={filtroUsuario}
                filtroCorreo={filtroCorreo}
                filtroDepartamento={filtroDepartamento}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroRoles(filtros.roles)
                  setFiltroUsuario(filtros.usuario)
                  setFiltroCorreo(filtros.correo)
                  setFiltroDepartamento(filtros.departamento)
                  setFiltroEstado(filtros.estado)
                }}
                accionCerrar={() => {}}
              />
            )
          }
          paginacion={
            <Paginacion
              pagina={pagina}
              limite={limite}
              total={total}
              cambioPagina={setPagina}
              cambioLimite={setLimite}
            />
          }
        ></CustomDataTable>
      </LayoutUser>
    </>
  )
}

export default Personal
