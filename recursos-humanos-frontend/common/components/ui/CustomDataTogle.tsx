import React, { ReactNode, useEffect, useState } from 'react'
import {
  Box,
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
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ListSkeleton, TableSkeletonBody } from './CustomSkeleton'
import { CriterioOrdenType } from '@/common/types/ordenTypes'

export interface CustomDataTableType {
  tituloPersonalizado?: ReactNode
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  titulo?: string
  columnas: Array<CriterioOrdenType>
  filtros?: ReactNode
  contenidoTabla: Array<Array<ReactNode>>
  paginacion?: ReactNode
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
  soloCards?: boolean
  bgCard?: string
}

export const CustomDataTogle = ({
  error = false,
  cargando = false,
  acciones = [],
  columnas,
  contenidoTabla,
  paginacion,
  seleccionable,
  seleccionados,
  soloCards,
  bgCard,
}: CustomDataTableType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [todoSeleccionado, setTodoSeleccionado] = useState(false)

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
    <Box>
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

      <Box>
        {error ? (
          <TableContainer>
            <Table>
              <TableBody>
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
            {xs || soloCards ? (
              cargando ? (
                <ListSkeleton filas={10} />
              ) : (
                <div>
                  {contenidoTabla.map((contenidoFila, index) => (
                    <Card // en lugar de CardActionArea para no usar hover en móvil
                      key={`row-id-${index}`}
                      sx={{
                        borderBottom: `solid 1px ${theme.palette.divider}`,
                      }}
                    >
                      <CardContent
                        sx={{
                          '&:last-child': { pb: 1 },
                          bgcolor: bgCard ? theme.palette.background.paper : '',
                        }}
                      >
                        {contenidoFila.map((contenido, indexContenido) => (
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
                              {columnas[indexContenido].nombre}
                            </Typography>
                            {contenido}
                          </Grid>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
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
                          <Typography
                            variant={'subtitle2'}
                            color="text.primary"
                            fontWeight={'medium'}
                            align={'inherit'}
                            width={'400'}
                          >
                            {columna.nombre}
                          </Typography>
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
                          <TableRow
                            key={`row-id-${indexContenidoTabla}`}
                            hover={true}
                            sx={{
                              '&:nth-of-type(odd)': {
                                backgroundColor: theme.palette.action.hover,
                              },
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
                            {contenidoFila.map(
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
    </Box>
  )
}
