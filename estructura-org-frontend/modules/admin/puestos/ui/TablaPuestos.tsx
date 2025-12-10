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
import { usePathname } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'
import { CrearEditarUnidadOrganizacionalType } from '../../unidades/types/unidadOrganizacionalCRUDType'
import { usePuestos, usePuestosMutation } from '../hooks'
import { PuestoCRUDType } from '../types/puestosCRUDTypes'
import { FiltroPuestos } from './FiltroPuestos'
import { VistaModalPuestos } from './ModalPuestos'

export interface TablaPuestosProps {
  idGestion: string
  mostrarCardsEnTabla?: boolean
  unidadOrganizacional?: CrearEditarUnidadOrganizacionalType | null
  accionCorrecta?: () => void
}

export const TablaPuestos = ({
  idGestion,
  mostrarCardsEnTabla = false,
  unidadOrganizacional,
  accionCorrecta = () => {},
}: TablaPuestosProps) => {
  const [puestoEdicion, setPuestoEdicion] = useState<
    PuestoCRUDType | undefined | null
  >()
  const [modalPuestos, setModalPuestos] = useState<boolean>(false)

  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroPuestos, setMostrarFiltroPuestos] = useState(false)

  const [mostrarAlertaEstadoPuesto, setMostrarAlertaEstadoPuesto] =
    useState(false)

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const { Alerta } = useAlerts()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  // router para conocer la ruta actual
  const pathname = usePathname()
  const permisos = usePermisos(pathname)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nombre', nombre: 'Puesto', ordenar: true },
    {
      campo: 'unidad_organizacional',
      nombre: 'Unidad Organizacional',
      ordenar: false,
    },
    { campo: 'cargo', nombre: 'Cargo', ordenar: false },
    { campo: 'haber_mensual', nombre: 'Haber Mensual', ordenar: false },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const { puestosData, isLoading, refresh, error } = usePuestos(
    idGestion,
    unidadOrganizacional?.id,
    pagina,
    limite,
    filtroNombre,
    filtroEstado,
    ordenCriterios
  )

  const { cambiarEstadoPuesto } = usePuestosMutation()

  const agregarPuestoModal = () => {
    setPuestoEdicion(undefined)
    setModalPuestos(true)
  }

  const editarPuestoModal = (cargo: PuestoCRUDType) => {
    setPuestoEdicion(cargo)
    setModalPuestos(true)
  }

  const cerrarModalPuesto = async () => {
    setModalPuestos(false)
    setPuestoEdicion(null)
    await delay(500)
  }

  const cancelarAlertaEstadoPuesto = async () => {
    setMostrarAlertaEstadoPuesto(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setPuestoEdicion(null)
  }

  const aceptarAlertaEstadoPuesto = async () => {
    try {
      setMostrarAlertaEstadoPuesto(false)
      if (!puestoEdicion) {
        Alerta({
          mensaje: 'No se ha seleccionado un puesto',
          variant: 'error',
        })
        return
      }
      const respueta = await cambiarEstadoPuesto(puestoEdicion, idGestion)
      Alerta({
        mensaje: InterpreteMensajes(respueta),
        variant: 'success',
      })
      await refresh()
      accionCorrecta()
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      await delay(500)
      setPuestoEdicion(null)
    }
  }

  const editarEstadoPuestoModal = (puesto: PuestoCRUDType) => {
    setPuestoEdicion(puesto)
    setMostrarAlertaEstadoPuesto(true)
  }

  const contenidoTabla: Array<Array<ReactNode>> = puestosData
    ? puestosData.filas.map((puesto) => [
        <Typography key={`${puesto.id}-nombre`} variant={'subtitle2'}>
          {`${puesto.nombre}`}
        </Typography>,
        <Typography
          key={`${puesto.id}-unidad_organizacional`}
          variant={'subtitle2'}
        >
          {`${puesto.unidadOrganizacional.nombre}`}
        </Typography>,
        <Typography key={`${puesto.id}-cargo`} variant={'subtitle2'}>
          {`${puesto.escalaSalarial.cargo}`}
        </Typography>,
        <Typography key={`${puesto.id}-haber_mensual`} variant={'subtitle2'}>
          {`Bs ${puesto.escalaSalarial.haberMensual}`}
        </Typography>,
        <>
          {permisos.update && (
            <IconoTooltip
              id={`cambiarEstadoCargo-${puesto.id}`}
              titulo={puesto.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
              color={puesto.estado == 'ACTIVO' ? 'success' : 'error'}
              accion={() => {
                editarEstadoPuestoModal(puesto)
              }}
              desactivado={puesto.estado == 'PENDIENTE'}
              icono={puesto.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
              name={
                puesto.estado == 'ACTIVO'
                  ? 'Inactivar Puesto'
                  : 'Activar Puesto'
              }
            />
          )}
        </>,
        <Typography key={`${puesto.id}-acciones`} variant={'subtitle2'}>
          {permisos.update && (
            <IconoTooltip
              id={`editarCargos-${puesto.id}`}
              name={'Cargos'}
              titulo={'Editar'}
              color={'primary'}
              accion={() => {
                imprimir(`Editaremos`, puestosData)
                editarPuestoModal(puesto)
              }}
              icono={'edit'}
            />
          )}
        </Typography>,
      ])
    : []

  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarUsuarioToggle'}
        key={'accionFiltrarUsuarioToggle'}
        seleccionado={mostrarFiltroPuestos}
        cambiar={setMostrarFiltroPuestos}
      />
    ),
    xs ||
      (mostrarCardsEnTabla && (
        <BotonOrdenar
          id={'ordenarCargos'}
          key={`ordenarCargos`}
          label={'Ordenar cargos'}
          criterios={ordenCriterios}
          cambioCriterios={setOrdenCriterios}
        />
      )),
    permisos.update && (
      <IconoTooltip
        id={'actualizarCargo'}
        titulo={'Actualizar'}
        key={`actualizarCargo`}
        accion={() => {
          refresh().finally()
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
        accion={agregarPuestoModal}
      />
    ),
  ]
  useEffect(() => {
    if (unidadOrganizacional) {
      setPagina(1)
      setLimite(10)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unidadOrganizacional])
  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={puestosData?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoPuesto}
        titulo={'Confirmar acción'}
        texto={`Al ${
          puestoEdicion?.estado == 'ACTIVO'
            ? 'inactivar el puesto, no se podrá asignar a usuarios, ¿Desea continuar?'
            : 'activar el puesto, se podrá asignar a usuarios, ¿Desea continuar?'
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
              onClick={cancelarAlertaEstadoPuesto}
              sx={{ boxShadow: 2 }}
              variant="text"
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
              onClick={aceptarAlertaEstadoPuesto}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        isOpen={modalPuestos}
        title={puestoEdicion ? 'Editar Puesto' : 'Agregar Puesto'}
        handleClose={cerrarModalPuesto}
      >
        <VistaModalPuestos
          puesto={puestoEdicion}
          unidadOrganizacional={unidadOrganizacional}
          accionCorrecta={() => {
            cerrarModalPuesto().finally()
            refresh().finally()
            accionCorrecta()
          }}
          accionCancelar={cerrarModalPuesto}
        />
      </CustomDialog>
      <CustomDataTable
        titulo={
          unidadOrganizacional
            ? `Puesto - ${unidadOrganizacional.sigla}`
            : 'Puestos'
        }
        acciones={unidadOrganizacional ? acciones : undefined}
        columnas={ordenCriterios}
        soloCards={mostrarCardsEnTabla}
        cargando={isLoading}
        cambioOrdenCriterios={setOrdenCriterios}
        contenidoTabla={contenidoTabla}
        error={!!error}
        paginacion={paginacion}
        filtros={
          mostrarFiltroPuestos && (
            <FiltroPuestos
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroNombre(filtros.nombre)
                setFiltroEstado(filtros.estado)
              }}
              filtroNombre={filtroNombre}
              filtroEstado={filtroEstado}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
            />
          )
        }
      />
    </>
  )
}
