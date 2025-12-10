import { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { TipoPermisoCRUDType } from '../../../modules/admin/permisos/types/tipoPermisoCRUDType'
import { useAlerts, useSession } from '../../../common/hooks'
import { useAuth } from '../../../context/auth'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import { InterpreteMensajes, delay, siteName } from '../../../common/utils'
import { useRouter } from 'next/router'
import {
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../common/components/ui'
import { imprimir } from '../../../common/utils/imprimir'
import { Constantes, Estados } from '../../../config'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { VistaModalTipoPermiso } from '../../../modules/admin/permisos/tipos-de-permisos/ui/ModalTipoPermiso'
import { LayoutUser } from '../../../common/components/layouts'
import { FiltroTipoPermiso } from '../../../modules/admin/permisos/tipos-de-permisos/ui/FiltroTipoPermiso'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const TipoPermisos: NextPage = () => {
  const [tipoPermisosData, setTipoPermisosData] = useState<
    TipoPermisoCRUDType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()
  const [errorTipoPermisoData, setErrorTipoPermisoData] = useState<any>()

  const [modalTipoPermiso, setModalTipoPermiso] = useState(false)

  const [tipoPermisoEdicion, setTipoPermisoEdicion] =
    useState<TipoPermisoCRUDType>()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [filtroTipoPermiso, setFiltroTipoPermiso] = useState<string>('')
  const [mostrarFiltroTipoPermiso, setMostrarFiltroTipoPermiso] =
    useState(false)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [mostrarAlertaEstadoRol, setMostrarAlertaEstadoTipoPermiso] =
    useState(false)

  const editarEstadoTipoPermisoModal = (tipoPermiso: TipoPermisoCRUDType) => {
    setTipoPermisoEdicion(tipoPermiso)
    setMostrarAlertaEstadoTipoPermiso(true)
  }

  const cancelarAlertaEstadoTipoPermiso = async () => {
    setMostrarAlertaEstadoTipoPermiso(false)
    await delay(500)
    setTipoPermisoEdicion(undefined)
  }

  const aceptarAlertaEstadoTipoPermiso = async () => {
    setMostrarAlertaEstadoTipoPermiso(false)
    if (tipoPermisoEdicion) {
      await cambiarEstadoTipoPermisoPeticion(tipoPermisoEdicion)
    }
    setTipoPermisoEdicion(undefined)
  }

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'sigla', nombre: 'Sigla' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'grupo', nombre: 'Grupo' },
    { campo: 'compensable', nombre: 'Compensable' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = tipoPermisosData.map(
    (tipoPermisoData, indexTipoPermiso) => [
      <Typography
        key={`${tipoPermisoData.id}-${indexTipoPermiso}`}
        variant={'subtitle2'}
      >{`${indexTipoPermiso + 1}`}</Typography>,
      <Typography
        key={`${tipoPermisoData.id}-${indexTipoPermiso}-sigla`}
        variant={'subtitle2'}
      >
        {`${tipoPermisoData.sigla}`}
      </Typography>,
      <Typography
        key={`${tipoPermisoData.id}-${indexTipoPermiso}-nombre`}
        variant={'subtitle2'}
      >
        {`${tipoPermisoData.nombre}`}
      </Typography>,
      <Typography
        key={`${tipoPermisoData.id}-${indexTipoPermiso}-grupo-aplicable`}
        variant={'subtitle2'}
      >
        {`${LibreriaCadena.reemplazarGuionBajoPorEspacio(
          tipoPermisoData.grupo
        )}`}
      </Typography>,
      <Typography
        key={`${tipoPermisoData.id}-${indexTipoPermiso}-compensable`}
        variant={'subtitle2'}
      >
        {`${tipoPermisoData.porcentajeCompensable}%`}
      </Typography>,
      <Grid key={`${tipoPermisoData.id}-${indexTipoPermiso}-accion`}>
        {permisos.update && tipoPermisoData.estado === Estados.ACTIVO && (
          <IconoTooltip
            id={'editarTipoPermiso'}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, tipoPermisoData)
              editarTipoPermisoModal(tipoPermisoData)
            }}
            icono={'edit'}
            name={'TipoPermisos'}
          />
        )}
        {permisos.update && tipoPermisoData.esModificable && (
          <IconoTooltip
            id={'cambiarEstadoPermiso'}
            titulo={
              tipoPermisoData.estado == Estados.ACTIVO ? 'Inactivar' : 'Activar'
            }
            color={
              tipoPermisoData.estado == Estados.ACTIVO ? 'success' : 'error'
            }
            accion={() => {
              editarEstadoTipoPermisoModal(tipoPermisoData)
            }}
            desactivado={tipoPermisoData.estado == 'PENDIENTE'}
            icono={
              tipoPermisoData.estado == Estados.ACTIVO
                ? 'toggle_on'
                : 'toggle_off'
            }
            name={
              tipoPermisoData.estado == Estados.ACTIVO
                ? 'Inactivar TipoPermiso'
                : 'Activar TipoPermiso'
            }
          />
        )}
      </Grid>,
    ]
  )

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarTipoPermisoToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltroTipoPermiso}
      onChange={() => {
        setMostrarFiltroTipoPermiso(!mostrarFiltroTipoPermiso)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarTipoPermiso'}
      titulo={'Actualizar'}
      key={`accionActualizarTipoPermiso`}
      accion={async () => {
        await obtenerTipoPermisosPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de permisos'}
    />,
    permisos.create && (
      <IconoBoton
        key={`agregarTipoPermiso`}
        id={'agregarTipoPermiso'}
        texto={'Agregar'}
        descripcion={'Agregar permiso'}
        accion={() => {
          agregarTipoPermisoModal()
        }}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const cambiarEstadoTipoPermisoPeticion = async (
    tipoPermiso: TipoPermisoCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/${
          tipoPermiso.id
        }/${
          tipoPermiso.estado == Estados.ACTIVO ? 'inactivacion' : 'activacion'
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta inactivar tipoPermiso: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerTipoPermisosPeticion()
    } catch (e) {
      imprimir(`Error al inactivar tipoPermiso`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerTipoPermisosPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroTipoPermiso.length == 0
            ? {}
            : { filtro: filtroTipoPermiso }),
        },
      })
      setTipoPermisosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorTipoPermisoData(null)
    } catch (e) {
      imprimir(`Error al obtener los permisos`, e)
      setErrorTipoPermisoData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarTipoPermisoModal = () => {
    setTipoPermisoEdicion(undefined)
    setModalTipoPermiso(true)
  }
  const editarTipoPermisoModal = (tipoPermiso: TipoPermisoCRUDType) => {
    setTipoPermisoEdicion(tipoPermiso)
    setModalTipoPermiso(true)
  }

  const cerrarModalTipoPermiso = async () => {
    setModalTipoPermiso(false)
    await delay(500)
    setTipoPermisoEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerTipoPermisosPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroTipoPermiso])

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoRol}
        titulo={'Alerta'}
        texto={`¿Está seguro de ${
          tipoPermisoEdicion?.estado == Estados.ACTIVO ? 'inactivar' : 'activar'
        } a este permiso ?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarAlertaEstadoTipoPermiso}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEstadoTipoPermiso}
          >
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalTipoPermiso}
        handleClose={cerrarModalTipoPermiso}
        title={tipoPermisoEdicion ? 'Editar permiso' : 'Nuevo permiso'}
        maxWidth="md"
      >
        <VistaModalTipoPermiso
          tipoPermiso={tipoPermisoEdicion}
          accionCorrecta={() => {
            cerrarModalTipoPermiso().finally()
            obtenerTipoPermisosPeticion().finally()
          }}
          accionCancelar={cerrarModalTipoPermiso}
        />
      </CustomDialog>
      <LayoutUser title={`Permisos - ${siteName()}`}>
        <CustomDataTable
          titulo={'Permisos'}
          error={!!errorTipoPermisoData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          seleccionable={false}
          filtros={
            mostrarFiltroTipoPermiso && (
              <FiltroTipoPermiso
                filtroTipoPermiso={filtroTipoPermiso}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroTipoPermiso(filtros.tipoPermiso)
                }}
                accionCerrar={() => {}}
              ></FiltroTipoPermiso>
            )
          }
        />
      </LayoutUser>
    </>
  )
}
export default TipoPermisos
