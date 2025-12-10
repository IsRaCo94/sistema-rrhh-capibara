import type { NextPage } from 'next'
import {
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../../context/auth'
import { LayoutUser } from '../../../common/components/layouts'
import { ReactNode, useContext, useEffect, useState } from 'react'
import { ColumnaType } from '../../../common/types'
import {
  AlertDialog,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../../common/utils'
import { Constantes, EstadoPermisos } from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import {
  FlujoAprobacionOmisionesType,
  PermisoCRUDType,
} from '../../../modules/admin/permisos/types/permisosCRUDTypes'
import { ModalOmision } from '../../../modules/admin/permisos/ui/ModalOmision'
import { ModalDetalleOmision } from '../../../modules/admin/permisos/ui/DetalleOmision'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { FiltroOmision } from '../../../modules/admin/permisos/omisiones/ui/FiltroOmision'
import dayjs from 'dayjs'
import ModalFlujoSeguimiento from '../../../modules/admin/permisos/ui/FlujoSeguimiento'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { CeldaCite } from '@/modules/admin/mis-asistencias/ui/CeldasTablasMiAsistencia'
import ModalDocumentoCite from '@/modules/admin/mis-asistencias/ui/ModalDocumentoCite'
import { DataContext } from '@/context/ui/NotificacionProvider'
import { TipoPermisoCRUDType } from '@/modules/admin/permisos/types/tipoPermisoCRUDType'
import {
  ContenidoTablaConColorFila,
  CustomDataTableConColorPorFila,
} from '@/common/components/ui/CustomDataTableConColorPorFila'
import { ObtenerColorFila } from '@/modules/admin/permisos/ui/ColorFila'

const Feriados: NextPage = () => {
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()

  const [modalOmision, setModalOmision] = useState(false)
  const [modalVerOmision, setModalVerOmision] = useState(false)
  const [omisionEdicion, setOmisionEdicion] = useState<
    PermisoCRUDType | undefined
  >()

  const [mostrarAlertaEliminarOmision, setMostrarAlertaEliminarOmision] =
    useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado } = useAuth()

  const [filtroCite, setFiltroCite] = useState<string>('')
  const [filtroFechaSolicitud, setFiltroFechaSolicitud] = useState<string>('')
  const [filtroFechaOmision, setFiltroFechaOmision] = useState<string>('')
  const [verModalFlujo, setVerModalFlujo] = useState<boolean>(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroOmision, setMostrarFiltroOmision] = useState(false)

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const mode = theme.palette.mode
  const [permisosData, setPermisosData] = useState<PermisoCRUDType[]>([])

  const [errorPermisoData, setErrorPermisoData] = useState<any>()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'fechaOmision', nombre: 'Fecha omisión' },
    { campo: 'intervalo', nombre: 'Intérvalo' },
    { campo: 'fechaSolicitud', nombre: 'Fecha solicitud' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'fechaAprobacion', nombre: 'Fecha aprobación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const [tipoPermisos, setTipoPermisos] = useState<Array<TipoPermisoCRUDType>>(
    []
  )
  const obtenerTipoPermisoPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/solicitud-omision`,
      })
      setTipoPermisos(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }

  const [cite, setCite] = useState<string>('')
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }

  const contenidoTabla: Array<ContenidoTablaConColorFila> = permisosData.map(
    (permisoData, indice) => {
      return {
        contenido: [
          <Typography
            key={`${permisoData.id}-${indice}-nombre`}
            variant={'subtitle2'}
          >{`${indice + 1}`}</Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-fecha-omision`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaInicio)}`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-intervalo`}
            variant={'subtitle2'}
          >
            {`${permisoData?.horaInicio} - ${permisoData?.horaFin}`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-fecha-solicitud`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaCreacion)}`}
          </Typography>,
          permisoData.cite ? (
            <CeldaCite
              key={`${permisoData.id}-${indice}-cite`}
              texto={[permisoData.cite]}
              direccionTexto={'left'}
              accionCambiarCite={setCite}
              accionAbrirModalDocumentoCite={() => {
                setModalDocumentoCite(true)
              }}
              estado={permisoData.estado}
            />
          ) : (
            <Typography variant={'subtitle2'}>{`-`}</Typography>
          ),
          <Typography
            key={`${permisoData.id}-${indice}-fecha-aprobacion`}
            variant={'subtitle2'}
          >
            {`${
              permisoData.fechaAprobacion
                ? LibreriaFechas.formatearDDMMYYYY(permisoData.fechaAprobacion)
                : '-'
            }`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-estado`}
            variant={'subtitle2'}
          >
            {LibreriaCadena.reemplazarGuionBajoPorEspacio(permisoData?.estado)}
          </Typography>,
          <Grid key={`${permisoData.id}-${indice}-acciones`}>
            {
              <IconoTooltip
                id={'verSolicitudOmision'}
                name={'Ver solicitud omisión'}
                titulo={'Ver'}
                color={'primary'}
                accion={() => {
                  imprimir(`Ver`, permisoData)
                  verOmisionModal(permisoData)
                }}
                icono={'visibility'}
              />
            }
            {(permisoData.estado === EstadoPermisos.REGISTRADO ||
              permisoData.estado === EstadoPermisos.OBSERVADO) && (
              <IconoTooltip
                id={'editarSolicitudOmision'}
                name={'Editar solicitud omisión'}
                titulo={'Editar'}
                color={'primary'}
                accion={() => {
                  imprimir(`Editaremos`, permisoData)
                  editarOmisionModal(permisoData)
                }}
                icono={'edit'}
              />
            )}
            {permisoData.estado != EstadoPermisos.REGISTRADO && (
              <IconoTooltip
                id={'verFLujoDeAProbacion'}
                name={'Ver flujo de aprobacion'}
                titulo={'Ver flujo'}
                color={'primary'}
                accion={() => {
                  imprimir(`Ver flujo`, permisoData)
                  verFlujoSeguimiento(permisoData)
                }}
                icono={'timeline'}
              />
            )}
            {(permisoData.estado === EstadoPermisos.REGISTRADO ||
              permisoData.estado === EstadoPermisos.OBSERVADO) && (
              <IconoTooltip
                id={'eliminarSolicitudOmision'}
                titulo={'Borrar'}
                color={'error'}
                accion={() => {
                  imprimir(`Eliminaremos`, permisoData)
                  eliminarOmisionModal(permisoData)
                }}
                icono={'delete'}
                name={'Borrar solicitud'}
              />
            )}
          </Grid>,
        ],
        color: ObtenerColorFila(permisoData.estado, mode),
      }
    }
  )

  const { actualizarProcesosOmisiones } = useContext(DataContext)

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarSolicitudOmisionToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={false}
      onChange={() => {
        setMostrarFiltroOmision(!mostrarFiltroOmision)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarSolicitudes'}
      titulo={'Actualizar'}
      key={`accionActualizarSolicitudes`}
      accion={async () => {
        obtenerPermisoPeticion()
        actualizarProcesosOmisiones()
      }}
      icono={'refresh'}
      name={'Actualizar lista de solicitudes de omisión'}
    />,
    tipoPermisos?.length > 0 && (
      <IconoBoton
        key={`accionAgregarPermisoBoton`}
        id={'accionAgregarPermisoBoton'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          agregarOmisionModal()
        }}
        texto="Nueva Solicitud"
        descripcion={'Nueva Solicitud de Omisión'}
      />
    ),
  ]

  const verFlujoSeguimiento = (solicitud: PermisoCRUDType) => {
    setOmisionEdicion(solicitud)
    setVerModalFlujo(true)
  }

  const cerrarModalFlujoSeguimiento = () => {
    setOmisionEdicion(undefined)
    setVerModalFlujo(false)
  }

  const agregarOmisionModal = () => {
    setModalOmision(true)
  }

  const [flujoAprobacion, setFlujoAprobacion] =
    useState<FlujoAprobacionOmisionesType>()

  const obtenerFlujoAprobacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/flujo-aprobacion/omisiones`,
      })
      setFlujoAprobacion(respuesta.datos)
    } catch (error) {
      imprimir(`Error al obtener flujo`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  const obtenerPermisoPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/omision`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroCite.length == 0 ? {} : { cite: filtroCite }),
          ...(dayjs(filtroFechaSolicitud).isValid()
            ? {
                fechaSolicitud: dayjs(filtroFechaSolicitud)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(dayjs(filtroFechaOmision).isValid()
            ? {
                fechaOmision: dayjs(filtroFechaOmision)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
        },
      })
      setPermisosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorPermisoData(null)
    } catch (e) {
      imprimir(`Error al obtener Permisos`, e)
      setErrorPermisoData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const eliminarSolicitudOmision = async () => {
    if (!omisionEdicion) return
    const { id: idOmision } = omisionEdicion
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${idOmision}`,
        tipo: 'delete',
      })
      Alerta({
        mensaje: respuesta.mensaje,
        variant: 'success',
      })
      obtenerPermisoPeticion().finally(() => {})
      setMostrarAlertaEliminarOmision(false)
    } catch (error) {
      imprimir(`Error al eliminar la solicitud de omisión.`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setOmisionEdicion(undefined)
      actualizarProcesosOmisiones()
    }
  }

  const editarOmisionModal = (omision: PermisoCRUDType) => {
    setOmisionEdicion(omision)
    setModalOmision(true)
  }

  const verOmisionModal = (omision: PermisoCRUDType) => {
    setOmisionEdicion(omision)
    setModalVerOmision(true)
  }

  const cerrarModalOmision = async () => {
    setModalOmision(false)
    await delay(500)
    setOmisionEdicion(undefined)
  }

  const cerrarModalVerOmision = async () => {
    setModalVerOmision(false)
    await delay(500)
    setOmisionEdicion(undefined)
  }

  useEffect(() => {
    obtenerTipoPermisoPeticion()
    obtenerFlujoAprobacion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerPermisoPeticion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    filtroCite,
    filtroFechaSolicitud,
    filtroFechaOmision,
  ])

  useEffect(() => {
    if (!mostrarFiltroOmision) {
      setFiltroCite('')
      setFiltroFechaSolicitud('')
      setFiltroFechaOmision('')
    }
  }, [mostrarFiltroOmision])

  const eliminarOmisionModal = (omision: PermisoCRUDType) => {
    setOmisionEdicion(omision)
    setMostrarAlertaEliminarOmision(true)
  }

  const aceptarAlertaEliminarOmision = async () => {
    eliminarSolicitudOmision()
    setMostrarAlertaEliminarOmision(false)
    setOmisionEdicion(undefined)
  }

  const cancelarAlertaEliminarOmision = () => {
    setMostrarAlertaEliminarOmision(false)
    setOmisionEdicion(undefined)
  }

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
      <CustomDialog
        isOpen={modalOmision}
        handleClose={cerrarModalOmision}
        title={
          (omisionEdicion ? 'Editar' : 'Nueva') + ' Regularización de Marcado'
        }
        maxWidth="md"
        disableEscapeKeyDown
        disableBackdropClick
      >
        {tipoPermisos.length > 0 && (
          <ModalOmision
            flujoAprobacion={flujoAprobacion}
            tipoPermiso={tipoPermisos[0]}
            permiso={omisionEdicion}
            accionCorrecta={async () => {
              await cerrarModalOmision()
              await obtenerPermisoPeticion()
            }}
            accionCancelar={cerrarModalOmision}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={verModalFlujo}
        handleClose={cerrarModalFlujoSeguimiento}
        maxWidth="md"
        title={'Seguimiento de la regularización de marcado'}
        scroll="paper"
      >
        {omisionEdicion && (
          <ModalFlujoSeguimiento
            idSolicitud={omisionEdicion.id}
            accionCorrecta={async () => {
              cerrarModalFlujoSeguimiento()
            }}
            accionCancelar={cerrarModalFlujoSeguimiento}
          />
        )}
      </CustomDialog>
      <AlertDialog
        isOpen={mostrarAlertaEliminarOmision}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de borrar la solicitud de regularización de marcado con fecha de omisión ${
          omisionEdicion?.fechaInicio
            ? LibreriaFechas.formatearDDMMYYYY(omisionEdicion.fechaInicio)
            : ''
        }?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant="outlined" onClick={cancelarAlertaEliminarOmision}>
            No
          </Button>
          <Button
            variant="contained"
            color={'error'}
            onClick={aceptarAlertaEliminarOmision}
          >
            Sí, borrar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalVerOmision}
        handleClose={cerrarModalVerOmision}
        maxWidth="md"
        title={'Detalle Regularización de Marcado'}
        disableEscapeKeyDown
        disableBackdropClick
      >
        {omisionEdicion && (
          <ModalDetalleOmision
            flujoAprobacion={flujoAprobacion}
            permiso={omisionEdicion}
            accionCorrecta={() => {
              cerrarModalVerOmision()
            }}
            accionCancelar={cerrarModalVerOmision}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo Solicitud de Salida'}
        maxWidth="lg"
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
      <LayoutUser
        title={`Solicitudes de Regularización de Marcado - ${siteName()}`}
      >
        <CustomDataTableConColorPorFila
          titulo={'Solicitudes de Regularización de Marcado'}
          error={!!errorPermisoData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroOmision && (
              <FiltroOmision
                bandeja="OMISION_MARCADO"
                filtroFechaSolicitud={filtroFechaSolicitud}
                filtroFechaOmision={filtroFechaOmision}
                filtroCite={filtroCite}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroFechaSolicitud(filtros.fechaSolicitud)
                  setFiltroFechaOmision(filtros.fechaOmision)
                  setFiltroCite(filtros.cite)
                }}
                accionCerrar={() => {}}
              />
            )
          }
        />{' '}
      </LayoutUser>
    </>
  )
}

export default Feriados
