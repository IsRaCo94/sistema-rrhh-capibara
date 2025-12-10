import { DialogActions, Stack, useMediaQuery, useTheme } from '@mui/material'
import React, { Children, ReactNode } from 'react'

const CustomDialogActions: React.FC<{
  children: ReactNode
  firstElementLeft?: boolean
}> = ({ children, firstElementLeft = true }) => {
  const cantidadDeHijos = React.Children.count(children)
  const theme = useTheme()
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const lg = useMediaQuery(theme.breakpoints.only('lg'))
  const xl = useMediaQuery(theme.breakpoints.only('xl'))

  return (
    <DialogActions
      sx={{
        my: 1,
        mx: 2,
      }}
    >
      <Stack
        direction={'row'}
        justifyContent={
          md || lg || xl
            ? cantidadDeHijos === 1
              ? firstElementLeft
                ? 'flex-start'
                : 'flex-end'
              : 'space-between'
            : 'center'
        }
        gap={1}
        sx={{ width: '100%' }}
      >
        {Children.map(children, (child) => (
          <div>{child}</div>
        ))}
      </Stack>
    </DialogActions>
  )
}

export default CustomDialogActions
