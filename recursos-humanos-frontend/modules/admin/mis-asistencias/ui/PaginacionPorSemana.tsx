import { useEffect, useState } from 'react'
import { Box, IconButton, Tooltip, Typography } from '@mui/material'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

dayjs.extend(isoWeek)

interface PaginacionPorSemanaProps {
  obtenerFechaInicio: (fechaInicio: string) => void
  obtenerFechaFin: (fechaFin: string) => void
  cambiarPagina: (pagina: number) => void
}

const PaginacionPorSemana = ({
  obtenerFechaInicio,
  obtenerFechaFin,
  cambiarPagina,
}: PaginacionPorSemanaProps) => {
  const fechaActual = dayjs()
  const [fechaSemana, setFechaSemana] = useState<string>(
    `${fechaActual.startOf('isoWeek').format('DD/MM/YYYY')} - ${fechaActual
      .endOf('isoWeek')
      .format('DD/MM/YYYY')}`
  )

  const deshabilitarSiguienteSemana = () => {
    const fechaFin = dayjs(fechaSemana.split(' - ')[1], 'DD/MM/YYYY')
    return fechaFin.isAfter(dayjs())
  }

  const handlePreviousWeek = () => {
    const fechaInicio = dayjs(fechaSemana.split(' - ')[0], 'DD/MM/YYYY')
    const fechaFin = dayjs(fechaSemana.split(' - ')[1], 'DD/MM/YYYY')
    obtenerFechaInicio(fechaInicio.subtract(1, 'week').format('YYYY-MM-DD'))
    obtenerFechaFin(fechaFin.subtract(1, 'week').format('YYYY-MM-DD'))
    setFechaSemana(
      `${fechaInicio.subtract(1, 'week').format('DD/MM/YYYY')} - ${fechaFin
        .subtract(1, 'week')
        .format('DD/MM/YYYY')}`
    )
    cambiarPagina(1)
  }

  const handleNextWeek = () => {
    const fechaInicio = dayjs(fechaSemana.split(' - ')[0], 'DD/MM/YYYY')
    const fechaFin = dayjs(fechaSemana.split(' - ')[1], 'DD/MM/YYYY')
    obtenerFechaInicio(fechaInicio.add(1, 'week').format('YYYY-MM-DD'))
    obtenerFechaFin(fechaFin.add(1, 'week').format('YYYY-MM-DD'))
    setFechaSemana(
      `${fechaInicio.add(1, 'week').format('DD/MM/YYYY')} - ${fechaFin
        .add(1, 'week')
        .format('DD/MM/YYYY')}`
    )
    cambiarPagina(1)
  }

  useEffect(() => {
    obtenerFechaInicio(fechaActual.startOf('isoWeek').format('YYYY-MM-DD'))
    obtenerFechaFin(fechaActual.endOf('isoWeek').format('YYYY-MM-DD'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box
      display={'flex'}
      justifyContent={'space-between'}
      alignItems={'center'}
      gap={1}
    >
      <Tooltip title="Semana anterior">
        <span>
          <IconButton onClick={handlePreviousWeek}>
            <NavigateBeforeIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Typography variant="subtitle2">{fechaSemana}</Typography>
      <Tooltip title="Semana siguiente">
        <span>
          <IconButton
            onClick={handleNextWeek}
            disabled={deshabilitarSiguienteSemana()}
          >
            <NavigateNextIcon />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  )
}
export default PaginacionPorSemana
