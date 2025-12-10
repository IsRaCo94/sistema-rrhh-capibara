import Icon from '@mui/material/Icon'

import { CSSProperties, FC, PropsWithChildren } from 'react'
import { OverridableStringUnion } from '@mui/types'
import {
  IconPropsColorOverrides,
  IconPropsSizeOverrides,
} from '@mui/material/Icon/Icon'
import { SxProps, Theme, Tooltip } from '@mui/material'

interface Props {
  color?: OverridableStringUnion<
    | 'inherit'
    | 'action'
    | 'disabled'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning',
    IconPropsColorOverrides
  >
  fontSize?: OverridableStringUnion<
    'inherit' | 'large' | 'medium' | 'small',
    IconPropsSizeOverrides
  >
  sx?: SxProps<Theme>
  style?: CSSProperties
  title?: string
}

export const Icono: FC<PropsWithChildren<Props>> = ({
  color = 'primary',
  fontSize = 'medium',
  children,
  sx,
  style,
  title,
}) => {
  return (
    <Tooltip title={title} arrow>
      <Icon
        sx={{ ...sx }}
        style={{ ...style }}
        fontSize={fontSize}
        color={`${color}`}
        className={'material-icons-filled'}
        //className={'material-icons-outlined'}
      >
        {children}
      </Icon>
    </Tooltip>
  )
}
