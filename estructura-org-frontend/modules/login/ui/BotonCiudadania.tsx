import { styled } from '@mui/system'
import { Button, ButtonProps } from '@mui/material'
import { FC, MouseEventHandler, PropsWithChildren } from 'react'

export interface BotonCiudadaniaType {
  altText: string
  disabled?: boolean | undefined
  accion: MouseEventHandler<any> | undefined
  fullWidth?: boolean
}

interface ColorButtonProps extends ButtonProps {
  forzarColor?: string
}

const ColorButton = styled(({ ...props }: ColorButtonProps) => (
  <Button {...props} />
))<ColorButtonProps>(() => {
  return {
    backgroundColor: '#2B3486',
    '&:hover': {
      backgroundColor: '#404892',
    },
  }
})

export const BotonCiudadania: FC<PropsWithChildren<BotonCiudadaniaType>> = ({
  accion,
  disabled,
  children,
  fullWidth,
}) => {
  return (
    <ColorButton
      type="button"
      size="small"
      sx={{ borderRadius: 3 }}
      variant="contained"
      fullWidth={fullWidth}
      style={{ textTransform: 'none' }}
      disabled={disabled}
      onClick={accion}
    >
      {children}
    </ColorButton>
  )
}
