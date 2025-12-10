import React, { useEffect, useState } from 'react'
import {
  Box,
  Collapse,
  Divider,
  Drawer as MuiDrawer,
  List,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
  Theme,
  CSSObject,
  Tooltip,
} from '@mui/material'

import { useRouter } from 'next/router'
import { useFullScreenLoading, useSidebar } from '@/context/ui'
import Toolbar from '@mui/material/Toolbar'
import { useAuth } from '@/context/auth'
import { imprimir } from '../../../utils/imprimir'
import { Icono } from '../Icono'
import { ModuloType } from '@/modules/login/types/loginTypes'
import { versionNumber } from '../../../utils'
import { IconoTooltipMenu } from '../botones/IconoTooltipMenu'

const drawerWidth = 220

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
})

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(9)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(9)} + 1px)`,
  },
  [theme.breakpoints.down('md')]: {
    width: 0,
  },
})

const CustomDrawer = ({
  open,
  estaAutenticado,
  onClose,
  children,
  ...rest
}: {
  open: boolean
  estaAutenticado: boolean
  onClose: () => void
  children: React.ReactNode
}) => {
  return (
    <MuiDrawer
      variant={'permanent'}
      open={open && estaAutenticado}
      ModalProps={{
        keepMounted: true,
      }}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          border: 'none',
          borderWidth: 0,
        },
      }}
      {...rest}
    >
      {children}
    </MuiDrawer>
  )
}

const Drawer = styled(CustomDrawer, {
  shouldForwardProp: (prop) => prop !== 'open' && prop !== 'estaAutenticado',
})(({ theme, open, estaAutenticado }) => ({
  width: drawerWidth,
  boxSizing: 'border-box',
  flexShrink: 0,
  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme),
  }),
  ...(!estaAutenticado && {
    width: 0,
    '& .MuiDrawer-paper': {
      width: 0,
    },
  }),
}))

type SidebarModuloType = ModuloType & { showed?: boolean; open?: boolean }

export const Sidebar = () => {
  const { sideMenuOpen, closeSideMenu, openSideMenu } = useSidebar()

  const { usuario, rolUsuario, estaAutenticado, progresoLogin } = useAuth()

  const [modulos, setModulos] = useState<SidebarModuloType[]>([])

  const theme = useTheme()
  const router = useRouter()

  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { estadoFullScreen } = useFullScreenLoading()

  const interpretarModulos = () => {
    imprimir(`Cambio en módulos`)

    const rolSeleccionado = usuario?.roles.find(
      (itemRol) => itemRol.idRol == rolUsuario?.idRol
    )

    imprimir(`rolSeleccionado`, rolSeleccionado)

    setModulos(
      rolSeleccionado?.modulos.map((modulo) => ({ ...modulo, open: true })) ??
        []
    )
  }

  useEffect(() => {
    if (sm || xs || md) {
      closeSideMenu()
    } else {
      openSideMenu()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sm, xs, md])

  useEffect(() => {
    imprimir(`reinterpretando módulos`)
    interpretarModulos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])

  return (
    <Drawer
      open={
        sideMenuOpen &&
        estaAutenticado &&
        modulos.length > 0 &&
        !progresoLogin &&
        !estadoFullScreen &&
        modulos.some((moduloGrupo) =>
          moduloGrupo.subModulo.some((modulo) =>
            router.pathname.includes(modulo.url, 0)
          )
        )
      }
      estaAutenticado={estaAutenticado}
      onClose={closeSideMenu}
    >
      <Toolbar />
      <Box sx={{ overflowY: 'auto', overflowX: 'hidden' }}>
        {modulos.map((modulo, index) => (
          <div key={`div-${index}`}>
            <Box
              sx={{
                display: 'flex',
                m: 0,
                alignItems: 'center',
                cursor: 'pointer',
              }}
              onClick={() => {
                const tempModulos = structuredClone(modulos)
                tempModulos[index].open = !tempModulos[index].open
                setModulos(tempModulos)
              }}
              onMouseOver={() => {
                const tempModulos = structuredClone(modulos)
                tempModulos[index].showed = true
                setModulos(tempModulos)
              }}
              onMouseLeave={() => {
                const tempModulos = structuredClone(modulos)
                tempModulos[index].showed = false
                setModulos(tempModulos)
              }}
            >
              <Box
                sx={{
                  display: sideMenuOpen ? 'flex' : 'none',
                  flexDirection: sideMenuOpen ? 'row' : 'column',
                  m: 0,
                  borderRadius: 1,
                  alignItems: 'center',
                  margin: sideMenuOpen ? '16px 6px' : '13px 0',
                  width: '100%',
                  transition: 'all 0.2s ease-out',
                }}
              >
                <Box width={'20px'} />
                <Tooltip title={modulo.label} placement="right" arrow>
                  <Typography
                    variant={'subtitle2'}
                    color={'text.secondary'}
                    fontSize={sideMenuOpen ? 'normal' : '0.8rem'}
                    noWrap
                    sx={{
                      maxWidth: sideMenuOpen ? 'none' : '70px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {`${sideMenuOpen ? modulo.label : modulo.label === 'Administración' ? 'Admin' : 'Principal'}`}
                  </Typography>
                </Tooltip>
                <Box sx={{ flexGrow: 1 }} />
                {((sideMenuOpen && modulo.showed) || !modulo.open) && (
                  <Icono
                    fontSize={'small'}
                    sx={{ p: 0, m: 0, mx: 1.5 }}
                    color={'secondary'}
                  >
                    {modulo.open ? 'expand_more' : 'navigate_next'}
                  </Icono>
                )}
              </Box>
            </Box>

            <Collapse in={!sideMenuOpen ? true : modulo.open}>
              <List
                key={`submodulos-${index}`}
                component="ul"
                style={{ cursor: 'pointer' }}
                sx={{ pt: 0, pb: 0 }}
              >
                {modulo.subModulo.map((subModuloItem, indexSubModulo) => (
                  <IconoTooltipMenu
                    id={`submodulo-${indexSubModulo}`}
                    key={`submodulo-${indexSubModulo}`}
                    url={subModuloItem.url}
                    titulo={subModuloItem.label}
                    icono={subModuloItem.propiedades.icono}
                    desactivado={sideMenuOpen}
                    position="right"
                  />
                ))}
              </List>
            </Collapse>
            {(!modulo.open || !sideMenuOpen) && <Divider sx={{ mx: 1 }} />}
          </div>
        ))}
      </Box>
      <Box sx={{ pb: 2 }} display="flex" flex="1" justifyContent="space-around">
        <Box sx={{ alignSelf: 'flex-end' }}>
          <Typography
            color="text.secondary"
            variant={'body2'}
          >{`v${versionNumber()}`}</Typography>
        </Box>
      </Box>
    </Drawer>
  )
}
