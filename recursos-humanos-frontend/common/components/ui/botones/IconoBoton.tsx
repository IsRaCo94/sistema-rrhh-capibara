import { Button } from '@mui/material'
import { OverridableStringUnion } from '@mui/types'
import { ButtonPropsVariantOverrides } from '@mui/material/Button/Button'
import { IconoTooltip } from '../IconoTooltip'

interface IconoBotonParams {
  id: string
  variante?: 'icono' | 'boton'
  variant?: OverridableStringUnion<
    'text' | 'outlined' | 'contained',
    ButtonPropsVariantOverrides
  >
  texto: string
  icono: string
  descripcion: string
  accion: () => void
  disabled?: boolean
}

export const IconoBoton = ({
  id,
  texto,
  icono,
  variante = 'boton',
  variant = 'contained',
  descripcion,
  accion,
  disabled,
}: IconoBotonParams) => {
  return variante == 'boton' ? (
    <Button
      id={id}
      variant={variant}
      sx={{ ml: 1, textTransform: 'none', boxShadow: 2 }}
      size={'small'}
      onClick={() => {
        accion()
      }}
      disabled={disabled}
    >
      {texto}
    </Button>
  ) : (
    <IconoTooltip
      desactivado={disabled}
      id={id}
      titulo={descripcion}
      accion={() => {
        accion()
      }}
      icono={icono}
      name={texto}
    />
  )
}
