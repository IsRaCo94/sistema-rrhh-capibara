import { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../common/hooks'
import { useAuth } from '../../../context/auth'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import {
  InterpreteMensajes,
  delay,
  siteName,
  titleCase,
} from '../../../common/utils'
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
import { LayoutUser } from '../../../common/components/layouts'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { JustificacionType } from '../../../modules/admin/permisos/types/justificacionCRUDType'
import { FiltroJustificacion } from '../../../modules/admin/permisos/justificaciones/ui/FiltroJustificacion'
import { VistaModalJustificacion } from '../../../modules/admin/permisos/justificaciones/ui/ModalJustificacion'

const TipoJustificacion: NextPage = () => {
  const [tipoJustificacionData, setTipoJustificacionData] = useState<
    JustificacionType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()
  const [errorTipoJustificacionData, setErrorTipoJustificacionData] =
    useState<any>()

  const [modalTipoJustificacion, setModalTipoJustificacion] = useState(false)

  const [tipoJustificacionEdicion, setTipoJustificacionEdicion] =
    useState<JustificacionType>()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [filtroTipoJustificacion, setFiltroTipoJustificacion] =
    useState<string>('')
  const [mostrarFiltroTipoJustificacion, setMostrarFiltroTipoJustificacion] =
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

  const [mostrarAlertaEstadoRol, setMostrarAlertaEstadoTipoJustificacion] =
    useState(false)

  const editarEstadoTipoJustificacionModal = (
    justificacion: JustificacionType
  ) => {
    setTipoJustificacionEdicion(justificacion)
    setMostrarAlertaEstadoTipoJustificacion(true)
  }

  const cancelarAlertaEstadoTipoJustificacion = async () => {
    setMostrarAlertaEstadoTipoJustificacion(false)
    await delay(500)
    setTipoJustificacionEdicion(undefined)
  }

  const aceptarAlertaEstadoTipoJustificacion = async () => {
    setMostrarAlertaEstadoTipoJustificacion(false)
    if (tipoJustificacionEdicion) {
      await cambiarEstadoTipoJustificacionPeticion(tipoJustificacionEdicion)
    }
    setTipoJustificacionEdicion(undefined)
  }

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'sigla', nombre: 'Sigla' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'descripcion', nombre: 'Descripción' },
    { campo: 'descuento', nombre: 'Descuento' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = tipoJustificacionData.map(
    (justificacionData, indexTipoJustificacion) => [
      <Typography
        key={`${justificacionData.id}-${indexTipoJustificacion}`}
        variant={'subtitle2'}
      >{`${indexTipoJustificacion + 1}`}</Typography>,
      <Typography
        key={`${justificacionData.id}-${indexTipoJustificacion}-sigla`}
        variant={'subtitle2'}
      >
        {`${justificacionData.sigla}`}
      </Typography>,
      <Typography
        key={`${justificacionData.id}-${indexTipoJustificacion}-nombre`}
        variant={'subtitle2'}
      >
        {`${justificacionData.nombre}`}
      </Typography>,
      <Typography
        key={`${justificacionData.id}-${indexTipoJustificacion}-descripcion`}
        variant={'subtitle2'}
      >
        {justificacionData.descripcion}
      </Typography>,
      <Typography
        key={`${justificacionData.id}-${indexTipoJustificacion}-descuento`}
        variant={'subtitle2'}
      >
        {justificacionData.esDescontableRefrigerio ? 'SI' : 'NO'}
      </Typography>,
      <Grid key={`${justificacionData.id}-${indexTipoJustificacion}-accion`}>
        {permisos.update && justificacionData.estado === Estados.ACTIVO && (
          <IconoTooltip
            id={'editarTipoJustificacion'}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, justificacionData)
              editarJustificacionModal(justificacionData)
            }}
            icono={'edit'}
            name={'TipoJustificacion'}
          />
        )}
        {permisos.update && justificacionData.esEditable && (
          <IconoTooltip
            id={'cambiarEstadoJustificacion'}
            titulo={
              justificacionData.estado == Estados.ACTIVO
                ? 'Inactivar'
                : 'Activar'
            }
            color={
              justificacionData.estado == Estados.ACTIVO ? 'success' : 'error'
            }
            accion={() => {
              editarEstadoTipoJustificacionModal(justificacionData)
            }}
            desactivado={justificacionData.estado == 'PENDIENTE'}
            icono={
              justificacionData.estado == Estados.ACTIVO
                ? 'toggle_on'
                : 'toggle_off'
            }
            name={
              justificacionData.estado == Estados.ACTIVO
                ? 'Inactivar TipoJustificacion'
                : 'Activar TipoJustificacion'
            }
          />
        )}
      </Grid>,
    ]
  )

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarTipoJustificacionToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltroTipoJustificacion}
      onChange={() => {
        setMostrarFiltroTipoJustificacion(!mostrarFiltroTipoJustificacion)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarTipoJustificacion'}
      titulo={'Actualizar'}
      key={`accionActualizarTipoJustificacion`}
      accion={async () => {
        await obtenerTipoJustificacionPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de justificaciones'}
    />,
    permisos.create && (
      <IconoBoton
        key={`agregarTipoJustificacion`}
        id={'agregarTipoJustificacion'}
        texto={'Agregar'}
        descripcion={'Agregar justificacion'}
        accion={() => {
          agregarTipoPermisoModal()
        }}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const cambiarEstadoTipoJustificacionPeticion = async (
    tipoJustificacion: JustificacionType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/justificacion/tipos-de-justificacion/${tipoJustificacion.id
          }/${tipoJustificacion.estado == Estados.ACTIVO
            ? 'inactivacion'
            : 'activacion'
          }`,
        tipo: 'patch',
      })
      imprimir(`respuesta inactivar tipoJustificacion: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerTipoJustificacionPeticion()
    } catch (e) {
      imprimir(`Error al inactivar tipoJustificacion`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerTipoJustificacionPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/justificacion/tipos-de-justificacion`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroTipoJustificacion.length == 0
            ? {}
            : { filtro: filtroTipoJustificacion }),
        },
      })
      setTipoJustificacionData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorTipoJustificacionData(null)
    } catch (e) {
      imprimir(`Error al obtener las justificaciones`, e)
      setErrorTipoJustificacionData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarTipoPermisoModal = () => {
    setTipoJustificacionEdicion(undefined)
    setModalTipoJustificacion(true)
  }

  const editarJustificacionModal = (justificacion: JustificacionType) => {
    setTipoJustificacionEdicion(justificacion)
    setModalTipoJustificacion(true)
  }

  const cerrarModalTipoPermiso = async () => {
    setModalTipoJustificacion(false)
    await delay(500)
    setTipoJustificacionEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerTipoJustificacionPeticion().finally(() => { })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroTipoJustificacion])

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
        texto={`¿Está seguro de ${tipoJustificacionEdicion?.estado == Estados.ACTIVO
          ? 'inactivar'
          : 'activar'
          } a ${titleCase(tipoJustificacionEdicion?.nombre ?? '')} ?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarAlertaEstadoTipoJustificacion}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEstadoTipoJustificacion}
          >
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalTipoJustificacion}
        handleClose={cerrarModalTipoPermiso}
        title={
          tipoJustificacionEdicion
            ? 'Editar justificación'
            : 'Nuevo justificación'
        }
        maxWidth="md"
      >
        <VistaModalJustificacion
          justificacion={tipoJustificacionEdicion}
          accionCorrecta={() => {
            cerrarModalTipoPermiso().finally()
            obtenerTipoJustificacionPeticion().finally()
          }}
          accionCancelar={cerrarModalTipoPermiso}
        />
      </CustomDialog>
      <LayoutUser title={`Justificaciones - ${siteName()}`}>
        <CustomDataTable
          titulo={'Justificaciones'}
          error={!!errorTipoJustificacionData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroTipoJustificacion && (
              <FiltroJustificacion
                filtroJustificacion={filtroTipoJustificacion}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroTipoJustificacion(filtros.justificacion)
                }}
                accionCerrar={() => { }}
              ></FiltroJustificacion>
            )
          }
        />
      </LayoutUser>
    </>
  )
}

export default TipoJustificacion
