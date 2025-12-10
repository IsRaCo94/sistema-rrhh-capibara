import {
  Box,
  Button,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, { ReactNode, useEffect, useState } from 'react'
import {
  CrearEditarUnidadOrganizacionalType,
  UnidadOrganizacionalCRUDType,
} from '../types/unidadOrganizacionalCRUDType'
import { InterpreteMensajes, delay, titleCase } from '@/common/utils'
import { useRouter } from 'next/router'
import { useAlerts, usePermisos } from '@/common/hooks'
import { optionType } from '@/common/components/ui/form'
import { AlertDialog, CustomDialog, IconoTooltip } from '@/common/components/ui'
import { imprimir } from '@/common/utils/imprimir'
import { VistaModalUnidadOrganizacional } from './ModalUnidadOrganizacional'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { BotonOrdenar } from '@/common/components/ui/botones/BotonOrdenar'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { TablaUnidadesOrganizacionales } from './tabs/TablaUnidadOrganizacional'
import { VistaOrganigrama } from './tabs/VistaOrganigrama'
import { TabNavegacion } from '@/common/components/ui/TabNavegacion/TabNavegacion'
import {
  useObtenerOrganigrama,
  useObtenerUnidades,
  useUnidadesMutation,
} from '../hooks'
import { useObtenerRegionalesFiltrado } from '../../regionales/hooks'

export const TabUnidadesOrganizacionales = () => {
  // CRUD
  const [unidadOrganizacionalEdicion, setUnidadOrganizacionalEdicion] =
    useState<CrearEditarUnidadOrganizacionalType | undefined | null>()

  const [modalUnidadOrganizacional, setModalUnidadOrganizacional] =
    useState<boolean>(false)

  //Indicador para mostrar una vista de alerta de cambio

  const [mostrarAlertaEstado, setMostrarAlertaEstado] = useState(false)

  // Variables de paginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  // FILTROS
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroRegional, setFiltroRegional] = useState<optionType | undefined>({
    key: '',
    label: '',
    value: '',
  })

  const [tabIndex, setTabIndex] = React.useState(0)
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const router = useRouter()
  const { id } = router.query

  const {
    organigramaData,
    isLoadingOrganigrama,
    tipoEntidadRegional,
    isSuccess,
    refreshOrganigrama,
  } = useObtenerOrganigrama(id, tabIndex)

  const permisos = usePermisos(router.pathname)
  /// Criterios de orsuseAlertsen
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nro', nombre: 'Nro.', ordenar: true },
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    { campo: 'sigla', nombre: 'Sigla', ordenar: true },
    { campo: 'Nivel', nombre: 'Nivel', ordenar: true },
    { campo: 'ubicacion', nombre: 'Ubicación' },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const {
    unidadesOrganizacionalesData,
    isLoadingUnidades,
    tipoEntidadRegional: tipoEntidadRegionalUnidades,
    error,
    refreshUnidades,
  } = useObtenerUnidades(
    id,
    tabIndex,
    pagina,
    limite,
    filtroNombre,
    filtroEstado,
    filtroRegional,
    ordenCriterios
  )

  const { regionalesData } = useObtenerRegionalesFiltrado(
    id,
    tipoEntidadRegional
  )

  const { cambiarEstadoUnidadOrganizacional } = useUnidadesMutation()

  const renderSigla = (row: UnidadOrganizacionalCRUDType) => {
    const colorFondoSigla =
      row.estado === 'INACTIVO'
        ? theme.palette.background.default
        : row.colorRegional
          ? row.colorRegional
          : theme.palette.primary.main
    const colorBordeSigla =
      row.estado === 'INACTIVO'
        ? theme.palette.divider
        : row.colorRegional
          ? row.colorRegional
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
          maxWidth: '200px',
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
        <Typography
          variant="subtitle2"
          align="center"
          sx={{ flexGrow: 1, fontWeight: 'medium', fontSize: '12px' }}
          color={colorTextoSigla}
        >
          {row.sigla}
        </Typography>
      </Box>
    )
  }

  const contenidoTabla: Array<Array<ReactNode>> =
    unidadesOrganizacionalesData.filas.map((unidad, indexUnidad) => {
      const regional = (
        <Typography
          key={`${unidad.id}-${indexUnidad}-idRegional`}
          variant={'subtitle2'}
        >
          {`${unidad.nombreRegional}`}
        </Typography>
      )
      const contenido = [
        <Typography
          key={`${unidad.id}-${indexUnidad + 'nro'}`}
          variant={'subtitle2'}
        >{`${indexUnidad + 1}`}</Typography>,
        <Typography
          key={`${unidad.id}-${indexUnidad}-nombre`}
          variant={'subtitle2'}
        >
          {`${unidad.nombre}`}
        </Typography>,
        renderSigla(unidad),
        <Typography
          key={`${unidad.id}-${indexUnidad}-nivel`}
          variant={'subtitle2'}
        >
          {unidad.nombreNivel}
        </Typography>,
        <Typography
          key={`${unidad.id}-${indexUnidad}-ubicacion`}
          variant={'subtitle2'}
        >
          {unidad.ubicacion}
        </Typography>,
        <Typography
          component={'div'}
          key={`${unidad.id}-${indexUnidad}-estado`}
        >
          {permisos.update && (
            <IconoTooltip
              id={`editarEstadoUnidad-${unidad.id}`}
              titulo={unidad.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
              color={unidad.estado == 'ACTIVO' ? 'success' : 'error'}
              accion={() => {
                editarEstadoUnidadOrganizacionalModal(unidad)
              }}
              desactivado={unidad.estado == 'PENDIENTE'}
              icono={unidad.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
              name={
                unidad.estado == 'ACTIVO'
                  ? 'Inactivar Unidad'
                  : 'Activar Unidad'
              }
            />
          )}
        </Typography>,
        <Grid key={`${unidad.id}-${indexUnidad}-acciones`}>
          {permisos.update && (
            <IconoTooltip
              id={`editarUsusario-${unidad.id}`}
              titulo={'Editar'}
              color={'primary'}
              accion={() => {
                imprimir(`Editaremos`, unidad)
                editarUnidadOrganizacionalModal(unidad)
              }}
              icono={'edit'}
              name={'Editar unidad'}
            />
          )}
        </Grid>,
      ]

      if (tipoEntidadRegionalUnidades) {
        contenido.splice(2, 0, regional)
      }
      return contenido
    })

  const cerrarModal = async () => {
    setModalUnidadOrganizacional(false)
    await delay(500)
    setUnidadOrganizacionalEdicion(null)
  }

  const agregarUnidadModal = () => {
    setUnidadOrganizacionalEdicion(null)
    setModalUnidadOrganizacional(true)
  }
  const editarUnidadOrganizacionalModal = (
    unidadOrganizacional: UnidadOrganizacionalCRUDType
  ) => {
    setUnidadOrganizacionalEdicion({
      ...unidadOrganizacional,
      idOrganismoPadre: {
        key: unidadOrganizacional?.padre?.id || '',
        label: unidadOrganizacional?.padre?.nombre || '',
        value: unidadOrganizacional?.padre?.id || '',
      },
      idRegional: {
        key: unidadOrganizacional?.idRegional || '',
        label: unidadOrganizacional?.nombreRegional || '',
        value: unidadOrganizacional?.idRegional || '',
      },
      idNivel: {
        key: unidadOrganizacional?.idNivel || '',
        label: unidadOrganizacional?.nombreNivel || '',
        value: unidadOrganizacional?.idNivel || '',
      },
    })
    setModalUnidadOrganizacional(true)
  }

  const editarEstadoUnidadOrganizacionalModal = (
    unidadOrganizacional: UnidadOrganizacionalCRUDType
  ) => {
    setUnidadOrganizacionalEdicion({
      ...unidadOrganizacional,
      idOrganismoPadre: {
        key: unidadOrganizacional?.padre?.id || '',
        label: unidadOrganizacional?.padre?.nombre || '',
        value: unidadOrganizacional?.padre?.id || '',
      },
      idRegional: {
        key: unidadOrganizacional?.idRegional || '',
        label: unidadOrganizacional?.nombreRegional || '',
        value: unidadOrganizacional?.idRegional || '',
      },
      idNivel: {
        key: unidadOrganizacional?.idNivel || '',
        label: unidadOrganizacional?.nombreNivel || '',
        value: unidadOrganizacional?.idNivel || '',
      },
    })
    setMostrarAlertaEstado(true)
  }

  const cancelarAlertaEstado = async () => {
    setMostrarAlertaEstado(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setUnidadOrganizacionalEdicion(null)
  }

  /// Método que oculta la alerta y procede al cambio
  const aceptarAlertaEstado = async () => {
    try {
      setMostrarAlertaEstado(false)
      if (!unidadOrganizacionalEdicion) {
        throw new Error('No se ha seleccionado una unidad organizacional')
      }
      const respuesta = await cambiarEstadoUnidadOrganizacional(
        unidadOrganizacionalEdicion,
        id as string
      )
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await refreshUnidades()
    } catch (error) {
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setUnidadOrganizacionalEdicion(null)
    }
  }

  useEffect(() => {
    if (tipoEntidadRegional && isSuccess) {
      ordenCriterios.splice(2, 0, {
        campo: 'idRegional',
        nombre: 'Regional',
        ordenar: true,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess])

  useEffect(() => {
    if (!mostrarFiltro) {
      setFiltroNombre('')
      setFiltroEstado('')
      setFiltroRegional({
        key: '',
        label: '',
        value: '',
      })
    }
  }, [mostrarFiltro])

  /// Acciones para data table
  const acciones: Array<ReactNode> = [
    <BotonBuscar
      id={'accionFiltrarParametrosToggle'}
      key={'accionFiltrarParametrosToggle'}
      seleccionado={mostrarFiltro}
      cambiar={setMostrarFiltro}
    />,
    xs && (
      <BotonOrdenar
        id={'Ordenar Organizaciones'}
        key={`Ordenar Organizaciones`}
        label={'Ordenar Organizaciones'}
        criterios={ordenCriterios}
        cambioCriterios={setOrdenCriterios}
      />
    ),
    <IconoTooltip
      id={'actualizarParametro'}
      titulo={'Actualizar'}
      key={`accionActualizarParametro`}
      accion={async () => {
        if (tabIndex === 0) await refreshOrganigrama()
        if (tabIndex === 1) await refreshUnidades()
      }}
      icono={'refresh'}
      name={'Actualizar lista de parámetros'}
    />,
    permisos.create && (
      <IconoBoton
        id={'agregarParametro'}
        key={'agregarParametro'}
        texto={'Agregar'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        descripcion={'Agregar parámetro'}
        accion={() => {
          agregarUnidadModal()
        }}
      />
    ),
  ]

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstado}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          unidadOrganizacionalEdicion?.estado == 'ACTIVO'
            ? 'inactivar'
            : 'activar'
        } a ${titleCase(
          unidadOrganizacionalEdicion?.nombre ?? ''
        )} ? Todos los dependientes de este unidadOrganizacional se inactivarán. `}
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
              onClick={cancelarAlertaEstado}
              sx={{ boxShadow: 2 }}
              variant="text"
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
              onClick={aceptarAlertaEstado}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        isOpen={modalUnidadOrganizacional}
        handleClose={cerrarModal}
        title={
          (unidadOrganizacionalEdicion ? 'Editar' : 'Nueva') +
          ' unidad organizacional'
        }
      >
        <VistaModalUnidadOrganizacional
          unidadOrganizacional={unidadOrganizacionalEdicion}
          tipoEntidadRegional={tipoEntidadRegionalUnidades}
          accionCorrecta={() => {
            cerrarModal().finally()
            refreshUnidades().finally()
          }}
          accionCancelar={cerrarModal}
        />
      </CustomDialog>
      <TabNavegacion
        ocultarIconos
        onChange={(newValue) => {
          setTabIndex(newValue)
          return Promise.resolve(true)
        }}
        items={[{ label: 'Vista Organigrama' }, { label: 'Vista Tabla' }]}
      />

      <Box>
        {tabIndex === 0 && (
          <VistaOrganigrama
            dependencias={organigramaData}
            tipoEntidadRegional={tipoEntidadRegional}
            loading={isLoadingOrganigrama}
            actualizarOrganigrama={() => {
              refreshOrganigrama().finally()
            }}
            regionales={regionalesData}
          />
        )}

        {tabIndex === 1 && (
          <TablaUnidadesOrganizacionales
            loading={isLoadingUnidades}
            tipoEntidadRegional={tipoEntidadRegionalUnidades}
            errorData={error}
            ordenCriterios={ordenCriterios}
            setOrdenCriterios={setOrdenCriterios}
            contenidoTabla={contenidoTabla}
            acciones={acciones}
            mostrarFiltro={mostrarFiltro}
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            filtroRegional={filtroRegional}
            setFiltroNombre={setFiltroNombre}
            setFiltroEstado={setFiltroEstado}
            setFiltroRegional={setFiltroRegional}
            pagina={pagina}
            limite={limite}
            total={unidadesOrganizacionalesData.total}
            setPagina={setPagina}
            setLimite={setLimite}
          />
        )}
      </Box>
    </>
  )
}
