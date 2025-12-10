import React, { useMemo, useState } from 'react'
import { useEffect } from 'react'
import {
  Grid,
  IconButton,
  useMediaQuery,
  useTheme,
  darken,
} from '@mui/material'
import { PuestoSeleccionadoType, nodoType } from './base-tree-types'
import dynamic from 'next/dynamic'

import { Box } from '@mui/system'
import { delay } from '@/common/utils'
import { Icono } from '../Icono'
import { RegionalItem } from './MapInteraction'
import { CustomDialog } from '../CustomDialog'

interface BaseOrganigramaProps {
  data: nodoType
  onClickItem: (organismo: nodoType) => void
  verDetalleUnidadOrganizacional: (organismo: nodoType) => void
  verPuestoSeleccionado: (puesto: PuestoSeleccionadoType) => void
  opcionesEnOrganismoPrincipal?: boolean
  maxZoomOut?: number
  maxZoom?: number
  opcionesToolbar?: boolean
  noDesplazarOrganigrama?: boolean
  actualizarVista?: () => void
  loading: boolean
  componenteSplitPane?: React.ReactNode
  regionales?: Array<RegionalItem>
  abrirPanelAlBuscar?: boolean
}

const OrganigramaComponent = ({
  data,
  onClickItem,
  verDetalleUnidadOrganizacional,
  verPuestoSeleccionado,
  opcionesEnOrganismoPrincipal = true,
  maxZoomOut = 0.3,
  maxZoom = 1.5,
  opcionesToolbar = true,
  noDesplazarOrganigrama = false,
  actualizarVista,
  loading,
  componenteSplitPane,
  regionales,
  abrirPanelAlBuscar,
}: BaseOrganigramaProps) => {
  const [pantallaCompleta, setPantallaCompleta] = useState<boolean>(false)
  const [mostrarPanelDerecho, setMostrarPanelDerecho] = useState(false)

  const [itemSeleccionado, setItemSeleccionado] = useState<nodoType | null>(
    null
  )

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))

  const [sizes, setSizes] = useState([200, 0])

  useEffect(() => {
    if (abrirPanelAlBuscar) {
      setMostrarPanelDerecho(true)
    }
  }, [abrirPanelAlBuscar])

  const NodoInicialTreeComponent = useMemo(
    () =>
      dynamic(() => import('./NodoPrincipal'), {
        ssr: false,
      }),
    []
  )

  const componenteNodoInicialOrganigrama = [
    <NodoInicialTreeComponent
      key={'nodo-inicial'}
      loading={loading}
      data={data}
      verDetalleUnidadOrganizacional={verDetalleUnidadOrganizacional}
      opcionesEnOrganismoPrincipal={opcionesEnOrganismoPrincipal}
      maxZoomOut={maxZoomOut}
      maxZoom={maxZoom}
      opcionesToolbar={opcionesToolbar}
      noDesplazarOrganigrama={noDesplazarOrganigrama}
      pantallaCompleta={pantallaCompleta}
      mostrarPantallaCompleta={async () => {
        setPantallaCompleta(!pantallaCompleta)
        if (!pantallaCompleta) {
          setSizes([500, 0])
          setPantallaCompleta(false)
          await delay(500)
          if (!xs && !sm && itemSeleccionado) setSizes([500, 200])
          setPantallaCompleta(true)
        }
      }}
      onClickItem={(organismo) => {
        setMostrarPanelDerecho(true)
        if (organismo?.id === itemSeleccionado?.id) {
          setSizes([500, 0])
          setItemSeleccionado(null)
        } else {
          onClickItem(organismo)
          if (xs && sm) {
            setSizes([500, 0])
          }
          if (sizes[1] === 0) {
            setSizes([500, pantallaCompleta ? 200 : 300])
          }
          setItemSeleccionado(organismo)
        }
      }}
      verPuestoSeleccionado={(puesto) => {
        setMostrarPanelDerecho(true)
        if (puesto) {
          verPuestoSeleccionado(puesto)
          if (xs && sm) {
            setSizes([500, 0])
          }
          if (sizes[1] === 0) {
            setSizes([500, pantallaCompleta ? 200 : 300])
          }
        }
      }}
      idOrganismoSeleccionado={itemSeleccionado?.id}
      actualizarVista={actualizarVista}
      regionales={regionales}
    />,
  ]
  const isDarkTheme = theme.palette.mode === 'dark'

  const altoCerrar = '42px'
  const heightOrganigramaPanel = pantallaCompleta
    ? `calc(100vh - 90px - ${altoCerrar})`
    : `calc(100vh - 176px - ${altoCerrar})`

  const vistaSplitPaneV2 = (
    <>
      <Grid container paddingX={pantallaCompleta ? 3 : 0}>
        <Grid
          item
          xs={12}
          sm={mostrarPanelDerecho ? 7 : 12}
          md={mostrarPanelDerecho ? 8 : 12}
        >
          <Box
            display={'flex'}
            justifyContent={'right'}
            sx={{ height: altoCerrar }}
          >
            {!mostrarPanelDerecho && mdUp && (
              <Box
                sx={{
                  border: `solid ${theme.palette.divider}`,
                  borderWidth: '1px 1px 0px 1px',
                }}
              >
                <IconButton
                  onClick={() => setMostrarPanelDerecho(!mostrarPanelDerecho)}
                  color={'primary'}
                >
                  <Icono color={'primary'}>chevron_left</Icono>
                </IconButton>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: theme.palette.background.paper,
              border: `solid ${theme.palette.divider} 1px`,
              minHeight: '350px',
              height: heightOrganigramaPanel,
              overflow: 'auto',
              borderRadius: '15px',
            }}
          >
            {componenteNodoInicialOrganigrama}
          </Box>
        </Grid>

        <Grid
          item
          sm={mostrarPanelDerecho ? 5 : 0}
          md={mostrarPanelDerecho ? 4 : 0}
          sx={{ display: mostrarPanelDerecho ? 'block' : 'none' }}
        >
          <Box sx={{ height: altoCerrar }} ml={2}>
            <Grid
              container
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box
                sx={{
                  border: `solid ${theme.palette.divider}`,
                  borderWidth: '1px 1px 0px 1px',
                }}
              >
                <IconButton
                  onClick={() => setMostrarPanelDerecho(!mostrarPanelDerecho)}
                  color={'primary'}
                >
                  <Icono color={'primary'}>chevron_right</Icono>
                </IconButton>
              </Box>
            </Grid>
          </Box>
          <Box
            ml={2}
            sx={{
              backgroundColor: theme.palette.background.paper,
              border: `solid ${theme.palette.divider} 1px`,
              borderRadius: '15px',
              minHeight: '350px',
              height: heightOrganigramaPanel,
              overflow: 'auto',
              padding: 2,
              overflowY: 'auto',
              overflowX: 'hidden',
              '&::-webkit-scrollbar': {
                width: '0.7em',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: !isDarkTheme ? '#CECFCE' : '#919296',
                borderRadius: '5px',
              },
              '&::-webkit-scrollbar-thumb:hover': {
                backgroundColor: darken('#CECFCE', 0.08),
              },
            }}
          >
            {componenteSplitPane}
          </Box>
        </Grid>
      </Grid>
    </>
  )

  useEffect(() => {
    if (xs || sm) {
      setSizes([500, 0])
    }
  }, [xs, sm])

  return (
    <>
      <CustomDialog
        title={'Organigrama'}
        handleClose={() => {
          setPantallaCompleta(false)
        }}
        isOpen={pantallaCompleta}
        fullScreen={true}
      >
        {vistaSplitPaneV2}
      </CustomDialog>
      {!mdUp && (
        <CustomDialog
          title={'Asignar Puestos'}
          handleClose={() => {
            setMostrarPanelDerecho(false)
          }}
          isOpen={mostrarPanelDerecho}
        >
          <Box sx={{ padding: 3 }}>{componenteSplitPane}</Box>
        </CustomDialog>
      )}

      <Box>{!pantallaCompleta && vistaSplitPaneV2}</Box>
    </>
  )
}

export default OrganigramaComponent
