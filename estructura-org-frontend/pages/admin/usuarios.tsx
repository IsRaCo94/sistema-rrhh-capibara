import type { NextPage } from 'next'
import {
  Avatar,
  Button,
  Chip,
  Grid,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { LayoutUser } from '../../common/components/layouts'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../common/components/ui'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes } from '../../common/types'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosUsuario,
} from '../../config'
import { delay, InterpreteMensajes, siteName } from '../../common/utils'
import { useAuth } from '../../context/auth'
import { Paginacion } from '../../common/components/ui/datatable/Paginacion'
import { useRouter } from 'next/router'
import {
  FiltroUsuarios,
  VistaModalUsuario,
} from '../../modules/admin/usuarios/ui'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import CustomMensajeEstado from '../../common/components/ui/estados/CustomMensajeEstado'
import {
  RolType,
  UsuarioCRUDType,
} from '../../modules/admin/usuarios/types/usuariosCRUDTypes'
import { BotonOrdenar } from '../../common/components/ui/botones/BotonOrdenar'
import { BotonBuscar } from '../../common/components/ui/botones/BotonBuscar'
import { CriterioOrdenType } from '../../common/types/ordenTypes'
import { ordenFiltrado } from '../../common/utils/orden'
import { IconoBoton } from '../../common/components/ui/botones/IconoBoton'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { convertBase64ToBlob } from '@/common/utils/images'

const Usuarios: NextPage = () => {
  // data de usuarios
  const [usuariosData, setUsuariosData] = useState<UsuarioCRUDType[]>([])

  // Flag que indica que hay un proceso cargando visualmente
  const [loading, setLoading] = useState<boolean>(true)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  /// Indicador de error en una petición
  const [errorData, setErrorData] = useState<any>()

  /// Indicador para mostrar una ventana modal de usuario
  const [modalUsuario, setModalUsuario] = useState(false)

  /// Indicador para mostrar una vista de alerta de cambio de estado
  const [mostrarAlertaEstadoUsuario, setMostrarAlertaEstadoUsuario] =
    useState(false)

  /// Variable que contiene el estado del usuario que se está editando
  const [usuarioEdicion, setUsuarioEdicion] = useState<
    UsuarioCRUDType | undefined | null
  >()

  // Roles de usuario
  const [rolesData, setRolesData] = useState<RolType[]>([])

  // Variables de paginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  // Filtros
  const [filtroUsuario, setFiltroUsuario] = useState<string>('')
  const [filtroRoles, setFiltroRoles] = useState<string[]>([])

  /// Indicador para mostrar el filtro de usuarios
  const [mostrarFiltroUsuarios, setMostrarFiltroUsuarios] = useState(false)

  // Proveedor de la sesión
  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  // Permisos para acciones
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  // router para conocer la ruta actual
  const router = useRouter()

  const [valueTabPersonal, setValueTabPersonal] = useState(0)

  const ordenCriteriosPersonalRegistrado = [
    { campo: 'no', nombre: 'Nro.', ordenar: true },
    { campo: 'nombres', nombre: 'Nombres y Apellidos', ordenar: true },
    { campo: 'nro_documento', nombre: 'Nro. Documento', ordenar: true },
    { campo: 'correo', nombre: 'Correo electrónico' },
    { campo: 'rol', nombre: 'Roles', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const ordenCriteriosPersonalNuevo = [
    { campo: 'no', nombre: 'Nro.', ordenar: true },
    { campo: 'nombres', nombre: 'Nombres y Apellidos', ordenar: true },
    { campo: 'nro_documento', nombre: 'Nro. Documento', ordenar: true },
    { campo: 'correo', nombre: 'Correo electrónico' },
    { campo: 'rol', nombre: 'Rol', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  /// Criterios de orden
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >(ordenCriteriosPersonalRegistrado)

  /// Contenido del data table
  const contenidoTablaPersonalRegistrado: Array<Array<ReactNode>> =
    usuariosData.map((usuarioData, indexUsuario) => [
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-no`}
        variant={'subtitle2'}
      >
        {indexUsuario + 1}
      </Typography>,
      <Grid
        key={`${usuarioData.id}-${indexUsuario}-foto-nombres`}
        container
        spacing={1}
        display={'flex'}
        alignItems={'center'}
      >
        <Grid item>
          <Avatar
            alt="Avatar"
            src={
              usuarioData.foto
                ? URL.createObjectURL(convertBase64ToBlob(usuarioData?.foto))
                : ''
            }
            sx={{
              width: { xs: 40, md: 40 },
              height: { xs: 40, md: 40 },
            }}
          />
        </Grid>
        <Grid item>
          <Typography
            key={`${usuarioData.id}-${indexUsuario}-nombres`}
            variant={'subtitle2'}
          >
            {`${usuarioData.persona.nombres} ${usuarioData.persona.primerApellido} ${usuarioData.persona.segundoApellido}`}
          </Typography>
        </Grid>
      </Grid>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-nro-documento`}
        variant={'subtitle2'}
      >
        {usuarioData.persona.nroDocumento}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-correo`}
        variant={'subtitle2'}
      >
        {usuarioData.correoElectronico}
      </Typography>,
      <Grid
        key={`${usuarioData.id}-${indexUsuario}-roles`}
        item
        container
        direction={'row'}
      >
        {usuarioData.usuarioRol.map((itemUsuarioRol, indexUsuarioRol) => (
          <Chip
            key={`usuario-rol-${indexUsuarioRol}`}
            label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
              itemUsuarioRol.rol.rol
            )}
            size="small"
            sx={{ mr: 0.5 }}
          />
        ))}
      </Grid>,
      <Typography
        component={'div'}
        key={`${usuarioData.id}-${indexUsuario}-estado`}
      >
        <CustomMensajeEstado
          titulo={usuarioData.estado}
          color={
            usuarioData.estado == EstadosUsuario.ACTIVO
              ? 'success'
              : usuarioData.estado == EstadosUsuario.INACTIVO
                ? 'error'
                : 'info'
          }
        />
      </Typography>,
      <Grid key={`${usuarioData.id}-${indexUsuario}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`editarEstadoUsuario-${usuarioData.id}`}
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
        {permisos.update && (
          <IconoTooltip
            id={`editarUsusario-${usuarioData.id}`}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, usuarioData)
              editarUsuarioModal(usuarioData)
            }}
            icono={'edit'}
            name={'Editar usuario'}
            desactivado={usuarioData.estado === EstadosUsuario.INACTIVO}
          />
        )}
      </Grid>,
    ])

  const contenidoTablaPersonalNuevo: Array<Array<ReactNode>> = usuariosData.map(
    (usuarioData, indexUsuario) => [
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-no`}
        variant={'subtitle2'}
      >
        {indexUsuario + 1}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-nombres`}
        variant={'subtitle2'}
      >
        {`${usuarioData.persona.nombres} ${usuarioData.persona.primerApellido} ${usuarioData.persona.segundoApellido}`}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-nro-documento`}
        variant={'subtitle2'}
      >
        {usuarioData.persona.nroDocumento}
      </Typography>,
      <Typography
        key={`${usuarioData.id}-${indexUsuario}-correo`}
        variant={'subtitle2'}
      >
        {usuarioData.correoElectronico}
      </Typography>,
      <Grid
        key={`${usuarioData.id}-${indexUsuario}-roles`}
        item
        container
        direction={'row'}
      >
        {usuarioData.usuarioRol.map((itemUsuarioRol, indexUsuarioRol) => (
          <Chip
            key={`usuario-rol-${indexUsuarioRol}`}
            label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
              itemUsuarioRol.rol.rol
            )}
            size="small"
            sx={{ mr: 0.5 }}
          />
        ))}
      </Grid>,
      <Typography
        component={'div'}
        key={`${usuarioData.id}-${indexUsuario}-estado`}
      >
        <CustomMensajeEstado
          titulo={
            usuarioData.estado === EstadosUsuario.NUEVO_USUARIO
              ? EstadosUsuario.ACTIVO
              : EstadosUsuario.INACTIVO
          }
          color={
            usuarioData.estado == EstadosUsuario.NUEVO_USUARIO
              ? 'success'
              : usuarioData.estado == EstadosUsuario.INACTIVO
                ? 'error'
                : 'info'
          }
        />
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
            id={`editarUsusario-${usuarioData.id}`}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, usuarioData)
              editarUsuarioModal(usuarioData)
            }}
            icono={'edit'}
            name={'Editar usuario'}
            desactivado={usuarioData.estado === EstadosUsuario.INACTIVO}
          />
        )}
      </Grid>,
    ]
  )

  /// Acciones para data table
  const acciones: Array<ReactNode> = [
    <BotonBuscar
      id={'accionFiltrarUsuarioToggle'}
      key={'accionFiltrarUsuarioToggle'}
      seleccionado={mostrarFiltroUsuarios}
      cambiar={setMostrarFiltroUsuarios}
    />,
    xs && (
      <BotonOrdenar
        id={'ordenarUsuarios'}
        key={`ordenarUsuarios`}
        label={'Ordenar usuarios'}
        criterios={ordenCriterios}
        cambioCriterios={setOrdenCriterios}
      />
    ),
    <IconoTooltip
      id={'actualizarUsuario'}
      titulo={'Actualizar'}
      key={`actualizarUsuario`}
      accion={async () => {
        await obtenerUsuariosPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de usuario'}
    />,
    permisos.create &&
      Constantes.configuracionAplicacion !==
        ConfiguracionAplicacion.CIUDADANIA && (
        <IconoBoton
          id={'agregarUsuario'}
          key={'agregarUsuario'}
          texto={'Agregar'}
          variante={xs ? 'icono' : 'boton'}
          icono={'add_circle_outline'}
          descripcion={'Agregar usuario'}
          accion={() => {
            agregarUsuarioModal()
          }}
        />
      ),
  ]

  const cambiarEstadoANuevoUsuario = async (usuario: UsuarioCRUDType) => {
    if (usuario.estado === EstadosUsuario.NUEVO_USUARIO) {
      // await cambiarEstadoAInactivoUsuarioNuevoPeticion(usuario.id)
      await cambiarEstadoUsuarioPeticion(usuario)
    } else {
      await cambiarEstadoANuevoUsuarioPeticion(usuario)
    }
  }

  /// Petición que obtiene lista de usuarios registrados
  const obtenerUsuariosPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroUsuario.length == 0 ? {} : { filtro: filtroUsuario }),
          ...(filtroRoles.length == 0 ? {} : { rol: filtroRoles.join(',') }),
          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
          nuevo: valueTabPersonal === 1 ? true : {},
        },
      })
      setUsuariosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  /// Petición que obtiene lista de roles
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

  /// Petición que cambia el estado de un usuario nuevo
  const cambiarEstadoANuevoUsuarioPeticion = async (
    usuario: UsuarioCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/activar-nuevo`,
        method: 'patch',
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

  /// Petición que cambia el estado de un usuario
  const cambiarEstadoUsuarioPeticion = async (usuario: UsuarioCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/${
          usuario.estado == EstadosUsuario.ACTIVO ||
          usuario.estado == EstadosUsuario.NUEVO_USUARIO
            ? 'inactivacion'
            : 'activacion'
        }`,
        method: 'patch',
      })
      imprimir(`respuesta inactivar usuario: ${respuesta}`)
      Alerta({
        mensaje: `Se ${
          usuario.estado == EstadosUsuario.ACTIVO ||
          usuario.estado == EstadosUsuario.NUEVO_USUARIO
            ? 'inactivó'
            : 'activó'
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

  /// Método abre una ventana modal para un usuario nuevo
  const agregarUsuarioModal = () => {
    setUsuarioEdicion(null)
    setModalUsuario(true)
  }
  /// Método abre una ventana modal para un usuario existente
  const editarUsuarioModal = (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario)
    setModalUsuario(true)
  }

  /// Método que cierra una ventana modal
  const cerrarModalUsuario = async () => {
    setModalUsuario(false)
    await delay(500)
    setUsuarioEdicion(null)
  }

  /// Método que muestra alerta de cambio de estado

  const editarEstadoUsuarioModal = (usuario: UsuarioCRUDType) => {
    setUsuarioEdicion(usuario) // para mostrar datos de usuario en la alerta
    setMostrarAlertaEstadoUsuario(true) // para mostrar alerta de usuarios
  }

  /// Método que cierra alerta de cambio de estado

  const cancelarAlertaEstadoUsuario = async () => {
    setMostrarAlertaEstadoUsuario(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setUsuarioEdicion(null)
  }

  /// Método que oculta la alerta y procede al cambio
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

  useEffect(() => {
    if (valueTabPersonal === 0) {
      setOrdenCriterios(ordenCriteriosPersonalRegistrado)
    } else {
      setOrdenCriterios(ordenCriteriosPersonalNuevo)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueTabPersonal])

  const handleCambiarTabPersonal = (
    event: React.SyntheticEvent,
    nuevoValor: number
  ) => {
    setValueTabPersonal(nuevoValor)
    setMostrarFiltroUsuarios(false)
    setPagina(1)
    setLimite(10)
  }

  /// Método que define permisos por rol desde la sesión
  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    imprimir('🔒', permisos)
  }, [permisos])

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado)
      obtenerRolesPeticion()
        .then(() => {
          obtenerUsuariosPeticion()
            .catch(() => {})
            .finally(() => {})
        })
        .catch(() => {})
        .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroRoles),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroUsuario,
  ])

  useEffect(() => {
    if (!mostrarFiltroUsuarios) {
      setFiltroUsuario('')
      setFiltroRoles([])
    }
  }, [mostrarFiltroUsuarios])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoUsuario}
        titulo={
          valueTabPersonal === 0
            ? 'Confirmar acción'
            : usuarioEdicion?.estado == EstadosUsuario.INACTIVO
              ? '¿Activar Usuario?'
              : '¿Inactivar usuario no identificado?'
        }
        texto={
          valueTabPersonal === 0
            ? `¿Está seguro de ${
                usuarioEdicion?.estado == EstadosUsuario.INACTIVO
                  ? 'activar'
                  : 'inactivar'
              } a ${LibreriaCadena.concatenarElementos([usuarioEdicion?.persona.nombres, usuarioEdicion?.persona.primerApellido, usuarioEdicion?.persona.segundoApellido], false)}?`
            : `¿Está seguro de ${
                usuarioEdicion?.estado == EstadosUsuario.INACTIVO
                  ? 'activar el usuario seleccionado, esto hará que se habilite el icono de editar para luego asignarle el rol correspondiente?'
                  : 'inactivar el usuario seleccionado, esto hará que el usuario no pueda ingresar al sistema WARA?'
              }`
        }
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            onClick={cancelarAlertaEstadoUsuario}
            variant={'text'}
            sx={{ boxShadow: 2 }}
          >
            Cancelar
          </Button>
          <Button
            onClick={aceptarAlertaEstadoUsuario}
            variant={'contained'}
            sx={{ boxShadow: 2 }}
          >
            {`Si, ${usuarioEdicion?.estado == EstadosUsuario.ACTIVO || usuarioEdicion?.estado === EstadosUsuario.NUEVO_USUARIO ? 'inactivar' : 'activar'}`}
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={modalUsuario}
        handleClose={cerrarModalUsuario}
        title={usuarioEdicion ? 'Editar usuario' : 'Nuevo usuario'}
      >
        <VistaModalUsuario
          usuario={usuarioEdicion}
          roles={rolesData}
          accionCorrecta={() => {
            cerrarModalUsuario().finally()
            obtenerUsuariosPeticion().finally()
          }}
          accionCancelar={cerrarModalUsuario}
        />
      </CustomDialog>

      <LayoutUser title={`Usuarios - ${siteName()}`}>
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
            Usuarios
          </Typography>
          <Tabs
            value={valueTabPersonal}
            onChange={handleCambiarTabPersonal}
            aria-label="nav tabs example"
            variant="fullWidth"
            orientation="horizontal"
          >
            <Tab
              label={'Personal Activo'}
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
          columnas={ordenCriterios}
          cambioOrdenCriterios={setOrdenCriterios}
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
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroRoles(filtros.roles)
                  setFiltroUsuario(filtros.usuario)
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

export default Usuarios
