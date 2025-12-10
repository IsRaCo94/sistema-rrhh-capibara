import React, { useMemo, useRef, useState } from 'react'
import { Tree } from 'react-organizational-chart'
import {
  AppBar,
  Box,
  CircularProgress,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Toolbar,
  Tooltip,
  Typography,
  darken,
  useTheme,
} from '@mui/material'
import { Stack } from '@mui/system'
import { nodoType } from './base-tree-types'
import { IconoTooltip } from '../botones/IconoTooltip'
import { Icono } from '../Icono'
import dynamic from 'next/dynamic'
import { RegionalItem } from './MapInteraction'
import { delay } from '@/common/utils'

export interface BaseTreeProps {
  data: nodoType
  agregarDependencia: (organismoPadre: nodoType) => void
  editarDependencia: (organismo: nodoType) => void
  inactivarDependencia: (organismo: nodoType) => void
  onClickItem: (organismo: nodoType) => void
  opcionesEnOrganismoPrincipal?: boolean
  maxZoomOut?: number
  maxZoom?: number
  opcionesToolbar?: boolean
  noDesplazarOrganigrama?: boolean
  mostrarPantallaCompleta: () => void
  pantallaCompleta: boolean
  loading: boolean
  actualizarVista?: () => void
  idOrganismoSeleccionado?: string
  regionales?: Array<RegionalItem>
}

const MapInteractionComponent = dynamic(() => import('./MapInteraction'), {
  ssr: false,
})

const NodoInicialTreeComponent = ({
  data,
  agregarDependencia,
  editarDependencia,
  inactivarDependencia,
  onClickItem,
  opcionesEnOrganismoPrincipal = true,
  maxZoomOut = 0.2,
  maxZoom = 1.5,
  opcionesToolbar = true,
  noDesplazarOrganigrama = false,
  mostrarPantallaCompleta,
  pantallaCompleta,
  loading,
  actualizarVista,
  idOrganismoSeleccionado,
  regionales,
}: BaseTreeProps) => {
  const [expanded, setExpanded] = React.useState(true)

  const handleExpandClick = () => {
    setExpanded(!expanded)
  }
  const treeRef = useRef(null)

  const theme = useTheme()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const desplegarMenuOpciones = (event: React.MouseEvent<HTMLElement>) => {
    if (!agregarDependencia && !editarDependencia && !inactivarDependencia)
      return
    setAnchorEl(event.currentTarget)
  }

  const cerrarMenuOpciones = () => {
    setAnchorEl(null)
  }

  const NodoArbol = useMemo(
    () => dynamic(() => import('./NodoArbol'), { ssr: false }),
    []
  )

  const colorTema = theme.palette.primary.main

  return (
    <>
      <Paper
        className="grid-container"
        elevation={0}
        sx={{
          width: '100%',
          height: '100%',
        }}
      >
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="40vh"
          >
            <CircularProgress />
          </Box>
        ) : (
          <MapInteractionComponent
            maxZoomScale={maxZoom}
            mimZoomScale={maxZoomOut}
            preload={loading}
            siglaOrganigrama={data.sigla}
            opcionesToolbar={opcionesToolbar}
            noDesplazarOrganigrama={noDesplazarOrganigrama}
            maximizarPantalla={() => {
              mostrarPantallaCompleta()
            }}
            pantallaCompleta={pantallaCompleta}
            gridRef={treeRef}
            actualizarVista={actualizarVista}
            focusInRef={!expanded}
            regionales={regionales}
          >
            <Tree
              lineWidth={'2px'}
              lineColor={theme.palette.grey[400]}
              lineBorderRadius={'10px'}
              label={
                <Stack
                  direction={'column'}
                  sx={{ width: '275px', display: 'inline-flex' }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    desplegarMenuOpciones(e)
                  }}
                >
                  <AppBar
                    position="static"
                    style={{
                      borderRadius: '7px 7px 0 0',
                      backgroundColor:
                        data.estado === 'INACTIVO'
                          ? '#aeaead'
                          : data.color
                            ? darken(data.color, 0.3)
                            : `${colorTema}`,
                    }}
                  >
                    <Toolbar
                      style={{
                        minHeight: '40px',
                        paddingRight: 0,
                      }}
                    >
                      {data.esUnidadRecursosHumanos && (
                        <Grid justifyContent="flex-start">
                          <Icono
                            style={{
                              color: `${theme.palette.getContrastText(
                                theme.palette.primary.main
                              )}`,
                            }}
                          >
                            track_changes
                          </Icono>
                        </Grid>
                      )}
                      <Grid
                        ref={treeRef}
                        container
                        justifyContent="center"
                        alignItems="center"
                        style={{ cursor: 'pointer' }}
                      >
                        <Typography
                          variant="subtitle2"
                          align="center"
                          sx={{ flexGrow: 1, fontWeight: 'bold' }}
                          color={theme.palette.getContrastText(
                            data.color ? data.color : theme.palette.primary.main
                          )}
                        >
                          {data.sigla}
                        </Typography>
                      </Grid>

                      {opcionesEnOrganismoPrincipal && (
                        <Tooltip title="Opciones">
                          <IconButton onClick={desplegarMenuOpciones}>
                            <Icono
                              style={{
                                color: `${theme.palette.getContrastText(
                                  theme.palette.primary.main
                                )}`,
                              }}
                            >
                              more_vert
                            </Icono>
                          </IconButton>
                        </Tooltip>
                      )}

                      <Menu
                        id="menu-organismo-inicial"
                        anchorEl={anchorEl}
                        anchorOrigin={{
                          vertical: 'top',
                          horizontal: 'right',
                        }}
                        transformOrigin={{
                          vertical: 'top',
                          horizontal: 'left',
                        }}
                        open={Boolean(anchorEl)}
                        onClose={() => {
                          setAnchorEl(null)
                        }}
                        autoFocus={false}
                      >
                        <MenuItem
                          id={`cargos-organismo`}
                          sx={{
                            p: 1,
                            ml: 0,
                            '&.MuiButtonBase-root:hover': {
                              bgcolor: 'transparent',
                            },
                          }}
                          onClick={async () => {
                            if (onClickItem && data) {
                              onClickItem(data)
                              await delay(500)
                              cerrarMenuOpciones()
                            }
                          }}
                        >
                          <Icono>badge</Icono>
                          <Box width={'10px'} />
                          <Typography variant={'subtitle2'}>
                            Ver puestos
                          </Typography>
                        </MenuItem>
                        {data.permisoAgregar && (
                          <MenuItem
                            id="agregarDependenciaInicial"
                            sx={{
                              p: 1,
                              ml: 0,
                              '&.MuiButtonBase-root:hover': {
                                bgcolor: 'transparent',
                              },
                            }}
                            onClick={() => {
                              agregarDependencia(data)
                              setAnchorEl(null)
                            }}
                          >
                            <Icono>add</Icono>
                            <Box width={'10px'} />
                            <Typography variant={'subtitle2'}>
                              Agregar
                            </Typography>
                          </MenuItem>
                        )}
                        {data.permisoEditar && (
                          <MenuItem
                            id="editarDependenciaInicial"
                            sx={{
                              p: 1,
                              ml: 0,
                              '&.MuiButtonBase-root:hover': {
                                bgcolor: 'transparent',
                              },
                            }}
                            onClick={() => {
                              editarDependencia(data)
                              setAnchorEl(null)
                            }}
                          >
                            <Icono>edit</Icono>
                            <Box width={'10px'} />
                            <Typography variant={'subtitle2'}>
                              Editar{' '}
                            </Typography>
                          </MenuItem>
                        )}
                        {data.permisoActualizarEstado && (
                          <MenuItem
                            id="estadoDependenciaInicial"
                            sx={{
                              p: 1,
                              ml: 0,
                              '&.MuiButtonBase-root:hover': {
                                bgcolor: 'transparent',
                              },
                            }}
                            onClick={() => {
                              inactivarDependencia(data || '')
                              setAnchorEl(null)
                            }}
                          >
                            <IconoTooltip
                              id={'editarEstadoOrganismoInicial'}
                              titulo={
                                data.estado == 'ACTIVO'
                                  ? 'Inactivar'
                                  : 'Activar'
                              }
                              color={
                                data.estado == 'ACTIVO' ? 'success' : 'error'
                              }
                              accion={() => {
                                inactivarDependencia(data || '')
                                setAnchorEl(null)
                              }}
                              icono={
                                data.estado == 'ACTIVO'
                                  ? 'toggle_on'
                                  : 'toggle_off'
                              }
                              name={
                                data.estado == 'ACTIVO'
                                  ? 'Inactivar organismo'
                                  : 'Activar organismo'
                              }
                            />
                            <Box width={'10px'} />
                            <Typography variant={'subtitle2'}>
                              {data.estado == 'ACTIVO'
                                ? 'Inactivar'
                                : 'Activar'}
                            </Typography>
                          </MenuItem>
                        )}
                      </Menu>
                    </Toolbar>
                  </AppBar>
                  <Grid container justifyContent="center" alignItems="center">
                    <div
                      style={{
                        width: '275px',
                        border:
                          data.estado === 'INACTIVO'
                            ? '1px solid #aeaead'
                            : data.color
                              ? `1px solid ${darken(data.color, 0.3)}`
                              : `1px solid ${darken(colorTema, 0.3)}`,
                        padding: '2px 8px 15px 8px',
                        borderRadius: '0 0 7px 7px',
                        cursor: 'pointer',
                      }}
                      onClick={handleExpandClick}
                    >
                      <small
                        style={{
                          color: data.estado === 'INACTIVO' ? '#aeaead' : '',
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          align="center"
                          sx={{
                            marginTop: '5px',
                          }}
                        >
                          {data?.nombre ? data.nombre : 'Sin nombre'}
                        </Typography>
                      </small>
                      {data?.dependencias &&
                        data?.dependencias?.length > 0 &&
                        !expanded && (
                          <Icono
                            style={{
                              position: 'absolute',
                              bottom: '-10px',
                              left: '50%',
                              padding: '0',
                              margin: '0',
                              transform: 'translateX(-50%)',
                              backgroundColor: data.color
                                ? data.color
                                : colorTema,
                              zIndex: 1,
                              color: theme.palette.getContrastText(
                                data.color || theme.palette.primary.main
                              ),
                              borderRadius: '50%',
                            }}
                          >
                            {expanded
                              ? 'keyboard_arrow_up'
                              : 'keyboard_arrow_down'}
                          </Icono>
                        )}
                    </div>
                  </Grid>
                </Stack>
              }
            >
              {expanded ? (
                <NodoArbol
                  dependencias={data.dependencias as nodoType[]}
                  agregarDependencia={(organismoPadre: nodoType) => {
                    agregarDependencia(organismoPadre)
                  }}
                  editarDependencia={(organismo: nodoType) => {
                    editarDependencia(organismo)
                  }}
                  inactivarDependencia={(organismo: nodoType) => {
                    inactivarDependencia(organismo)
                  }}
                  onClickItem={(organismo: nodoType) => {
                    onClickItem(organismo)
                  }}
                  idOrganismoSeleccionado={idOrganismoSeleccionado}
                />
              ) : null}
            </Tree>
          </MapInteractionComponent>
        )}
      </Paper>
    </>
  )
}

export default NodoInicialTreeComponent
