import React, { useContext, useEffect, useState } from 'react'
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
  darken,
  lighten,
  ListItemButton,
  CssBaseline,
} from '@mui/material'
import { useRouter } from 'next/router'
import { useFullScreenLoading, useSidebar } from '../../../context/ui'
import Toolbar from '@mui/material/Toolbar'
import { useAuth } from '../../../context/auth'
import { imprimir } from '../../utils/imprimir'
import { Icono } from './Icono'
import { ModuloType } from '../../../modules/login/types/loginTypes'
import { versionNumber } from '../../utils'
import { IconoTooltipMenuCas } from '../../../modules/admin/usuarios/ui/ficha-personal/CAS/IconoTooltipMenuCas'
import { Roles, subModulos } from '../../../config'
import { DataContext } from '@/context/ui/NotificacionProvider'

const drawerWidth = 240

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

  const {
    procesosTotalPendientes,
    procesoTotalAprobados,
    numeroCasEnviados,
    casObservadas,
    procesosTotalDerivados,
    procesoOmision,
    procesoOmisionAprovar,
    procesoOmisionMarcar,
  } = useContext(DataContext)

  const interpretarModulos = () => {
    imprimir(`Cambio en módulos`)

    const rolSeleccionado = usuario?.roles.find(
      (itemRol) => itemRol.idRol == rolUsuario?.idRol
    )

    imprimir(`rolSeleccionado`, rolSeleccionado)

    setModulos(
      rolSeleccionado?.modulos.map((modulo) => ({
        ...modulo,
        open:
          rolSeleccionado && rolSeleccionado.idRol === Roles.RRHH
            ? modulo.subModulo.some((subModulo) =>
                router.pathname.includes(subModulo.url, 0)
              )
            : true,
      })) ?? []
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
  const isDarkTheme = theme.palette.mode === 'dark'

  useEffect(() => {
    if (router.isReady) {
      interpretarModulos()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.pathname])

  const obtenerCantidadPorSubModulo = (subModuloItem: string) => {
    if (subModuloItem === subModulos.PERSONAL) {
      return numeroCasEnviados > 0 ? numeroCasEnviados.toString() : undefined
    }
    if (subModuloItem === subModulos.SOLICITUDES) {
      return procesosTotalPendientes > 0
        ? procesosTotalPendientes.toString()
        : undefined
    }
    if (subModuloItem === subModulos.FICHA_PERSONAL) {
      return casObservadas > 0 ? casObservadas.toString() : undefined
    }
    if (subModuloItem === subModulos.APROBADOS) {
      return procesoTotalAprobados > 0
        ? procesoTotalAprobados.toString()
        : undefined
    }
    if (subModuloItem === subModulos.SOLICITUDES_APROBADOS) {
      return procesosTotalDerivados > 0
        ? procesosTotalDerivados.toString()
        : undefined
    }
    if (subModuloItem === subModulos.VERIFICAR_OMISIONES) {
      return procesoOmision > 0 ? procesoOmision.toString() : undefined
    }
    if (subModuloItem === subModulos.APROBAR_OMISIONES) {
      return procesoOmisionAprovar > 0
        ? procesoOmisionAprovar.toString()
        : undefined
    }
    if (subModuloItem === subModulos.MARCADO_OMISIONES) {
      return procesoOmisionMarcar > 0
        ? procesoOmisionMarcar.toString()
        : undefined
    }
    return undefined
  }
  return (
    <>
      <CssBaseline />
      <Drawer
        open={
          sideMenuOpen &&
          estaAutenticado &&
          modulos.length > 0 &&
          !progresoLogin &&
          !estadoFullScreen
        }
        estaAutenticado={estaAutenticado}
        onClose={closeSideMenu}
      >
        <Toolbar />
        <Box
          sx={{
            overflowY: 'auto',
            overflowX: 'hidden',
            '&::-webkit-scrollbar': {
              width: '0.3em',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: !isDarkTheme ? '#CECFCE' : '#919296',
              borderRadius: '5px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              backgroundColor: darken('#CECFCE', 0.08),
            },
          }}
        >
          {modulos.map((modulo, index) => (
            <div key={`div-${index}`}>
              <ListItemButton
                selected={
                  !sideMenuOpen &&
                  modulo.subModulo.some((subModulo) =>
                    router.pathname.includes(subModulo.url, 0)
                  )
                }
                sx={{
                  display: 'flex',
                  m: 0,
                  alignItems: 'center',
                  cursor: 'pointer',
                  p: sideMenuOpen ? 0 : 1,
                  '&:hover': {
                    backgroundColor: sideMenuOpen ? 'transparent' : '',
                  },
                }}
                onClick={() => {
                  //moduloContaraIconTooltip(modulo.label)
                  const tempModulos = structuredClone(modulos)
                  tempModulos.forEach((modulo, moduloIndex) => {
                    if (moduloIndex === index) {
                      modulo.open = !modulo.open
                    } else {
                      modulo.open = false
                    }
                  })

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
                    display: 'flex',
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
                  {!sideMenuOpen && (
                    <Icono title={modulo.label} color={'primary'}>
                      {modulo.propiedades.icono}
                    </Icono>
                  )}
                  <Tooltip title={modulo.label} placement="right" arrow>
                    <Typography
                      display={sideMenuOpen ? 'flex' : 'none'}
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
                      {`${
                        sideMenuOpen
                          ? modulo.label
                          : modulo.label === 'Administración'
                          ? 'Admin'
                          : 'Principal'
                      }`}
                    </Typography>
                  </Tooltip>

                  <Box sx={{ flexGrow: 1 }} />
                  {((modulo.showed && sideMenuOpen) ||
                    (!modulo.open && sideMenuOpen)) && (
                    <Icono
                      fontSize={'small'}
                      sx={{ p: 0, m: 0, mx: 1.5 }}
                      color={'inherit'}
                    >
                      {modulo.open ? 'expand_less' : 'expand_more'}
                    </Icono>
                  )}
                </Box>
              </ListItemButton>
              {/*<Collapse in={!sideMenuOpen ? true : modulo.open}>*/}
              <Collapse in={modulo.open}>
                <List
                  key={`submodulos-${index}`}
                  component="ul"
                  style={{ cursor: 'pointer' }}
                  sx={{
                    pt: 0,
                    pb: 0,
                    bgcolor:
                      !isDarkTheme && !sideMenuOpen
                        ? darken(theme.palette.background.paper, 0.09)
                        : lighten(theme.palette.background.paper, 0.05),
                  }}
                >
                  {modulo.subModulo.map((subModuloItem, indexSubModulo) => (
                    <IconoTooltipMenuCas
                      key={`submodulo-${indexSubModulo}`}
                      cantidad={obtenerCantidadPorSubModulo(
                        subModuloItem.label
                      )}
                      id={`submodulo-${indexSubModulo}`}
                      url={subModuloItem.url}
                      titulo={subModuloItem.label}
                      icono={subModuloItem.propiedades.icono}
                      desactivado={sideMenuOpen}
                      position="right"
                    />
                  ))}
                </List>
              </Collapse>
              {modulo.open && <Divider sx={{ mx: 1 }} />}
            </div>
          ))}
        </Box>
        <Box
          sx={{ pb: 2 }}
          display="flex"
          flex="1"
          justifyContent="space-around"
        >
          <Box sx={{ alignSelf: 'flex-end' }}>
            <Typography
              color="text.secondary"
              variant={'subtitle2'}
            >{`v${versionNumber()}`}</Typography>
          </Box>
        </Box>
      </Drawer>
    </>
  )
}
