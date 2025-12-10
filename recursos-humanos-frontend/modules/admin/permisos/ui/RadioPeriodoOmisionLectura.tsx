import { PeriodosOmision } from '@/config'
import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material'
import React from 'react'

interface RadioPeriodoOmisionLecturaProps {
  periodoOmision?: string
  label: string
}
export const RadioPeriodoOmisionLectura = ({
  periodoOmision,
  label,
}: RadioPeriodoOmisionLecturaProps) => {
  return (
    <FormControl>
      <FormLabel id="demo-controlled-radio-buttons-group">
        <Typography variant={'subtitle2'} color={'GrayText'}>
          {label}
        </Typography>
      </FormLabel>
      <RadioGroup
        aria-labelledby="demo-controlled-radio-buttons-group"
        name="control-Lectura-periodo"
        value={periodoOmision}
        row
      >
        <FormControlLabel
          value={PeriodosOmision.INGRESO_MANANA}
          control={<Radio color="secondary" />}
          label={<Typography variant="subtitle2">Ingreso Mañana</Typography>}
        />
        <FormControlLabel
          value={PeriodosOmision.SALIDA_MANANA}
          control={<Radio color="secondary" />}
          label={<Typography variant="subtitle2">Salida Mañana</Typography>}
        />
        <FormControlLabel
          value={PeriodosOmision.INGRESO_TARDE}
          control={<Radio color="secondary" />}
          label={<Typography variant="subtitle2">Ingreso Tarde</Typography>}
        />
        <FormControlLabel
          value={PeriodosOmision.SALIDA_TARDE}
          control={<Radio color="secondary" />}
          label={<Typography variant="subtitle2">Salida Tarde</Typography>}
        />
      </RadioGroup>
    </FormControl>
  )
}
