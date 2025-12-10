import { useAlerts, useFetch } from '@/common/hooks'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { InterpreteMensajes } from '@/common/utils'
import { Grid, IconButton, Tooltip, Typography } from '@mui/material'
import dayjs from 'dayjs'
import CardInformacion from './CardInformacion'
import { useEffect, useState } from 'react'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { TiposObservacion, TiposPermisosObservacion } from '@/config'

export interface HeadMisAsistenciasProps {
  titulo: string
  subTitulo?: string
  filtroFechaHasta?: string | null
  filtroFechaDesde?: string | null
  filtroUsuarios?: string[] | null
  idUsuario?: string
  setFiltroObservaciones: (filtroObservaciones: string) => void
  unidadArea?: string
}

type resumenAtributo = {
  titulo: string
  cantidad: number
}

export type ResumenMiAsistenciaType = {
  omisiones: resumenAtributo
  atrasos: resumenAtributo
  vacaciones: null | {
    titulo: string
    cantidad?: number
    tiempo?: {
      totalDias: number
      totalHoras: number
      totalMinutos: number
    }
  }
  ausencias: resumenAtributo
  inasistencias: resumenAtributo
  licenciasAnuales: null | {
    titulo: string
    tiempo: {
      totalDias: number
      totalHoras: number
      totalMinutos: number
    }
  }
  licenciasMensuales: {
    titulo: string
    tiempo: {
      totalHoras: number
      totalMinutos: number
    }
  } | null
  horasACompensar: {
    titulo: string
    tiempo: {
      horas: number
      minutos: number
    }
  } | null
  horasCompensadas: {
    titulo: string
    tiempo: {
      horas: number
      minutos: number
    }
  } | null
}

const HeadMisAsistencias = ({
  titulo,
  subTitulo,
  filtroFechaDesde,
  filtroFechaHasta,
  filtroUsuarios,
  idUsuario,
  setFiltroObservaciones,
  unidadArea,
}: HeadMisAsistenciasProps) => {
  const { Alerta } = useAlerts()
  const [minimizarContadores, setMinimizarContadores] = useState(true)

  const handleMinimizarContadores = () => {
    setMinimizarContadores(!minimizarContadores)
  }

  const validarParametrosFechas = () => {
    if (filtroFechaDesde && filtroFechaHasta) {
      if (
        dayjs(filtroFechaDesde).isValid() &&
        dayjs(filtroFechaHasta).isValid()
      ) {
        return true
      }
    }
    return false
  }

  const {
    data: resumenMiAsistencia,
    isLoading,
    error,
  } = useFetch<ResumenMiAsistenciaType>({
    url: `/asistencias/resumen${idUsuario ? `` : '-general'}`,
    params: {
      ...(validarParametrosFechas() &&
        filtroFechaDesde && {
          fechaDesde: LibreriaFechas.formatearYYYYMMDD(filtroFechaDesde),
        }),
      ...(validarParametrosFechas() &&
        filtroFechaHasta && {
          fechaHasta: LibreriaFechas.formatearYYYYMMDD(filtroFechaHasta),
        }),
      ...(filtroUsuarios && {
        usuarios: filtroUsuarios,
      }),
    },
  })

  useEffect(() => {
    if (error && !isLoading) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error])

  const ContenidoPopover = ({ informacion }: { informacion: string }) => {
    return <Typography variant="subtitle2">{informacion}</Typography>
  }

  const obtenerCantidadVacaciones = () => {
    if (resumenMiAsistencia?.vacaciones) {
      const { cantidad, tiempo } = resumenMiAsistencia.vacaciones
      if (cantidad && cantidad > 0) {
        return {
          cantidad,
          descripcion: undefined,
        }
      }
      if (tiempo && tiempo.totalDias > 0) {
        return {
          cantidad: tiempo.totalDias,
          descripcion:
            tiempo.totalDias > 1 || tiempo.totalDias === 0 ? 'Días' : 'Día',
        }
      }
    }
    return {
      cantidad: 0,
      descripcion: undefined,
    }
  }

  const actualizarFiltro = (tipoObservacion: string) => {
    setFiltroObservaciones(tipoObservacion)
  }

  return (
    <Grid
      container
      spacing={{
        xs: 1,
        md: 1,
        lg: 1,
        xl: 2,
      }}
      sx={{ mb: 1 }}
      justifyContent="space-between"
      alignItems="flex-start"
      direction="row"
    >
      <Grid item xs={12} md={12} lg={4} xl={4}>
        <Typography variant="h5" fontWeight={600}>
          {titulo}
        </Typography>
        {subTitulo && <Typography variant="subtitle2">{subTitulo}</Typography>}
        {unidadArea && (
          <Typography variant="subtitle2">{unidadArea}</Typography>
        )}
      </Grid>
      <Grid item xs={12} md={12} lg={8} xl={8}>
        <Grid
          container
          spacing={1}
          direction="row"
          justifyContent="flex-end"
          alignItems="center"
        >
          {resumenMiAsistencia?.atrasos && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.ATRASO)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.atrasos.titulo}
                cantidadOdias={resumenMiAsistencia?.atrasos.cantidad || 0}
                icono="snooze"
                colorIcono="white"
                colorFondoIcono="#ff5722"
                descripcion="Minutos"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Minutos de atraso" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.ausencias && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.AUSENCIA)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.ausencias.titulo}
                cantidadOdias={resumenMiAsistencia?.ausencias.cantidad || 0}
                icono="highlight_off"
                colorIcono="white"
                colorFondoIcono="error.main"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Cantidad de ausencias" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}

          {resumenMiAsistencia?.inasistencias && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.INASISTENCIA)
              }}
            >
              <CardInformacion
                titulo="Inasistencias"
                cantidadOdias={resumenMiAsistencia?.inasistencias.cantidad || 0}
                icono="access_time"
                colorIcono="white"
                colorFondoIcono="error.dark"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Cantidad de inasistencias" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}

          {resumenMiAsistencia?.omisiones && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.OMISION)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.omisiones.titulo}
                cantidadOdias={resumenMiAsistencia?.omisiones.cantidad || 0}
                icono="error_outline"
                colorIcono="white"
                colorFondoIcono="warning.main"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Cantidad de omisiones" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.vacaciones && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposPermisosObservacion.VACACIONES)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.vacaciones.titulo}
                cantidadOdias={obtenerCantidadVacaciones().cantidad}
                labelHoras={
                  resumenMiAsistencia.vacaciones.tiempo &&
                  resumenMiAsistencia?.vacaciones.tiempo.totalHoras > 0
                    ? `${resumenMiAsistencia?.vacaciones.tiempo.totalHoras}`
                    : undefined
                }
                lableMinutos={
                  resumenMiAsistencia?.vacaciones.tiempo &&
                  resumenMiAsistencia?.vacaciones.tiempo.totalMinutos > 0
                    ? `${resumenMiAsistencia?.vacaciones.tiempo.totalMinutos}`
                    : undefined
                }
                descripcion={obtenerCantidadVacaciones().descripcion}
                icono="beach_access_outlined"
                colorIcono="white"
                colorFondoIcono="success.main"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover
                    informacion={
                      resumenMiAsistencia.vacaciones.tiempo
                        ? 'Vacaciones tomadas en la gestión'
                        : 'Vacaciones solicitadas en la gestión'
                    }
                  />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.licenciasAnuales && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposPermisosObservacion.LICENCIA_ANUAL)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.licenciasAnuales.titulo}
                cantidadOdias={
                  `${resumenMiAsistencia?.licenciasAnuales.tiempo.totalDias}` ||
                  '0'
                }
                labelHoras={
                  resumenMiAsistencia?.licenciasAnuales.tiempo.totalHoras > 0
                    ? `${resumenMiAsistencia?.licenciasAnuales.tiempo.totalHoras}`
                    : undefined
                }
                lableMinutos={
                  resumenMiAsistencia?.licenciasAnuales.tiempo.totalMinutos > 0
                    ? `${resumenMiAsistencia?.licenciasAnuales.tiempo.totalMinutos}`
                    : undefined
                }
                descripcion={
                  resumenMiAsistencia?.licenciasAnuales.tiempo.totalDias > 1 ||
                  resumenMiAsistencia?.licenciasAnuales.tiempo.totalDias === 0
                    ? 'Días'
                    : 'Día'
                }
                icono="event_note"
                colorIcono="white"
                colorFondoIcono="info.700"
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Licencias personales solicitadas en la gestión" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.licenciasMensuales && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposPermisosObservacion.LICENCIA_MENSUAL)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.licenciasMensuales.titulo}
                cantidadOdias={
                  `${resumenMiAsistencia?.licenciasMensuales.tiempo.totalHoras}` ||
                  '0'
                }
                icono="timer"
                colorIcono="white"
                colorFondoIcono="info.800"
                descripcion={
                  resumenMiAsistencia?.licenciasMensuales.tiempo.totalHoras >
                    1 ||
                  resumenMiAsistencia?.licenciasMensuales.tiempo.totalHoras ===
                    0
                    ? 'Horas'
                    : 'Hora'
                }
                lableMinutos={
                  resumenMiAsistencia?.licenciasMensuales.tiempo.totalMinutos >
                  0
                    ? `${resumenMiAsistencia?.licenciasMensuales.tiempo.totalMinutos}`
                    : undefined
                }
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Tiempo de PPCGH. solicitado en el mes" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.horasACompensar && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.COMPENSACION)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.horasACompensar.titulo}
                cantidadOdias={
                  resumenMiAsistencia?.horasACompensar.tiempo.horas || 0
                }
                icono="more_time"
                colorIcono="white"
                colorFondoIcono="#FFA000"
                descripcion={
                  resumenMiAsistencia?.horasACompensar.tiempo.horas > 1 ||
                  resumenMiAsistencia?.horasACompensar.tiempo.horas === 0
                    ? 'Horas'
                    : 'Hora'
                }
                lableMinutos={
                  resumenMiAsistencia?.horasACompensar.tiempo.minutos > 0
                    ? `${resumenMiAsistencia?.horasACompensar.tiempo.minutos}`
                    : undefined
                }
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Horas a compensar en el período en curso" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          {resumenMiAsistencia?.horasCompensadas && (
            <Grid
              item
              sx={{ cursor: 'pointer' }}
              onClick={() => {
                actualizarFiltro(TiposObservacion.COMPENSACION)
              }}
            >
              <CardInformacion
                titulo={resumenMiAsistencia?.horasCompensadas.titulo}
                cantidadOdias={
                  resumenMiAsistencia?.horasCompensadas.tiempo.horas || 0
                }
                icono="update"
                colorIcono="white"
                colorFondoIcono="#4CAF50"
                descripcion={
                  resumenMiAsistencia?.horasCompensadas.tiempo.horas > 1 ||
                  resumenMiAsistencia?.horasCompensadas.tiempo.horas === 0
                    ? 'Horas'
                    : 'Hora'
                }
                lableMinutos={
                  resumenMiAsistencia?.horasCompensadas.tiempo.minutos > 0
                    ? `${resumenMiAsistencia?.horasCompensadas.tiempo.minutos}`
                    : undefined
                }
                isLoading={isLoading}
                popover={true}
                contenidoPopover={
                  <ContenidoPopover informacion="Horas compensadas en el día" />
                }
                minimizar={minimizarContadores}
              />
            </Grid>
          )}
          <Grid item>
            <Tooltip title={minimizarContadores ? 'Expandir' : 'Minimizar'}>
              <IconButton onClick={handleMinimizarContadores}>
                {minimizarContadores ? (
                  <KeyboardArrowDownIcon />
                ) : (
                  <KeyboardArrowUpIcon />
                )}
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}
export default HeadMisAsistencias
