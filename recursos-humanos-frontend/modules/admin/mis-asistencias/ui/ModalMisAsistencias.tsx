import { TabContext, TabList, TabPanel } from '@mui/lab'
import {
  Box,
  Button,
  Card,
  DialogContent,
  Grid,
  IconButton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import ErrorIcon from '@mui/icons-material/Error'
import React, { ReactNode } from 'react'
import { CustomDataTable, IconoTooltip } from '../../../../common/components/ui'
import { useAlerts, useFetch } from '../../../../common/hooks'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { ColumnaType } from '../../../../common/types'
import { InterpreteMensajes } from '../../../../common/utils'
import {
  MarcacionesType,
  MisAsistenciasType,
  ObservacionesType,
  UsuarioAsitenciaType,
} from '../types/mis-asistenciasCRUDTypes'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { HorarioType } from '../../horario/types/HorarioType'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
export interface ModalRegistrosType {
  asistenciaDelDia: MisAsistenciasType | null
  idAsistenciaSeleccionada: string
  accionCancelar: () => void
}

const TabObservaciones = ({
  asistencia,
}: {
  asistencia: MisAsistenciasType | null
}) => {
  const obtenerMarcado = (marcado: string | undefined) => {
    if (marcado) {
      return marcado
    }
    return 'No Marcó'
  }
  const obtenerObservacionPrimerPeriodo = (
    entradaSalida: string | undefined,
    observacion: string | undefined,
    arrayObservacion: ObservacionesType[] | undefined
  ) => {
    const sinObservaciones = 'Sin observaciones'
    if (entradaSalida || (arrayObservacion && arrayObservacion.length > 0)) {
      const observacionFormateada = LibreriaCadena.formatearTextoObservaciones(
        observacion || sinObservaciones
      )
      return observacionFormateada.split(',')
    }
    return [sinObservaciones]
  }
  const obtenerObservacionSegundoPeriodo = (
    entradaSalida: string | undefined,
    observacion: string | undefined,
    arrayObservacion: ObservacionesType[] | undefined
  ) => {
    const sinObservaciones = 'Sin observaciones'
    if (entradaSalida || (arrayObservacion && arrayObservacion.length > 0)) {
      const observacionFormateada = LibreriaCadena.formatearTextoObservaciones(
        observacion || sinObservaciones
      )
      return observacionFormateada.split(',')
    }
    return [sinObservaciones]
  }
  return (
    <TableContainer
      component={Card}
      sx={{
        borderRadius: 3,
      }}
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{
                  fontSize: {
                    xs: '0.75rem',
                    sm: '0.75rem',
                    md: '0.75rem',
                    lg: '0.80rem',
                    xl: '0.80rem',
                  },
                  color: 'text.secondary',
                  textTransform: 'none',
                }}
              >
                Detalle
              </Typography>
              Dispositivo
            </TableCell>
            <TableCell>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{
                  fontSize: {
                    xs: '0.75rem',
                    sm: '0.75rem',
                    md: '0.75rem',
                    lg: '0.80rem',
                    xl: '0.80rem',
                  },
                  color: 'text.secondary',
                  textTransform: 'none',
                }}
              >
                Marcado
              </Typography>
            </TableCell>
            <TableCell>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{
                  fontSize: {
                    xs: '0.75rem',
                    sm: '0.75rem',
                    md: '0.75rem',
                    lg: '0.80rem',
                    xl: '0.80rem',
                  },
                  color: 'text.secondary',
                  textTransform: 'none',
                }}
              >
                Observaciones
              </Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">
                Entrada primer periodo
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {obtenerMarcado(asistencia?.entradaPrimerPeriodo)}
              </Typography>
            </TableCell>
            <TableCell>
              {obtenerObservacionPrimerPeriodo(
                asistencia?.entradaPrimerPeriodo,
                asistencia?.observacionEntradaPrimerPeriodo,
                asistencia?.arrayObservacionEntradaPrimerPeriodo
              )?.map((observacion, index) => (
                <Typography
                  key={index}
                  variant="subtitle2"
                  sx={{
                    paddingBottom: '5px',
                  }}
                >
                  {observacion}
                </Typography>
              ))}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">Salida primer periodo</Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {obtenerMarcado(asistencia?.salidaPrimerPeriodo)}
              </Typography>
            </TableCell>
            <TableCell>
              {obtenerObservacionPrimerPeriodo(
                asistencia?.salidaPrimerPeriodo,
                asistencia?.observacionSalidaPrimerPeriodo,
                asistencia?.arrayObservacionSalidaPrimerPeriodo
              ).map((observacion, index) => (
                <Typography
                  key={index}
                  variant="subtitle2"
                  sx={{
                    paddingBottom: '5px',
                  }}
                >
                  {observacion}
                </Typography>
              ))}
            </TableCell>
          </TableRow>
          {asistencia && asistencia?.horario.periodos.length > 1 && (
            <>
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle2">
                    Entrada segundo periodo
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {obtenerMarcado(asistencia?.entradaSegundoPeriodo)}
                  </Typography>
                </TableCell>
                <TableCell>
                  {obtenerObservacionSegundoPeriodo(
                    asistencia?.entradaSegundoPeriodo,
                    asistencia?.observacionEntradaSegundoPeriodo,
                    asistencia?.arrayObservacionEntradaSegundoPeriodo
                  ).map((observacion, index) => (
                    <Typography
                      key={index}
                      variant="subtitle2"
                      sx={{
                        paddingBottom: '5px',
                      }}
                    >
                      {observacion}
                    </Typography>
                  ))}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle2">
                    Salida segundo periodo
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {obtenerMarcado(asistencia?.salidaSegundoPeriodo)}
                  </Typography>
                </TableCell>
                <TableCell>
                  {obtenerObservacionSegundoPeriodo(
                    asistencia?.salidaSegundoPeriodo,
                    asistencia?.observacionSalidaSegundoPeriodo,
                    asistencia?.arrayObservacionSalidaSegundoPeriodo
                  ).map((observacion, index) => (
                    <Typography
                      key={index}
                      variant="subtitle2"
                      sx={{
                        paddingBottom: '5px',
                      }}
                    >
                      {observacion}
                    </Typography>
                  ))}
                </TableCell>
              </TableRow>
            </>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

const DetalleHorario = ({ horario }: { horario: HorarioType }) => {
  const { periodos } = horario
  return (
    <>
      {periodos.map((periodo, indice) => (
        <Grid
          key={indice}
          item
          container
          justifyContent={'center'}
          alignItems={'center'}
          xs={12}
          sm={11}
          md={11}
        >
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Periodo
              </Typography>
              <Typography variant={'subtitle2'}>{indice + 1}</Typography>
            </Grid>
          </Grid>
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Entrada
              </Typography>
              <Typography variant={'subtitle2'}>
                {periodo.horaEntrada}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Salida
              </Typography>
              <Typography variant={'subtitle2'}>
                {periodo.horaSalida}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      ))}
    </>
  )
}

export const ModalMisAsitencias = ({
  asistenciaDelDia,
  idAsistenciaSeleccionada,
  accionCancelar,
}: ModalRegistrosType) => {
  const [value, setValue] = React.useState('1')
  const [mostrarDetalleHorario, setMostrarDetalleHorario] =
    React.useState(false)
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }
  const { Alerta } = useAlerts()
  const { data: marcacionesDatos, error } = useFetch<MarcacionesType[]>({
    url: `/marcaciones/${idAsistenciaSeleccionada}`,
    shouldFetch: idAsistenciaSeleccionada !== '',
  })

  const columnas: Array<ColumnaType> = [
    { campo: 'numero', nombre: 'Nro.' },
    { campo: 'hora', nombre: 'Marcado' },
    { campo: 'ubicacion', nombre: 'Ubicación' },
  ]

  const mostrarAlertaMarcacionAlterada = () => (
    <Tooltip title="La asistencia ha sido alterada, reporte a quien corresponda la revisión de la hora y fecha de esta marcación.">
      <IconButton>
        <ErrorIcon color="error" />
      </IconButton>
    </Tooltip>
  )

  const contenidoTabla: Array<Array<ReactNode>> = marcacionesDatos
    ? marcacionesDatos.map((marcacion, index) => [
        <Typography key={index} variant="subtitle2">
          {index + 1}
        </Typography>,
        <Typography
          key={index}
          sx={{ color: marcacion.esConstante ? null : 'red' }}
          variant="subtitle2"
        >
          {marcacion.hora}{' '}
          {marcacion.esConstante ? '' : mostrarAlertaMarcacionAlterada()}
        </Typography>,
        <Grid key={index}>
          <Typography variant="subtitle2">
            {marcacion.biometrico.nombre}
          </Typography>
          <Typography variant="subtitle2" color={'text.secondary'}>
            {`Dispositivo ${marcacion.biometrico.tipo}`}
          </Typography>
        </Grid>,
      ])
    : []

  const nombreFuncionario = (nombreCompleto: string | undefined) => {
    if (nombreCompleto) {
      return LibreriaCadena.capitalizarTexto(nombreCompleto)
    }
    return '-'
  }

  const cargoFuncionario = (usuaio: UsuarioAsitenciaType | undefined) => {
    if (usuaio) {
      if (usuaio.asignacionPuesto.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuesto[0].puesto.nombre
        )
      } else if (usuaio.asignacionPuestoEventual.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuestoEventual[0].puestoEventual.nombre
        )
      }
    }
    return '-'
  }

  const unidadOrganizacional = (usuaio: UsuarioAsitenciaType | undefined) => {
    if (usuaio) {
      if (usuaio.asignacionPuesto.length > 0) {
        return (
          usuaio.asignacionPuesto[0].puesto.unidadOrganizacional &&
          LibreriaCadena.capitalizarTexto(
            usuaio.asignacionPuesto[0].puesto.unidadOrganizacional.nombre
          )
        )
      } else if (usuaio.asignacionPuestoEventual.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional
            .nombre
        )
      }
    }
    return '-'
  }

  const minutosDeAtraso = (
    atrasoPrimerPeriodo: number | undefined,
    atrasoSegundoPeriodo?: number
  ) => {
    let minutosAtraso = 0
    if (atrasoPrimerPeriodo) {
      minutosAtraso += atrasoPrimerPeriodo
    }
    if (atrasoSegundoPeriodo) {
      minutosAtraso += atrasoSegundoPeriodo
    }
    return minutosAtraso
  }

  if (error) {
    Alerta({
      mensaje: `${InterpreteMensajes(error)}`,
      variant: 'error',
    })
  }
  return (
    <>
      <DialogContent>
        <Grid container spacing={2} justifyContent="space-between">
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Funcionario
            </Typography>
            <Typography variant="subtitle2">
              {nombreFuncionario(
                `${asistenciaDelDia?.usuario?.persona.nombres} 
                ${asistenciaDelDia?.usuario?.persona.primerApellido} 
                ${asistenciaDelDia?.usuario?.persona.segundoApellido}`
              )}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Cargo
            </Typography>
            <Typography variant="subtitle2">
              {cargoFuncionario(asistenciaDelDia?.usuario)}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Unidad Organizacional
            </Typography>
            <Typography variant="subtitle2">
              {unidadOrganizacional(asistenciaDelDia?.usuario)}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Fecha
            </Typography>
            <Typography variant="subtitle2">
              {asistenciaDelDia &&
                LibreriaFechas.formatearFechaEnEspanol(asistenciaDelDia.fecha)}
            </Typography>
          </Grid>
          <Grid item container spacing={1} xs={12}>
            <Grid item xs={12} sm={12} md={12}>
              <Button
                variant="text"
                startIcon={
                  mostrarDetalleHorario ? (
                    <VisibilityOffIcon />
                  ) : (
                    <VisibilityIcon />
                  )
                }
                color="info"
                size="small"
                onClick={() => setMostrarDetalleHorario(!mostrarDetalleHorario)}
              >
                {(mostrarDetalleHorario ? 'Ocultar ' : 'Ver ') +
                  `detalle de ${asistenciaDelDia?.horario.nombre}`}
              </Button>
            </Grid>
            {asistenciaDelDia &&
              asistenciaDelDia.horario &&
              mostrarDetalleHorario && (
                <Grid
                  item
                  container
                  justifyContent="center"
                  alignItems="center"
                  spacing={0.5}
                >
                  <DetalleHorario horario={asistenciaDelDia.horario} />
                </Grid>
              )}
          </Grid>
        </Grid>
        <Box height={'15px'} />
        <TabContext value={value}>
          <Box
            sx={{
              width: '100%',
              borderRadius: '5px',
            }}
          >
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <TabList onChange={handleChange} variant="fullWidth">
                <Tab
                  label="Marcaciones"
                  value="1"
                  icon={
                    <IconoTooltip
                      id={'marcaciones'}
                      titulo={'Marcaciones'}
                      name={'marcaciones'}
                      accion={() => {}}
                      icono={'pending_actions'}
                      color={value === '1' ? 'primary' : 'secondary'}
                    />
                  }
                  iconPosition="start"
                />
                <Tab
                  label="Observaciones"
                  value="2"
                  icon={
                    <IconoTooltip
                      id={'observaciones'}
                      titulo={'Observaciones'}
                      name={'observaciones'}
                      accion={() => {}}
                      icono={'assignment'}
                      color={value === '2' ? 'primary' : 'secondary'}
                    />
                  }
                  iconPosition="start"
                />
              </TabList>
            </Box>
          </Box>
          {/* MARCACIONES */}
          <TabPanel
            value="1"
            sx={{
              pb: 0,
            }}
          >
            <Box
              sx={{
                mt: -3,
                pb: 0,
              }}
            >
              <CustomDataTable
                columnas={columnas}
                contenidoTabla={contenidoTabla}
                sxContainer={{
                  overflow: 'auto',
                  maxHeight: '400px',
                  '&::-webkit-scrollbar': {
                    width: '0.3em',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(0,0,0,0.2)',
                  },
                }}
                sxTableContainer={{
                  pb: 2,
                  borderRadius: 3,
                }}
              />
            </Box>
          </TabPanel>
          {/* OBSERVACIONES */}
          <TabPanel value="2">
            <TabObservaciones asistencia={asistenciaDelDia} />
            <Box height={'10px'} />
            {minutosDeAtraso(
              asistenciaDelDia?.minutosDeAtrasoPrimerPeriodo,
              asistenciaDelDia?.minutosDeAtrasoSegundoPeriodo
            ) > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                }}
              >
                <Typography variant="subtitle2">
                  Total atraso: &nbsp;
                </Typography>
                <Typography variant="subtitle2" fontWeight={600}>
                  {` ${minutosDeAtraso(
                    asistenciaDelDia?.minutosDeAtrasoPrimerPeriodo,
                    asistenciaDelDia?.minutosDeAtrasoSegundoPeriodo
                  )} minutos`}
                </Typography>
              </Box>
            )}
          </TabPanel>
        </TabContext>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="text" sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
