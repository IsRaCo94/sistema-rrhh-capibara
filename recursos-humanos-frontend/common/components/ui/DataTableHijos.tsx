import React, { ReactNode, useEffect, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  Checkbox,
  Collapse,
  Fade,
  FormControlLabel,
  Grid,
  IconButton,
  SxProps,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ListSkeleton, TableSkeletonBody } from './CustomSkeleton'
import { Icono } from './Icono'
import { CriterioOrdenType } from '../../types/ordenTypes'
import { ToggleOrden } from '../../utils/order'
import {
  ExpandMore,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material'
import { ContenidoCardListaMobile } from './ContenidoCardListaMobile'

interface ContenidoTablaHijo {
  contenido: Array<ReactNode>
  colorFila?: string
  seleccionable?: boolean
  contenidoHijo: Array<ContenidoTablaHijo>
}

export interface CustomDataTableType {
  id: string
  error?: boolean
  cargando?: boolean
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  columnasHijos?: Array<CriterioOrdenType>
  hijos: boolean
  contenidoTabla: Array<ContenidoTablaHijo>
  paginacion?: ReactNode
  dense?: boolean
  sxContainer?: SxProps
  sxCell?: SxProps
  sxTableHead?: SxProps
  sxTableContainer?: SxProps
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
}

const StyledTableCell = styled(TableCell)(() => ({
  paddingTop: '2rem',
}))

const StyledTableRow = styled(TableRow)(() => ({
  // hide last border
  // '&:last-child td, &:last-child th': {
  //   border: 0,
  // },
}))

export const DataTableHijos = ({
  id,
  error = false,
  cargando = false,
  columnas,
  columnasHijos = [],
  hijos = false,
  cambioOrdenCriterios,
  contenidoTabla,
  paginacion,
  dense = false,
  sxContainer = {},
  sxCell = {},
  sxTableHead = {},
  sxTableContainer,
  seleccionable,
  seleccionados,
}: CustomDataTableType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [openIndices, setOpenIndices] = useState<Array<boolean>>([])
  const defaultContainerStyles = {
    borderRadius: 2,
    pt: 0,
    backgroundColor: xs
      ? {
          sm: 'inherit',
          xs: 'inherit',
        }
      : {},
    pl: sxTableContainer ? {} : { sm: 3, md: 3, xl: 3 },
    pr: sxTableContainer ? {} : { sm: 3, md: 3, xl: 3 },
    pb: sxTableContainer ? {} : { sm: 2, md: 2, xl: 2 },
    mb: sxTableContainer ? {} : { sm: 3, md: 3, xl: 3 },
  }

  const handleDropDown = (indice: number) => {
    const index = indice
    setOpenIndices((prev) => {
      const newState = [...prev]
      newState[index] = !newState[index]
      return newState
    })
  }

  useEffect(
    () => {
      if (!cargando) {
        setOpenIndices(new Array(contenidoTabla.length).fill(false))
        setIndicesSeleccionados(new Array(contenidoTabla.length).fill(false))
        setTodoSeleccionado(false)
      }
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [cargando, contenidoTabla.length]
  )

  const [indicesSeleccionados, setIndicesSeleccionados] = useState<
    Array<boolean>
  >([])

  const [todoSeleccionado, setTodoSeleccionado] = useState(false)

  const cambiarTodoSeleccionado = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setTodoSeleccionado(event.target.checked)
    setIndicesSeleccionados(
      new Array(contenidoTabla.length).fill(event.target.checked)
    )
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const index = Number(event.target.name)
    setIndicesSeleccionados((prev) => {
      const newState = [...prev]
      newState[index] = event.target.checked
      return newState
    })
  }

  useEffect(
    () => {
      // imprimir(`indicesSeleccionados`, indicesSeleccionados)
      if (seleccionados) {
        seleccionados(
          indicesSeleccionados.reduce(
            (resulltado: Array<number>, value, index) => {
              if (value) {
                resulltado.push(index)
              }
              return resulltado
            },
            []
          )
        )
      }

      if (
        indicesSeleccionados.filter((value) => value).length ==
        indicesSeleccionados.length
      ) {
        setTodoSeleccionado(true)
      }

      if (
        indicesSeleccionados.filter((value) => value).length <
        indicesSeleccionados.length
      ) {
        setTodoSeleccionado(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(indicesSeleccionados)]
  )

  return (
    <>
      {/*Contenedor de la tabla*/}
      {error ? (
        <TableContainer
          id={id}
          component={Card}
          sx={{
            ...defaultContainerStyles,
            ...sxContainer,
          }}
        >
          <Table>
            <TableBody>
              <StyledTableRow>
                <StyledTableCell />
              </StyledTableRow>
              <StyledTableRow>
                <StyledTableCell>
                  <Grid
                    container
                    spacing={0}
                    direction="column"
                    alignItems="center"
                    justifyContent="center"
                    justifyItems={'center'}
                  >
                    <Grid item xs={3} xl={4}>
                      <Typography
                        variant={'subtitle2'}
                        component="h1"
                        noWrap={true}
                        alignItems={'center'}
                      >
                        {`Error obteniendo información`}
                      </Typography>
                    </Grid>
                  </Grid>
                </StyledTableCell>
              </StyledTableRow>
            </TableBody>
          </Table>
        </TableContainer>
      ) : contenidoTabla.length == 0 && !cargando ? (
        <TableContainer
          component={Card}
          sx={{
            ...defaultContainerStyles,
            ...sxContainer,
          }}
        >
          <Table>
            <TableBody>
              <TableRow>
                <TableCell />
              </TableRow>
              <TableRow>
                <TableCell>
                  <Grid
                    container
                    spacing={0}
                    direction="column"
                    alignItems="center"
                    justifyContent="center"
                    justifyItems={'center'}
                  >
                    <Grid item xs={3} xl={4}>
                      <Typography
                        variant={'subtitle2'}
                        noWrap={true}
                        alignItems={'center'}
                      >
                        {`Sin registros`}
                      </Typography>
                    </Grid>
                  </Grid>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Box>
          {xs ? (
            cargando ? (
              <ListSkeleton filas={10} />
            ) : (
              <>
                {seleccionable && (
                  <Grid container item xs={12} pb={1}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={todoSeleccionado}
                          disabled={cargando}
                          onChange={cambiarTodoSeleccionado}
                          indeterminate={
                            indicesSeleccionados.filter((value) => value)
                              .length > 0 &&
                            indicesSeleccionados.filter((value) => !value)
                              .length > 0
                          }
                        />
                      }
                      label={'Seleccionar todo'}
                    />
                  </Grid>
                )}

                {contenidoTabla.map((contenidoFila, index) => {
                  return (
                    <React.Fragment key={`contenido-mobile-${index}`}>
                      {hijos && contenidoFila?.contenidoHijo?.length > 0 ? (
                        <Grid container item xs={12}>
                          <Grid item xs={12}>
                            <ContenidoCardListaMobile
                              key={`card-mobile-am-${index}`}
                              index={index}
                              columnas={columnas}
                              contenidoFila={contenidoFila}
                              color={contenidoFila.colorFila}
                              seleccionable={seleccionable}
                              indicesSeleccionados={indicesSeleccionados}
                              handleChange={handleChange}
                              child={
                                <Grid item xs={12}>
                                  <Accordion
                                    sx={{
                                      borderRadius: 3,
                                      bgcolor: contenidoFila.colorFila,
                                      m: 0,
                                      p: 0,
                                      boxShadow: 'none',
                                    }}
                                  >
                                    <AccordionSummary
                                      expandIcon={<ExpandMore />}
                                      aria-controls="panel1-content"
                                      id="panel1-header"
                                      sx={{ boxShadow: 'none' }}
                                    ></AccordionSummary>
                                    <AccordionDetails sx={{ m: 0, p: 0 }}>
                                      {contenidoFila.contenidoHijo.map(
                                        (contenido, indexContenidoHijo) => {
                                          return (
                                            <ContenidoCardListaMobile
                                              key={`card-mobile-hijos-${indexContenidoHijo}`}
                                              index={indexContenidoHijo}
                                              columnas={columnas}
                                              contenidoFila={contenido}
                                              color={contenido.colorFila}
                                            />
                                          )
                                        }
                                      )}
                                    </AccordionDetails>
                                  </Accordion>
                                </Grid>
                              }
                            />
                          </Grid>
                        </Grid>
                      ) : (
                        <ContenidoCardListaMobile
                          key={`card-mobile-ss-${index}`}
                          index={index}
                          columnas={columnas}
                          contenidoFila={contenidoFila}
                          color={contenidoFila.colorFila}
                          seleccionable={contenidoFila.seleccionable}
                          indicesSeleccionados={indicesSeleccionados}
                          handleChange={handleChange}
                        />
                      )}
                    </React.Fragment>
                  )
                })}
                <Box
                  key="paginacion-ss-am"
                  sx={{
                    p: 1,
                  }}
                >
                  {paginacion}
                </Box>
              </>
            )
          ) : (
            <TableContainer
              component={Card}
              sx={{
                ...defaultContainerStyles,
                ...sxTableContainer,
              }}
            >
              <Table size={dense ? 'small' : 'medium'}>
                <TableHead
                  sx={{
                    ...sxTableHead,
                  }}
                >
                  <TableRow>
                    {seleccionable && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={todoSeleccionado}
                          disabled={cargando}
                          onChange={cambiarTodoSeleccionado}
                          indeterminate={
                            indicesSeleccionados.filter((value) => value)
                              .length > 0 &&
                            indicesSeleccionados.filter((value) => !value)
                              .length > 0
                          }
                        />
                      </TableCell>
                    )}
                    {columnas.map((columna, index) => {
                      if (columna.hide) return
                      return (
                        <TableCell key={`cabecera-id-${index}`}>
                          {columna.ordenar ? (
                            <Button
                              disabled={cargando}
                              style={{
                                justifyContent: 'flex-start',
                                minWidth: '0',
                                padding: '0 1',
                              }}
                              onClick={() => {
                                const nuevosCriterios = [...columnas] // crea una copia del array original

                                if (cambioOrdenCriterios) {
                                  cambioOrdenCriterios(
                                    nuevosCriterios.map((value, indice) => ({
                                      ...value,
                                      ...{
                                        orden:
                                          index == indice
                                            ? ToggleOrden(value.orden)
                                            : undefined,
                                      },
                                    }))
                                  )
                                }
                              }}
                            >
                              <Typography
                                variant={'subtitle2'}
                                fontWeight={600}
                                sx={{
                                  fontSize: {
                                    xs: '0.75rem',
                                    sm: '0.75rem',
                                    md: '0.75rem',
                                    lg: '0.80rem',
                                    xl: '0.80rem',
                                  },
                                  textTransform: 'none',
                                }}
                                align={'left'}
                              >
                                {columna.nombre}
                              </Typography>
                              {columna.orden && <Box width={'10px'} />}
                              {columna.orden && (
                                <Icono fontSize={'inherit'} color={'secondary'}>
                                  {columna.orden == 'asc' ? 'north' : 'south'}
                                </Icono>
                              )}
                            </Button>
                          ) : (
                            <Typography
                              variant={'subtitle2'}
                              fontWeight={600}
                              sx={{
                                fontSize: {
                                  xs: '0.75rem',
                                  sm: '0.75rem',
                                  md: '0.75rem',
                                  lg: '0.80rem',
                                  xl: '0.78rem',
                                },
                                textTransform: 'none',
                              }}
                              align={'left'}
                            >
                              {columna.nombre}
                            </Typography>
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                </TableHead>
                {cargando ? (
                  <TableSkeletonBody
                    filas={10}
                    columnas={columnas.length + (seleccionable ? 1 : 0)}
                  />
                ) : (
                  <TableBody>
                    {contenidoTabla.map(
                      (contenidoFila, indexContenidoTabla) => {
                        return (
                          <React.Fragment
                            key={`contenidodoHijo${indexContenidoTabla}`}
                          >
                            <StyledTableRow
                              key={`row-id-hijo-${indexContenidoTabla}`}
                              hover={contenidoFila.colorFila ? false : true}
                              sx={{ background: contenidoFila.colorFila }}
                            >
                              {seleccionable && (
                                <TableCell
                                  key={`row-id-check-${indexContenidoTabla}`}
                                  padding="checkbox"
                                >
                                  {contenidoFila.seleccionable ? (
                                    <Fade in={!cargando} timeout={1000}>
                                      <Box>
                                        {indicesSeleccionados.length >
                                          indexContenidoTabla && (
                                          <Checkbox
                                            checked={
                                              indicesSeleccionados[
                                                indexContenidoTabla
                                              ]
                                            }
                                            disabled={cargando}
                                            onChange={handleChange}
                                            name={`${indexContenidoTabla}`}
                                          />
                                        )}
                                      </Box>
                                    </Fade>
                                  ) : (
                                    <Box />
                                  )}
                                </TableCell>
                              )}
                              {hijos &&
                                contenidoFila?.contenidoHijo?.length > 0 && (
                                  <TableCell
                                    key={`row-id-desplegar-${indexContenidoTabla}`}
                                    align={'left'}
                                  >
                                    <IconButton
                                      aria-label="expand row"
                                      size="small"
                                      onClick={() =>
                                        handleDropDown(indexContenidoTabla)
                                      }
                                    >
                                      {openIndices[indexContenidoTabla] ? (
                                        <KeyboardArrowUp />
                                      ) : (
                                        <KeyboardArrowDown />
                                      )}
                                    </IconButton>
                                  </TableCell>
                                )}
                              {contenidoFila.contenido.map(
                                (contenido, indexContenidoFila) => {
                                  const column = columnas[indexContenidoFila]
                                  if (column?.hide) return
                                  return (
                                    <TableCell
                                      key={`celda-id-${indexContenidoTabla}-${indexContenidoFila}`}
                                      sx={{
                                        ...sxCell,
                                      }}
                                    >
                                      <Fade in={!cargando} timeout={1000}>
                                        <Box>{contenido}</Box>
                                      </Fade>
                                    </TableCell>
                                  )
                                }
                              )}
                            </StyledTableRow>
                            {hijos &&
                              contenidoFila?.contenidoHijo?.length > 0 && (
                                <StyledTableRow
                                  key={`row-id-cabecera-${indexContenidoTabla}`}
                                  hover={true}
                                >
                                  <TableCell
                                    key={`cell-id-hijo-${indexContenidoTabla}`}
                                    style={{
                                      paddingLeft: 0,
                                      paddingBottom: 0,
                                      paddingTop: 0,
                                    }}
                                    colSpan={12}
                                  >
                                    <Collapse
                                      key={`colapse-id-hijo-${indexContenidoTabla}`}
                                      in={openIndices[indexContenidoTabla]}
                                      timeout="auto"
                                      unmountOnExit
                                    >
                                      <Table
                                        key={`table-id-hijo-${indexContenidoTabla}`}
                                        size={dense ? 'small' : 'medium'}
                                        sx={{
                                          borderLeft: `5px solid ${'#FF9800'}`,
                                          '&:hover': {
                                            cursor: 'pointer',
                                            '.more-vert-icon-2': {
                                              opacity: 1,
                                              transition: 'opacity 0.5s',
                                            },
                                          },
                                        }}
                                      >
                                        <TableHead>
                                          <TableRow>
                                            {columnasHijos.map(
                                              (columna, index) => {
                                                return (
                                                  <TableCell
                                                    key={`cabecera-id-hijo-${index}`}
                                                  >
                                                    <Typography
                                                      variant={'subtitle2'}
                                                      fontWeight={600}
                                                      sx={{
                                                        fontSize: {
                                                          xs: '0.50rem',
                                                          sm: '0.75rem',
                                                          md: '0.75rem',
                                                          lg: '0.80rem',
                                                          xl: '0.78rem',
                                                        },
                                                        textTransform: 'none',
                                                      }}
                                                      align={'left'}
                                                    >
                                                      {columna.nombre}
                                                    </Typography>
                                                  </TableCell>
                                                )
                                              }
                                            )}
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {contenidoFila.contenidoHijo.map(
                                            (contenido, indexContenidoFila) => {
                                              return (
                                                <StyledTableRow
                                                  key={`row-id-hijo-${indexContenidoFila}`}
                                                  sx={{
                                                    background:
                                                      contenido.colorFila,
                                                  }}
                                                >
                                                  {contenido.contenido.map(
                                                    (
                                                      contenido,
                                                      indexContenido
                                                    ) => {
                                                      return (
                                                        <TableCell
                                                          key={`celda-id-hijo-${indexContenidoFila}-${indexContenido}`}
                                                          sx={{
                                                            ...sxCell,
                                                          }}
                                                        >
                                                          <Fade
                                                            in={!cargando}
                                                            timeout={1000}
                                                          >
                                                            <Box>
                                                              {contenido}
                                                            </Box>
                                                          </Fade>
                                                        </TableCell>
                                                      )
                                                    }
                                                  )}
                                                </StyledTableRow>
                                              )
                                            }
                                          )}
                                        </TableBody>
                                      </Table>
                                    </Collapse>
                                  </TableCell>
                                </StyledTableRow>
                              )}
                          </React.Fragment>
                        )
                      }
                    )}
                  </TableBody>
                )}
              </Table>
              <Box
                key="paginacion-ss"
                sx={{
                  p: 1,
                }}
              >
                {paginacion}
              </Box>
            </TableContainer>
          )}
        </Box>
      )}
    </>
  )
}
