import React, { ReactNode, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Collapse,
  Divider,
  Fade,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ListSkeleton, TableSkeletonBody } from './CustomSkeleton'
import { ToggleOrden } from '@/common/utils/order'
import { Icono } from './Icono'
import { CriterioOrdenType } from '@/common/types/ordenTypes'

export interface CustomDataTableType {
  tituloPersonalizado?: ReactNode
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  titulo?: string
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  filtros?: ReactNode
  contenidoTabla: Array<{
    contenido: Array<ReactNode>
    hijos: ReactNode
  }>
  paginacion?: ReactNode
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
  soloCards?: boolean
  openIndex: number | null
  handleChangeOpen: (index: number) => void
}

export const CustomDataTableAcordion = ({
  titulo,
  tituloPersonalizado,
  error = false,
  cargando = false,
  acciones = [],
  columnas,
  cambioOrdenCriterios,
  filtros,
  contenidoTabla,
  paginacion,
  seleccionable,
  seleccionados,
  soloCards,
  openIndex,
  handleChangeOpen,
}: CustomDataTableType) => {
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

  return (
    <Box sx={{ pb: 2 }}>
      {/*título y acciones*/}
      <Grid
        container
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        {titulo ? (
          <Typography variant={'h5'} sx={{ fontWeight: 'medium', pl: 1 }}>
            {`${titulo}`}
          </Typography>
        ) : tituloPersonalizado ? (
          tituloPersonalizado
        ) : (
          <Box />
        )}
        <Box>
          <Grid
            container
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            {seleccionable &&
              indicesSeleccionados.filter((value) => value).length > 0 && (
                <Box sx={{ mx: 1 }}>
                  <Typography key={'contador'} variant={'subtitle2'}>
                    {`${
                      indicesSeleccionados.filter((value) => value).length
                    } seleccionados`}
                  </Typography>
                </Box>
              )}
            {acciones.map((accion, index) => (
              <div key={`accion-id-${index}`}>{accion}</div>
            ))}
          </Grid>
        </Box>
      </Grid>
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
          backgroundColor:
            xs || soloCards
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
                              component="h1"
                              noWrap={true}
                              alignItems={'center'}
                            >
                              {`Error obteniendo información`}
                            </Typography>
                          </Grid>
                        </Grid>
                      </TableCell>
                    </TableRow>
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
                {xs || soloCards ? (
                  cargando ? (
                    <ListSkeleton filas={10} />
                  ) : (
                    <div>
                      {contenidoTabla.map((contenidoFila, index) => (
                        <Card // en lugar de CardActionArea para no usar hover en móvil
                          sx={{
                            borderRadius: 3,
                            mb: 2,
                          }}
                          key={`row-id-${index}`}
                          variant={'outlined'}
                          onClick={() => {
                            handleChangeOpen(index)
                          }}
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
                              <Grid container>
                                {contenidoFila.contenido.map(
                                  (contenido, indexContenido) =>
                                    columnas[indexContenido].hide ===
                                    true ? null : (
                                      <Grid
                                        key={indexContenido}
                                        item
                                        xs={12}
                                        direction="row"
                                        display={'flex'}
                                        paddingTop={'5px'}
                                        paddingBottom={'0px'}
                                        justifyContent="space-between"
                                        alignItems="center"
                                      >
                                        <Typography
                                          color="text.secondary"
                                          variant={'subtitle2'}
                                        >
                                          {columnas[indexContenido].nombre}
                                        </Typography>
                                        {contenido}
                                      </Grid>
                                    )
                                )}
                              </Grid>
                            </CardContent>

                            <Collapse
                              in={openIndex === index}
                              timeout="auto"
                              unmountOnExit
                              sx={{ width: '100%' }}
                            >
                              <CardContent sx={{ p: 0 }}>
                                <Divider />
                                <Fade
                                  key={`subtabla-${index}`}
                                  in={!cargando}
                                  timeout={1000}
                                >
                                  <Box padding={0}>{contenidoFila.hijos}</Box>
                                </Fade>
                              </CardContent>
                            </Collapse>
                          </Card>
                        </Card>
                      ))}
                    </div>
                  )
                ) : (
                  <TableContainer>
                    <Table>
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
                          {columnas.map((columna, index) => (
                            <TableCell
                              key={`cabecera-id-${index}`}
                              sx={{
                                p: '2px',
                                pl: 1,
                                pr: 2,
                                textAlign: columna.alineacion
                                  ? columna.alineacion
                                  : index === columnas.length - 1
                                  ? 'end'
                                  : 'center',
                              }}
                            >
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
                                    color="text.primary"
                                    fontWeight={'medium'}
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
                                  color="text.primary"
                                  fontWeight={'medium'}
                                  align={'left'}
                                  my={1}
                                >
                                  {columna.nombre}
                                </Typography>
                              )}
                            </TableCell>
                          ))}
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
                            (contenidoFila, indexContenidoTabla) => (
                              <React.Fragment
                                key={`fragment-id-${indexContenidoTabla}`}
                              >
                                <TableRow
                                  key={`row-id-${indexContenidoTabla}`}
                                  hover={true}
                                  onClick={() => {
                                    handleChangeOpen(indexContenidoTabla)
                                  }}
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
                                  {contenidoFila.contenido.map(
                                    (contenido, indexContenidoFila) => (
                                      <TableCell
                                        key={`celda-id-${indexContenidoTabla}-${indexContenidoFila}`}
                                      >
                                        <Fade in={!cargando} timeout={1000}>
                                          <Box>{contenido}</Box>
                                        </Fade>
                                      </TableCell>
                                    )
                                  )}
                                </TableRow>
                                <TableRow
                                  key={`custom-id-celda-${indexContenidoTabla}`}
                                >
                                  <TableCell
                                    padding="none"
                                    colSpan={
                                      contenidoFila.contenido.length +
                                      (seleccionable ? 1 : 0)
                                    }
                                  >
                                    <Collapse
                                      in={openIndex === indexContenidoTabla}
                                      timeout="auto"
                                      unmountOnExit
                                      sx={{ width: '100%' }}
                                    >
                                      <Fade
                                        key={`subtabla-${indexContenidoTabla}`}
                                        in={!cargando}
                                        timeout={1000}
                                      >
                                        <Box padding={1}>
                                          {contenidoFila.hijos}
                                        </Box>
                                      </Fade>
                                    </Collapse>
                                  </TableCell>
                                </TableRow>
                              </React.Fragment>
                            )
                          )}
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
