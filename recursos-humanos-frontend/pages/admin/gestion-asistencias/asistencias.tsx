import ModalDocumentoCite from '@/modules/admin/mis-asistencias/ui/ModalDocumentoCite'
import { ModalMisAsitencias } from '@/modules/admin/mis-asistencias/ui/ModalMisAsistencias'
import { ModalEditarHorario } from '@/modules/admin/mis-asistencias/ui/ModalEditarHorario'
import { generarContenidoTabla } from '@/modules/admin/mis-asistencias/utils/generarContenidoTabla'
import {
  Avatar,
  Box,
  Button,
  Grid,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import dayjs from 'dayjs'
import type { NextPage } from 'next'
import { useRouter } from 'next/router'
import { ReactNode, useEffect, useState } from 'react'
import { LayoutUser } from '../../../common/components/layouts'
import {
  CustomDataTable,
  CustomDialog,
  AlertDialog,
} from '../../../common/components/ui'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useAlerts, useFetch, useSession } from '../../../common/hooks'
import { descargarPdfBase } from '../../../common/lib/tranform-archivos'
import { CasbinTypes } from '../../../common/types'
import {
  InterpreteMensajes,
  InterpreteMensajesConColor,
  delay,
  siteName,
} from '../../../common/utils'
import { imprimir } from '../../../common/utils/imprimir'
import {
  Constantes,
  NombreRoles,
  RolesRol,
  RolesValidosHacerPeticionAASistenciaDeDependientes,
} from '../../../config'
import { useAuth } from '../../../context/auth'
import { MisAsistenciasType } from '../../../modules/admin/mis-asistencias/types/mis-asistenciasCRUDTypes'
import { FiltroAsistencias } from '../../../modules/admin/mis-asistencias/ui/FiltroMisAsistencias'
import { VistaModalObtenerMarcacion } from '../../../modules/admin/mis-asistencias/ui/ModalObtenerMarcaciones'
import HeadMisAsistencias from '@/modules/admin/mis-asistencias/ui/HeadMisAsistencias'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import SearchIcon from '@mui/icons-material/Search'
import RefreshIcon from '@mui/icons-material/Refresh'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import { LoadingButton } from '@mui/lab'
import ModalFlujoSeguimiento from '@/modules/admin/permisos/ui/FlujoSeguimiento'
import { AccionesMobile } from '@/common/components/ui/AccionesMovile'
import { IconoTooltipButton } from '@/common/components/ui/botones/IconoBotonTooltip'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'

const Asistencia: NextPage = () => {
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string | null>(null)
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string | null>(null)
  const [filtroObservaciones, setFiltroObservaciones] = useState<string[]>([])
  const [filtroTipoPermiso, setFiltroTipoPermiso] = useState<string>('')
  const [filtroFuncionarios, setFiltroFuncionarios] = useState<string[]>([])

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [mostrarFiltroAsistencias, setMostrarFiltroAsistencias] =
    useState(false)

  const [esAbiertoModalMarcaciones, setEsAbiertoModalMarcaciones] =
    useState(false)

  const [errorDescarga, setErrorDescarga] = useState<any>()

  const [modalDetalle, setModalDetalle] = useState<boolean>(false)

  const [modalEditarHorario, setModalEditarHorario] = useState<boolean>(false)

  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const [modalFlujoSeguimiento, setModalFlujoSeguimiento] =
    useState<boolean>(false)

  const [mostrarAlertaEstadoActivo, setMostrarAlertaEstadoActivo] =
    useState<boolean>(false)

  const [asistenciaSeleccionada, setAsistenciaSeleccionada] =
    useState<MisAsistenciasType | null>(null)
  const [idAsistenciaSeleccionada, setIdAsistenciaSeleccionada] =
    useState<string>('')

  const [idAsistenciaHorarioSeleccionado, setIdAsistenciaHorarioSeleccionado] =
    useState<string>('')

  const [cite, setCite] = useState<string>('')
  const [asistenciaId, setAsistenciaId] = useState<string>('')
  const [idSolicitudSeleccionada, setIdSolicitudSeleccionada] =
    useState<string>('')
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const router = useRouter()
  const { sesionPeticion } = useSession()
  const { permisoUsuario, rolUsuario, usuario } = useAuth()
  const { Alerta } = useAlerts()
  const [loadingExportar, setLoadingExportar] = useState<boolean>(false)

  const validarParametrosFechas = () => {
    if (filtroFechaDesde && filtroFechaHasta) {
      if (
        dayjs(filtroFechaDesde).isValid() &&
        dayjs(filtroFechaHasta).isValid()
      ) {
        return true
      }
    }
    return false
  }

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const verSiHaraLaPeticion = () => {
    if (
      rolUsuario &&
      RolesValidosHacerPeticionAASistenciaDeDependientes.includes(
        rolUsuario.rol as RolesRol
      )
    ) {
      return true
    } else {
      return false
    }
  }
  const {
    data: asistenciasData,
    isLoading: loading,
    error: errorAsistenciasData,
    refreshData: actualizarAsistencias,
    isValidating,
  } = useFetch<{
    total: number
    filas: MisAsistenciasType[]
  }>({
    url: '/asistencias',
    options: {
      revalidateOnFocus: false,
      revalidateOnMount: true,
      revalidateOnReconnect: false,
    },
    params: {
      pagina,
      limite,
      ...(validarParametrosFechas() && { fechaDesde: filtroFechaDesde }),
      ...(validarParametrosFechas() && { fechaHasta: filtroFechaHasta }),
      ...(filtroObservaciones &&
        filtroObservaciones.length > 0 && {
          observaciones: filtroObservaciones,
        }),
      ...(filtroTipoPermiso &&
        filtroTipoPermiso && { tipoSolicitudSalida: filtroTipoPermiso }),
      ...(filtroFuncionarios &&
        filtroFuncionarios.length > 0 && { usuarios: filtroFuncionarios }),
    },
    shouldFetch: verSiHaraLaPeticion(),
  })

  const columnas = [
    { campo: 'fecha', nombre: 'Fecha', hide: xs },
    { campo: 'funcionario', nombre: 'Funcionario', hide: xs },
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
      total={asistenciasData?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  const descargarArchivo = async () => {
    const fechaActual = dayjs().format('YYYY-MM-DD')
    setLoadingExportar(true)
    try {
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/asistencia-pdf`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroFechaDesde
            ? { fechaDesde: filtroFechaDesde }
            : {
                fechaDesde: fechaActual,
              }),
          ...(filtroFechaHasta
            ? { fechaHasta: filtroFechaHasta }
            : {
                fechaHasta: fechaActual,
              }),
          ...(filtroObservaciones.length > 0 && {
            observaciones: filtroObservaciones,
          }),
          ...(filtroTipoPermiso && { tipoSolicitudSalida: filtroTipoPermiso }),
          ...(filtroFuncionarios.length > 0 && {
            usuarios: filtroFuncionarios,
          }),
        },
      })
      setErrorDescarga(null)
      const nombre = 'ficha-asistencia'
      descargarPdfBase(resultado, nombre, '.pdf')
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      setErrorDescarga(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)} ${errorDescarga}`,
        variant: 'error',
      })
    } finally {
      setLoadingExportar(false)
    }
  }

  const acciones: Array<ReactNode> = [
    <Box display={'flex'} key={'btn-grupo-acciones'}>
      <LoadingButton
        sx={{ textTransform: 'none', mr: '3px' }}
        startIcon={<PictureAsPdfIcon />}
        onClick={async () => {
          await descargarArchivo()
        }}
        variant="contained"
        loading={loadingExportar}
        size="small"
      >
        Exportar
      </LoadingButton>
      <Button
        sx={{ textTransform: 'none', mr: '3px' }}
        startIcon={<SearchIcon />}
        onClick={async () => {
          await cerrarFiltrosAsistencias()
        }}
        variant="contained"
        size="small"
      >
        Filtrar
      </Button>
      {permisos.create && (
        <Button
          sx={{ textTransform: 'none', mr: '3px' }}
          startIcon={<EventRepeatIcon />}
          onClick={() => {
            abrirModalMarcaciones()
          }}
          variant="contained"
          size="small"
        >
          Generar Ficha
        </Button>
      )}
      <LoadingButton
        sx={{ textTransform: 'none', mr: '3px' }}
        startIcon={<RefreshIcon />}
        onClick={() => {
          actualizarAsistencias()
        }}
        loading={isValidating}
        variant="contained"
        size="small"
      >
        Refrescar
      </LoadingButton>
    </Box>,
  ]

  const accionesMobile: Array<ReactNode> = [
    <AccionesMobile
      key={'Solicitar-om-mobile'}
      childs={[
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
              await descargarArchivo()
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
              await cerrarFiltrosAsistencias()
            }}
            icono="search"
            id="search"
            titulo="Filtrar"
          />
        </Avatar>,
        <Avatar
          key={'generar-ficha'}
          sx={{
            mb: 1,
            background: theme.palette.background.default,
            boxShadow: 2,
          }}
        >
          <IconoTooltipButton
            accion={() => {
              abrirModalMarcaciones()
            }}
            icono="event_repeat"
            id="generar-ficha"
            titulo="Generar Ficha"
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
              actualizarAsistencias()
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
  const contenidoTabla = generarContenidoTabla({
    accionEliminarHorario: (asistencia: MisAsistenciasType) => {
      setAsistenciaSeleccionada(asistencia)
      setMostrarAlertaEstadoActivo(true)
    },
    permisoEliminar: permisos.delete,
    asistencias: asistenciasData && asistenciasData.filas,
    accionVerDetalles: (asistencia: MisAsistenciasType) => {
      setModalDetalle(true)
      setAsistenciaSeleccionada(asistencia)
      setIdAsistenciaSeleccionada(asistencia.id)
    },
    accionEditarHorario: (asistencia: MisAsistenciasType) => {
      setModalEditarHorario(true)
      setAsistenciaSeleccionada(asistencia)
      setIdAsistenciaSeleccionada(asistencia.id)
      setIdAsistenciaHorarioSeleccionado(asistencia.horario.id || '1')
    },
    permisoEditar: permisos.update,
    accionCambiarCite: setCite,
    acctionIdAsistencia: setAsistenciaId,
    accionVerCite: () => {
      setModalDocumentoCite(true)
    },
    columnaFuncionario: true,
    accionCambiarFlujo: setIdSolicitudSeleccionada,
    accionVerFlujo: () => {
      setModalFlujoSeguimiento(true)
    },
    xs: xs,
    theme: theme,
    rolUsuarioArea: rolUsuario?.rol === NombreRoles.INMEDIATO_SUPERIOR,
  })

  const cerrarFiltrosAsistencias = async () => {
    setMostrarFiltroAsistencias(!mostrarFiltroAsistencias)
    setFiltroFechaDesde(null)
    setFiltroFechaHasta(null)
    setFiltroObservaciones([])
    setFiltroTipoPermiso('')
    setFiltroFuncionarios([])
    setPagina(1)
    await delay(500)
  }

  const abrirModalMarcaciones = () => {
    setEsAbiertoModalMarcaciones(true)
  }

  const cerrarModalMarcaciones = async () => {
    setEsAbiertoModalMarcaciones(false)
    await delay(500)
  }

  const cerrarModalDetalle = async () => {
    setModalDetalle(false)
    setAsistenciaSeleccionada(null)
    setIdAsistenciaSeleccionada('')
    await delay(500)
  }

  const cerrarModalEditarHorario = async () => {
    setModalEditarHorario(false)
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

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const handleFiltroObservaciones = (tipoObservacion: string) => {
    if (filtroObservaciones.includes(tipoObservacion)) {
      setFiltroObservaciones([])
    } else {
      setFiltroObservaciones([tipoObservacion])
    }
  }

  const guardarEliminarAsistencia = async () => {
    try {
      if (asistenciaSeleccionada) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/asistencias/${asistenciaSeleccionada.id}`,
          tipo: 'DELETE',
        })
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
        actualizarAsistencias()
      } else {
        Alerta({
          mensaje: 'Debe seleccionar un registro de asistencia',
          variant: 'warning',
        })
      }
    } catch (e) {
      imprimir(`Error al eliminar asistencia`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const cancelarAlertaEliminarAsistencia = () => {
    setMostrarAlertaEstadoActivo(false)
    setAsistenciaSeleccionada(null)
  }

  const aceptarAlertaEstadoActivo = async () => {
    setMostrarAlertaEstadoActivo(false)
    await guardarEliminarAsistencia()
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisoUsuario])

  useEffect(() => {
    if (!filtroFechaDesde || !filtroFechaHasta) {
      setPagina(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroFechaDesde, filtroFechaHasta])

  useEffect(() => {
    if (
      (filtroFuncionarios && filtroFuncionarios.length > 0) ||
      filtroTipoPermiso ||
      (filtroObservaciones && filtroObservaciones.length > 0)
    ) {
      setPagina(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroFuncionarios, filtroTipoPermiso, filtroObservaciones])

  useEffect(() => {
    if (errorAsistenciasData && !loading) {
      Alerta(InterpreteMensajesConColor(errorAsistenciasData))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorAsistenciasData])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoActivo}
        titulo="Confirmar acción"
        texto={`¿Está seguro de eliminar la asistencia del usuario
${asistenciaSeleccionada?.usuario.persona.nombres} ${
          asistenciaSeleccionada?.usuario.persona.primerApellido
        } ${asistenciaSeleccionada?.usuario.persona.segundoApellido}
de la fecha ${
          asistenciaSeleccionada?.fecha
            ? LibreriaFechas.formatearDDMMYYYY(asistenciaSeleccionada?.fecha)
            : asistenciaSeleccionada?.fecha
        }?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarAlertaEliminarAsistencia}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEstadoActivo}
            color="error"
          >
            Sí, eliminar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={esAbiertoModalMarcaciones}
        handleClose={cerrarModalMarcaciones}
        title={'Generar ficha de asistencia'}
        maxWidth={'sm'}
      >
        <VistaModalObtenerMarcacion
          accionCorrecta={async () => {
            actualizarAsistencias()
            await cerrarModalMarcaciones()
          }}
          accionCancelar={cerrarModalMarcaciones}
        />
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
        isOpen={modalEditarHorario}
        handleClose={cerrarModalEditarHorario}
        title={'Cambiar horario de asistencia'}
      >
        <ModalEditarHorario
          asistenciaDelDia={asistenciaSeleccionada}
          idAsistenciaSeleccionada={idAsistenciaSeleccionada}
          idAsistenciaHorarioSeleccionado={idAsistenciaHorarioSeleccionado}
          accionCancelar={cerrarModalEditarHorario}
          accionCorrecta={() => {
            cerrarModalEditarHorario()
            actualizarAsistencias()
          }}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Reporte de respaldo de salida'}
        maxWidth="lg"
      >
        <ModalDocumentoCite cite={cite} asistencia={asistenciaId} />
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
      <LayoutUser title={`Asistencias - ${siteName()}`}>
        <HeadMisAsistencias
          titulo="Asistencias"
          filtroFechaDesde={filtroFechaDesde}
          filtroFechaHasta={filtroFechaHasta}
          filtroUsuarios={filtroFuncionarios}
          setFiltroObservaciones={handleFiltroObservaciones}
          unidadArea={
            rolUsuario && rolUsuario.rol === NombreRoles.INMEDIATO_SUPERIOR
              ? usuario?.puesto
              : rolUsuario?.rol === NombreRoles.SUPERIOR_JERARQUICO
              ? usuario?.puesto
              : ''
          }
        />
        <CustomDataTable
          columnas={columnas}
          contenidoTabla={contenidoTabla}
          cargando={loading}
          error={!!errorAsistenciasData}
          paginacion={paginacion}
          acciones={xs ? accionesMobile : acciones}
          filtros={
            mostrarFiltroAsistencias && (
              <FiltroAsistencias
                setFechaDesde={setFiltroFechaDesde}
                setFechaHasta={setFiltroFechaHasta}
                setObservaciones={setFiltroObservaciones}
                setTipoPermiso={setFiltroTipoPermiso}
                setFuncionarios={setFiltroFuncionarios}
                mostrarFiltroFuncionarios={true}
              />
            )
          }
          sxCell={{
            padding: 0,
            margin: 0,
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
        />
      </LayoutUser>
    </>
  )
}
export default Asistencia
