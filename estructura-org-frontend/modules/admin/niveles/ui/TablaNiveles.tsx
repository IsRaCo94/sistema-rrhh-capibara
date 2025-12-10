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
import { CrearEditarNivelCRUDType } from '../nivelesCRUDTypes'
import { useNiveles, useNivelesMutacion } from '../hooks'
import { VistaModalNivel } from './ModalNiveles'
import { FiltroNiveles } from './FiltroNiveles'
import { LimiteNiveles } from '@/config'

export interface NivelesPageProps {
  idGestion: string | string[] | undefined
  mostrarCardsEnTabla?: boolean
}
export const TablaNiveles = ({
  idGestion,
  mostrarCardsEnTabla = false,
}: NivelesPageProps) => {
  const [modalNivel, setModalNivel] = useState(false)
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [nivelEdicion, setNivelEdicion] = useState<
    CrearEditarNivelCRUDType | undefined | null
  >()

  const [mostrarAlertaEstadoNivel, setMostrarAlertaEstadoNivel] =
    useState(false)

  const [mostrarFiltroNiveles, setMostrarFiltroNiveles] = useState(false)

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nro', nombre: 'Nro.', ordenar: true },
    {
      campo: 'nombre',
      nombre: 'Nombre',
      ordenar: true,
    },
    { campo: 'grado', nombre: 'Grado', ordenar: false },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const { Alerta } = useAlerts()
  const router = useRouter()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { nivelesData, isLoading, error, refresh } = useNiveles(
    idGestion,
    pagina,
    limite,
    filtroNombre,
    filtroEstado,
    ordenCriterios
  )
  const { cambiarEstadoNivel } = useNivelesMutacion()

  const permisos = usePermisos(router.pathname)

  const agregarNivelModal = () => {
    setNivelEdicion(undefined)
    setModalNivel(true)
  }
  const editarNivelModal = (nivel: CrearEditarNivelCRUDType) => {
    setNivelEdicion(nivel)
    setModalNivel(true)
  }

  const cerrarModalNivel = async () => {
    setModalNivel(false)
    await delay(500)
    setNivelEdicion(undefined)
  }

  const cancelarAlertaEstadoNivel = async () => {
    setMostrarAlertaEstadoNivel(false)
    await delay(500)
    setNivelEdicion(null)
  }

  const aceptarAlertaEstadoNivel = async () => {
    try {
      if (nivelEdicion) {
        await cambiarEstadoNivel(idGestion as string, nivelEdicion)
        Alerta({
          mensaje: `Se cambió el estado del nivel correctamente`,
          variant: 'success',
        })
        await refresh()
      }
    } catch (error) {
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setNivelEdicion(null)
      setMostrarAlertaEstadoNivel(false)
    }
  }

  const contenidoTabla: Array<Array<ReactNode>> = nivelesData
    ? nivelesData.filas.map((nivel, index) => {
        const contenido = [
          <Typography
            key={`${nivel.id}-${index + 'nro'}`}
            variant={'subtitle2'}
          >{`${index + 1}`}</Typography>,
          <Typography
            key={`${nivel.id}-${index}-nivelSalarial`}
            variant={'subtitle2'}
          >
            {`${nivel.nombre}`}
          </Typography>,
          <Typography key={`${nivel.id}-${index}-nombre`} variant={'subtitle2'}>
            {`${nivel.grado}`}
          </Typography>,
          <Typography key={`${nivel.id}-${index}-nombre`} variant={'subtitle2'}>
            {`${nivel.estado}`}
          </Typography>,
          <Grid key={`${nivel.id}-${index}-acciones`}>
            {permisos.update && (
              <IconoTooltip
                id={`editarNiveles-${nivel.id}`}
                name={'Editar Nivel'}
                titulo={'Editar'}
                color={'primary'}
                accion={() => {
                  editarNivelModal(nivel)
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
        seleccionado={mostrarFiltroNiveles}
        cambiar={setMostrarFiltroNiveles}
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
    permisos.create && (nivelesData?.total ?? 0) < LimiteNiveles.cantidad && (
      <IconoBoton
        id={'agregarCargo'}
        key={'agregarCargo'}
        texto={'Agregar'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        descripcion={'Agregar cargo'}
        accion={() => {
          agregarNivelModal()
        }}
      />
    ),
  ]
  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={nivelesData?.total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoNivel}
        titulo={'Confirmar acción'}
        texto={`Al ${
          nivelEdicion?.estado == 'ACTIVO'
            ? 'inactivar el nivel. ¿Desea continuar?'
            : 'activar el nivel, ¿Desea continuar?'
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
              onClick={cancelarAlertaEstadoNivel}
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
              onClick={aceptarAlertaEstadoNivel}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        isOpen={modalNivel}
        handleClose={cerrarModalNivel}
        title={nivelEdicion ? 'Editar el Nivel' : 'Registrar Nivel'}
      >
        <VistaModalNivel
          idGestion={idGestion as string}
          nivel={nivelEdicion}
          accionCorrecta={() => {
            cerrarModalNivel().finally()
            refresh().finally()
          }}
          accionCancelar={cerrarModalNivel}
        />
      </CustomDialog>
      <CustomDataTable
        titulo={`Niveles de la gestión`}
        columnas={ordenCriterios}
        contenidoTabla={contenidoTabla}
        cambioOrdenCriterios={setOrdenCriterios}
        error={!!error}
        acciones={acciones}
        cargando={isLoading}
        paginacion={paginacion}
        soloCards={mostrarCardsEnTabla}
        filtros={
          mostrarFiltroNiveles && (
            <FiltroNiveles
              filtroNombre={filtroNombre}
              filtroEstado={filtroEstado}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroNombre(filtros.nombre)
                setFiltroEstado(filtros.estado)
              }}
            />
          )
        }
      />
    </>
  )
}
