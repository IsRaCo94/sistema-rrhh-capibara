import { FC, useState } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import { Icono } from '../Icono'

interface Props {
  color?:
    | 'inherit'
    | 'action'
    | 'disabled'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
  titulo: string
  icono: string | undefined
  desactivado?: boolean
  desactivadoGestion?: boolean
  position?:
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'bottom-end'
    | 'bottom-start'
    | 'left-end'
    | 'left-start'
    | 'right-end'
    | 'right-start'
    | 'top-end'
    | 'top-start'
  id: string
  accion: () => void
  disabled?: boolean
}

export const IconoTooltipButton: FC<Props> = ({
  icono,
  titulo,
  desactivado = false,
  accion,
  position = 'bottom',
}) => {
  const [openTooltip, setOpenTooltip] = useState(false)

  const handleTooltipClose = () => {
    setOpenTooltip(false)
  }

  const handleTooltipOpen = () => {
    if (!desactivado) {
      setOpenTooltip(true)
    }
  }
  return (
    <Tooltip
      title={titulo}
      onClose={handleTooltipClose}
      open={desactivado ? false : openTooltip}
      onMouseOver={handleTooltipOpen}
      placement={position}
    >
      <IconButton
        sx={{
          m: 0,
          borderRadius: 1,
          alignItems: 'center',
        }}
        onClick={accion}
      >
        <Icono>{icono}</Icono>
      </IconButton>
    </Tooltip>
  )
}
