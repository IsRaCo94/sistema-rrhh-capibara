import { CustomDataTable, CustomDialog } from '@/common/components/ui'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { useAlerts, useFetch, useSession } from '@/common/hooks'
import { ReactNode, useEffect, useState } from 'react'
import { MisAsistenciasType } from '../types/mis-asistenciasCRUDTypes'
import { generarContenidoTabla } from '../utils/generarContenidoTabla'
import HeadMisAsistencias from './HeadMisAsistencias'
import dayjs from 'dayjs'
import {
  InterpreteMensajes,
  InterpreteMensajesConColor,
  delay,
} from '@/common/utils'
import { ModalMisAsitencias } from './ModalMisAsistencias'
import {
  Avatar,
  Box,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import ModalDocumentoCite from './ModalDocumentoCite'
import { FiltroAsistencias } from './FiltroMisAsistencias'
import { descargarPdfBase } from '@/common/lib/tranform-archivos'
import {
  Constantes,
  TipoPeriodoCierreAsistencia,
  TiposAsignacionPuesto,
} from '@/config'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import SearchIcon from '@mui/icons-material/Search'
import RefreshIcon from '@mui/icons-material/Refresh'
import { LoadingButton } from '@mui/lab'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DateRangeIcon from '@mui/icons-material/DateRange'
import ModalFlujoSeguimiento from '../../permisos/ui/FlujoSeguimiento'
import PaginacionPorSemana from './PaginacionPorSemana'
import PaginacionPorPeriodo from './PaginacionPorPeriodo'
import SportsIcon from '@mui/icons-material/Sports'
import PendingActionsIcon from '@mui/icons-material/PendingActions'
import { useRouter } from 'next/router'
import { ModalOmision } from '../../permisos/ui/ModalOmision'
import { imprimir } from '@/common/utils/imprimir'
import { FlujoAprobacionOmisionesType } from '../../permisos/types/permisosCRUDTypes'
import { useAuth } from '@/context/auth'
import { IconoTooltipButton } from '@/common/components/ui/botones/IconoBotonTooltip'
import { AccionesMobile } from '@/common/components/ui/AccionesMovile'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import DoneIcon from '@mui/icons-material/Done'
interface VistaMisAsistenciasProps {
  idUsuario: string
}

const VistaMisAsistencias = ({ idUsuario }: VistaMisAsistenciasProps) => {
  const router = useRouter()
  const [modalOmision, setModalOmision] = useState(false)
  const { usuario } = useAuth()
  const [disableBtnSolicitarOmision, setDisableBtnSolicitarOmision] =
    useState<boolean>(false)

  const [fechaDesde, setFechaDesde] = useState<string | null>(null)
  const [fechaHasta, setFechaHasta] = useState<string | null>(null)
  const [filtroObservaciones, setFiltroObservaciones] = useState<string[]>([])
  const [filtroTipoPermiso, setFiltroTipoPermiso] = useState<string>('')
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [modoPaginacion, setModoPaginacion] = useState<string>('semana')

  const [modalDetalle, setModalDetalle] = useState<boolean>(false)
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const [modalFlujoSeguimiento, setModalFlujoSeguimiento] =
    useState<boolean>(false)

  const [asistenciaSeleccionada, setAsistenciaSeleccionada] =
    useState<MisAsistenciasType | null>(null)
  const [idAsistenciaSeleccionada, setIdAsistenciaSeleccionada] =
    useState<string>('')

  const [cite, setCite] = useState<string>('')
  const [idSolicitudSeleccionada, setIdSolicitudSeleccionada] =
    useState<string>('')

  const [mostarFiltros, setMostrarFiltros] = useState<boolean>(false)

  const [loadingExportar, setLoadingExportar] = useState<boolean>(false)

  const { Alerta } = useAlerts()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { sesionPeticion } = useSession()

  const validarParametrosFechas = () => {
    if (fechaDesde && fechaHasta) {
      if (dayjs(fechaDesde).isValid() && dayjs(fechaHasta).isValid()) {
        return true
      }
    }
    return false
  }

  const {
    data: misAsistencias,
    error,
    isLoading,
    refreshData: refrescarMisAsistencias,
    isValidating,
  } = useFetch<{
    total: number
    filas: MisAsistenciasType[]
  }>({
    url: `/asistencias/${idUsuario}`,
    params: {
      pagina,
      limite,
      ...(validarParametrosFechas() && { fechaDesde }),
      ...(validarParametrosFechas() && { fechaHasta }),
      ...(filtroObservaciones &&
        filtroObservaciones.length > 0 && {
          observaciones: filtroObservaciones,
        }),
      ...(filtroTipoPermiso &&
        filtroTipoPermiso && { tipoSolicitudSalida: filtroTipoPermiso }),
    },
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      revalidateOnMount: true,
    },
  })

  const cerrarModalDetalle = async () => {
    setModalDetalle(false)
    setAsistenciaSeleccionada(null)
    setIdAsistenciaSeleccionada('')
    await delay(500)
  }

  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }

  const cerrarModalFlujoSeguimiento = async () => {
    setModalFlujoSeguimiento(false)
    setIdSolicitudSeleccionada('')
    await delay(500)
  }

  const cambiarModoPaginacion = (
    event: React.MouseEvent<HTMLElement>,
    modo: string | null
  ) => {
    if (modo !== null) {
      setModoPaginacion(modo)
    }
  }

  const abritCerrarFiltros = async () => {
    setMostrarFiltros(!mostarFiltros)
    setPagina(1)
    setFechaDesde(null)
    setFechaHasta(null)
    setFiltroObservaciones([])
    setFiltroTipoPermiso('')
    await delay(500)
  }

  const IrANuevaSolicitud = async () => {
    await router.push({
      pathname: '/admin/permisos/nuevo',
    })
  }

  const cerrarModalOmision = () => {
    setModalOmision(false)
  }
  const [tipoPermisos, setTipoPermisos] = useState<Array<any>>([])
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
  const accionDescargarPdf = async () => {
    setLoadingExportar(true)
    try {
      const asisteciasPdf = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/asistencia-pdf-usuario`,
        params: {
          ...(validarParametrosFechas() && { fechaDesde }),
          ...(validarParametrosFechas() && { fechaHasta }),
        },
      })
      descargarPdfBase(asisteciasPdf, 'reporte_asistencias', '.pdf')
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      setLoadingExportar(false)
    }
  }
  const handleFiltroObservaciones = (tipoObservacion: string) => {
    if (filtroObservaciones.includes(tipoObservacion)) {
      setFiltroObservaciones([])
    } else {
      setFiltroObservaciones([tipoObservacion])
    }
  }

  const columnas = [
    { campo: 'fecha', nombre: 'Fecha', hide: xs },
    { campo: 'detalle', nombre: 'Detalle', hide: xs },
    { campo: 'marcado', nombre: 'Marcado', hide: xs },
    { campo: 'atraso', nombre: 'Atraso', hide: xs },
    { campo: 'observaciones', nombre: 'Observaciones', hide: xs },
    { campo: 'descripcion', nombre: 'Descripción', hide: xs },
    { campo: 'acciones', nombre: 'Acciones', hide: xs },
  ]

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={misAsistencias?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  const contenidoTabla = generarContenidoTabla({
    asistencias: misAsistencias && misAsistencias.filas,
    accionVerDetalles: (asistencia: MisAsistenciasType) => {
      setModalDetalle(true)
      setAsistenciaSeleccionada(asistencia)
      setIdAsistenciaSeleccionada(asistencia.id)
    },
    accionCambiarCite: setCite,
    accionVerCite: () => {
      setModalDocumentoCite(true)
    },
    accionCambiarFlujo: setIdSolicitudSeleccionada,
    accionVerFlujo: () => {
      setModalFlujoSeguimiento(true)
    },
    columnaFuncionario: false,
    xs: xs,
    theme: theme,
  })

  const accionesMobile: Array<ReactNode> = [
    <AccionesMobile
      key={'Solicitar-om-mobile'}
      childs={[
        <Avatar
          key={'rsolicitar-omision-mobile'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={() => {
              VerModalOmison().finally()
            }}
            icono="sportsIcon"
            id="solicitarOmicion"
            titulo="Solicitar omisión de marcado"
            disabled={disableBtnSolicitarOmision}
          />
        </Avatar>,
        <Avatar
          key={'Solicitar-mobile'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={async () => {
              await IrANuevaSolicitud()
            }}
            icono="pending_actions"
            id="solicitarSalida"
            titulo="Solicitar salida"
          />
        </Avatar>,
        <Avatar
          key={'Exportar-mobile'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={async () => {
              await accionDescargarPdf()
            }}
            icono="picture_as_pdf"
            id="Exportar"
            titulo="Exportar"
            disabled={loadingExportar}
          />
        </Avatar>,
        <Avatar
          key={'search-mobile'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={async () => {
              await abritCerrarFiltros()
            }}
            icono="search"
            id="search"
            titulo="Filtrar"
          />
        </Avatar>,
        <Avatar
          key={'refrescar-mobile'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={() => {
              refrescarMisAsistencias()
            }}
            icono="refresh"
            id="refrescar"
            titulo="Refrescar"
            disabled={isValidating}
          />
        </Avatar>,
      ]}
    />,
  ]
  const acciones: Array<ReactNode> = [
    <Box display={'flex'} key={'btn-grupo-acciones'}>
      <LoadingButton
        variant="contained"
        startIcon={<SportsIcon />}
        onClick={async () => {
          await VerModalOmison()
        }}
        sx={{ boxShadow: 2, mr: '3px' }}
        size="small"
        disabled={disableBtnSolicitarOmision}
        loading={disableBtnSolicitarOmision}
      >
        Solicitar omisión de marcado
      </LoadingButton>
      <Button
        variant="contained"
        startIcon={<PendingActionsIcon />}
        onClick={async () => {
          await IrANuevaSolicitud()
        }}
        sx={{ boxShadow: 2, mr: 0.5 }}
        size="small"
      >
        Solicitar salida
      </Button>
      <LoadingButton
        startIcon={<PictureAsPdfIcon />}
        onClick={async () => {
          await accionDescargarPdf()
        }}
        variant="text"
        loading={loadingExportar}
        sx={{ boxShadow: 2, mr: 0.5 }}
        size="small"
      >
        Exportar
      </LoadingButton>
      <Button
        sx={{ boxShadow: 2, textTransform: 'none', mr: 0.5 }}
        variant="text"
        startIcon={<SearchIcon />}
        onClick={async () => {
          await abritCerrarFiltros()
        }}
        size="small"
      >
        Filtrar
      </Button>
      <LoadingButton
        sx={{ boxShadow: 2, textTransform: 'none' }}
        startIcon={<RefreshIcon />}
        onClick={() => {
          refrescarMisAsistencias()
        }}
        variant="text"
        loading={isValidating}
        size="small"
      >
        Refrescar
      </LoadingButton>
    </Box>,
  ]

  const accionesAsistencias: Array<ReactNode> = [
    <Box key={'acciones-asistencias-1'}>
      {modoPaginacion === 'periodo' ? (
        <PaginacionPorPeriodo
          obtenerFechaInicio={setFechaDesde}
          obtenerFechaFin={setFechaHasta}
          cambiarPagina={setPagina}
          tipoPeriodoCierreAsistencia={
            usuario?.tipoAsignacion === TiposAsignacionPuesto.CONSULTORIA
              ? TipoPeriodoCierreAsistencia.CONSULTORIA
              : TipoPeriodoCierreAsistencia.ITEM
          }
        />
      ) : (
        <PaginacionPorSemana
          obtenerFechaInicio={setFechaDesde}
          obtenerFechaFin={setFechaHasta}
          cambiarPagina={setPagina}
        />
      )}
    </Box>,
    <ToggleButtonGroup
      key={'acciones-asistencias-2'}
      color="primary"
      value={modoPaginacion}
      onChange={cambiarModoPaginacion}
      exclusive
      size="small"
      sx={{ boxShadow: 2 }}
    >
      <ToggleButton value="periodo" sx={{ pb: 0 }}>
        <Tooltip title="Asistencias por periodo" arrow>
          <Box>
            {modoPaginacion === 'periodo' && !xs && (
              <DoneIcon fontSize="small" />
            )}{' '}
            <CalendarMonthIcon />
          </Box>
        </Tooltip>
      </ToggleButton>
      <ToggleButton value="semana" sx={{ pb: 0 }}>
        <Tooltip title="Asistencias por semana" arrow>
          <Box>
            {modoPaginacion === 'semana' && !xs && (
              <DoneIcon fontSize="small" />
            )}{' '}
            <DateRangeIcon />
          </Box>
        </Tooltip>
      </ToggleButton>
    </ToggleButtonGroup>,
  ]

  const VerModalOmison = async () => {
    try {
      setDisableBtnSolicitarOmision(true)
      await obtenerTipoPermisoPeticion()
      await obtenerFlujoAprobacion()
      setModalOmision(true)
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      setDisableBtnSolicitarOmision(false)
    }
  }
  useEffect(() => {
    if (error && !isLoading) {
      Alerta(InterpreteMensajesConColor(error))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error])

  useEffect(() => {
    if (!fechaDesde || !fechaHasta) {
      setPagina(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaDesde, fechaHasta])

  useEffect(() => {
    if (
      filtroTipoPermiso ||
      (filtroObservaciones && filtroObservaciones.length > 0)
    ) {
      setPagina(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroTipoPermiso, filtroObservaciones])
  return (
    <>
      <CustomDialog
        isOpen={modalOmision}
        handleClose={cerrarModalOmision}
        title={'Nueva Solicitud de Omisión de Marcado'}
        maxWidth="md"
        disableEscapeKeyDown
        disableBackdropClick
      >
        {tipoPermisos.length > 0 && (
          <ModalOmision
            flujoAprobacion={flujoAprobacion}
            tipoPermiso={tipoPermisos[0]}
            permiso={undefined}
            accionCorrecta={() => {
              cerrarModalOmision()
            }}
            accionCancelar={cerrarModalOmision}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={modalDetalle}
        handleClose={cerrarModalDetalle}
        title={'Detalle de Asistencia'}
      >
        <ModalMisAsitencias
          asistenciaDelDia={asistenciaSeleccionada}
          idAsistenciaSeleccionada={idAsistenciaSeleccionada}
          accionCancelar={cerrarModalDetalle}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo Solicitud de Salida'}
        maxWidth="lg"
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
      <CustomDialog
        isOpen={modalFlujoSeguimiento}
        handleClose={cerrarModalFlujoSeguimiento}
        title={'Seguimiento de Solicitud de Salida'}
        maxWidth="md"
      >
        <ModalFlujoSeguimiento
          idSolicitud={idSolicitudSeleccionada}
          accionCorrecta={cerrarModalFlujoSeguimiento}
          accionCancelar={cerrarModalFlujoSeguimiento}
        />
      </CustomDialog>
      <HeadMisAsistencias
        titulo="Mi Asistencia"
        subTitulo={LibreriaCadena.concatenarElementos(
          [
            usuario?.persona.nombres,
            usuario?.persona.primerApellido,
            usuario?.persona.segundoApellido,
          ],
          true
        )}
        idUsuario={idUsuario}
        filtroFechaDesde={fechaDesde}
        filtroFechaHasta={fechaHasta}
        setFiltroObservaciones={handleFiltroObservaciones}
      />
      <CustomDataTable
        columnas={columnas}
        contenidoTabla={contenidoTabla}
        cargando={isLoading}
        paginacion={paginacion}
        acciones={xs ? accionesMobile : acciones}
        filtros={
          mostarFiltros && (
            <FiltroAsistencias
              setFechaDesde={setFechaDesde}
              setFechaHasta={setFechaHasta}
              setObservaciones={setFiltroObservaciones}
              setTipoPermiso={setFiltroTipoPermiso}
              mostrarFiltroFuncionarios={false}
            />
          )
        }
        sxCell={{
          padding: 0,
          textAlign: 'center',
          borderBottom:
            theme.palette.mode === 'dark'
              ? '1px solid #3f3f3f'
              : '1px solid #bfbfbf',
          borderLeft:
            theme.palette.mode === 'dark'
              ? '1px solid #3f3f3f'
              : '1px solid #bfbfbf',
          borderRight:
            theme.palette.mode === 'dark'
              ? '1px solid #3f3f3f'
              : '1px solid #bfbfbf',
          maxWidth: 150,
        }}
        sxTableContainer={{
          border:
            theme.palette.mode === 'dark'
              ? '1px solid #3f3f3f'
              : '1px solid #bfbfbf',
          pb: 1,
          mb: 3,
        }}
        sxTableHead={{
          backgroundColor:
            theme.palette.mode === 'dark' ? '#282828' : '#f4f4f4',
          color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#333333',
        }}
        accionesAsistencias={accionesAsistencias}
      />
    </>
  )
}
export default VistaMisAsistencias
