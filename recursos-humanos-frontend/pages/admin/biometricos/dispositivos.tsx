import {
  Box,
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import type { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { LayoutUser } from '../../../common/components/layouts'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../common/components/ui'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import { InterpreteMensajes, delay, siteName } from '../../../common/utils'
import { Constantes } from '../../../config'
import { useAuth } from '../../../context/auth'
import { useRouter } from 'next/router'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { VistaModalBiometrico } from '../../../modules/biometricos/ui'
import { Filtrobiometricos } from '../../../modules/biometricos/ui/FiltroBiometricos'
import { CrearEditarBiometricoCRUDType } from '../../../modules/biometricos/types/biometricosCRUDTypes'
import { VistaModalContrasenia } from '../../../modules/biometricos/ui/ModalReestablecerContrasenia'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'

const Dispositivos: NextPage = () => {
  const [biometricosData, setbiometricosData] = useState<
    CrearEditarBiometricoCRUDType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  const [mostrarAlertaEstadoBiometrico, setMostrarAlertaEstadoBiometrico] =
    useState<boolean>(false)

  const { Alerta } = useAlerts()
  const [errorBiometricosData, seterrorBiometricosData] = useState<any>()
  const [modalParametro, setModalParametro] = useState(false)
  const [biometricoEdicion, setBiometricoEdicion] = useState<
    CrearEditarBiometricoCRUDType | undefined
  >()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroBiometrico, setFiltroBiometrico] = useState<string>('')

  const [filtroTipoBiometrico, setFiltroTipoBiometrico] =
    useState<string>('TODOS')

  const [mostrarFiltroBiometricos, setMostrarFiltroBiometricos] =
    useState(false)

  const [modalContrasenia, setModalContrasenia] = useState<boolean>(false)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'ip_puerto', nombre: 'Dirección IP' },
    { campo: 'puerto', nombre: 'Puerto' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'tipo', nombre: 'Tipo' },
    { campo: 'modelo', nombre: 'Modelo' },
    { campo: 'ubicacion', nombre: 'Ubicación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'conexion', nombre: 'Conexión' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTablaBiometricos: Array<Array<ReactNode>> =
    biometricosData.map((biometricoData, indice) => [
      <Typography key={`${biometricoData.id}-${indice}`} variant={'subtitle2'}>
        {`${indice + 1}`}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-ip`}
        variant={'subtitle2'}
      >
        {biometricoData.url}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-puerto`}
        variant={'subtitle2'}
      >
        {biometricoData.puerto}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-nombre`}
        variant={'subtitle2'}
      >
        {biometricoData.nombre}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-tipo`}
        variant={'subtitle2'}
      >
        {biometricoData.tipo}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-modelo`}
        variant={'subtitle2'}
      >
        {biometricoData.modelo}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-ubicacion`}
        variant={'subtitle2'}
      >
        {biometricoData.ubicacion}
      </Typography>,

      <Typography
        key={`${biometricoData.id}-${indice}-estado`}
        variant={'subtitle2'}
      >
        {biometricoData.estado}
      </Typography>,
      <Typography
        key={`${biometricoData.id}-${indice}-online`}
        variant={'subtitle2'}
      >
        <IconoTooltip
          id={'estadoBiometrico'}
          name={
            biometricoData.online !== 'OFF_LINE' ? 'En línea' : 'Desconectado'
          }
          titulo={
            biometricoData.online !== 'OFF_LINE' ? 'En línea' : 'Desconectado'
          }
          color={biometricoData.online !== 'OFF_LINE' ? 'success' : 'error'}
          accion={() => {}}
          icono={
            biometricoData.online !== 'OFF_LINE'
              ? 'wifi_tethering_icon'
              : 'wifi_tethering_off_icon'
          }
        />
      </Typography>,

      <Grid key={`${biometricoData.id}-${indice}-accion`}>
        {permisos.read && (
          <IconoTooltip
            id={'editarbiometricos'}
            name={'Biométricos'}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              editarParametroModal(biometricoData)
            }}
            icono={'edit'}
          />
        )}
        {permisos.update && (
          <IconoTooltip
            id={'restablecerContrasena'}
            titulo={'Cambiar Contraseña'}
            color={'info'}
            accion={async () => abriModalContrasenia(biometricoData)}
            icono={'vpn_key'}
            name={'Cambiar Contraseña'}
          />
        )}
        {permisos.update && (
          <IconoTooltip
            id={'editarBiometrico'}
            titulo={biometricoData.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
            color={biometricoData.estado == 'ACTIVO' ? 'success' : 'error'}
            accion={async () => {
              await editarEstadoBiometricoModal(biometricoData)
            }}
            desactivado={biometricoData.estado == 'PENDIENTE'}
            icono={
              biometricoData.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'
            }
            name={
              biometricoData.estado == 'ACTIVO'
                ? 'Inactivar Usuario'
                : 'Activar Usuario'
            }
          />
        )}
        {permisos.delete && (
          <IconoTooltip
            id={'eliminarSolicitud'}
            titulo={'Eliminar'}
            color={'error'}
            accion={() => {
              imprimir(`Eliminaremos`, biometricoData)
              eliminarModal(biometricoData)
            }}
            icono={'delete'}
            name={'Eliminar solicitud'}
          />
        )}
      </Grid>,
    ])
  const [mostrarAlertaEliminar, setMostrarAlertaEliminar] = useState(false)
  const eliminarModal = (biometrico: CrearEditarBiometricoCRUDType) => {
    setBiometricoEdicion(biometrico)
    setMostrarAlertaEliminar(true)
  }
  const cancelarAlertaEliminar = () => {
    setMostrarAlertaEliminar(false)
    setBiometricoEdicion(undefined)
  }

  const aceptarAlertaEliminar = async () => {
    await eliminarBiometrico()
    setMostrarAlertaEliminar(false)
  }

  const eliminarBiometrico = async () => {
    if (!biometricoEdicion) return
    const { id: idBiometrico } = biometricoEdicion
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos/${idBiometrico}`,
        tipo: 'delete',
      })
      Alerta({
        mensaje: respuesta.mensaje,
        variant: 'success',
      })
      await obtenerBiometricosPeticion().finally(() => {})
    } catch (error) {
      imprimir(`Error al eliminar el biometrico.`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setBiometricoEdicion(undefined)
      setLoadingModal(false)
    }
  }

  const editarEstadoBiometricoModal = async (
    biometrico: CrearEditarBiometricoCRUDType
  ) => {
    setBiometricoEdicion(biometrico)
    setMostrarAlertaEstadoBiometrico(true)
  }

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
      selected={mostrarFiltroBiometricos}
      onChange={() => {
        setMostrarFiltroBiometricos(!mostrarFiltroBiometricos)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarBiometrico'}
      titulo={'Actualizar'}
      key={`accionActualizarBiometrico`}
      accion={async () => {
        await obtenerBiometricosPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de Biométricos'}
    />,
    permisos.create && xs && (
      <IconoTooltip
        id={'agregarBiometrico'}
        titulo={'Agregar biometrico'}
        key={`agregarBiometrico`}
        accion={() => {
          agregarBiometricoModal()
        }}
        icono={'add_circle_outline'}
        name={'Agregar biometrico'}
      />
    ),
    permisos.create && !xs && (
      <Button
        key={`accionAgregarBiometricoBoton`}
        variant={'contained'}
        sx={{ ml: 1, mr: 1, textTransform: 'none' }}
        size={'small'}
        onClick={() => {
          agregarBiometricoModal()
        }}
      >
        Agregar
      </Button>
    ),
  ]

  const obtenerBiometricosPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroBiometrico.length == 0 ? {} : { filtro: filtroBiometrico }),
          ...(filtroTipoBiometrico === 'TODOS'
            ? {}
            : { tipo: filtroTipoBiometrico }),
        },
      })
      setbiometricosData(respuesta.datos?.filas.biometricosConectados)
      setTotal(respuesta.datos?.total)
      seterrorBiometricosData(null)
      if (respuesta.datos?.filas.mensaje !== '') {
        Alerta({
          mensaje: `${respuesta.datos?.filas.mensaje}`,
          variant: 'error',
        })
      }
    } catch (e) {
      imprimir(`Error al obtener biometricos`, e)
      seterrorBiometricosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarBiometricoModal = () => {
    setBiometricoEdicion(undefined)
    setModalParametro(true)
  }
  const editarParametroModal = (parametro: CrearEditarBiometricoCRUDType) => {
    setBiometricoEdicion(parametro)
    setModalParametro(true)
  }

  const cerrarModalBiometrico = async () => {
    setModalParametro(false)
    await delay(500)
    setBiometricoEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const abriModalContrasenia = (biometrico: CrearEditarBiometricoCRUDType) => {
    setModalContrasenia(true)
    setBiometricoEdicion(biometrico)
  }

  const cerrarModalContrasenia = async () => {
    setModalContrasenia(false)
    setBiometricoEdicion(undefined)
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerBiometricosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroBiometrico, filtroTipoBiometrico])

  useEffect(() => {
    if (!mostrarFiltroBiometricos) {
      setFiltroBiometrico('')
      setFiltroBiometrico('')
    }
  }, [mostrarFiltroBiometricos])

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  const cerrarModalEstadoBiometrico = () => {
    setMostrarAlertaEstadoBiometrico(false)
  }
  const aceptarModalEstadoBiometrico = () => {
    if (biometricoEdicion) cambiarEstadoBiometricoPeticion(biometricoEdicion)
    setMostrarAlertaEstadoBiometrico(false)
  }

  const cambiarEstadoBiometricoPeticion = async (
    biometrico: CrearEditarBiometricoCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos/${biometrico.id}/${
          biometrico.estado == 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta inactivar biometrico: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerBiometricosPeticion()
    } catch (e) {
      imprimir(`Error al inactivar biometricos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoBiometrico}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de cambiar el estado de este lector biométrico?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={cerrarModalEstadoBiometrico}>
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={aceptarModalEstadoBiometrico}>
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={mostrarAlertaEliminar}
        titulo={'Eliminar biométrico'}
        texto={
          biometricoEdicion && biometricoEdicion.cantidadUsuarios !== 0
            ? `Este biométrico contiene ${biometricoEdicion.cantidadUsuarios} ${
                biometricoEdicion.cantidadUsuarios === 1
                  ? 'usuario registrado'
                  : 'usuarios registrados'
              } ¿Está seguro de eliminar este biométrico?.`
            : '¿Está seguro de eliminar este biométrico?'
        }
      >
        <Grid container direction={'column'}>
          <Grid item xs={12} sm={12} md={12}>
            <Box sx={{ marginBottom: 3 }}>
              <ProgresoLineal mostrar={loadingModal} />
            </Box>
          </Grid>
          <Grid container justifyContent={'space-between'}>
            <Button variant={'outlined'} onClick={cancelarAlertaEliminar}>
              No
            </Button>
            <Button
              variant={'contained'}
              color="error"
              disabled={loadingModal}
              onClick={aceptarAlertaEliminar}
            >
              Si, eliminar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalContrasenia}
        handleClose={cerrarModalContrasenia}
        title={'Cambiar Contraseña'}
        maxWidth="sm"
        disableBackdropClick={true}
      >
        <VistaModalContrasenia
          biometrico={biometricoEdicion}
          accionCorrecta={() => {
            cerrarModalContrasenia().finally()
          }}
          accionCancelar={() => {
            cerrarModalContrasenia().finally()
          }}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalParametro}
        handleClose={cerrarModalBiometrico}
        title={biometricoEdicion ? 'Editar biométrico' : 'Nuevo biométrico'}
      >
        <VistaModalBiometrico
          biometrico={biometricoEdicion}
          accionCorrecta={() => {
            cerrarModalBiometrico().finally()
            obtenerBiometricosPeticion().finally()
          }}
          accionCancelar={cerrarModalBiometrico}
        />
      </CustomDialog>
      <LayoutUser title={`Biométricos - ${siteName()}`}>
        <CustomDataTable
          titulo={'Biométricos'}
          error={!!errorBiometricosData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTablaBiometricos}
          filtros={
            mostrarFiltroBiometricos && (
              <Filtrobiometricos
                filtroBiometrico={filtroBiometrico}
                filtroTipoBiometrico={filtroTipoBiometrico}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroBiometrico(filtros.biometrico)
                  setFiltroTipoBiometrico(filtros.tipoBiometrico)
                }}
                accionCerrar={() => {
                  imprimir(`👀 cerrar`)
                }}
              />
            )
          }
        />
      </LayoutUser>
    </>
  )
}
export default Dispositivos
