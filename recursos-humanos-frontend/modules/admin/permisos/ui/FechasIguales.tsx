import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { Box, Typography } from '@mui/material'

interface FechasIgulaesProps {
  fechaInicio: string
  fechaFin: string
}
export const VerSiFechaInicioYFinSonIguales = (fechas: FechasIgulaesProps) => {
  const sonIguales = LibreriaFechas.fechasIguales(
    fechas.fechaInicio,
    fechas.fechaFin
  )
  return (
    <Box display={'flex'}>
      <Typography variant={'subtitle2'}>
        {LibreriaFechas.formatearDDMMYYYY(fechas.fechaInicio)}{' '}
        {!sonIguales
          ? ` - ${LibreriaFechas.formatearDDMMYYYY(fechas.fechaFin)}`
          : ''}
      </Typography>
    </Box>
  )
}
