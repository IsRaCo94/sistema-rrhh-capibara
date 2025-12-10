import React, { ReactNode, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Fade,
  Grid,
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
import { imprimir } from '../../utils/imprimir'
import { useThemeContext } from '../../../context/ui/ThemeContext'
import { alpha } from '@mui/material/styles'

export interface CustomDataTableType {
  titulo?: string
  subTitulo?: string
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  accionesSeleccionas?: Array<ReactNode>
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  filtros?: ReactNode
  info?: ReactNode
  contenidoTabla: Array<Array<ReactNode | string>>
  paginacion?: ReactNode
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
}

const StyledTableCell = styled(TableCell)(() => ({
  paddingTop: '2rem',
}))

const StyledTableRow = styled(TableRow)(() => ({
  // hide last border
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}))

export const TablaConEstilo = ({
  titulo,
  subTitulo,
  error = false,
  cargando = false,
  acciones = [],
  accionesSeleccionas = [],
  columnas,
  cambioOrdenCriterios,
  info,
  filtros,
  contenidoTabla,
  paginacion,
  seleccionable,
  seleccionados,
}: CustomDataTableType) => {
  const coloresFondoClaro = {
    primary: '#cce1df',
    secondary: '#DFDCEE',
    info: '#e5f6fdff',
    warning: '#FAE0B2',
    error: '#fec1c0ff',
    success: '#4caf50',
    inherit: '#f1d1d1',
  }
  const coloresFondoOscuro = {
    primary: '#004F47',
    secondary: '#400E52',
    info: '#283E6B',
    warning: '#5E3B19',
    error: '#542127',
    success: '#285439',
    inherit: '#f1d1d1',
  }
  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [todoSeleccionado, setTodoSeleccionado] = useState(false)

  const cambiarTodoSeleccionado = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setTodoSeleccionado(event.target.checked)
  }

  const [indicesSeleccionados, setIndicesSeleccionados] = useState<
    Array<boolean>
  >([])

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
      )
        setTodoSeleccionado(true)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(indicesSeleccionados)]
  )

  useEffect(
    () => {
      imprimir(`todoSeleccionado: `, todoSeleccionado)
      setIndicesSeleccionados(
        new Array(contenidoTabla.length).fill(todoSeleccionado)
      )
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [todoSeleccionado]
  )

  useEffect(
    () => {
      if (!cargando) {
        setIndicesSeleccionados(new Array(contenidoTabla.length).fill(false))
        setTodoSeleccionado(false)
      }
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [cargando, contenidoTabla.length]
  )

  const obtenerColor = (contenidoFila: any): string => {
    return contenidoFila === 'info'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['info'], 1)
        : alpha(coloresFondoClaro['info'], 1)
      : contenidoFila === 'warning'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['warning'], 1)
        : alpha(coloresFondoClaro['warning'], 1)
      : contenidoFila === 'error'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['error'], 1)
        : alpha(coloresFondoClaro['error'], 1)
      : contenidoFila === 'inherit'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['inherit'], 1)
        : alpha(coloresFondoClaro['inherit'], 1)
      : contenidoFila === 'success'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['success'], 1)
        : alpha(coloresFondoClaro['success'], 1)
      : contenidoFila === 'primary'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['primary'], 1)
        : alpha(coloresFondoClaro['primary'], 1)
      : contenidoFila === 'secondary'
      ? themeMode === 'dark'
        ? alpha(coloresFondoOscuro['secondary'], 1)
        : alpha(coloresFondoClaro['secondary'], 1)
      : ''
  }
  const colorCampos = (color: any, contenido: any) => {
    if (typeof contenido !== 'string') return undefined
    if (contenido.toString().trim() === 'No Marcó') return obtenerColor(color)
    return undefined
  }

  return (
    <Box sx={{ pb: 2 }}>
      {/*título y acciones*/}
      <Grid
        container
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        {seleccionable &&
        indicesSeleccionados.filter((value) => value).length > 0 ? (
          <>
            <Grid item xs="auto" sx={{ marginRight: 'auto' }}>
              <Typography
                key={'contador'}
                variant={'subtitle2'}
                sx={{ flex: '1 1 100%' }}
              >
                {`${
                  indicesSeleccionados.filter((value) => value).length
                } seleccionados`}
              </Typography>
            </Grid>
            {accionesSeleccionas.map((accion, index) => (
              <Grid key={`accion-id-${index}`}>{accion}</Grid>
            ))}
          </>
        ) : (
          <>
            <Grid item xs="auto" sx={{ marginRight: 'auto' }}>
              <Typography variant={'h5'} sx={{ fontWeight: 'medium', pl: 1 }}>
                {`${titulo}`}
                {subTitulo ? (
                  <Typography
                    variant={'subtitle2'}
                    sx={{ fontWeight: 'medium', pl: 1, textAlign: 'left' }}
                  >
                    {`${subTitulo}`}
                  </Typography>
                ) : (
                  <Box />
                )}
              </Typography>
            </Grid>
            {acciones.map((accion, index) => (
              <Grid key={`accion-id-${index}`}>{accion}</Grid>
            ))}
          </>
        )}
      </Grid>
      {/* info adicional */}
      {info}
      {/* filtros */}
      <Box
        sx={{
          pt: filtros ? 1 : 2,
          pb: filtros ? 3 : 1,
        }}
      >
        {filtros}
      </Box>
      {/*Contenedor de la tabla*/}
      <Card
        sx={{
          borderRadius: 2,
          pt: 0,
          pl: { sm: 3, md: 3, xl: 3 },
          pr: { sm: 3, md: 3, xl: 3 },
          pb: { sm: 2, md: 2, xl: 2 },
          mb: { sm: 3, md: 3, xl: 3 },
          backgroundColor: xs
            ? {
                sm: 'inherit',
                xs: 'inherit',
              }
            : {},
        }}
      >
        {
          <Box>
            {error ? (
              <TableContainer>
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
              <TableContainer>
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
                    <div>
                      {contenidoTabla.map(
                        (contenidoFila, index) =>
                          typeof contenidoFila !== 'string' && (
                            <Card // en lugar de CardActionArea para no usar hover en movil
                              sx={{
                                borderRadius: 3,
                                mb: 2,
                              }}
                              key={`row-id-${index}`}
                            >
                              <Card
                                key={`celda-id-${index}`}
                                sx={{
                                  borderRadius: 3,
                                }}
                              >
                                <CardContent sx={{ '&:last-child': { pb: 1 } }}>
                                  {seleccionable && (
                                    <Grid
                                      key={`Grid-id-${index}-seleccionar`}
                                      container
                                      direction="row"
                                      paddingBottom={'0px'}
                                      justifyContent="space-between"
                                      alignItems="center"
                                    >
                                      <Typography
                                        color="text.secondary"
                                        variant={'subtitle2'}
                                      >
                                        {'Seleccionar'}
                                      </Typography>
                                      {indicesSeleccionados.length > index && (
                                        <Checkbox
                                          checked={indicesSeleccionados[index]}
                                          onChange={handleChange}
                                          name={`${index}`}
                                        />
                                      )}
                                    </Grid>
                                  )}
                                  {contenidoFila.map(
                                    (contenido, indexContenido) => {
                                      return (
                                        indexContenido !== 0 && (
                                          <Grid
                                            key={`Grid-id-${index}-${indexContenido}`}
                                            container
                                            direction="row"
                                            paddingTop={'5px'}
                                            paddingBottom={'0px'}
                                            justifyContent="space-between"
                                            alignItems="center"
                                          >
                                            <Typography
                                              color="text.secondary"
                                              variant={'subtitle2'}
                                            >
                                              {
                                                columnas[indexContenido - 1]
                                                  ?.nombre
                                              }
                                            </Typography>
                                            <Box
                                              sx={{
                                                backgroundColor: colorCampos(
                                                  contenidoFila[0],
                                                  contenido
                                                ),
                                              }}
                                            >
                                              {typeof contenido === 'string' ? (
                                                <Typography
                                                  variant={'subtitle2'}
                                                >
                                                  {contenido
                                                    .split(',')
                                                    .map(
                                                      (
                                                        contenidohijo,
                                                        indexcontenidoHijo
                                                      ) => (
                                                        <Typography
                                                          variant="subtitle2"
                                                          key={`${indexcontenidoHijo}-contenidoHijo`}
                                                        >
                                                          {contenidohijo}
                                                        </Typography>
                                                      )
                                                    )}
                                                </Typography>
                                              ) : (
                                                contenido
                                              )}
                                            </Box>
                                          </Grid>
                                        )
                                      )
                                    }
                                  )}
                                </CardContent>
                              </Card>
                            </Card>
                          )
                      )}
                    </div>
                  )
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          {seleccionable && (
                            <TableCell key={`cabecera-id-seleccionar`}>
                              <Checkbox
                                checked={todoSeleccionado}
                                disabled={cargando}
                                onChange={cambiarTodoSeleccionado}
                                indeterminate={
                                  indicesSeleccionados.filter((value) => value)
                                    .length != indicesSeleccionados.length &&
                                  indicesSeleccionados.filter((value) => value)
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
                                          nuevosCriterios.map(
                                            (value, indice) => ({
                                              ...value,
                                              ...{
                                                orden:
                                                  index == indice
                                                    ? ToggleOrden(value.orden)
                                                    : undefined,
                                              },
                                            })
                                          )
                                        )
                                      }
                                    }}
                                  >
                                    <Typography
                                      variant={'subtitle2'}
                                      color="text.secondary"
                                      sx={{
                                        fontWeight: 600,
                                        textTransform: 'none',
                                      }}
                                      align={'left'}
                                    >
                                      {columna.nombre}
                                    </Typography>
                                    {columna.orden && <Box width={'10px'} />}
                                    {columna.orden && (
                                      <Icono
                                        fontSize={'inherit'}
                                        color={'secondary'}
                                      >
                                        {columna.orden == 'asc'
                                          ? 'north'
                                          : 'south'}
                                      </Icono>
                                    )}
                                  </Button>
                                ) : (
                                  <Typography
                                    variant={'subtitle2'}
                                    color="text.secondary"
                                    sx={{
                                      fontWeight: 600,
                                      textTransform: 'none',
                                      margin: '10px 0px',
                                    }}
                                    display={'flex'}
                                    align={columna.alineacion}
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
                                <StyledTableRow
                                  key={`row-id-${indexContenidoTabla}`}
                                  hover={true}
                                >
                                  {seleccionable && (
                                    <TableCell
                                      key={`row-id-seleccionar-${indexContenidoTabla}`}
                                    >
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
                                              onChange={handleChange}
                                              name={`${indexContenidoTabla}`}
                                            />
                                          )}
                                        </Box>
                                      </Fade>
                                    </TableCell>
                                  )}
                                  {contenidoFila.map(
                                    (contenido, indexContenidoFila) => {
                                      const column =
                                        columnas[indexContenidoFila]
                                      if (column?.hide) return
                                      if (indexContenidoFila === 0) return
                                      return (
                                        <TableCell
                                          key={`celda-id-${indexContenidoTabla}-${indexContenidoFila}`}
                                          sx={{
                                            backgroundColor: colorCampos(
                                              contenidoFila[0],
                                              contenido
                                            ),
                                          }}
                                        >
                                          <Fade in={!cargando} timeout={1000}>
                                            <Box>
                                              {typeof contenido === 'string' ? (
                                                <Typography
                                                  variant={'subtitle2'}
                                                >
                                                  {contenido
                                                    .split(',')
                                                    .map(
                                                      (
                                                        contenidohijo,
                                                        indexcontenidoHijo
                                                      ) => (
                                                        <Typography
                                                          variant={'subtitle2'}
                                                          key={`${indexcontenidoHijo}-contenidoHijo`}
                                                        >
                                                          {contenidohijo}
                                                        </Typography>
                                                      )
                                                    )}
                                                </Typography>
                                              ) : (
                                                contenido
                                              )}
                                            </Box>
                                          </Fade>
                                        </TableCell>
                                      )
                                    }
                                  )}
                                </StyledTableRow>
                              )
                            }
                          )}{' '}
                        </TableBody>
                      )}
                    </Table>
                  </TableContainer>
                )}
                {paginacion}
              </Box>
            )}
          </Box>
        }
      </Card>
    </Box>
  )
}
