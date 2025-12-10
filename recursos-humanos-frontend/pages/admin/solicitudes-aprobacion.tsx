import { NextPage } from 'next'
import { ReactNode, useContext, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../common/hooks'
import { useAuth } from '../../context/auth'
import { ColumnaType } from '../../common/types'
import { InterpreteMensajes, delay, siteName } from '../../common/utils'
import {
  Box,
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AlertDialog,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../common/components/ui'
import { imprimir } from '../../common/utils/imprimir'
import { Constantes, EstadoPermisos } from '../../config'
import { Paginacion } from '../../common/components/ui/Paginacion'
import { LayoutUser } from '../../common/components/layouts'
import { PermisoCRUDType } from '../../modules/admin/permisos/types/permisosCRUDTypes'
import { LibreriaFechas } from '../../common/lib/libreria-fechas'
import { FiltroPermiso } from '../../modules/admin/permisos/ui/FiltroPermiso'
import dayjs from 'dayjs'
import { ModalAprobarSolicitud } from '../../modules/admin/permisos/ui/ModalAprobarPermiso'
import ModalFlujoSeguimiento from '../../modules/admin/permisos/ui/FlujoSeguimiento'
import { LibreriaCadena } from '../../common/lib/libreria-cadena'
import { CustomDataTableHijos } from '@/common/components/ui/CustomDataTableHijos'
import ModalDocumentoCite from '@/modules/admin/mis-asistencias/ui/ModalDocumentoCite'
import { CeldaCite } from '@/modules/admin/mis-asistencias/ui/CeldasTablasMiAsistencia'
import { ObtenerColorFila } from '@/modules/admin/permisos/ui/ColorFila'
import ModalObservarSS from '@/modules/admin/permisos/ui/ModalObservarSS'
import { LoadingButton } from '@mui/lab'
import { DataContext } from '@/context/ui/NotificacionProvider'
import { DetalleFechaPermiso } from '@/modules/admin/permisos/ui/DetalleFechaPermiso'

interface ContenidoTablaHijo {
  contenido: Array<ReactNode>
  colorFila?: string
  contenidoHijo: Array<ContenidoTablaHijo>
}

const SolicitudesAprobacion: NextPage = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const mode = theme.palette.mode
  const [permisosData, setPermisosData] = useState<PermisoCRUDType[]>([])
  const [permiso, setPermiso] = useState<PermisoCRUDType>()
  const [tipoPermisos, setTipoPermisos] = useState<Array<any>>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [checkVerTodo, setCheckVerTodo] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const [errorData, setErrorData] = useState<any>()
  const [indexPermiso, setIndexPermiso] = useState<number | null>(null)
  const [modalDetallePermiso, setModalDetallePermiso] = useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [filtroTipoPermiso, setFiltroTipoPermiso] = useState<Array<string>>([])
  const [filtroSolicitante, setFiltroSolicitante] = useState<string>('')
  const [filtroFechaAprobado, setFiltroFechaAprobado] = useState<string>('')
  const [filtroFechaSolicitud, setFiltroFechaSolicitud] = useState<string>('')
  const [filtroCite, setFiltroCite] = useState<string>('')
  const [filtroUnidadOrganizacional, setFiltroUnidadOrganizacional] =
    useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<Array<string>>([])

  const [mostrarFiltro, setMostrarFiltro] = useState(false)
  const [tipoLista, setTipoLista] = useState<number>(0)

  const [flujoSeguimientoDetalle, setModalFlujoSeguimiento] = useState(false)
  const setPermisoSeguimiento = (permiso: PermisoCRUDType) => {
    setPermiso(permiso)
    setModalFlujoSeguimiento(true)
  }

  const cerrarFlujoSeguimiento = async () => {
    setModalFlujoSeguimiento(false)
    setPermiso(undefined)
  }
  const [cite, setCite] = useState<string>('')
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const [mostrarModalAprobar, setMostrarModalAprobar] = useState<boolean>(false)
  const [mostrarModalRechazar, setMostrarModalRechazar] =
    useState<boolean>(false)
  const [mostrarModalObservacion, setMostrarModalObservacion] =
    useState<boolean>(false)

  const [loadingAprobar, setLoadingAprobar] = useState<boolean>(false)
  const [loadingRechazar, setLoadingRechazar] = useState<boolean>(false)

  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }
  const { sesionPeticion } = useSession()
  const { estaAutenticado } = useAuth()

  const [idsSeleccionados, setIdsSeleccionados] = useState<
    Array<PermisoCRUDType>
  >([])

  const {
    procesosDerivados,
    procesoDerivadoModificado,
    actualizarNumeroProcesos,
  } = useContext(DataContext)

  let hayHijos = false
  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'solicitante', nombre: 'Datos del solicitante' },
    { campo: 'tipoPermiso', nombre: 'Permiso' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'fechaAprobacion', nombre: 'Fecha aprobación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  permisosData.map((permisoData) => {
    const cantidadSolicitudesReferencia =
      permisoData?.solicitudReferencia?.length ?? 0
    if (cantidadSolicitudesReferencia > 0 && !hayHijos && !xs) {
      hayHijos = true
      columnas.unshift({
        campo: '',
        nombre: '',
      })
    }
  })

  const armarContenidoTabla = (
    permisoData: PermisoCRUDType,
    indexPermiso: number,
    cantidadSolicitudesReferencia: number
  ) => {
    let cuerpoTabla: Array<ReactNode> = []
    if (cantidadSolicitudesReferencia === 0 && hayHijos) {
      cuerpoTabla = cuerpoTabla.concat([
        <Typography
          key={`${permisoData.id}-${indexPermiso}-despegable`}
          variant={'subtitle2'}
        />,
      ])
    }
    cuerpoTabla = cuerpoTabla.concat([
      <Typography
        key={`${permisoData.id}-${indexPermiso}-no`}
        variant={'subtitle2'}
      >
        {indexPermiso + 1}
      </Typography>,
      <Box
        key={`${permisoData.id}-${indexPermiso}-solicitante`}
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          flexDirection: 'column',
        }}
      >
        <Typography variant={'subtitle2'}>
          {LibreriaCadena.concatenarElementos(
            [
              permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona?.nombres,
              permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona
                ?.primerApellido,
              permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona
                ?.segundoApellido,
            ],
            true
          )}
        </Typography>
        <Typography variant={'subtitle2'} color={'text.secondary'}>
          {permisoData?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto &&
          permisoData?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto
            .length > 0
            ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                .asignacionPuesto[0].puesto.nombre
            : permisoData?.usuarioSolicitudSalida[0]?.usuario
                .asignacionPuestoEventual &&
              permisoData?.usuarioSolicitudSalida[0]?.usuario
                .asignacionPuestoEventual.length > 0
            ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                .asignacionPuestoEventual[0].puestoEventual.nombre
            : '-'}
        </Typography>
        <Typography variant={'subtitle2'} color={'teal'}>
          {permisoData?.usuarioSolicitudSalida[0]?.usuario?.asignacionPuesto[0]
            ?.puesto?.unidadOrganizacional?.nombre ||
            permisoData?.usuarioSolicitudSalida[0]?.usuario
              ?.asignacionPuestoEventual[0]?.puestoEventual
              ?.unidadOrganizacional?.nombre}
        </Typography>
      </Box>,
      <Box
        key={`${permisoData.id}-${indexPermiso}-Permiso`}
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        <Typography variant={'subtitle2'}>
          {`${permisoData.permiso.nombre}`}
        </Typography>
        <Typography variant={'subtitle2'} color={'text.secondary'}>
          {`${
            permisoData?.justificacion?.nombre
              ? permisoData?.justificacion?.nombre
              : '-'
          }`}
        </Typography>
        <DetalleFechaPermiso
          permisoData={permisoData}
          labelVariant="subtitle2"
        />
      </Box>,
      permisoData.cite ? (
        <CeldaCite
          key={`${permisoData.id}-${indexPermiso}-cite`}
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
      <Grid
        container
        direction="column"
        key={`${permisoData.id}-${indexPermiso}-fechaAprobacion`}
      >
        <Grid item>
          <Typography variant={'subtitle2'}>
            {`${
              permisoData?.fechaAprobacion
                ? LibreriaFechas.formatearDDMMYYYY(permisoData?.fechaAprobacion)
                : '-'
            }`}
          </Typography>
        </Grid>
      </Grid>,
      <Grid
        item
        container
        direction={'column'}
        spacing={1}
        key={`${permisoData.id}-${indexPermiso}-tipoPermiso`}
      >
        <Grid item>
          <Typography
            key={`${permisoData.id}-${indexPermiso}-estado`}
            variant={'subtitle2'}
          >
            {LibreriaCadena.reemplazarGuionBajoPorEspacio(permisoData.estado)}
          </Typography>
        </Grid>
        <Grid item>
          <Typography
            key={`${permisoData.id}-${indexPermiso}-tipoAccion`}
            variant={'subtitle2'}
            color={'text.secondary'}
          >
            {permisoData.tipoAccion}
          </Typography>
        </Grid>
      </Grid>,
      <Grid key={`${permisoData.id}-${indexPermiso}-accion`}>
        <IconoTooltip
          id={'verDetallePermiso'}
          titulo={'Ver detalle'}
          color={'primary'}
          accion={() => {
            verDetalleModal(indexPermiso)
          }}
          icono={'visibility'}
          name={'Ver detalle'}
        />
        {
          <IconoTooltip
            id={'verFlujoAprobacion'}
            name={'Ver flujo'}
            titulo={'Ver flujo'}
            color={'primary'}
            accion={() => {
              imprimir(`Ver flujo`, permisoData)
              setPermisoSeguimiento(permisoData)
            }}
            icono={'timeline'}
          />
        }
      </Grid>,
    ])
    return cuerpoTabla
  }

  const contenidoTabla: Array<ContenidoTablaHijo> = permisosData.map(
    (permisoData, indexPermiso) => {
      const cantidadSolicitudesReferencia =
        permisoData?.solicitudReferencia?.length ?? 0
      return {
        contenido: armarContenidoTabla(
          permisoData,
          indexPermiso,
          cantidadSolicitudesReferencia
        ),
        seleccionable:
          permisoData?.estado === EstadoPermisos.ACEPTADO ||
          permisoData?.estado === EstadoPermisos.ENVIADO,
        colorFila: ObtenerColorFila(permisoData.estado, mode),
        contenidoHijo: permisoData?.solicitudReferencia?.map(
          (permisoHijo, indexHijo) => {
            return {
              contenido: armarContenidoTabla(permisoHijo, indexHijo, 0),
              contenidoHijo: [],
              colorFila: ObtenerColorFila(permisoHijo.estado, mode),
              seleccionable: false,
            }
          }
        ),
      }
    }
  )

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarJustificacionToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltro}
      onChange={() => {
        setMostrarFiltro(!mostrarFiltro)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarJustificacion'}
      titulo={'Actualizar'}
      key={`accionActualizarJustificacion`}
      accion={async () => {
        await obtenerPermisosPeticion()
        actualizarNumeroProcesos()
      }}
      icono={'refresh'}
      name={'Actualizar lista de justificaciones'}
    />,
  ]

  const aprobarSolicitudesSalida = async () => {
    setLoadingAprobar(true)
    const idsFiltradas: Array<string> = []
    idsSeleccionados.forEach((permiso) => {
      if (
        [EstadoPermisos.ACEPTADO, EstadoPermisos.ENVIADO].includes(
          permiso.estado
        )
      ) {
        idsFiltradas.push(permiso.id)
      }
    })
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/aprobacion-masiva`,
        tipo: 'POST',
        body: {
          idsSolicitudSalida: idsFiltradas,
        },
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      await obtenerPermisosPeticion()
    } catch (error) {
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setMostrarModalAprobar(false)
      setLoadingAprobar(false)
      actualizarNumeroProcesos()
    }
  }

  const rechazarSolicitudesSalida = async () => {
    setLoadingRechazar(true)
    const idsFiltradas: Array<string> = []
    idsSeleccionados.forEach((permiso) => {
      if (
        [EstadoPermisos.ACEPTADO, EstadoPermisos.ENVIADO].includes(
          permiso.estado
        )
      ) {
        idsFiltradas.push(permiso.id)
      }
    })
    try {
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/rechazo-masivo`,
        tipo: 'POST',
        body: {
          idsSolicitudSalida: idsFiltradas,
        },
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      await obtenerPermisosPeticion()
    } catch (error) {
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setMostrarModalRechazar(false)
      setLoadingRechazar(false)
      actualizarNumeroProcesos()
    }
  }

  const obtenerTipoPermisoPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos`,
      })
      setTipoPermisos(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerPermisosPeticion = async (tabSeleccionado?: number) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/todos?tipoLista=${
          tabSeleccionado ?? tipoLista
        }`,
        params: {
          pagina: pagina,
          limite: limite,
          checkVerTodo: checkVerTodo,
          ...(filtroTipoPermiso.length == 0
            ? {}
            : { tipoPermiso: filtroTipoPermiso.join(',') }),
          ...(filtroSolicitante.length == 0
            ? {}
            : { solicitante: filtroSolicitante }),
          ...(dayjs(filtroFechaAprobado).isValid()
            ? {
                fechaAprobado: dayjs(filtroFechaAprobado)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(filtroCite.length == 0 ? {} : { cite: filtroCite }),
          ...(filtroUnidadOrganizacional.length == 0
            ? {}
            : { unidadOrganizacional: filtroUnidadOrganizacional }),
          ...(dayjs(filtroFechaSolicitud).isValid()
            ? {
                fechaSolicitud: dayjs(filtroFechaSolicitud)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(filtroEstado.length == 0
            ? {}
            : { filtroEstado: filtroEstado.join(',') }),
        },
      })
      setPermisosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener Justificación`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const verDetalleModal = (index: number) => {
    setIndexPermiso(index)
    setModalDetallePermiso(true)
  }

  const cerrarModalDetallePermiso = () => {
    setModalDetallePermiso(false)
  }
  const accionCorrectaModalDetallePermiso = async () => {
    await obtenerPermisosPeticion()
    actualizarNumeroProcesos()
  }
  useEffect(() => {
    imprimir(`filtro cerrado`, mostrarFiltro)
    if (!mostrarFiltro) {
      setFiltroTipoPermiso([])
      setFiltroSolicitante('')
      setFiltroFechaAprobado('')
      setFiltroCite('')
      setFiltroUnidadOrganizacional('')
      setFiltroFechaSolicitud('')
      setFiltroEstado([])
    }
  }, [mostrarFiltro])

  useEffect(() => {
    obtenerTipoPermisoPeticion().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerPermisosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroTipoPermiso),
    filtroSolicitante,
    filtroFechaAprobado,
    filtroCite,
    filtroUnidadOrganizacional,
    filtroFechaSolicitud,
    filtroEstado,
    checkVerTodo,
  ])

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  const botonesAcciones = (
    <>
      <Grid item>
        <Button
          variant={'contained'}
          sx={{ color: mode === 'light' ? 'white' : 'black' }}
          disabled={idsSeleccionados.length === 0}
          size={'small'}
          color={'warning'}
          onClick={() => {
            setMostrarModalObservacion(true)
          }}
        >
          Observar
        </Button>
      </Grid>
      <Grid item>
        <Button
          variant={'contained'}
          color={'error'}
          disabled={idsSeleccionados.length === 0}
          size={'small'}
          onClick={async () => {
            await delay(500)
            setMostrarModalRechazar(true)
          }}
        >
          Rechazar
        </Button>
      </Grid>
      <Grid item>
        <Button
          variant={'contained'}
          color={'primary'}
          disabled={idsSeleccionados.length === 0}
          size={'small'}
          onClick={async () => {
            await delay(500)
            setMostrarModalAprobar(true)
          }}
        >
          Aprobar
        </Button>
      </Grid>
    </>
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarModalAprobar}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de APROBAR las solicitudes seleccionadas?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant="outlined"
            onClick={() => setMostrarModalAprobar(false)}
            disabled={loadingAprobar}
          >
            No
          </Button>
          <LoadingButton
            variant="contained"
            onClick={aprobarSolicitudesSalida}
            loading={loadingAprobar}
          >
            Sí, aprobar
          </LoadingButton>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={mostrarModalRechazar}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de RECHAZAR las solicitudes seleccionadas?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant="outlined"
            onClick={() => setMostrarModalRechazar(false)}
            disabled={loadingRechazar}
          >
            No
          </Button>
          <LoadingButton
            variant="contained"
            onClick={rechazarSolicitudesSalida}
            loading={loadingRechazar}
          >
            Sí, rechazar
          </LoadingButton>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={mostrarModalObservacion}
        handleClose={() => setMostrarModalObservacion(false)}
        maxWidth="sm"
        title={'Confirmar acción'}
      >
        <ModalObservarSS
          solicitudes={idsSeleccionados}
          accionCorrecta={() => {
            setMostrarModalObservacion(false)
            actualizarNumeroProcesos()
            obtenerPermisosPeticion().finally()
          }}
          accionCancelar={() => setMostrarModalObservacion(false)}
        />
      </CustomDialog>
      {indexPermiso !== null && (
        <ModalAprobarSolicitud
          isOpen={modalDetallePermiso}
          title={'Detalle de la solicitud de salida'}
          permiso={permisosData[indexPermiso]}
          accionCorrecta={accionCorrectaModalDetallePermiso}
          accionCancelar={cerrarModalDetallePermiso}
          permisosData={permisosData}
          next={setIndexPermiso}
          indice={indexPermiso}
        />
      )}
      <CustomDialog
        isOpen={flujoSeguimientoDetalle}
        handleClose={cerrarFlujoSeguimiento}
        maxWidth="md"
        title={'Seguimiento de la solicitud de salida'}
      >
        {permiso && (
          <ModalFlujoSeguimiento
            idSolicitud={permiso.id}
            accionCorrecta={async () => {
              cerrarFlujoSeguimiento()
            }}
            accionCancelar={cerrarFlujoSeguimiento}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo de solicitud de salida'}
        maxWidth="md"
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
      <LayoutUser title={`Aprobación de Solicitudes de Salida - ${siteName()}`}>
        <CustomDataTableHijos
          titulo={'Aprobación de Solicitudes de Salida'}
          error={!!errorData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          columnasHijos={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          cantidad={procesosDerivados}
          cantidadModicado={procesoDerivadoModificado}
          setCheckVerTodo={(check) => {
            setCheckVerTodo(check)
            setPagina(1)
            setLimite(10)
          }}
          cambioTab={async (tabSeleccionado) => {
            setPagina(1)
            setLimite(10)
            setTipoLista(() => tabSeleccionado)
            await obtenerPermisosPeticion(tabSeleccionado)
          }}
          seleccionable={true}
          seleccionados={(indices: Array<number>) => {
            setIdsSeleccionados(indices.map((indice) => permisosData[indice]))
          }}
          botonesAccionSeleccionados={botonesAcciones}
          filtros={
            mostrarFiltro && (
              <FiltroPermiso
                filtroSolicitante={filtroSolicitante}
                tipoPermisosData={tipoPermisos}
                filtroTipoPermiso={filtroTipoPermiso}
                filtroFechaAprobado={filtroFechaAprobado}
                filtroCite={filtroCite}
                filtroUnidadOrganizacional={filtroUnidadOrganizacional}
                filtroFechaSolicitud={filtroFechaSolicitud}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroTipoPermiso(filtros.tipoPermiso)
                  setFiltroSolicitante(filtros.solicitante)
                  setFiltroCite(filtros.cite)
                  setFiltroUnidadOrganizacional(filtros.unidadOrganizacional)
                  setFiltroFechaAprobado(filtros.fechaAprobacion)
                  setFiltroFechaSolicitud(filtros.fechaSolicitud)
                  setFiltroEstado(filtros.estado)
                }}
                accionCerrar={() => {}}
              />
            )
          }
        />
      </LayoutUser>
    </>
  )
}
export default SolicitudesAprobacion
