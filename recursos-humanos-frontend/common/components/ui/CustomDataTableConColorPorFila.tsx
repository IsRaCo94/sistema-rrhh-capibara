import React, { ReactNode, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Fade,
  FormControlLabel,
  Grid,
  Stack,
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
import { imprimir } from '../../utils/imprimir'
import { BreadcrumbsType } from '../../types'
import { Breadcrumb } from './Breadcrumb'

export interface setCheckVerTodoType {
  vertodoFuncion: (check: boolean) => void
  labelCheck: string
}
export interface ContenidoTablaConColorFila {
  contenido: Array<ReactNode>
  color?: string
}
export interface CustomDataTableConColorPorFilaType {
  titulo?: string
  breadcrumbsData?: Array<BreadcrumbsType>
  subTitulo?: string
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  accionesSeleccionas?: Array<ReactNode>
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  filtros?: ReactNode
  contenidoTabla: Array<ContenidoTablaConColorFila>
  disableCheckboxes?: Array<boolean>
  paginacion?: ReactNode
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
  dense?: boolean
  sxContainer?: SxProps
  sxCell?: SxProps
  sxTableHead?: SxProps
  sxTableContainer?: SxProps
  accionesAsistencias?: Array<ReactNode>
  setCheckVerTodo?: setCheckVerTodoType
  checkedBoxes?: Array<ReactNode>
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

export const CustomDataTableConColorPorFila = ({
  titulo,
  breadcrumbsData,
  subTitulo,
  error = false,
  cargando = false,
  acciones = [],
  accionesSeleccionas = [],
  columnas,
  cambioOrdenCriterios,
  filtros,
  contenidoTabla,
  disableCheckboxes,
  paginacion,
  seleccionable,
  seleccionados,
  dense = false,
  sxContainer = {},
  sxCell = {},
  sxTableHead = {},
  sxTableContainer,
  accionesAsistencias,
  setCheckVerTodo,
  checkedBoxes,
}: CustomDataTableConColorPorFilaType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [initialized, setInitialized] = useState(true)

  const [todoSeleccionado, setTodoSeleccionado] = useState(false)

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

  useEffect(() => {
    if (checkedBoxes && checkedBoxes?.length > 0 && initialized) {
      const initialSelection = contenidoTabla.map((_, index) =>
        checkedBoxes.includes(index)
      )
      setIndicesSeleccionados(initialSelection)
      setInitialized(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkedBoxes])

  return (
    <Box>
      {breadcrumbsData && (
        <Breadcrumb breadcrumbsData={breadcrumbsData} titulo={titulo!} />
      )}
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
                variant={'subtitle1'}
                sx={{ flex: '1 1 100%' }}
              >
                {`${
                  indicesSeleccionados.filter((value) => value).length
                } seleccionado(s)`}
              </Typography>
            </Grid>
            {accionesSeleccionas.map((accion, index) => (
              <Grid key={`accion-id-${index}`}>{accion}</Grid>
            ))}
          </>
        ) : (
          <>
            <Grid item xs={xs ? 7 : 'auto'} sx={{ marginRight: 'auto' }}>
              <Typography
                variant={xs ? 'h6' : 'h5'}
                sx={{ fontWeight: 'medium', pl: 0 }}
              >
                {`${titulo ? titulo : ''}`}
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
      {/* filtros */}
      <Box
        sx={{
          pt: filtros ? 1 : 2,
          pb: filtros ? 2 : 0,
        }}
      >
        {filtros}
      </Box>
      {accionesAsistencias && (
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
          sx={{ mb: 1 }}
        >
          {accionesAsistencias.map((accion, index) => (
            <React.Fragment key={`accion-id-${index}`}>{accion}</React.Fragment>
          ))}
        </Stack>
      )}
      {/*Contenedor de la tabla*/}
      <Box
        sx={{
          ...sxContainer,
        }}
      >
        {setCheckVerTodo && (
          <Grid
            item
            container
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
          >
            {' '}
            <FormControlLabel
              id={'check-ver-todas'}
              control={
                <Checkbox
                  id={'check-ver'}
                  onChange={(val) => {
                    setCheckVerTodo.vertodoFuncion(val.target.checked)
                  }}
                />
              }
              label={setCheckVerTodo.labelCheck}
            />
          </Grid>
        )}
        {
          <Box>
            {error ? (
              <TableContainer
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
                              {'Sin registros'}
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
                      {contenidoTabla.map((contenidoFila, index) => (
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
                              background: contenidoFila.color,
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
                                      disabled={
                                        disableCheckboxes
                                          ? disableCheckboxes[index]
                                          : false
                                      }
                                    />
                                  )}
                                </Grid>
                              )}
                              {contenidoFila.contenido.map(
                                (contenido, indexContenido) => {
                                  return (
                                    <Grid
                                      key={`Grid-id-${index}-${indexContenido}`}
                                      container
                                      direction="row"
                                      paddingTop={'5px'}
                                      paddingBottom={'0px'}
                                      justifyContent="space-between"
                                      alignItems="center"
                                    >
                                      <Grid
                                        item
                                        key={`Grid-id1-${index}-${indexContenido}`}
                                        xs={4}
                                      >
                                        <Typography
                                          color="text.secondary"
                                          variant={'subtitle2'}
                                        >
                                          {columnas[indexContenido].nombre}
                                        </Typography>
                                      </Grid>
                                      <Grid
                                        item
                                        key={`Grid-id2-${indexContenido}-${indexContenido}`}
                                        xs={8}
                                      >
                                        {contenido}
                                      </Grid>
                                    </Grid>
                                  )
                                }
                              )}
                            </CardContent>
                          </Card>
                        </Card>
                      ))}
                      {paginacion}
                    </div>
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
                          {seleccionable &&
                          disableCheckboxes &&
                          disableCheckboxes?.length > 0 ? (
                            <TableCell key={`cabecera-id-seleccionar`}>
                              <Checkbox
                                // checked={false}
                                disabled={cargando}
                                // onChange={cambiarTodoSeleccionado}
                                onChange={() => {}}
                                indeterminate={true}
                              />
                            </TableCell>
                          ) : (
                            <>
                              {seleccionable && (
                                <TableCell key={`cabecera-id-seleccionar`}>
                                  <Checkbox
                                    checked={todoSeleccionado}
                                    disabled={cargando}
                                    onChange={cambiarTodoSeleccionado}
                                    indeterminate={
                                      indicesSeleccionados.filter(
                                        (value) => value
                                      ).length != indicesSeleccionados.length &&
                                      indicesSeleccionados.filter(
                                        (value) => value
                                      ).length > 0
                                    }
                                  />
                                </TableCell>
                              )}
                            </>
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
                                      color: 'text.secondary',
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
                                <StyledTableRow
                                  key={`row-id-${indexContenidoTabla}`}
                                  hover={true}
                                  sx={{ background: contenidoFila.color }}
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
                                              disabled={
                                                disableCheckboxes
                                                  ? disableCheckboxes[
                                                      indexContenidoTabla
                                                    ]
                                                  : false
                                              }
                                              onChange={handleChange}
                                              name={`${indexContenidoTabla}`}
                                            />
                                          )}
                                        </Box>
                                      </Fade>
                                    </TableCell>
                                  )}
                                  {contenidoFila.contenido.map(
                                    (contenido, indexContenidoFila) => {
                                      const column =
                                        columnas[indexContenidoFila]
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
                              )
                            }
                          )}
                        </TableBody>
                      )}
                    </Table>
                    <Box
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
          </Box>
        }
      </Box>
    </Box>
  )
}
