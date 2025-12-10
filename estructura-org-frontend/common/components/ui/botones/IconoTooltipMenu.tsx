import { FC, useState } from 'react'
import {
  Box,
  ListItemButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Icono } from '../Icono'
import { useSidebar } from '@/context/ui'
import { useRouter } from 'next/router'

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
  url: string
  disabled?: boolean
}

export const IconoTooltipMenu: FC<Props> = ({
  icono,
  titulo,
  desactivado = false,
  url,
  position = 'bottom',
}) => {
  const [openTooltip, setOpenTooltip] = useState(false)

  const { sideMenuOpen, closeSideMenu } = useSidebar()
  const handleTooltipClose = () => {
    setOpenTooltip(false)
  }

  const handleTooltipOpen = () => {
    if (!desactivado) {
      setOpenTooltip(true)
    }
  }
  const rutaActiva = (routeName: string, currentRoute: string) =>
    currentRoute.includes(routeName, 0)
  const router = useRouter()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const navigateTo = async (url: string) => {
    if (sm || xs || md) {
      closeSideMenu()
    }
    await router.push(url)
  }

  return (
    <Tooltip
      title={titulo}
      onClose={handleTooltipClose}
      open={desactivado ? false : openTooltip}
      onMouseOver={handleTooltipOpen}
      placement={position}
    >
      <ListItemButton
        component="li"
        selected={rutaActiva(url, router.pathname)}
        onClick={() => navigateTo(url)}
        sx={{
          justifyContent: sideMenuOpen ? 'flex-start' : 'center',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: sideMenuOpen ? 'row' : 'column',
            m: 0,
            borderRadius: 1,
            alignItems: 'center',
            padding: sideMenuOpen ? '0px' : '10px',
          }}
        >
          <Icono sx={{ marginLeft: '16px', marginRight: '16px' }}>
            {icono}
          </Icono>

          <Typography
            variant={'subtitle2'}
            sx={{
              fontSize: sideMenuOpen ? 'normal' : '0.7rem',
              maxWidth: sideMenuOpen ? 'none' : '70px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: sideMenuOpen ? 'block' : 'none',
            }}
          >{`${titulo}`}</Typography>
        </Box>
      </ListItemButton>
    </Tooltip>
  )
}
