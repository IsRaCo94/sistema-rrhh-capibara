import { FC, MouseEventHandler, ReactNode, useState } from 'react'
import {
  IconButton,
  IconPropsSizeOverrides,
  Tooltip,
  CircularProgress,
} from '@mui/material'
import { Icono } from '../Icono'
import { OverridableStringUnion } from '@mui/types'

interface Props {
  color?:
    | 'inherit'
    | 'action'
    | 'disabled'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  titulo: string
  icono: ReactNode
  accion: MouseEventHandler<any> | undefined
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
  name: string
  id: string
  fontSize?: OverridableStringUnion<
    'inherit' | 'large' | 'medium' | 'small',
    IconPropsSizeOverrides
  >
  loading?: boolean // ✅ NUEVO
}

export const IconoTooltip: FC<Props> = ({
  color = 'primary',
  icono,
  titulo,
  accion,
  desactivado = false,
  desactivadoGestion = false,
  name,
  id,
  position = 'bottom',
  fontSize = 'medium',
  loading = false, // ✅ NUEVO
}) => {
  const [openTooltip, setOpenTooltip] = useState(false)

  const handleTooltipClose = () => {
    setOpenTooltip(false)
  }

  const handleTooltipOpen = () => {
    setOpenTooltip(true)
  }

  return (
    <Tooltip
      title={titulo}
      onClose={handleTooltipClose}
      open={openTooltip}
      onMouseOver={handleTooltipOpen}
      placement={position}
    >
      <span>
        <IconButton
          id={id}
          name={name}
          disabled={desactivado || desactivadoGestion}
          classes={{
            root: 'icon-button-root',
            disabled: 'icon-button-disabled',
          }}
          aria-label={titulo}
          onClick={(event) => {
            handleTooltipClose()
            if (accion) {
              accion(event)
            }
          }}
        >
          {loading ? (
            <CircularProgress size={20} />
          ) : (
            <Icono
              fontSize={fontSize}
              color={
                desactivadoGestion
                  ? 'success'
                  : desactivado
                    ? 'disabled'
                    : color
              }
            >
              {icono}
            </Icono>
          )}
        </IconButton>
      </span>
    </Tooltip>
  )
}
