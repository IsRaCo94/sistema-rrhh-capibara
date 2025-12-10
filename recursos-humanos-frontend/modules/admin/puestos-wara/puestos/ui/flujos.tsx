import {
  AlertDialog,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '@/common/components/ui'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import { ReactNode, useEffect, useState } from 'react'
import { FiltroFlujo } from './FiltroFlujo'
import { CasbinTypes, ColumnaType } from '@/common/types'
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { useAuth } from '@/context/auth'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { InterpreteMensajes } from '@/common/utils'
import { optionType } from '@/common/components/ui/form'
import { ModalConfiguracionFlujo } from './ModalConfiguracionFlujo'
import {
  TablaConfiguracionesFlujoType,
  UnidadesAreasType,
} from '../types/FlujoConfiguracionCRUDType'
import { CustomDataTableResponsive } from '@/common/components/ui/CustomDataTableResponsive'
import { useRouter } from 'next/router'

export interface FlujosProps {
  unidadesOrganizacionales: nodoType | null
  unidadOrganizacional?: nodoType | null
  gestion: string
}

export const Flujos = ({
  unidadesOrganizacionales,
  unidadOrganizacional,
  gestion,
}: FlujosProps) => {
  const router = useRouter()
  const [error] = useState<any>()
  const [loading, setLoading] = useState<boolean>(false)
  const { estaAutenticado, permisoUsuario } = useAuth()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [idUnidadOrganizacional, setIdUnidadOrganizacional] =
    useState<string>('')
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }
  const [pagina, setPagina] = useState<number>(1)
  const [limite, setLimite] = useState<number>(10)
  const [total, setTotal] = useState<number>(0)
  const [mostrarFiltro, setMostrarFiltro] = useState(false)
  const [filtroFlujo, setFiltroFlujo] = useState<string>('')
  const [unidadesOrg, setUnidadesOrg] = useState<UnidadesAreasType[]>([])

  const defaultOption = { key: '', value: '', label: '' }
  const [defaultUnidadOption, setDefaultUnidadOption] =
    useState<optionType>(defaultOption)

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [flujoData, setFlujoData] = useState<
    Array<TablaConfiguracionesFlujoType>
  >([])
  const [flujoEdicion, setFlujoEdicion] =
    useState<TablaConfiguracionesFlujoType>()
  const [modalConfiguracionFlujo, setModalConfiguracionFlujo] =
    useState<boolean>(false)
  const [mostrarAlertaEstadoActivo, setMostrarAlertaEstadoActivo] =
    useState<boolean>(false)

  const [eliminarFlujoPermisoEspecial, setEliminarFlujoPermisoEspecial] =
    useState<boolean>(false)
  const [mostrarAlertaEliminarFlujo, setMostrarAlertaEliminarFlujo] =
    useState<boolean>(false)
  const aceptarAlertaEliminarFlujo = (idFlujo: string) => {
    eliminiarFlujoPeticion(idFlujo)
    setMostrarAlertaEliminarFlujo(false)
    setEliminarFlujoPermisoEspecial(!eliminarFlujoPermisoEspecial)
  }
  const cancelarAlertaEliminarFlujo = () => {
    setMostrarAlertaEliminarFlujo(false)
  }
  const eliminiarFlujoPeticion = async (idFlujo: string) => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/permiso-especial/${idFlujo}`,
        tipo: 'delete',
      })
    } catch (error) {}
  }

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'tipo', nombre: 'Tipos de permisos' },
    { campo: 'area', nombre: 'Unidades organizacionales dependientes' },
    { campo: 'para', nombre: 'Para' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarAlmacenToggle'}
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
      id={'actualizarFlujo'}
      titulo={'Actualizar'}
      key={`accionActualizarAlmacen`}
      accion={async () => {
        obtenerFlujoPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de flujos'}
    />,
    permisos.create && (
      <IconoBoton
        id={'agregarConfiguracionFlujo'}
        key={'agregarConfiguracionFlujo'}
        texto={'Configurar'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        descripcion={'Agregar Configuración de Flujo'}
        accion={() => {
          agregarConfiguracionFlujoModal()
          setFlujoEdicion(undefined)
        }}
      />
    ),
  ]

  const contenidoTabla: Array<Array<ReactNode>> =
    flujoData?.map((dato, index) => [
      <Typography key={`${index + 1}-${index}-nro`} variant={'subtitle2'}>{`${
        index + 1
      }`}</Typography>,
      <Typography
        key={`${dato.id}-${index}-dependientes`}
        variant={'subtitle2'}
      >
        {dato.permisos?.map((permiso, index) => (
          <Chip
            size="small"
            sx={{ mt: 1, mr: 1 }}
            label={permiso.sigla + ' - ' + permiso.nombre}
            key={`chip-${index}`}
          />
        ))}
      </Typography>,
      <Typography
        key={`${dato.id}-${index}-areas-dependientes`}
        variant={'subtitle2'}
      >
        {dato.areas
          .filter((dependientes) => {
            return `${dependientes.id}` !== `${idUnidadOrganizacional}`
          })
          ?.map((area, index) => (
            <Chip
              size="small"
              sx={{ mt: 1 }}
              label={area.sigla + ' - ' + area.nombre}
              key={`chip-${index}`}
            />
          ))}
      </Typography>,
      <Typography key={`${dato.id}-${index}-permisos`} variant={'subtitle2'}>
        {`${dato.rol.replace('_', ' ')}`}
      </Typography>,
      <Grid key={`${dato.id}-${index}-estado`}>
        {permisos.update && (
          <IconoTooltip
            id={`editarFlujo-${dato.id}`}
            titulo={dato.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
            color={dato.estado == 'ACTIVO' ? 'success' : 'error'}
            accion={async () => {
              setFlujoEdicion(dato)
              setMostrarAlertaEstadoActivo(true)
            }}
            desactivado={false}
            icono={dato.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
            name={dato.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
          />
        )}
      </Grid>,
      <Grid key={`${dato.id}-${index}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={'editarConfiguracionFlujo'}
            titulo={'Editar'}
            name={'Editar Configuración de Flujo'}
            color={'primary'}
            accion={() => {
              editarFlujoModal(dato)
            }}
            icono={'edit'}
          />
        )}
        {permisos.delete && (
          <>
            <IconoTooltip
              id={'eliminarConfiguracionFlujo'}
              titulo={'Eliminar'}
              name={'Eliminar Configuración de Flujo'}
              color={'error'}
              accion={() => {
                setMostrarAlertaEliminarFlujo(true)
              }}
              icono={'delete'}
            />
            <AlertDialog
              isOpen={mostrarAlertaEliminarFlujo}
              titulo={'Confirmar acción'}
              texto={`¿Esta seguro de eliminar la configuración del flujo seleccionado?`}
            >
              <Grid
                width={'100%'}
                display={'flex'}
                justifyContent={'space-between'}
              >
                <Button
                  variant={'outlined'}
                  onClick={cancelarAlertaEliminarFlujo}
                >
                  Cancelar
                </Button>
                <Button
                  variant={'contained'}
                  onClick={() => aceptarAlertaEliminarFlujo(dato.id)}
                  color="error"
                >
                  Si, eliminar
                </Button>
              </Grid>
            </AlertDialog>
          </>
        )}
      </Grid>,
    ]) ?? []

  const agregarConfiguracionFlujoModal = () => {
    setFlujoEdicion(undefined)
    setModalConfiguracionFlujo(true)
  }
  const cerrarModalConfiguracionFlujo = () => {
    setFlujoEdicion(undefined)
    setModalConfiguracionFlujo(false)
  }

  const aceptarAlertaEstadoActivo = async () => {
    setMostrarAlertaEstadoActivo(false)
    if (flujoEdicion) {
      await guardarConfiguracionFlujo(flujoEdicion)
    }
    setFlujoEdicion(undefined)
  }

  const cancelarAlertaEstadoActivo = () => {
    setMostrarAlertaEstadoActivo(false)
    setFlujoEdicion(undefined)
  }

  const editarFlujoModal = async (datos: TablaConfiguracionesFlujoType) => {
    setFlujoEdicion(datos)
    setModalConfiguracionFlujo(true)
  }

  const obtenerFlujoPeticion = async () => {
    try {
      setLoading(true)
      if (!idUnidadOrganizacional) return
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permiso-especial`,
        params: {
          id: idUnidadOrganizacional,
          pagina: pagina,
          limite: limite,
          ...(filtroFlujo.length == 0 ? {} : { filtro: filtroFlujo }),
        },
      })
      setTotal(respuesta.datos?.total)
      setFlujoData(respuesta.datos?.filas)
    } catch (e) {
      imprimir(`Error al obtener las configuraciones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const guardarConfiguracionFlujo = async (
    data: TablaConfiguracionesFlujoType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permiso-especial`,
        tipo: !!flujoEdicion?.id ? 'put' : 'post',
        body: {
          ...data,
          areas: data.areas.map((area) => area.id),
          permisos: data.permisos.map((permiso) => permiso.idPermiso),
          estado: data.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO',
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      obtenerFlujoPeticion()
    } catch (e) {
      imprimir(`Error al obtener Almacenes`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerUnidadesAreas = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/${gestion}/unidades-areas`,
      })
      setUnidadesOrg(respuesta?.datos)
    } catch (e) {
      imprimir(`Error al obtener Almacenes`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (!mostrarFiltro) {
      setFiltroFlujo('')
    }
  }, [mostrarFiltro])

  useEffect(() => {
    if (unidadesOrganizacionales) {
      obtenerUnidadesAreas().finally(() => {})
    }
    if (unidadOrganizacional && unidadOrganizacional.id) {
      setIdUnidadOrganizacional(unidadOrganizacional?.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, unidadOrganizacional])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerFlujoPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    filtroFlujo,
    idUnidadOrganizacional,
    eliminarFlujoPermisoEspecial,
  ])

  useEffect(() => {
    if (unidadOrganizacional) {
      const current = unidadesOrg.find(
        (unidad) => `${unidad.id}` === unidadOrganizacional.id
      )
      if (current) {
        setDefaultUnidadOption({
          key: `${current.id}`,
          value: `${current.id}`,
          label: `${current.nombre}`,
        })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, unidadOrganizacional, unidadesOrg])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoActivo}
        titulo={'Confirmar acción'}
        texto={
          flujoEdicion?.estado == 'ACTIVO'
            ? '¿Esta seguro de inactivar la configuración del flujo seleccionado?'
            : '¿Esta seguro de activar la configuración del flujo seleccionado?'
        }
      >
        <Grid width={'100%'} display={'flex'} justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={cancelarAlertaEstadoActivo}>
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={aceptarAlertaEstadoActivo}>
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalConfiguracionFlujo}
        handleClose={cerrarModalConfiguracionFlujo}
        title={
          (flujoEdicion?.id ? 'Editar' : 'Registrar') +
          ' configuración de flujo'
        }
        disableBackdropClick
        disableEscapeKeyDown
        maxWidth="md"
      >
        <ModalConfiguracionFlujo
          unidadOrganizacional={unidadOrganizacional}
          unidadesOrganizacionales={unidadesOrg}
          idUnidadOrganizacional={idUnidadOrganizacional}
          flujoEdicion={flujoEdicion}
          accionCorrecta={() => {
            cerrarModalConfiguracionFlujo()
            obtenerFlujoPeticion()
          }}
          accionCancelar={cerrarModalConfiguracionFlujo}
        />
      </CustomDialog>
      <Grid item xs={12} sm={12} md={12}>
        <Box sx={{ width: '100%' }}>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="subtitle2">
              Las configuraciones especiales realizadas en este apartado
              afectarán en el flujo de solicitudes de las unidades
              organizacionales (nodos hijos) dependientes.
            </Typography>
          </Alert>
        </Box>
        <Typography variant="subtitle2" color={'text.secondary'}>
          Unidad Organizacional
        </Typography>
        <Typography variant="subtitle2">{`${defaultUnidadOption.label} `}</Typography>
      </Grid>
      <Box height={'15px'} />
      <CustomDataTableResponsive
        titulo={''}
        error={!!error}
        cargando={loading}
        acciones={acciones}
        columnas={columnas}
        contenidoTabla={contenidoTabla}
        paginacion={
          <Paginacion
            pagina={pagina}
            limite={limite}
            total={total}
            cambioPagina={setPagina}
            cambioLimite={setLimite}
          />
        }
        soloCards={true}
        filtros={
          mostrarFiltro && (
            <FiltroFlujo
              filtroFlujo={filtroFlujo}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroFlujo(filtros.flujo)
              }}
              accionCerrar={() => {}}
            />
          )
        }
      />
    </>
  )
}
