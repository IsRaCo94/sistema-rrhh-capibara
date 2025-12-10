import React, { ReactNode } from 'react'
import {
  Badge,
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  SxProps,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { CriterioOrdenType } from '../../types/ordenTypes'
import { BreadcrumbsType } from '../../types'
import { Breadcrumb } from './Breadcrumb'
import { DataTableHijos } from './DataTableHijos'

interface ContenidoTablaHijo {
  contenido: Array<ReactNode>
  contenidoHijo: Array<ContenidoTablaHijo>
}

interface BadgeContenido {
  titulo: string
  cantidad: number | undefined
}

export interface CustomDataTableType {
  titulo?: string
  breadcrumbsData?: Array<BreadcrumbsType>
  subTitulo?: string
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  accionesSeleccionas?: Array<ReactNode>
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  columnasHijos: Array<CriterioOrdenType>
  filtros?: ReactNode
  contenidoTabla: Array<ContenidoTablaHijo>
  paginacion?: ReactNode
  dense?: boolean
  sxContainer?: SxProps
  sxCell?: SxProps
  sxTableHead?: SxProps
  sxTableContainer?: SxProps
  cantidad?: number
  cantidadModicado?: number
  cambioTab: (tabSeleccionado: number) => void
  setCheckVerTodo?: (check: boolean) => void
  seleccionable?: boolean
  seleccionados?: (indices: Array<number>) => void
  botonesAccionSeleccionados?: ReactNode
}

export const CustomDataTableHijos = ({
  titulo,
  breadcrumbsData,
  subTitulo,
  cargando = false,
  acciones = [],
  columnas,
  columnasHijos,
  filtros,
  contenidoTabla,
  paginacion,
  cantidad,
  cantidadModicado,
  cambioTab,
  setCheckVerTodo,
  seleccionable,
  seleccionados,
  botonesAccionSeleccionados,
}: CustomDataTableType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const a11yProps = (index: number) => {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    }
  }

  const [valueTab, setValueTab] = React.useState(0)

  const handleChangeTab = (event: React.SyntheticEvent, newValue: number) => {
    setValueTab(newValue)
    cambioTab(newValue)
  }

  const NumeroSolicitudes = ({ titulo, cantidad }: BadgeContenido) => {
    if (cantidad) {
      const numeroProcesos = cantidad > 0 ? cantidad.toString() : undefined
      return (
        <Badge
          sx={{
            position: 'relative',
            top: '0',
            left: '0',
            padding: '5px',
          }}
          badgeContent={numeroProcesos}
          color="error"
          max={999}
        >
          <Typography variant="subtitle2">{titulo}</Typography>
        </Badge>
      )
    }
    return <Typography variant="subtitle2">{titulo}</Typography>
  }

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
      <Box
        sx={{
          pt: filtros ? 1 : 2,
          pb: filtros ? 3 : 1,
        }}
      >
        <Grid
          container
          item
          xs={12}
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Grid
            item
            sx={{ marginBottom: '20px', borderBottom: 1, color: 'divider' }}
          >
            <Tabs
              value={valueTab}
              onChange={handleChangeTab}
              aria-label="nav tabs example"
            >
              <Tab
                label={
                  <NumeroSolicitudes
                    titulo={'Solicitudes'}
                    cantidad={cantidad}
                  />
                }
                {...a11yProps(0)}
              />

              <Tab
                label={
                  <NumeroSolicitudes
                    titulo={'Anulación/Modificación'}
                    cantidad={cantidadModicado}
                  />
                }
                {...a11yProps(1)}
              />
            </Tabs>
          </Grid>
          {setCheckVerTodo && (
            <Grid>
              {' '}
              <FormControlLabel
                id={'check-ver-todas'}
                control={
                  <Checkbox
                    id={'check-ver'}
                    onChange={(val) => {
                      setCheckVerTodo(val.target.checked)
                    }}
                  />
                }
                label="Ver todas la solicitudes de salida"
              />
            </Grid>
          )}
        </Grid>
        {botonesAccionSeleccionados && valueTab === 0 && (
          <Grid
            container
            justifyContent={'flex-end'}
            alignItems={'center'}
            spacing={1}
            sx={{
              paddingTop: xs ? 1 : 0,
              paddingBottom: 1,
              paddingRight: 1,
            }}
          >
            {botonesAccionSeleccionados}
          </Grid>
        )}
        {valueTab === 0 && (
          <DataTableHijos
            id={`datatable-ss`}
            cargando={cargando}
            columnas={columnas}
            contenidoTabla={contenidoTabla}
            paginacion={paginacion}
            hijos={false}
            seleccionable={seleccionable}
            seleccionados={seleccionados}
          />
        )}
        {valueTab === 1 && (
          <DataTableHijos
            id={`datatable-ss-am`}
            cargando={cargando}
            columnas={columnas}
            columnasHijos={columnasHijos}
            contenidoTabla={contenidoTabla}
            paginacion={paginacion}
            hijos={true}
          />
        )}
      </Box>
    </Box>
  )
}
