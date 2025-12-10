import { styled } from '@mui/material/styles'
import {
  purple,
  teal,
  deepPurple,
  indigo,
  blue,
  lightBlue,
  cyan,
  green,
  lightGreen,
  lime,
  orange,
  amber,
  yellow,
} from '@mui/material/colors'
import Button, { ButtonProps } from '@mui/material/Button'

interface ColoresDefinidosType {
  teal: typeof teal
  purple: typeof purple
  deepPurple: typeof deepPurple
  indigo: typeof indigo
  blue: typeof blue
  lightBlue: typeof lightBlue
  cyan: typeof cyan
  green: typeof green
  lightGreen: typeof lightGreen
  lime: typeof lime
  orange: typeof orange
  amber: typeof amber
  yellow: typeof yellow
}

//Mejorar modificacion de tonos
export const ColorBoton: React.FC<
  ButtonProps & { colores: keyof ColoresDefinidosType }
> = (props) => {
  const coloresDefinidos: ColoresDefinidosType = {
    teal: teal,
    purple: purple,
    deepPurple: deepPurple,
    indigo: indigo,
    blue: blue,
    lightBlue: lightBlue,
    cyan: cyan,
    green: green,
    lightGreen: lightGreen,
    lime: lime,
    orange: orange,
    amber: amber,
    yellow: yellow,
  }
  const color = coloresDefinidos[props.colores]
  const ColorButton = styled(Button)<ButtonProps>(({ theme }) => ({
    color:
      props.variant === 'outlined'
        ? color[700]
        : theme.palette.getContrastText(color[700]),
    backgroundColor: props.variant === 'outlined' ? 'transparent' : color[700],
    '&:hover': {
      border: props.variant === 'outlined' ? `1px solid ${color[900]}` : '',
      backgroundColor:
        props.variant === 'outlined' ? color[50] + '33' : color[900],
      color:
        props.variant === 'outlined'
          ? color[900]
          : theme.palette.getContrastText(color[900]),
    },
  }))

  return <ColorButton {...props} />
}
