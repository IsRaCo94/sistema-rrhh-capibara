import { ReactNode } from 'react'
import { ColumnaType } from '../../types'
import {
  Box,
  Card,
  CardContent,
  Fade,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

export interface CustomDataGridType {
  titulo?: string
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  columnas: Array<ColumnaType>
  filtros?: ReactNode
  contenidoDataGrid: Array<Array<ReactNode>>
  valueMd?: number
}

export const CustomDataGrid = ({
  titulo,
  error = false,
  cargando = false,
  acciones = [],
  columnas,
  contenidoDataGrid,
  valueMd = 4,
}: CustomDataGridType) => {
  const theme = useTheme()
  // const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <Box sx={{ pb: 2, width: '100%' }}>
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
        ) : (
          <Box />
        )}
        <Fade in={!cargando} timeout={0}>
          <Box>
            <Grid
              container
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              {acciones.map((accion, index) => (
                <div key={`accion-id-${index}`}>{accion}</div>
              ))}
            </Grid>
          </Box>
        </Fade>
      </Grid>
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
        {error && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Card sx={{ borderRadius: 3, mb: 2 }}>
              <Box height={'20px'} />
              <CardContent
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                }}
              >
                {`Error obteniendo información`}
              </CardContent>
            </Card>
          </div>
        )}
        {!contenidoDataGrid[0] && !cargando ? (
          <TableContainer component={Card}>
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
          <div>
            {contenidoDataGrid.map((contenidoFila, index) => (
              <Card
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
                    <Grid
                      container
                      spacing={{ xs: 2, md: 3 }}
                      columns={{ xs: 2, sm: 8, md: 12 }}
                    >
                      {contenidoFila.map((contenido, indexContenido) => (
                        <Grid
                          item
                          xs={2}
                          sm={4}
                          md={valueMd}
                          key={`Grid-id-${index}-${indexContenido}`}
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
                    </Grid>
                  </CardContent>
                </Card>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </Box>
  )
}
