import type { NextPage } from 'next'
import {
  Button,
  Grid,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes } from '../../common/types'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../common/utils'
import {
  Constantes,
  TipoPeriodoCierreAsistencia,
  TipoCorte,
} from '../../config'

import { useRouter } from 'next/router'
import { VistaModalFechaCorte } from '../../modules/admin/fechaCorte/ui'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import { AccionType } from '../../modules/admin/fechaCorte/types/fechaCortesCRUDTypes'
import { LibreriaFechas } from '../../common/lib/libreria-fechas'
import { CriterioOrdenType } from '@/common/types/ordenTypes'

interface GestionType {
  gestion: number
}

const FechaCortes: NextPage = () => {
  const [loading, setLoading] = useState<boolean>(false)
  const [tipoAccion, setTipoAccion] = useState<AccionType>(AccionType.READ)

  const { Alerta } = useAlerts()
  const [errorFechaCortesData, setErrorFechaCortesData] = useState<unknown>()

  const [modalFechaCorte, setModalFechaCorte] = useState(false)

  const [periodosDeCorteEditarVer, setPeriodosDeCorteEditarVer] =
    useState<number>(-1)

  const [gestiones, setGestiones] = useState<Array<GestionType>>([])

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

  const router = useRouter()

  const [columnas, setColumnas] = useState<Array<CriterioOrdenType>>([
    { campo: 'nro', nombre: 'Nro.', ordenar: false },
    { campo: 'gestion', nombre: 'Gestión', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones', ordenar: false },
  ])

  const [valueTabPersonal, setValueTabPersonal] = useState(0)

  const ordenarGestiones = (direccion: 'asc' | 'desc') => {
    const ordenadas = [...gestiones].sort((a, b) => {
      if (a.gestion < b.gestion) return direccion === 'asc' ? -1 : 1
      if (a.gestion > b.gestion) return direccion === 'asc' ? 1 : -1
      return 0
    })
    setGestiones(ordenadas)
  }

  useEffect(() => {
    const ordenGestion = columnas.find((col) => col.campo === 'gestion')?.orden
    if (ordenGestion) {
      ordenarGestiones(ordenGestion)
    }
  }, [columnas])

  const contenidoTabla: Array<Array<ReactNode>> = gestiones.map(
    (gestionData, indexGestion) => [
      <Typography
        key={`${gestionData}-${indexGestion}-nro`}
        variant={'subtitle2'}
      >
        {indexGestion + 1}
      </Typography>,
      <Typography
        key={`${gestionData}-${indexGestion}-anio`}
        variant={'subtitle2'}
      >
        {gestionData.gestion}
      </Typography>,
      <Grid key={`${gestionData}-${indexGestion}-accion`}>
        {permisos.update && (
          <IconoTooltip
            id={'editarGestion'}
            name={'Editar Gestión'}
            titulo={'Editar Gestión'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, gestionData)
              editarFechaCorteModal(gestionData.gestion)
            }}
            icono={'edit'}
          />
        )}
        {permisos.read && (
          <IconoTooltip
            id={'verGestion'}
            name={'Ver Gestión'}
            titulo={'Ver Gestión'}
            color={'primary'}
            accion={() => {
              verFechaCorteModal(gestionData.gestion)
            }}
            icono={'visibility'}
          />
        )}
      </Grid>,
    ]
  )

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarFechaCorte'}
      titulo={'Actualizar'}
      key={`accionActualizarFechaCorte`}
      accion={async () => {
        await obtenerGestiones()
      }}
      icono={'refresh'}
      name={'Actualizar lista de parámetros'}
    />,
    permisos.create &&
      (xs ? (
        <IconoTooltip
          id={'agregarFechaCorte'}
          titulo={'Agregar Periodo de Cierre'}
          key={`accionAgregarFechaCorte`}
          accion={() => {
            agregarFechaCorteModal()
          }}
          icono={'add_circle_outline'}
          name={'Agregar Periodo de Cierre'}
        />
      ) : (
        <Button
          key={`accionAgregarUsuarioBoton`}
          variant={'contained'}
          sx={{ ml: 1, mr: 1, textTransform: 'none', boxShadow: 2 }}
          size={'small'}
          onClick={() => {
            agregarFechaCorteModal()
          }}
        >
          Agregar
        </Button>
      )),
  ]

  const agregarFechaCorteModal = () => {
    setTipoAccion(AccionType.CREATE)
    const sigGestion = Math.max(...gestiones.map((g) => g.gestion))
    if (sigGestion) setPeriodosDeCorteEditarVer(sigGestion + 1)
    else setPeriodosDeCorteEditarVer(LibreriaFechas.obtenerFechaActual().year())
    setModalFechaCorte(true)
  }
  const editarFechaCorteModal = (gestion: number) => {
    setPeriodosDeCorteEditarVer(gestion)
    setTipoAccion(AccionType.EDIT)
    setModalFechaCorte(true)
  }

  const verFechaCorteModal = (gestion: number) => {
    setPeriodosDeCorteEditarVer(gestion)
    setTipoAccion(AccionType.READ)
    setModalFechaCorte(true)
  }

  const cerrarModalFechaCorte = async () => {
    setModalFechaCorte(false)
    await delay(500)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const obtenerGestiones = async () => {
    setLoading(true)
    const tipoAsignacion =
      valueTabPersonal === 0
        ? TipoPeriodoCierreAsistencia.ITEM
        : TipoPeriodoCierreAsistencia.CONSULTORIA
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/gestiones`,
        params: {
          filtro: TipoCorte.ASISTENCIA,
          tipoAsignacion,
        },
      })
      setGestiones(respuesta.datos)
      setErrorFechaCortesData(null)
    } catch (e) {
      imprimir(`Error al obtener gestiones`, e)
      setErrorFechaCortesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    definirPermisos().finally()
    if (estaAutenticado) obtenerGestiones().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, valueTabPersonal])

  const handleCambiarTabPersonal = (
    event: React.SyntheticEvent,
    nuevoValor: number
  ) => {
    setValueTabPersonal(nuevoValor)
  }

  return (
    <>
      <CustomDialog
        maxWidth="md"
        isOpen={modalFechaCorte}
        handleClose={cerrarModalFechaCorte}
        title={
          tipoAccion == AccionType.EDIT
            ? `Editar Periodo de Cierre`
            : tipoAccion == AccionType.CREATE
            ? `Nuevo Periodo de Cierre`
            : `Periodo de Cierre`
        }
      >
        <VistaModalFechaCorte
          gestion={periodosDeCorteEditarVer}
          tipoAccion={tipoAccion}
          nroGestionesPasadas={gestiones.length}
          accionCorrecta={() => {
            cerrarModalFechaCorte().finally()
            obtenerGestiones().finally()
          }}
          accionCancelar={cerrarModalFechaCorte}
          tipoPeriodoCierreAsistencia={
            valueTabPersonal === 0
              ? TipoPeriodoCierreAsistencia.ITEM
              : TipoPeriodoCierreAsistencia.CONSULTORIA
          }
        />
      </CustomDialog>
      <LayoutUser title={`Periodo de Cierre - ${siteName()}`}>
        <Typography variant={'h5'} sx={{ fontWeight: 'medium', pl: 0 }}>
          Periodos de Cierre de Asistencia
        </Typography>
        <Grid
          sx={{
            marginBottom: '20px',
            borderBottom: 1,
            borderBottomColor: 'divider',
            width: { lg: '40%', md: '50%', xs: '100%' },
            mb: { xs: -1, md: -5 },
            mt: { md: 2 },
          }}
        >
          <Tabs
            value={valueTabPersonal}
            onChange={handleCambiarTabPersonal}
            aria-label="nav tabs example"
            variant="fullWidth"
            orientation="horizontal"
          >
            <Tab
              label={'Personal con Ítem'}
              sx={{
                transition: 'background-color 1s linear',
              }}
            />
            <Tab
              label={'Personal Consultor'}
              sx={{
                transition: 'background-color 1s linear',
              }}
            />
          </Tabs>
        </Grid>
        <CustomDataTable
          cambioOrdenCriterios={setColumnas}
          error={!!errorFechaCortesData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          contenidoTabla={contenidoTabla}
        />
      </LayoutUser>
    </>
  )
}
export default FechaCortes
