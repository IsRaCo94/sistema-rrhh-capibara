import { RegionalItem } from '@/common/components/ui/baseTree/MapInteraction'
import {
  PuestoSeleccionadoType,
  nodoType,
  puestoType,
} from '@/common/components/ui/baseTree/base-tree-types'
import { Alert, Box, Grid } from '@mui/material'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { CustomDialog, IconoTooltip } from '@/common/components/ui'
import { VistaModalUnidadOrganizacional } from '../ModalUnidadOrganizacional'
import { TablaPuestos } from '@/modules/admin/puestos-wara/puestos/ui'
import {
  FiltroOrganigramaType,
  FiltroVistaOrganigrama,
} from './FiltroOrganigrama'
import { PuestosFiltrados } from '@/modules/admin/puestos-wara/puestos/ui/PuestosFiltrados'

const BaseTree = dynamic(
  () => import('@/common/components/ui/baseTree/Organigrama'),
  {
    ssr: false,
  }
)

export type OrganigramaProps = {
  dependencias: nodoType | undefined
  tipoEntidadRegional: boolean | undefined
  loading: boolean
  actualizarOrganigrama: () => void
  regionales?: Array<RegionalItem>
  abrirRemoverAsignacion: (puesto: puestoType) => void
  abrirDetalles: (puesto: puestoType) => void
  abrirEdicion: (puesto: puestoType) => void
}

export const VistaOrganigrama = ({
  dependencias,
  actualizarOrganigrama,
  loading,
  regionales,
  abrirRemoverAsignacion,
  abrirDetalles,
  abrirEdicion,
}: OrganigramaProps) => {
  //filtros
  const [realizoBusqueda, setRealizoBusqueda] = useState<boolean>(false)
  const [verFiltros, setVerFiltros] = useState<boolean>(false)
  const [filtroFuncionario, setFiltroFuncionario] = useState<
    string | undefined
  >()
  const [filtroUnidaOrganizacional, setFiltroUnidadOrganizacional] = useState<
    string | undefined
  >()
  const [filtroPuesto, setFiltroPuesto] = useState<string | undefined>()
  const [filtroCargo, setFiltroCargo] = useState<Array<string>>([])
  const [filtroNroItem, setFiltroNroItem] = useState<string | undefined>()
  const [filtroMostarAcefalos, setFiltroMostrarAcefalos] =
    useState<boolean>(false)

  const router = useRouter()
  const { id } = router.query

  const [listarPuestos, setUOCargos] = useState<nodoType | null>(null)

  const listarPuestosUnidadOrganizacional = (
    unidadOrganizacional: nodoType
  ) => {
    setUOCargos(unidadOrganizacional)
    setPuesto(null)
    setRealizoBusqueda(false)
    setVerFiltros(false)
  }

  const puestoSeleccionado = (puesto: PuestoSeleccionadoType) => {
    setPuesto(puesto)
    setUOCargos(null)
    setRealizoBusqueda(false)
    setVerFiltros(false)
  }

  const [puesto, setPuesto] = useState<PuestoSeleccionadoType | null>(null)

  const [unidadesOrganizacionales, setUnidadesOrganizacionales] =
    useState<nodoType | null>(null)

  const detalleUnidadOrganizacional = (unidadOrganizacional: nodoType) => {
    setUnidadesOrganizacionales(unidadOrganizacional)
    setModalUnidadOrganizacional(true)
  }

  const [modalUnidaOrganizacional, setModalUnidadOrganizacional] =
    useState<boolean>(false)

  const cerrarModalUnidadOrganizacional = () => {
    setModalUnidadOrganizacional(false)
    setUnidadesOrganizacionales(null)
  }

  const ComponentePanel = () => {
    if (realizoBusqueda) {
      return (
        <PuestosFiltrados
          idGestion={id as string}
          filtroFuncionario={filtroFuncionario}
          filtroUnidadOrganizacional={filtroUnidaOrganizacional}
          filtroPuesto={filtroPuesto}
          filtroCargo={filtroCargo}
          filtroNroItem={filtroNroItem}
          filtroMostarAcefalos={filtroMostarAcefalos}
          abrirDetalles={abrirDetalles}
          abrirRemoverAsignacion={abrirRemoverAsignacion}
          abrirEdicion={abrirEdicion}
        />
      )
    }
    if (dependencias && (listarPuestos || puesto)) {
      return (
        <TablaPuestos
          idGestion={id as string}
          mostrarCardsEnTabla={true}
          unidadOrganizacional={listarPuestos}
          puestoSeleccionado={puesto}
          abrirDetalles={abrirDetalles}
          abrirRemoverAsignacion={abrirRemoverAsignacion}
          abrirEdicion={abrirEdicion}
          unidadesOrganizacionales={dependencias}
        />
      )
    }
    return (
      <Alert variant="outlined" severity="info">
        Seleccione una Unidad Organizacional para ver los puestos asociados o
        realice una búsqueda para ver los resultados
      </Alert>
    )
  }

  useEffect(() => {
    if (
      filtroFuncionario ||
      filtroUnidaOrganizacional ||
      filtroPuesto ||
      filtroCargo.length > 0 ||
      filtroNroItem ||
      filtroMostarAcefalos
    ) {
      setRealizoBusqueda(true)
      setPuesto(null)
      setUOCargos(null)
    } else {
      setRealizoBusqueda(false)
    }
  }, [
    filtroFuncionario,
    filtroUnidaOrganizacional,
    filtroPuesto,
    filtroCargo,
    filtroNroItem,
    filtroMostarAcefalos,
  ])

  return (
    <>
      <CustomDialog
        maxWidth={'sm'}
        isOpen={modalUnidaOrganizacional}
        handleClose={cerrarModalUnidadOrganizacional}
        title={'Detalle de la unidad organizacional'}
      >
        <VistaModalUnidadOrganizacional
          unidadOrganizacional={unidadesOrganizacionales}
          accionCancelar={cerrarModalUnidadOrganizacional}
        />
      </CustomDialog>
      <Grid
        item
        container
        xs={12}
        direction="row"
        justifyContent="flex-end"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <IconoTooltip
            accion={() => {
              setVerFiltros(!verFiltros)
              setRealizoBusqueda(false)
              setFiltroFuncionario(undefined)
              setFiltroUnidadOrganizacional(undefined)
              setFiltroPuesto(undefined)
              setFiltroCargo([])
              setFiltroNroItem(undefined)
              setFiltroMostrarAcefalos(false)
            }}
            id="verFiltroOrganigram"
            name="btnBuscar"
            titulo="Filtros"
            icono="search"
          />
          <IconoTooltip
            accion={() => {
              actualizarOrganigrama()
            }}
            id="refresh"
            name="btnRefesh"
            titulo="Actualizar"
            icono="refresh"
          />
        </Box>
        {verFiltros && (
          <Grid item xs={12}>
            {
              <FiltroVistaOrganigrama
                idGestion={id}
                accionCorrecta={(filtros: FiltroOrganigramaType) => {
                  setFiltroFuncionario(filtros.nombreFuncionario)
                  setFiltroUnidadOrganizacional(filtros.unidadOrganizacional)
                  setFiltroPuesto(filtros.puesto)
                  setFiltroCargo(filtros.cargo)
                  setFiltroNroItem(filtros.nroItem)
                  setFiltroMostrarAcefalos(filtros.mostrarAcefalos)
                }}
              />
            }
          </Grid>
        )}
      </Grid>
      <Box>
        {dependencias?.nombre && (
          <BaseTree
            loading={loading}
            data={dependencias}
            onClickItem={(unidadOrganizacional: nodoType) => {
              listarPuestosUnidadOrganizacional(unidadOrganizacional)
            }}
            verDetalleUnidadOrganizacional={(
              unidadOrganizacional: nodoType
            ) => {
              detalleUnidadOrganizacional(unidadOrganizacional)
            }}
            verPuestoSeleccionado={(puesto: PuestoSeleccionadoType) => {
              puestoSeleccionado(puesto)
            }}
            actualizarVista={() => actualizarOrganigrama()}
            regionales={regionales}
            abrirPanelAlBuscar={realizoBusqueda}
            componenteSplitPane={<ComponentePanel />}
          />
        )}
      </Box>
    </>
  )
}
