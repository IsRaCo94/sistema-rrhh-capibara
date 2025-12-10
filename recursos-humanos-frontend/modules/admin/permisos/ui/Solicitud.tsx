import {
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import dayjs from 'dayjs'
import { useRouter } from 'next/router'
import { ReactNode, useContext, useEffect, useState } from 'react'
import {
  AlertDialog,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../../common/components/ui'
import { Paginacion } from '../../../../common/components/ui/Paginacion'
import { useAlerts, useSession } from '../../../../common/hooks'
import { CasbinTypes, ColumnaType } from '../../../../common/types'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  Constantes,
  EstadoPermisos,
  Estados,
  TipoAccionSolicitudSalida,
} from '../../../../config'
import { useAuth } from '../../../../context/auth'
import {
  FlujoAprobacionType,
  PermisoCRUDType,
} from '../types/permisosCRUDTypes'
import { FiltroPermisoUsuario } from './FiltroPermisoUsuario'
import { ModalPermiso } from './ModalPermiso'
import { ModalDetallePermiso } from './DetallePermiso'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { IconoBoton } from '../../../../common/components/ui/botones/IconoBoton'
import { TipoPermisoCRUDType } from '../types/tipoPermisoCRUDType'
import ModalFlujoSeguimiento from './FlujoSeguimiento'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { ModalAnulacionPermiso } from './ModalAnulacionPermiso'
import { CustomDataTableHijos } from '@/common/components/ui/CustomDataTableHijos'

interface ContenidoTablaHijo {
  contenido: Array<ReactNode>
  contenidoHijo: Array<ContenidoTablaHijo>
}
import { Horarios } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { CeldaCite } from '../../mis-asistencias/ui/CeldasTablasMiAsistencia'
import ModalDocumentoCite from '../../mis-asistencias/ui/ModalDocumentoCite'
import { ObtenerColorFila } from './ColorFila'
import { DataContext } from '@/context/ui/NotificacionProvider'
import { DetalleFechaPermiso } from './DetalleFechaPermiso'
import { RolEnum } from '../../puestos-wara/puestos/types/PermisosType'

export const Solicitud = () => {
  const EstadosInicialesArray = [
    EstadoPermisos.REGISTRADO,
    EstadoPermisos.ENVIADO,
    EstadoPermisos.ACEPTADO,
    EstadoPermisos.APROBADO,
    EstadoPermisos.CUMPLE,
    EstadoPermisos.RECHAZADO,
    EstadoPermisos.NO_CUMPLE,
    EstadoPermisos.OBSERVADO,
    EstadoPermisos.ANULADO,
    EstadoPermisos.MODIFICADO,
  ]
  const router = useRouter()
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const mode = theme.palette.mode
  const estadoAnulablesModificables = [EstadoPermisos.CUMPLE]
  const estadoEditables = [EstadoPermisos.REGISTRADO, EstadoPermisos.OBSERVADO]
  const estadoEditablesAnulacion = [
    EstadoPermisos.OBSERVADO,
    EstadoPermisos.REGISTRADO,
  ]
  const estadoPermitido = [EstadoPermisos.REGISTRADO, EstadoPermisos.OBSERVADO]

  const [permisosData, setPermisosData] = useState<PermisoCRUDType[]>([])
  const [modalPermiso, setModalPermiso] = useState(false)
  const [tipoPermisos, setTipoPermisos] = useState<Array<TipoPermisoCRUDType>>(
    []
  )
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()
  const [errorPermisoData, setErrorPermisoData] = useState<any>()
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [filtroTipoPermiso, setFiltroTipoPermiso] = useState<Array<string>>([])
  const [filtroFechaAprobacion, setFiltroFechaAprobacion] = useState<string>('')
  const [filtroCite, setFiltroCite] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<Array<string>>([])
  const [filtroFechaSolicitud, setFiltroFechaSolicitud] = useState<string>('')
  const [mostrarFiltroPermiso, setMostrarFiltroPermiso] = useState(false)
  const [mensajeFlujo, setMensajeFlujo] = useState<string>('')
  const [tipoLista, setTipoLista] = useState<number>(0)

  let hayHijos = false
  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'tipo', nombre: 'Permiso' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'fechaAprobacion', nombre: 'Fecha aprobación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  permisosData.map((permisoData) => {
    const cantidadSolicitudesReferencia =
      permisoData?.solicitudReferencia?.length
    if (
      tipoLista === 1 &&
      cantidadSolicitudesReferencia > 0 &&
      !hayHijos &&
      !xs
    ) {
      hayHijos = true
      columnas.unshift({
        campo: '',
        nombre: '',
      })
    }
  })

  const [permisoEdicion, setPermisoEdicion] = useState<
    PermisoCRUDType | undefined
  >()
  const [smodalVerDetalle, setModalVerDetalle] = useState(false)
  const [verModalAnulacion, setVerModalAnulacion] = useState(false)
  const [verModalModificacion, setVerModalModificacion] = useState(false)

  const setPermisoDetalle = (permiso: PermisoCRUDType) => {
    setPermisoEdicion(permiso)
    setModalVerDetalle(true)
  }

  const setPermisoAnular = (permiso: PermisoCRUDType) => {
    setPermisoEdicion(permiso)
    setVerModalAnulacion(true)
  }

  const { procesoObservado, procesoAnulado, actualizarNumeroProcesos } =
    useContext(DataContext)

  const [flujoSeguimientoDetalle, setModalFlujoSeguimiento] = useState(false)
  const setPermisoSeguimiento = (permiso: PermisoCRUDType) => {
    setPermisoEdicion(permiso)
    setModalFlujoSeguimiento(true)
  }

  const cerrarFlujoSeguimiento = async () => {
    setModalFlujoSeguimiento(false)
    await delay(500)
    setPermisoEdicion(undefined)
  }

  const cerrarModalPermisoDetalle = async () => {
    setModalVerDetalle(false)
    await delay(500)
    setPermisoEdicion(undefined)
  }

  const cerrarModalAnulacion = async () => {
    setVerModalAnulacion(false)
    await delay(500)
    setPermisoEdicion(undefined)
  }

  const cerrarModalModificacion = async () => {
    setVerModalModificacion(false)
    await delay(500)
    setPermisoEdicion(undefined)
  }

  const [flujoAprobacion, setFlujoAprobacion] = useState<FlujoAprobacionType>()

  const obtenerFlujoAprobacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar-para-permisos`,
      })
      setFlujoAprobacion(respuesta.datos)
    } catch (error) {
      imprimir(`Error al obtener usuarios`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      setMensajeFlujo(`${InterpreteMensajes(error)}`)
    }
  }

  const esAnulablesModificables = (
    permisoData: PermisoCRUDType,
    cantidadSolicitudesReferencia: number,
    esHijo: boolean
  ) => {
    return (
      estadoAnulablesModificables.includes(permisoData?.estado) &&
      cantidadSolicitudesReferencia === 0 &&
      !esHijo
    )
  }
  const [esDirectorAi, setEsDirectorAi] = useState(false)
  useEffect(() => {
    if (flujoAprobacion?.de?.usuario?.usuarioRol) {
      const roles = flujoAprobacion.de.usuario.usuarioRol
      const nombresRoles = roles
        .filter((r: any) => r.estado === Estados.ACTIVO)
        .map((r: any) => r.rol.rol)

      const resultado =
        nombresRoles.includes(RolEnum.RecursosHumanos) &&
        nombresRoles.includes(RolEnum.Director)

      setEsDirectorAi(resultado)
    }
  }, [flujoAprobacion])
  const [cite, setCite] = useState<string>('')
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }

  const armarContenidoTabla = (
    permisoData: PermisoCRUDType,
    indexPermiso: number,
    cantidadSolicitudesReferencia: number,
    esHijo: boolean
  ) => {
    let cuerpoTabla: Array<ReactNode> = []
    if (tipoLista === 1 && cantidadSolicitudesReferencia === 0 && hayHijos) {
      cuerpoTabla = cuerpoTabla.concat([
        <Typography
          key={`${permisoData.id}-${indexPermiso}-despegable`}
          variant={'subtitle2'}
        />,
      ])
    }

    cuerpoTabla = cuerpoTabla.concat([
      <Typography
        key={`${permisoData?.id}-${indexPermiso}-no`}
        variant={'subtitle2'}
      >
        {indexPermiso + 1}
      </Typography>,
      <Grid
        item
        container
        direction={'column'}
        spacing={1}
        key={`${permisoData?.id}-${indexPermiso}-tipoPermiso`}
      >
        <Typography
          key={`${permisoData?.id}-${indexPermiso}-tipoPermisos`}
          variant={'subtitle2'}
        >
          {`${permisoData?.permiso?.nombre}`}
        </Typography>
        <Typography
          key={`${permisoData?.id}-${indexPermiso}-tipoJustificacion`}
          variant={'subtitle2'}
          color={'text.secondary'}
        >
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
      </Grid>,
      permisoData.cite ? (
        <CeldaCite
          key={`${permisoData?.id}-${indexPermiso}-cite`}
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
        item
        container
        direction={'column'}
        spacing={1}
        key={`${permisoData?.id}-${indexPermiso}-fechaSolicitud`}
      >
        <Grid item>
          <Typography
            key={`${permisoData?.id}-${indexPermiso}-fechaAprobacion`}
            variant={'subtitle2'}
          >
            {`${
              permisoData?.fechaAprobacion
                ? LibreriaFechas.formatearDDMMYYYY(permisoData?.fechaAprobacion)
                : '-'
            }`}
          </Typography>
        </Grid>
      </Grid>,
    ])
    cuerpoTabla = cuerpoTabla.concat([
      <Grid
        item
        container
        direction={'column'}
        spacing={1}
        key={`${permisoData?.id}-${indexPermiso}-tipoPermiso`}
      >
        <Grid item>
          <Typography
            key={`${permisoData?.id}-${indexPermiso}-estado`}
            variant={'subtitle2'}
          >
            {LibreriaCadena.reemplazarGuionBajoPorEspacio(
              permisoData?.estado ?? ''
            )}
          </Typography>
        </Grid>
        <Grid item>
          <Typography
            key={`${permisoData?.id}-${indexPermiso}-tipoAccion`}
            variant={'subtitle2'}
            color={'GrayText'}
          >
            {permisoData?.tipoAccion}
          </Typography>
        </Grid>
      </Grid>,
      <Grid key={`${permisoData?.id}-${indexPermiso}-accion`}>
        <IconoTooltip
          id={'verDetallePermiso'}
          titulo={'Ver detalle'}
          color={'primary'}
          accion={() => {
            imprimir(`Ver`, permisoData)
            setPermisoDetalle(permisoData)
          }}
          icono={'visibility'}
          name={'Permisos'}
        />
        {permisos.update && (
          <IconoTooltip
            id={'seguimiento'}
            name={'seguimiento'}
            titulo={'Ver seguimiento'}
            color={'primary'}
            accion={() => {
              imprimir(`Seguimiento`, permisoData)
              setPermisoSeguimiento(permisoData)
            }}
            icono={'timeline'}
          />
        )}
        {permisos.update &&
          estadoEditables.includes(permisoData?.estado) &&
          permisoData.tipoAccion !== TipoAccionSolicitudSalida.ANULACION && (
            <IconoTooltip
              id={'editarSolicitudOmision'}
              name={'Editar'}
              titulo={'Editar'}
              color={'primary'}
              accion={() => {
                imprimir(`Editaremos`, permisoData)
                router.push({
                  pathname: `/admin/permisos/editar/${permisoData.id}`,
                })
              }}
              icono={'edit'}
            />
          )}
        {permisos.update &&
          esAnulablesModificables(
            permisoData,
            cantidadSolicitudesReferencia,
            esHijo
          ) && (
            <IconoTooltip
              id={'modificarSolicitud'}
              titulo={'Modificar'}
              color={'primary'}
              accion={() => {
                router.push({
                  pathname: `/admin/permisos/modificar/${permisoData.id}`,
                })
              }}
              icono={'draw'}
              name={'Modificar'}
            />
          )}
        {permisos.update &&
          estadoEditablesAnulacion.includes(permisoData?.estado) &&
          permisoData.tipoAccion === TipoAccionSolicitudSalida.ANULACION && (
            <IconoTooltip
              id={'anularSolicitud'}
              titulo={'Editar anulación'}
              color={'primary'}
              accion={() => {
                setPermisoAnular(permisoData)
              }}
              icono={'edit'}
              name={'Editar solicitud de anulación'}
            />
          )}
        {permisos.delete && estadoPermitido.includes(permisoData?.estado) && (
          <IconoTooltip
            id={'eliminarSolicitud'}
            titulo={'Borrar'}
            color={'error'}
            accion={() => {
              imprimir(`Eliminaremos`, permisoData)
              eliminarModal(permisoData)
            }}
            icono={'delete'}
            name={'Eliminar solicitud'}
          />
        )}
        {permisos.update &&
          esAnulablesModificables(
            permisoData,
            cantidadSolicitudesReferencia,
            esHijo
          ) && (
            <IconoTooltip
              id={'anularSolicitud'}
              titulo={'Anular'}
              color={'error'}
              accion={() => {
                imprimir(`Anularemos`, permisoData)
                setPermisoAnular(permisoData)
              }}
              icono={'cancel'}
              name={'Anular solicitud'}
            />
          )}
      </Grid>,
    ])
    return cuerpoTabla
  }

  const contenidoTabla: Array<ContenidoTablaHijo> = permisosData.map(
    (permisoData, indexPermiso) => {
      const cantidadSolicitudesReferencia =
        permisoData?.solicitudReferencia?.length
      return {
        contenido: armarContenidoTabla(
          permisoData,
          indexPermiso,
          cantidadSolicitudesReferencia,
          false
        ),
        colorFila: ObtenerColorFila(permisoData.estado, mode),
        contenidoHijo: permisoData?.solicitudReferencia?.map(
          (permisoHijo, indexHijo) => {
            const esHijo = true
            return {
              contenido: armarContenidoTabla(permisoHijo, indexHijo, 0, esHijo),
              contenidoHijo: [],
              colorFila: ObtenerColorFila(permisoHijo.estado, mode),
            }
          }
        ),
      }
    }
  )

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarPermisoToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltroPermiso}
      onChange={() => {
        setMostrarFiltroPermiso(!mostrarFiltroPermiso)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarPermiso'}
      titulo={'Actualizar'}
      key={`accionActualizarPermiso`}
      accion={async () => {
        await obtenerPermisoPeticion()
        await obtenerFlujoAprobacion()
        actualizarNumeroProcesos()
      }}
      icono={'refresh'}
      name={'Actualizar lista de permisos'}
    />,
    <IconoBoton
      key={`agregarPermiso`}
      id={'agregarPermiso'}
      texto={'Nueva Solicitud'}
      descripcion={'Agregar permiso'}
      accion={() => {
        router.push({
          pathname: '/admin/permisos/nuevo',
        })
      }}
      variante={xs ? 'icono' : 'boton'}
      icono={'add_circle_outline'}
    />,
  ]

  const cerrarModalPermiso = async () => {
    setModalPermiso(false)
    await delay(500)
    setPermisoEdicion(undefined)
  }

  const [horarioUsuario, setHorarioUsuario] = useState<Horarios>()
  useEffect(() => {
    obtenerHorarioPorUsuario().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])
  const obtenerHorarioPorUsuario = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/usuario/detalle`,
      })
      setHorarioUsuario(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener horario por usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoPermisoPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/solicitud`,
      })
      setTipoPermisos(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }

  const obtenerPermisoPeticion = async (tabSeleccionado?: number) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos?tipoLista=${
          tabSeleccionado ?? tipoLista
        }`,
        params: {
          pagina: pagina,
          limite: limite,
          estado: EstadosInicialesArray.join(','),
          ...(filtroTipoPermiso.length == 0
            ? {}
            : { tipoPermiso: filtroTipoPermiso.join(',') }),
          ...(dayjs(filtroFechaAprobacion).isValid()
            ? {
                fechaAprobado: dayjs(filtroFechaAprobacion)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(filtroCite && filtroCite.trimEnd() != ''
            ? { cite: filtroCite }
            : {}),
          ...(filtroEstado.length == 0
            ? {}
            : { filtroEstado: filtroEstado.join(',') }),
          ...(dayjs(filtroFechaSolicitud).isValid()
            ? {
                fechaSolicitud: dayjs(filtroFechaSolicitud)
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

  const [mostrarAlertaEliminar, setMostrarAlertaEliminar] = useState(false)
  const eliminarModal = (permiso: PermisoCRUDType) => {
    setPermisoEdicion(permiso)
    setMostrarAlertaEliminar(true)
  }

  const cancelarAlertaEliminar = () => {
    setMostrarAlertaEliminar(false)
    setPermisoEdicion(undefined)
  }

  const aceptarAlertaEliminar = async () => {
    await eliminarSolicitudSalida()
    setMostrarAlertaEliminar(false)
  }

  const eliminarSolicitudSalida = async () => {
    if (!permisoEdicion) return
    const { id: idPermiso } = permisoEdicion
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${idPermiso}`,
        tipo: 'delete',
      })
      Alerta({
        mensaje: respuesta.mensaje,
        variant: 'success',
      })
      obtenerPermisoPeticion().finally(() => {})
      setMostrarAlertaEliminar(false)
    } catch (error) {
      imprimir(`Error al eliminar la solicitud de salida.`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setPermisoEdicion(undefined)
      actualizarNumeroProcesos()
    }
  }

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos()
      .then(() => {
        obtenerTipoPermisoPeticion()
          .catch(() => {})
          .finally(() => {})
        obtenerFlujoAprobacion()
          .catch(() => {})
          .finally(() => {})
      })
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerPermisoPeticion()
        .catch(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroTipoPermiso),
    pagina,
    limite,
    filtroFechaAprobacion,
    filtroCite,
    filtroEstado,
    filtroFechaSolicitud,
  ])
  useEffect(() => {
    actualizarNumeroProcesos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  return (
    <>
      <CustomDialog
        isOpen={modalPermiso}
        handleClose={cerrarModalPermiso}
        maxWidth="md"
        title={(permisoEdicion ? 'Editar' : 'Nueva') + ' Solicitud de Salida'}
        disableBackdropClick
      >
        <ModalPermiso
          esModificacion={false}
          permiso={permisoEdicion}
          flujoAprobacion={flujoAprobacion}
          mensajeFlujo={mensajeFlujo}
          tipoPermisos={tipoPermisos}
          horarioUsuario={horarioUsuario}
          accionCorrecta={async () => {
            await cerrarModalPermiso()
            await obtenerPermisoPeticion()
            actualizarNumeroProcesos()
          }}
          accionCancelar={cerrarModalPermiso}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={verModalModificacion}
        handleClose={cerrarModalModificacion}
        maxWidth="md"
        title={
          (permisoEdicion ? 'Editar' : 'Modificar') + ' Solicitud de Salida'
        }
      >
        <ModalPermiso
          esModificacion={true}
          permiso={permisoEdicion}
          flujoAprobacion={flujoAprobacion}
          mensajeFlujo={mensajeFlujo}
          tipoPermisos={tipoPermisos}
          horarioUsuario={horarioUsuario}
          accionCorrecta={async () => {
            await cerrarModalModificacion()
            await obtenerPermisoPeticion()
            actualizarNumeroProcesos()
          }}
          accionCancelar={cerrarModalModificacion}
        />
      </CustomDialog>
      <AlertDialog
        isOpen={mostrarAlertaEliminar}
        titulo={'Confirmar borrado'}
        texto={`¿Está seguro de borrar la solicitud de salida con fecha de creación ${
          permisoEdicion?.fechaInicio
            ? LibreriaFechas.formatearDDMMYYYY(permisoEdicion.fechaInicio)
            : ''
        }?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant="outlined" onClick={cancelarAlertaEliminar}>
            No
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={aceptarAlertaEliminar}
          >
            Sí, borrar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={smodalVerDetalle}
        handleClose={cerrarModalPermisoDetalle}
        maxWidth="md"
        title={'Detalle de la Solicitud de Salida'}
      >
        {permisoEdicion && (
          <ModalDetallePermiso
            permiso={permisoEdicion}
            accionCorrecta={() => {
              cerrarModalPermisoDetalle()
            }}
            accionCancelar={cerrarModalPermisoDetalle}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={verModalAnulacion}
        handleClose={cerrarModalAnulacion}
        maxWidth="md"
        title={'Anular Solicitud de Salida'}
      >
        {permisoEdicion && flujoAprobacion && (
          <ModalAnulacionPermiso
            flujoAprobacion={flujoAprobacion}
            permiso={permisoEdicion}
            accionCorrecta={async () => {
              await obtenerPermisoPeticion()
              cerrarModalAnulacion()
            }}
            accionCancelar={cerrarModalAnulacion}
            esDirectorAi={esDirectorAi}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={flujoSeguimientoDetalle}
        handleClose={cerrarFlujoSeguimiento}
        maxWidth="md"
        title={'Seguimiento de la solicitud de salida'}
      >
        {permisoEdicion && (
          <ModalFlujoSeguimiento
            idSolicitud={permisoEdicion.id}
            accionCorrecta={async () => {
              cerrarFlujoSeguimiento()
            }}
            accionCancelar={cerrarFlujoSeguimiento}
            esDirectorAi={esDirectorAi}
          />
        )}
      </CustomDialog>
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo Solicitud de Salida'}
        maxWidth={'lg'}
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
      <CustomDataTableHijos
        titulo="Solicitudes de Salida"
        error={!!errorPermisoData}
        cargando={loading}
        acciones={acciones}
        columnas={columnas}
        columnasHijos={columnas}
        contenidoTabla={contenidoTabla}
        cantidad={procesoObservado}
        cantidadModicado={procesoAnulado}
        cambioTab={async (tabSeleccionado) => {
          setPagina(1)
          setLimite(10)
          setTipoLista(() => tabSeleccionado)
          await obtenerPermisoPeticion(tabSeleccionado)
        }}
        filtros={
          mostrarFiltroPermiso && (
            <FiltroPermisoUsuario
              bandeja={'SOLICITADO'}
              tipoPermisosData={tipoPermisos}
              filtroTipoPermiso={filtroTipoPermiso}
              filtroFechaAprobacion={filtroFechaAprobacion}
              filtroCite={filtroCite}
              filtroEstado={filtroEstado}
              filtroFechaSolicitud={filtroFechaSolicitud}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroTipoPermiso(filtros.tipoPermiso)
                setFiltroFechaAprobacion(filtros.fechaAprobacion)
                setFiltroCite(filtros.cite)
                setFiltroEstado(filtros.estado)
                setFiltroFechaSolicitud(filtros.fechaSolicitud)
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
      />
    </>
  )
}
