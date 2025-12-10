import { Tooltip } from '@mui/material'
import Box from '@mui/material/Box'

import { useThemeContext } from '../../../context/ui/ThemeContext'
import { alpha } from '@mui/material/styles'
import { LibreriaCadena } from '../../lib/libreria-cadena'

export interface MensajeEstadoProps {
  titulo?: string
  descripcion?: string
  fontSize?: number
  letterSpacing?: number
  color?:
    | 'inherit'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'error'
    | 'info'
    | 'warning'

  opacidadFondo?: number
  customColor?: string
}
const CustomMensajeEstado = ({
  color = 'error',
  titulo = '',
  descripcion = '',
  fontSize = 12,
  letterSpacing = 0,
  opacidadFondo = 1,
}: MensajeEstadoProps) => {
  const coloresFondoClaro = {
    primary: '#4D9CE6',
    secondary: '#A3A3A3',
    info: '#1976d2',
    warning: '#FAA439',
    error: '#e10e0e',
    success: '#4caf50',
    inherit: '#615CDB',
  }
  const coloresFondoOscuro = {
    primary: '#001513',
    secondary: '#0f1413',
    info: '#1B2A43',
    warning: '#4B3111',
    error: '#392127',
    success: '#283b39',
    inherit: '#201F4A',
  }

  const coloresTextoClaro = {
    primary: '#FFFFFF',
    secondary: '#FFFFFF',
    info: '#FFFFFF',
    warning: '#FFFFFF',
    error: '#FFFFFF',
    success: '#FFFFFF',
    inherit: '#FFFFFF',
  }
  const coloresTextoOscuro = {
    primary: '#FFFFFF',
    secondary: '#FFFFFF',
    info: '#8DC7FF',
    warning: '#ed6c02',
    error: '#FF7F8D',
    success: '#a1f7cf',
    inherit: '#958FDB',
  }
  // const CAMBIO_TONO_COLOR: number = 590085
  const { themeMode } = useThemeContext()

  return (
    <Tooltip title={descripcion}>
      <Box
        sx={{
          bgcolor:
            themeMode === 'dark'
              ? alpha(coloresFondoOscuro[color], opacidadFondo)
              : alpha(coloresFondoClaro[color], opacidadFondo),
          textAlign: 'center',
          borderRadius: 20,
          pt: 0.1,
          pr: 1,
          pl: 1,
          pb: 0.1,
          border: 1,
          borderColor:
            themeMode === 'dark'
              ? // ? '#' +
                //   (
                //     parseInt(coloresFondoOscuro[color].split('#')[1], 16) +
                //     CAMBIO_TONO_COLOR * 6
                //   ).toString(16)
                coloresTextoOscuro[color]
              : coloresTextoClaro[color],
          width: 'fit-content',
          // opacity: 0.8,
          // p: 0.3,
          // m: 1,
        }}
      >
        <Box
          component={'span'}
          sx={{
            color:
              themeMode === 'dark'
                ? coloresTextoOscuro[color]
                : coloresTextoClaro[color],

            // display: 'inline',
            textTransform: 'uppercase',
            overflow: 'hidden',
            // fontWeight: 'bold',
            fontSize: fontSize,
            width: 'fit-content',
            opacity: 1,
            letterSpacing: letterSpacing,
          }}
        >
          {LibreriaCadena.formatearTextoMayusculas(titulo, '_')}
        </Box>
      </Box>
    </Tooltip>
  )
}

export default CustomMensajeEstado
