import { FC, MouseEventHandler, PropsWithChildren, ReactNode } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import { Icono } from './Icono'
import { styled } from '@mui/material/styles'
import Badge, { BadgeProps } from '@mui/material/Badge'
import { OverridableStringUnion } from '@mui/types'

export interface BadgePropsColorOverrides {}
interface Props {
  colorbadge?: OverridableStringUnion<
    | 'primary'
    | 'secondary'
    | 'default'
    | 'error'
    | 'info'
    | 'success'
    | 'warning',
    BadgePropsColorOverrides
  >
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
  cantidad: number | undefined
  accion: MouseEventHandler<any> | undefined
  desactivado?: boolean
  name: string
  id: string
}

export const IconoTooltipBadge: FC<PropsWithChildren<Props>> = ({
  colorbadge = 'default',
  cantidad,
  color = 'primary',
  icono,
  titulo,
  accion,
  desactivado = false,
  name,
  id,
}) => {
  const StyledBadge = styled(Badge)<BadgeProps>(({ theme }) => ({
    '& .MuiBadge-badge': {
      right: -3,
      top: 13,
      border: `2px solid ${theme.palette.background.paper}`,
      padding: '0 4px',
    },
  }))
  return (
    <Tooltip title={titulo}>
      <span>
        <IconButton
          id={id}
          name={name}
          disabled={desactivado}
          classes={{
            root: 'icon-button-root',
            disabled: 'icon-button-disabled',
          }}
          aria-label={titulo}
          onClick={accion}
        >
          <StyledBadge
            badgeContent={cantidad}
            color={desactivado ? 'default' : colorbadge}
          >
            <Icono color={desactivado ? 'disabled' : color}> {icono}</Icono>
          </StyledBadge>
        </IconButton>
      </span>
    </Tooltip>
  )
}
