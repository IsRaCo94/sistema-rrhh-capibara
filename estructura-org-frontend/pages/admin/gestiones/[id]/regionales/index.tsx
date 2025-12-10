import Typography from '@mui/material/Typography'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/common/hooks'
import { useAuth } from '@/context/auth'
import {
  Box,
  Button,
  Grid,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { delay, InterpreteMensajes, siteName } from '@/common/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/common/utils/imprimir'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { ordenFiltrado } from '@/common/utils/orden'
import { Paginacion } from '@/common/components/ui/datatable/Paginacion'
import { AlertDialog } from '@/common/components/ui/modales/AlertDialog'
import { CustomDialog } from '@/common/components/ui/modales/CustomDialog'
import { CustomDataTable } from '@/common/components/ui/datatable/CustomDataTable'
import { FiltroRegionales } from '@/modules/admin/regionales/ui/FiltroRegionales'
import { VistaModalRegional } from '@/modules/admin/regionales/ui/ModalRegionales'
import { NextPage } from 'next'
import { IconoTooltip } from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { BotonOrdenar } from '@/common/components/ui/botones/BotonOrdenar'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { RegionalCRUDType } from '@/modules/admin/regionales/regionalesCRUDTypes'
import { LayoutUser } from '@/common/components/layouts'
import { usePathname } from 'next/navigation'
import { useRouter } from 'next/router'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui'

interface ReglasCasbin {
  read: boolean
  create: boolean
  update: boolean
  delete: boolean
}

const Regionales: NextPage = () => {
  // Data Regionales
  const [regionalesData, setRegionalesData] = useState<RegionalCRUDType[]>([])

  // Flag que indica que hay un proceso cargando visualmente
  const [loading, setLoading] = useState<boolean>(true)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  /// Indicador de error en una petición
  const [errorRegionalesData, setErrorRegionalesData] = useState<any>()

  /// Indicador para mostrar una ventana modal de usuario
  const [modalRegional, setModalRegional] = useState(false)

  /// Indicador para mostrar una vista de alerta de cambio de estado
  const [mostrarAlertaEstadoRegional, setMostrarAlertaEstadoRegional] =
    useState(false)

  const [regionalEdicion, setRegionalEdicion] = useState<
    RegionalCRUDType | undefined | null
  >()

  //Id de ruta
  const router = useRouter()
  const { id } = router.query
  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroRegional, setFiltroRegional] = useState<string>('')
  const [filtroSigla, setFiltroSigla] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroRegionales, setMostrarFiltroRegionales] = useState(false)

  // Permisos para acciones
  const [permisos, setPermisos] = useState<ReglasCasbin>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const pathname = usePathname()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  /// Método que muestra alerta de cambio de estado

  const editarEstadoRegionalModal = (regional: RegionalCRUDType) => {
    setRegionalEdicion(regional) // para mostrar datos de modal en la alerta
    setMostrarAlertaEstadoRegional(true) // para mostrar alerta de parametro
  }

  const cancelarAlertaEstadoRegional = async () => {
    setMostrarAlertaEstadoRegional(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setRegionalEdicion(null)
  }

  /// Método que oculta la alerta de cambio de estado y procede
  const aceptarAlertaEstadoRegional = async () => {
    setMostrarAlertaEstadoRegional(false)
    if (regionalEdicion) {
      await cambiarEstadoRegionalPeticion(regionalEdicion)
    }
    setRegionalEdicion(null)
  }

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoRegionalPeticion = async (regional: RegionalCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/gestiones/${id}/regionales/${regional.id}/cambiar-estado`,
        method: 'patch',
      })
      imprimir(`respuesta estado regional: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerRegionalesPeticion()
    } catch (e) {
      imprimir(`Error estado regional`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  /// Criterios de orden
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    { campo: 'sigla', nombre: 'Sigla', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const renderSigla = (row: RegionalCRUDType) => {
    const colorFondoSigla =
      row.estado === 'INACTIVO'
        ? theme.palette.background.default
        : row.color
          ? row.color
          : theme.palette.primary.main
    const colorBordeSigla =
      row.estado === 'INACTIVO'
        ? theme.palette.divider
        : row.color
          ? row.color
          : theme.palette.primary.main
    const colorTextoSigla =
      row.estado === 'INACTIVO'
        ? theme.palette.text.disabled
        : theme.palette.getContrastText(colorFondoSigla)
    return (
      <Box
        p={1}
        sx={{
          backgroundColor: colorFondoSigla,
          color: colorTextoSigla,
          width: '100px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          borderRadius: 1,
          border: `solid ${colorBordeSigla} 1px`,
        }}
        display={'flex'}
        justifyContent={'center'}
        alignItems={'center'}
      >
        {row.sigla}
      </Box>
    )
  }

  const contenidoTabla: Array<Array<ReactNode>> = regionalesData.map(
    (regionalData, indexRegional) => [
      <Typography
        key={`${regionalData.id}-${indexRegional}-nombre`}
        variant={'subtitle2'}
      >
        {`${regionalData.nombre}`}
      </Typography>,
      // eslint-disable-next-line react/jsx-key
      renderSigla(regionalData),
      <>
        {permisos.update && (
          <IconoTooltip
            id={`cambiarEstadoRegional-${regionalData.id}`}
            titulo={regionalData.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
            color={regionalData.estado == 'ACTIVO' ? 'success' : 'error'}
            accion={() => {
              editarEstadoRegionalModal(regionalData)
            }}
            desactivado={regionalData.estado == 'PENDIENTE'}
            icono={regionalData.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
            name={
              regionalData.estado == 'ACTIVO'
                ? 'Inactivar Regional'
                : 'Activar Regional'
            }
          />
        )}
      </>,

      <Grid key={`${regionalData.id}-${indexRegional}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`editarRegionales-${regionalData.id}`}
            name={'Regionales'}
            titulo={'Editar'}
            color={'secondary'}
            accion={() => {
              imprimir(`Editaremos`, regionalData)
              editarRegionalModal(regionalData)
            }}
            icono={'edit'}
          />
        )}
      </Grid>,
    ]
  )
  /// Acciones para data table
  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarRegionales'}
        key={'accionFiltrarRegionales'}
        seleccionado={mostrarFiltroRegionales}
        cambiar={setMostrarFiltroRegionales}
      />
    ),
    xs && (
      <BotonOrdenar
        id={'ordenarRegionales'}
        key={`ordenarRegionales`}
        label={'Ordenar Regionales'}
        criterios={ordenCriterios}
        cambioCriterios={setOrdenCriterios}
      />
    ),
    permisos.update && (
      <IconoTooltip
        id={'actualizarRegionales'}
        titulo={'Actualizar'}
        key={`actualizarRegionales`}
        accion={async () => {
          await obtenerRegionalesPeticion()
        }}
        icono={'refresh'}
        name={'Actualizar lista de regionales'}
      />
    ),
    permisos.create && (
      <IconoBoton
        id={'agregarUsuario'}
        key={'agregarUsuario'}
        texto={'Agregar'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        descripcion={'Agregar usuario'}
        accion={() => {
          agregarRegionalModal()
        }}
      />
    ),
  ]

  const obtenerRegionalesPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/gestiones/${id}/regionales`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroRegional.length == 0 ? {} : { filtro: filtroRegional }),
          ...(filtroSigla.length == 0 ? {} : { sigla: filtroSigla }),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),

          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
        },
      })
      setRegionalesData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorRegionalesData(null)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
      setErrorRegionalesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarRegionalModal = () => {
    setRegionalEdicion(undefined)
    setModalRegional(true)
  }
  const editarRegionalModal = (regional: RegionalCRUDType) => {
    setRegionalEdicion(regional)
    setModalRegional(true)
  }

  const cerrarModalRegional = async () => {
    setModalRegional(false)
    await delay(500)
    setRegionalEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerRegionalesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroRegional,
    filtroSigla,
    filtroEstado,
  ])

  useEffect(() => {
    if (!mostrarFiltroRegionales) {
      setFiltroRegional('')
      setFiltroSigla('')
      setFiltroEstado('')
    }
  }, [mostrarFiltroRegionales])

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
        isOpen={mostrarAlertaEstadoRegional}
        titulo={'Confirmar acción'}
        texto={`Al ${
          regionalEdicion?.estado == 'ACTIVO' ? 'inactivar' : 'activar'
        } la regional, ya no se permitirá el ingreso de los usuarios de las
        unidades organizacionales asociadas a esta regional. ¿Desea continuar?`}
      >
        <Stack
          direction={'row'}
          justifyContent={xs ? 'space-evenly' : 'space-between'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Grid item>
            <Button
              onClick={cancelarAlertaEstadoRegional}
              variant="text"
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            direction={xs ? 'column' : 'row'}
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <Button
              onClick={aceptarAlertaEstadoRegional}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        // fullScreen
        isOpen={modalRegional}
        handleClose={cerrarModalRegional}
        title={regionalEdicion ? 'Editar regional' : 'Nueva regional'}
      >
        <VistaModalRegional
          regionalesData={regionalesData}
          regional={regionalEdicion}
          idGestion={id as string} // Ensure id is of type string
          accionCorrecta={() => {
            cerrarModalRegional().finally()
            obtenerRegionalesPeticion().finally()
          }}
          accionCancelar={cerrarModalRegional}
        />
      </CustomDialog>
      <LayoutUser title={`Regionales - ${siteName()}`}>
        <GestionBreadcrumbs seccion="Regionales" />
        <Box marginTop={5} />
        <CustomDataTable
          titulo={'Regionales'}
          error={!!errorRegionalesData}
          cargando={loading}
          acciones={acciones}
          columnas={ordenCriterios}
          cambioOrdenCriterios={setOrdenCriterios}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroRegionales && (
              <FiltroRegionales
                filtroRegional={filtroRegional}
                filtroSigla={filtroSigla}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroRegional(filtros.nombre)
                  setFiltroSigla(filtros.sigla)
                  setFiltroEstado(filtros.estado)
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
export default Regionales
