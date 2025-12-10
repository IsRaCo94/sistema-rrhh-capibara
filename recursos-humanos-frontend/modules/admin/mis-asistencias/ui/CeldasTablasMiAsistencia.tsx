import { Icono } from '@/common/components/ui'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import {
  EstadoPermisos,
  MensajeObservacionesMiAsistencia,
  TiposObservacion,
  TiposSolicitud,
} from '@/config'
import {
  Box,
  Chip,
  Grid,
  Link,
  Stack,
  Typography,
  useTheme,
} from '@mui/material'
import React, { SetStateAction } from 'react'
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk'
import {
  DescripcionType,
  DetallesAsistenciaType,
  ObservacionesPeriodosType,
} from '../types/mis-asistenciasCRUDTypes'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

interface StyleAsistenciaPeriodo {
  color: any
  texto: string | null
  esDoble: boolean
  invertirIcon: boolean
  esIconoPrincipal: boolean
  borderBottom: boolean
}

export const CeldaFecha = ({
  fecha,
  horarioAsignado,
}: {
  fecha: string
  horarioAsignado: string
}) => {
  return (
    <Box padding={'2px'}>
      <Typography variant="subtitle2">
        {LibreriaFechas.formatearFechaEnEspanol(fecha)}
      </Typography>
      <Typography variant="subtitle2" color={'text.secondary'}>
        {horarioAsignado}
      </Typography>
    </Box>
  )
}

export const CeldaDetalle = ({
  detalles,
}: {
  detalles: Array<DetallesAsistenciaType>
}) => {
  const theme = useTheme()

  const esDoble = detalles.length > 1

  const horaEntradaPrimerPeriodo =
    detalles.length > 0 ? detalles[0].horaEntrada : ''
  const horaSalidaPrimerPeriodo =
    detalles.length > 0 ? detalles[0].horaSalida : ''
  const horasSolicitudesSalidasPrimerPeriodo =
    detalles.length > 0 ? detalles[0].horasSolicitudesSalida : []

  const horaEntradaSegundoPeriodo =
    detalles.length > 1 ? detalles[1].horaEntrada : ''
  const horaSalidaSegundoPeriodo =
    detalles.length > 1 ? detalles[1].horaSalida : ''
  const horasSolicitudesSalidasSegundoPeriodo =
    detalles.length > 1 ? detalles[1].horasSolicitudesSalida : []

  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'
  const IconoAsistenciaPeriodo = ({
    texto,
    color,
    esDoble,
    invertirIcon,
    esIconoPrincipal,
    borderBottom,
  }: StyleAsistenciaPeriodo) => {
    return (
      <Box
        sx={{
          minHeight: esDoble ? 47 : 47,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 0.5,
          paddingLeft: esIconoPrincipal ? 0 : 2.5,
          paddingRight: 1,
          borderBottom: borderBottom ? colorBorder : '',
        }}
      >
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: 1,
            padding: '1px',
          }}
        >
          <DirectionsWalkIcon
            sx={{
              transform: invertirIcon ? 'scaleX(-1)' : '',
              color: 'white',
              fontSize: '19px',
            }}
          />
        </Box>
        <Typography variant="subtitle2">{texto}</Typography>
      </Box>
    )
  }
  return (
    <Grid
      direction="column"
      container
      spacing={2}
      sx={{ width: '100%', marginLeft: 0, marginTop: 0 }}
    >
      <IconoAsistenciaPeriodo
        texto={horaEntradaPrimerPeriodo}
        color={'#00B33D'}
        esDoble={esDoble}
        invertirIcon={false}
        esIconoPrincipal={true}
        borderBottom={true}
      />
      {horasSolicitudesSalidasPrimerPeriodo.length > 0 &&
        horasSolicitudesSalidasPrimerPeriodo.map((hora, index) => {
          const { horaInicio, horaFin } = hora
          if (horaInicio !== null && horaFin !== null) {
            return (
              <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                <IconoAsistenciaPeriodo
                  texto={hora.horaInicio}
                  color={'#F7B535'}
                  esDoble={true}
                  invertirIcon={true}
                  esIconoPrincipal={false}
                  borderBottom={true}
                />
                <IconoAsistenciaPeriodo
                  texto={hora.horaFin}
                  color={'#FF8957'}
                  esDoble={true}
                  invertirIcon={false}
                  esIconoPrincipal={false}
                  borderBottom={true}
                />
              </React.Fragment>
            )
          }
          if (horaInicio !== null) {
            return (
              <IconoAsistenciaPeriodo
                key={`${horaInicio}-${index}`}
                texto={hora.horaInicio}
                color={'#F7B535'}
                esDoble={true}
                invertirIcon={true}
                esIconoPrincipal={false}
                borderBottom={true}
              />
            )
          }
          if (horaFin !== null) {
            return (
              <IconoAsistenciaPeriodo
                key={`${horaFin}-${index}`}
                texto={hora.horaFin}
                color={'#FF8957'}
                esDoble={true}
                invertirIcon={false}
                esIconoPrincipal={false}
                borderBottom={true}
              />
            )
          }
          return null
        })}

      <IconoAsistenciaPeriodo
        texto={horaSalidaPrimerPeriodo}
        color={'#4F6FE2'}
        esDoble={esDoble}
        invertirIcon={true}
        esIconoPrincipal={true}
        borderBottom={true && esDoble}
      />
      {esDoble && (
        <>
          <IconoAsistenciaPeriodo
            texto={horaEntradaSegundoPeriodo}
            color={'#00B33D'}
            esDoble={esDoble}
            invertirIcon={false}
            esIconoPrincipal={true}
            borderBottom={true}
          />
          {horasSolicitudesSalidasSegundoPeriodo.length > 0 &&
            horasSolicitudesSalidasSegundoPeriodo.map((hora, index) => {
              const { horaInicio, horaFin } = hora
              if (horaInicio !== null && horaFin !== null) {
                return (
                  <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                    <IconoAsistenciaPeriodo
                      texto={hora.horaInicio}
                      color={'#F7B535'}
                      esDoble={true}
                      invertirIcon={true}
                      esIconoPrincipal={false}
                      borderBottom={true}
                    />
                    <IconoAsistenciaPeriodo
                      texto={hora.horaFin}
                      color={'#FF8957'}
                      esDoble={true}
                      invertirIcon={false}
                      esIconoPrincipal={false}
                      borderBottom={true}
                    />
                  </React.Fragment>
                )
              }
              if (horaInicio !== null) {
                return (
                  <IconoAsistenciaPeriodo
                    key={`${horaInicio}-${index}`}
                    texto={hora.horaInicio}
                    color={'#F7B535'}
                    esDoble={true}
                    invertirIcon={true}
                    esIconoPrincipal={false}
                    borderBottom={true}
                  />
                )
              }
              if (horaFin !== null) {
                return (
                  <IconoAsistenciaPeriodo
                    key={`${horaFin}-${index}`}
                    texto={hora.horaFin}
                    color={'#FF8957'}
                    esDoble={true}
                    invertirIcon={false}
                    esIconoPrincipal={false}
                    borderBottom={true}
                  />
                )
              }
              return null
            })}
          <IconoAsistenciaPeriodo
            texto={horaSalidaSegundoPeriodo}
            color={'#4F6FE2'}
            esDoble={esDoble}
            invertirIcon={true}
            esIconoPrincipal={true}
            borderBottom={false}
          />
        </>
      )}
    </Grid>
  )
}

export const CeldaMinutosAtraso = ({
  minutosAtraso1,
  minutosAtraso2,
  minutosSalidaTemprana1,
  minutosSalidaTemprana2,
  esDoble = false,
}: {
  minutosAtraso1: number
  minutosAtraso2: number
  minutosSalidaTemprana1?: number
  minutosSalidaTemprana2?: number
  esDoble?: boolean
}) => {
  const theme = useTheme()
  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'
  const colorFondo = (valor: number | undefined) => {
    if (valor && valor > 0)
      return theme.palette.mode === 'light' ? '#ff7342' : '#b0411c'
    return 'inherit'
  }
  return (
    <Grid
      direction="column"
      container
      spacing={2}
      sx={{ width: '100%', marginLeft: 0, marginTop: 0 }}
    >
      <Grid
        sx={{
          borderBottom: colorBorder,
        }}
      >
        <Box
          sx={{
            minHeight: esDoble ? 40 : 47,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colorFondo(minutosAtraso1),
          }}
        >
          <Typography variant="subtitle2">{minutosAtraso1}</Typography>
        </Box>
      </Grid>
      <Grid
        sx={{
          borderBottom: esDoble ? colorBorder : 'none',
        }}
      >
        <Box
          sx={{
            minHeight: esDoble ? 40 : 47,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colorFondo(minutosSalidaTemprana1),
          }}
        >
          <Typography variant="subtitle2">{minutosSalidaTemprana1}</Typography>
        </Box>
      </Grid>
      {esDoble && (
        <>
          <Grid
            sx={{
              borderBottom: colorBorder,
            }}
          >
            <Box
              sx={{
                minHeight: 40,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colorFondo(minutosAtraso2),
              }}
            >
              <Typography variant="subtitle2">{minutosAtraso2}</Typography>
            </Box>
          </Grid>
          <Grid>
            <Box
              sx={{
                minHeight: 40,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colorFondo(minutosSalidaTemprana2),
              }}
            >
              <Typography variant="subtitle2">
                {minutosSalidaTemprana2}
              </Typography>
            </Box>
          </Grid>
        </>
      )}
    </Grid>
  )
}

// TODO: quitar luego de que la celda observaiones este completo
export const CeldaObservacion = ({
  observacionPrimerPeriodo,
  observacionSegundoPeriodo,
  esDoble = false,
}: {
  observacionPrimerPeriodo: Array<string>
  observacionSegundoPeriodo?: Array<string>
  esDoble?: boolean
}) => {
  const theme = useTheme()
  const celdaColorFondo = (observacion: Array<string> | undefined) => {
    if (!observacion) return 'inherit'
    if (observacion.length > 1) {
      return theme.palette.mode === 'light' ? '#e8542b' : '#9a2709'
    }
    if (observacion.includes(TiposObservacion.OMISION))
      return theme.palette.mode === 'light' ? '#ffa73c' : '#b06a12'
    if (observacion.includes(TiposObservacion.AUSENCIA))
      return theme.palette.mode === 'light' ? '#fb6550' : '#431c15'
    if (observacion.includes(TiposObservacion.INASISTENCIA))
      return theme.palette.mode === 'light' ? '#98cdf9' : '#193041'
    if (observacion.includes(TiposObservacion.VACACIONES))
      return theme.palette.mode === 'light' ? '#84c681' : '#141f13'
    if (observacion.includes(TiposObservacion.FERIADO))
      return theme.palette.mode === 'light' ? '#f5f5f5' : '#222222'
    if (
      observacion.some((obs) =>
        obs.includes(MensajeObservacionesMiAsistencia.REGULARIZADO_OMISION)
      )
    ) {
      return theme.palette.mode === 'light' ? '#d1f0ff' : '#1a2e3a'
    }
    if (
      observacion.some(
        (obs) =>
          obs.includes(TiposSolicitud.PERMISO) ||
          obs.includes(TiposSolicitud.LICENCIA) ||
          obs.includes(TiposSolicitud.OMISION) ||
          obs.includes(TiposSolicitud.HABERES) ||
          obs.includes(TiposSolicitud.RESPALDO)
      )
    )
      return theme.palette.mode === 'light' ? '#e0f2f1' : '#1e2f2e'
  }
  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'
  return (
    <Grid
      direction="column"
      container
      spacing={2}
      sx={{ width: '100%', marginLeft: 0, marginTop: 0 }}
    >
      <Grid
        sx={{
          borderBottom: esDoble ? colorBorder : 'none',
        }}
      >
        <Box
          sx={{
            minHeight: esDoble ? 81 : 96,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: celdaColorFondo(observacionPrimerPeriodo),
          }}
        >
          <Stack
            direction="column"
            spacing={0}
            sx={{
              width: '100%',
              margin: 0,
              padding: 0,
            }}
          >
            {observacionPrimerPeriodo.map((observacion) => (
              <Typography
                key={observacion}
                variant="subtitle2"
                sx={{
                  wordBreak: 'break-all',
                }}
              >
                {observacion}
              </Typography>
            ))}
          </Stack>
        </Box>
      </Grid>
      {esDoble && (
        <Grid>
          <Box
            sx={{
              minHeight: 81,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: celdaColorFondo(observacionSegundoPeriodo),
            }}
          >
            <Stack
              direction="column"
              spacing={0}
              sx={{
                width: '100%',
                margin: 0,
                padding: 0,
              }}
            >
              {observacionSegundoPeriodo?.map((observacion) => (
                <Typography key={observacion} variant="subtitle2">
                  {observacion}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Grid>
      )}
    </Grid>
  )
}

export const CeldaObservaciones = ({
  observacionesMejoradas,
  esDoble = false,
}: // verificacionMarcaciones,
{
  observacionesMejoradas: ObservacionesPeriodosType
  esDoble?: boolean

  verificacionMarcaciones: boolean
}) => {
  const theme = useTheme()
  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'

  // const colorRevisarMarcacion =
  //   theme.palette.mode === 'light' ? '#FF2907' : '#FC826F'

  const colorChip = (observacion: string) => {
    if (observacion.includes(TiposObservacion.OMISION)) {
      return {
        color: theme.palette.mode === 'light' ? '#FF9800' : '#FFC107',
        icono: 'error',
      }
    }
    if (observacion.includes(TiposObservacion.AUSENCIA)) {
      return {
        color: theme.palette.mode === 'light' ? '#F44336' : '#FF5252',
        icono: 'highlight_off',
      }
    }
    if (observacion.includes(TiposObservacion.INASISTENCIA)) {
      return {
        color: theme.palette.mode === 'light' ? '#D32F2F' : '#E53935',
        icono: 'access_time',
      }
    }
    if (observacion.includes(TiposObservacion.VACACIONES)) {
      return {
        color: theme.palette.mode === 'light' ? '#4CAF50' : '#388E3C',
        icono: 'beach_access',
      }
    }
    if (observacion.includes(TiposObservacion.FERIADO)) {
      return {
        color: theme.palette.mode === 'light' ? '#2a2a2a' : '#f5f5f5',
        icono: 'calendar_today',
      }
    }
    if (
      observacion.includes(
        MensajeObservacionesMiAsistencia.REGULARIZADO_OMISION
      )
    ) {
      return {
        color: theme.palette.mode === 'light' ? '#FF9800' : '#FFC107',
        icono: 'done',
      }
    }
    if (observacion.includes(TiposSolicitud.HABERES)) {
      return {
        color: theme.palette.mode === 'light' ? '#1565C0' : '#0277bd',
        icono: 'timer',
      }
    }
    if (
      observacion.includes(TiposSolicitud.PERMISO) ||
      observacion.includes(TiposSolicitud.LICENCIA) ||
      observacion.includes(TiposSolicitud.OMISION) ||
      observacion.includes(TiposSolicitud.RESPALDO)
    ) {
      return {
        color: theme.palette.mode === 'light' ? '#1e2f2e' : '#e0f2f1',
        icono: 'description',
      }
    }
    return {
      color: 'inherit',
      icono: 'error',
    }
  }

  const ChipObservacion = ({ observacion }: { observacion: string }) => {
    const { color, icono } = colorChip(observacion)
    return (
      <Chip
        size="small"
        icon={
          <Icono
            sx={{
              color,
            }}
          >
            {icono}
          </Icono>
        }
        label={observacion}
        variant="outlined"
        sx={{
          fontWeight: '500',
          color: color,
          //borderColor: color,
          height: 'auto',
          '& .MuiChip-label': {
            display: 'block',
            wordBreak: 'normal',
            whiteSpace: 'normal',
            paddingLeft: '8px',
          },
        }}
      />
    )
  }

  return (
    <Grid
      direction="column"
      container
      spacing={2}
      sx={{ width: '100%', marginLeft: 0, marginTop: 0 }}
    >
      <Grid
        sx={{
          borderBottom: esDoble ? colorBorder : 'none',
        }}
      >
        <Box
          sx={{
            minHeight: esDoble ? 81 : 96,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '3px',
          }}
        >
          <Stack
            direction="column"
            spacing={0.5}
            sx={{
              margin: 0,
              padding: 0,
            }}
          >
            {/* <ChipVerificacionMarcaciones /> */}
            {observacionesMejoradas?.observacionesPrimerPeriodo?.map(
              (observacion, index) => (
                <ChipObservacion
                  key={observacion + index}
                  observacion={observacion}
                />
              )
            )}
          </Stack>
        </Box>
      </Grid>
      {esDoble && (
        <Grid>
          <Box
            sx={{
              minHeight: 81,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '3px',
            }}
          >
            <Stack
              direction="column"
              spacing={0.5}
              sx={{
                margin: 0,
                padding: 0,
              }}
            >
              {/* <ChipVerificacionMarcaciones /> */}
              {observacionesMejoradas?.observacionesSegundoPeriodo?.map(
                (observacion, index) => (
                  <ChipObservacion
                    key={observacion + index}
                    observacion={observacion}
                  />
                )
              )}
            </Stack>
          </Box>
        </Grid>
      )}
    </Grid>
  )
}

export const CeldaDescripcion = ({
  descripcion,
  accionCambiarCite,
  accionAbrirModalDocumentoCite,
  acccionCambiarFlujo,
  accionAbrirModalFlujo,
}: {
  descripcion: DescripcionType[]
  accionCambiarCite: (value: SetStateAction<string>) => void
  accionAbrirModalDocumentoCite: () => void
  acccionCambiarFlujo: (value: SetStateAction<string>) => void
  accionAbrirModalFlujo: () => void
}) => {
  const obtenerMensaje = (desc: DescripcionType) => {
    const {
      cite,
      estado,
      motivo,
      lugar,
      tipoSolicitud,
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
    } = desc

    const mensajeEstado =
      estado === EstadoPermisos.APROBADO
        ? '(Pendiente de consolidación)'
        : estado === EstadoPermisos.CUMPLE
        ? cite
        : '(Pendiente de aprobación)'

    const mensajePermiso = ` - ${tipoSolicitud}`
    const mensajeMotivo = motivo ? ` - ${motivo}` : ''
    const mensajeLugar = lugar ? ` - ${lugar}` : ''
    const mensajeFechaInicio = ` - ${fechaInicio}`
    const mensajeFechaFin = ` - ${fechaFin}`
    const mensajeHoraInicio = ` - ${horaInicio}`
    const mensajeHoraFin = ` - ${horaFin}`
    const mensajeFecha =
      mensajeFechaInicio === mensajeFechaFin
        ? mensajeFechaInicio
        : `${mensajeFechaInicio}${mensajeFechaFin}`
    return `${mensajeEstado}${mensajePermiso}${mensajeMotivo}${mensajeLugar}${mensajeFecha}${mensajeHoraInicio}${mensajeHoraFin}`
  }

  return (
    <Stack
      direction="column"
      spacing={1}
      sx={{
        width: '100%',
        margin: 0,
        padding: 0,
      }}
    >
      {descripcion.map((desc) => (
        <Box
          key={desc.id}
          sx={{
            width: '100%',
            padding: '2px',
          }}
        >
          <Link
            component="button"
            color="inherit"
            underline="hover"
            variant="subtitle2"
            onClick={() => {
              if (desc.estado !== EstadoPermisos.CUMPLE) {
                accionAbrirModalFlujo()
                acccionCambiarFlujo(desc.id)
              } else if (desc.cite) {
                accionAbrirModalDocumentoCite()
                accionCambiarCite(desc.cite)
              }
            }}
          >
            {obtenerMensaje(desc)}
          </Link>
        </Box>
      ))}
    </Stack>
  )
}

export const CeldaCite = ({
  texto,
  direccionTexto,
  accionCambiarCite,
  accionAbrirModalDocumentoCite,
  estado,
}: {
  texto: string[]
  direccionTexto?: 'right' | 'left' | 'center' | 'inherit' | 'justify'
  accionCambiarCite: (value: SetStateAction<string>) => void
  accionAbrirModalDocumentoCite: () => void
  estado: string
}) => {
  return (
    <Stack
      direction="column"
      spacing={1}
      sx={{
        width: '100%',
        margin: 0,
        padding: 0,
      }}
    >
      {texto.map((cite, index) => (
        <Typography
          key={index}
          align={direccionTexto ?? 'center'}
          variant="subtitle2"
        >
          {estado === EstadoPermisos.CUMPLE ? (
            <Link
              component="button"
              color="inherit"
              underline="hover"
              variant="subtitle2"
              onClick={() => {
                accionAbrirModalDocumentoCite()
                accionCambiarCite(cite)
              }}
            >
              {cite}
            </Link>
          ) : (
            <>{cite}</>
          )}
        </Typography>
      ))}
    </Stack>
  )
}

export const CeldaFuncionario = ({
  nombres,
  primerApellido,
  segundoApellido,
  unidadOrganizacional,
  puesto,
}: {
  nombres: string
  primerApellido: string
  segundoApellido: string
  unidadOrganizacional: string
  puesto?: string
}) => {
  return (
    <Box padding={'2px'}>
      <Typography variant="subtitle2">
        {LibreriaCadena.capitalizarTexto(
          `${nombres} ${primerApellido} ${segundoApellido}`
        )}
      </Typography>
      <Typography variant="subtitle2" color={'text.secondary'}>
        {LibreriaCadena.capitalizarTexto(`${puesto}`)}
      </Typography>
      <Typography variant="subtitle2" color={'teal'}>
        {LibreriaCadena.capitalizarTexto(unidadOrganizacional)}
      </Typography>
    </Box>
  )
}
