import { FC, useState } from 'react'
import {
  Badge,
  Box,
  ListItemButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useRouter } from 'next/router'
import { useSidebar } from '../../../../../../context/ui'
import { Icono } from '../../../../../../common/components/ui'
import { subModulos } from '@/config'

interface Props {
  cantidad?: string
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

export const IconoTooltipMenuCas: FC<Props> = ({
  cantidad,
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
    currentRoute === routeName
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
  const estaSubModulo = [
    subModulos.SOLICITUDES_APROBADOS.toString(),
    subModulos.VERIFICAR_OMISIONES.toString(),
    subModulos.APROBAR_OMISIONES.toString(),
    subModulos.MARCADO_OMISIONES.toString(),
  ]

  const mensajeTooltip = (titulo: string) => {
    const mensaje = `Se ha recibido ${cantidad}`
    if (titulo === subModulos.PERSONAL) {
      return `${mensaje} ${
        cantidad === '1' ? 'solicitud' : 'solicitudes'
      } de CAS para su revisión`
    }
    if (titulo === subModulos.SOLICITUDES) {
      return `${mensaje} ${
        cantidad === '1' ? 'solicitud observada' : 'solicitudes observadas'
      } para regularizar`
    }
    if (titulo === subModulos.FICHA_PERSONAL) {
      return `${mensaje} ${
        cantidad === '1' ? 'solicitud' : 'solicitudes'
      } de CAS observadas para regularizar`
    }
    if (titulo === subModulos.APROBADOS) {
      return `${mensaje} ${
        cantidad === '1' ? 'solicitud' : 'solicitudes'
      } de salida para su revisión`
    }
    if (titulo === subModulos.SOLICITUDES_APROBADOS) {
      return `${mensaje} ${
        cantidad === '1' ? 'solicitud' : 'solicitudes'
      } de salida para su revisión`
    }
    if (
      titulo === subModulos.VERIFICAR_OMISIONES ||
      titulo === subModulos.APROBAR_OMISIONES
    ) {
      return `${mensaje} ${
        cantidad === '1' ? 'omisión' : 'omisiones'
      } para revisar`
    }
    if (titulo === subModulos.MARCADO_OMISIONES) {
      return `${mensaje} ${
        cantidad === '1' ? 'omisión observada' : 'omisiones observadas'
      }  para regularizar`
    }
    return ''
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
            padding: sideMenuOpen ? '2px' : '10px',
          }}
        >
          <Icono
            sx={{
              marginLeft: '5px',
              marginRight: '16px',
              margin: !sideMenuOpen ? 'auto' : '',
            }}
          >
            {icono}
          </Icono>
          <Typography
            variant={'body2'}
            sx={{
              fontSize: sideMenuOpen ? 'normal' : '0.7rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'wrap',
              display: sideMenuOpen ? 'block' : 'none',
              fontWeight: rutaActiva(url, router.pathname) ? 600 : 'normal',
            }}
          >
            {`${titulo}`}
          </Typography>
          {cantidad && (
            <Tooltip title={mensajeTooltip(titulo)} placement="top-start" arrow>
              <Badge
                sx={{
                  left: estaSubModulo.includes(titulo) ? '-2em' : '1em',
                  bottom: '0.2em',
                }}
                badgeContent={cantidad}
                color="error"
                max={999}
              >
                <Typography></Typography>
              </Badge>
            </Tooltip>
          )}
        </Box>
      </ListItemButton>
    </Tooltip>
  )
}
