import { Box, Grid, Typography } from '@mui/material'
import { useThemeContext } from '../../../context/ui/ThemeContext'
export interface TipoCajaDashboard {
  cantidad: number
  texto: string
  unidadMedida: string
  tipo: string
}
import { alpha } from '@mui/material/styles'

export const CajaDashboard = ({
  cantidad,
  texto,
  unidadMedida,
  tipo,
}: TipoCajaDashboard) => {
  const coloresFondoClaro = {
    primary: '#cce1df',
    secondary: '#DFDCEE',
    info: '#1999D2',
    warning: '#FAE0B2',
    error: '#fec1c0ff',
    success: '#4caf50',
    inherit: '#f1d1d1',
  }
  const coloresFondoOscuro = {
    primary: '#004F47',
    secondary: '#400E52',
    info: '#283E6B',
    warning: '#5E3B19',
    error: '#542127',
    success: '#285439',
    inherit: '#f1d1d1',
  }
  const { themeMode } = useThemeContext()
  return (
    <Grid container direction={'row'} spacing={2}>
      <Grid item xs={4} alignContent={'center'} justifyItems={'center'}>
        <Box
          sx={{
            width: '30vh',
            backgroundColor:
              tipo === 'info'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['info'], 1)
                  : alpha(coloresFondoClaro['info'], 1)
                : tipo === 'secondary'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['secondary'], 1)
                  : alpha(coloresFondoClaro['secondary'], 1)
                : tipo === 'secondary'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['primary'], 1)
                  : alpha(coloresFondoClaro['primary'], 1)
                : tipo === 'warning'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['warning'], 1)
                  : alpha(coloresFondoClaro['warning'], 1)
                : tipo === 'error'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['error'], 1)
                  : alpha(coloresFondoClaro['error'], 1)
                : tipo === 'success'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['success'], 1)
                  : alpha(coloresFondoClaro['success'], 1)
                : tipo === 'inherit'
                ? themeMode === 'dark'
                  ? alpha(coloresFondoOscuro['inherit'], 1)
                  : alpha(coloresFondoClaro['inherit'], 1)
                : '',
          }}
        >
          <Typography
            variant={'subtitle2'}
            sx={{ fontSize: '30px', textAlign: 'center' }}
          >
            <strong>
              {cantidad} {unidadMedida ? unidadMedida : ''}
            </strong>
          </Typography>
          <Typography variant={'subtitle2'} sx={{ textAlign: 'center' }}>
            {texto}
          </Typography>
        </Box>
      </Grid>
    </Grid>
  )
}
