import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { BotonOrdenar } from '@/common/components/ui/botones/BotonOrdenar'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { Paginacion } from '@/common/components/ui/datatable/Paginacion'
import { useAlerts, usePermisos } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { InterpreteMensajes, delay } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import {
  Button,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useRouter } from 'next/router'
import { ReactNode, useState } from 'react'
import { useEscalasSalariales, useEscalasSalarialesMutation } from '../hooks'
import { EscalaSalarialCRUDType } from '../types'
import { FiltroEscalasSalariales } from './FiltroEscalasSalariales'
import { VistaModalEscalaSalarial } from './ModalEscalaSalarial'

export interface EscalasSalarialesPageProps {
  idGestion: string | string[] | undefined
  mostrarCardsEnTabla?: boolean
}
export const TablaEscalasSalariales = ({
  idGestion,
  mostrarCardsEnTabla = false,
}: EscalasSalarialesPageProps) => {
  const [modalEscalaSalarial, setModalEscalaSalarial] = useState(false)
  const [filtroCargo, setFiltroCargo] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroHaberMensual, setFiltroHaberMensual] = useState<string>('')

  const [escalaSalarialEdicion, setEscalaSalarialEdicion] = useState<
    EscalaSalarialCRUDType | undefined | null
  >()

  const [
    mostrarAlertaEstadoEscalaSalarial,
    setMostrarAlertaEstadoEscalaSalarial,
  ] = useState(false)

  const [mostrarFiltroEscalasSalariales, setMostrarFiltroEscalasSalariales] =
    useState(false)

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nivel_salarial', nombre: 'Nivel Salarial', ordenar: true },
    { campo: 'cargo', nombre: 'Cargo', ordenar: true },
    {
      campo: 'haber_mensual',
      nombre: 'Haber Mensual (Bs.)',
      ordenar: true,
    },
    { campo: 'frecuencia', nombre: 'Frecuencia', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const { Alerta } = useAlerts()
  const router = useRouter()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { escalasSalarialesData, isLoading, error, refresh } =
    useEscalasSalariales(
      idGestion,
      pagina,
      limite,
      filtroCargo,
      filtroEstado,
      filtroHaberMensual,
      ordenCriterios
    )
  const { cambiarEstadoEscalaSalarial } = useEscalasSalarialesMutation()

  const permisos = usePermisos(router.pathname)

  const agregarEscalaSalarialModal = () => {
    setEscalaSalarialEdicion(undefined)
    setModalEscalaSalarial(true)
  }
  const editarEscalaSalarialModal = (
    escalaSalarial: EscalaSalarialCRUDType
  ) => {
    setEscalaSalarialEdicion(escalaSalarial)
    setModalEscalaSalarial(true)
  }

  const cerrarModalEscalaSalarial = async () => {
    setModalEscalaSalarial(false)
    await delay(500)
    setEscalaSalarialEdicion(undefined)
  }

  const editarEstadoEscalaSalarialModal = (
    escalaSalarial: EscalaSalarialCRUDType
  ) => {
    setEscalaSalarialEdicion(escalaSalarial)
    setMostrarAlertaEstadoEscalaSalarial(true)
  }
  const cancelarAlertaEstadoEscalaSalarial = async () => {
    setMostrarAlertaEstadoEscalaSalarial(false)
    await delay(500)
    setEscalaSalarialEdicion(null)
  }

  const aceptarAlertaEstadoEscalaSalarial = async () => {
    try {
      if (escalaSalarialEdicion) {
        await cambiarEstadoEscalaSalarial(escalaSalarialEdicion)
        Alerta({
          mensaje: `Se cambió el estado de la escala salarial correctamente`,
          variant: 'success',
        })
        await refresh()
      }
    } catch (error) {
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setEscalaSalarialEdicion(null)
      setMostrarAlertaEstadoEscalaSalarial(false)
    }
  }

  const contenidoTabla: Array<Array<ReactNode>> = escalasSalarialesData
    ? escalasSalarialesData.filas.map((escalaSalarial, index) => {
        const contenido = [
          <Typography
            key={`${escalaSalarial.id}-${index}-nivelSalarial`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.nivelSalarial}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-nombre`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.cargo}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-haberMensual`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.haberMensual}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-frencuencia`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.frecuencia}`}
          </Typography>,
          <>
            {permisos.update && (
              <IconoTooltip
                id={`cambiarEstadoEscalaSalarial-${escalaSalarial.id}`}
                titulo={
                  escalaSalarial.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'
                }
                color={escalaSalarial.estado == 'ACTIVO' ? 'success' : 'error'}
                accion={() => {
                  editarEstadoEscalaSalarialModal(escalaSalarial)
                }}
                desactivado={escalaSalarial.estado == 'PENDIENTE'}
                icono={
                  escalaSalarial.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'
                }
                name={
                  escalaSalarial.estado == 'ACTIVO'
                    ? 'Inactivar Cargo'
                    : 'Activar Cargo'
                }
              />
            )}
          </>,
          <Grid key={`${escalaSalarial.id}-${index}-acciones`}>
            {permisos.update && (
              <IconoTooltip
                id={`editarEscalasSalariales-${escalaSalarial.id}`}
                name={'Editar Escala Salarial'}
                titulo={'Editar'}
                color={'primary'}
                accion={() => {
                  editarEscalaSalarialModal(escalaSalarial)
                }}
                icono={'edit'}
              />
            )}
          </Grid>,
        ]

        return contenido
      })
    : []

  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarUsuarioToggle'}
        key={'accionFiltrarUsuarioToggle'}
        seleccionado={mostrarFiltroEscalasSalariales}
        cambiar={setMostrarFiltroEscalasSalariales}
      />
    ),
    xs && (
      <BotonOrdenar
        id={'ordenarCargos'}
        key={`ordenarCargos`}
        label={'Ordenar cargos'}
        criterios={ordenCriterios}
        cambioCriterios={setOrdenCriterios}
      />
    ),
    permisos.update && (
      <IconoTooltip
        id={'actualizarCargo'}
        titulo={'Actualizar'}
        key={`actualizarCargo`}
        accion={async () => {
          await refresh()
        }}
        icono={'refresh'}
        name={'Actualizar lista de cargos'}
      />
    ),
    permisos.create && (
      <IconoBoton
        id={'agregarCargo'}
        key={'agregarCargo'}
        texto={'Agregar'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        descripcion={'Agregar cargo'}
        accion={() => {
          agregarEscalaSalarialModal()
        }}
      />
    ),
  ]
  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={escalasSalarialesData?.total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoEscalaSalarial}
        titulo={'Confirmar acción'}
        texto={`Al ${
          escalaSalarialEdicion?.estado == 'ACTIVO'
            ? 'inactivar la escala salarial, no se podrá asignar a ningún puesto. ¿Desea continuar?'
            : 'activar la escala salarial, se podrá asignar a cualquier puesto. ¿Desea continuar?'
        } `}
      >
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
          sx={{
            justifyContent: {
              lg: 'space-between',
              md: 'space-between',
              xs: 'space-evenly',
              sm: 'space-evenly',
            },
          }}
        >
          <Grid item>
            <Button
              onClick={cancelarAlertaEstadoEscalaSalarial}
              variant="text"
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              direction: {
                xs: 'column',
                sm: 'row',
              },
              gap: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <Button
              onClick={aceptarAlertaEstadoEscalaSalarial}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        isOpen={modalEscalaSalarial}
        handleClose={cerrarModalEscalaSalarial}
        title={
          (escalaSalarialEdicion ? 'Editar' : 'Registrar') + ' escala salarial'
        }
      >
        <VistaModalEscalaSalarial
          escalaSalarial={escalaSalarialEdicion}
          accionCorrecta={async () => {
            cerrarModalEscalaSalarial().finally()
            await refresh().finally()
          }}
          accionCancelar={cerrarModalEscalaSalarial}
        />
      </CustomDialog>
      <CustomDataTable
        titulo={`Escalas Salariales`}
        columnas={ordenCriterios}
        contenidoTabla={contenidoTabla}
        cambioOrdenCriterios={setOrdenCriterios}
        error={!!error}
        acciones={acciones}
        cargando={isLoading}
        paginacion={paginacion}
        soloCards={mostrarCardsEnTabla}
        filtros={
          mostrarFiltroEscalasSalariales && (
            <FiltroEscalasSalariales
              filtroCargo={filtroCargo}
              filtroEstado={filtroEstado}
              filtroHaberMensual={filtroHaberMensual}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroCargo(filtros.cargo)
                setFiltroEstado(filtros.estado)
                setFiltroHaberMensual(filtros.haberMensual)
              }}
            />
          )
        }
      />
    </>
  )
}
