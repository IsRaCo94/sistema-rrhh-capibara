import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  Menu,
  MenuItem,
  Radio,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { useFullScreenLoading, useSidebar } from '@/context/ui'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/context/auth'
import { delay, siteName, titleUpperCase } from '../../../utils'
import { useRouter } from 'next/router'
import { Icono } from '../Icono'
import { AlertDialog } from '../modales/AlertDialog'
import { imprimir } from '../../../utils/imprimir'
import { RoleType } from '@/modules/login/types/loginTypes'
import { useSession } from '../../../hooks'
import ThemeSwitcherButton from '../botones/ThemeSwitcherButton'
import styled from '@emotion/styled'
import Image from 'next/image'
import { Constantes, Roles } from '@/config'
import { useThemeContext } from '@/context/ui/ThemeContext'
import { convertBase64ToBlob } from '@/common/utils/images'

export const NavbarUser = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const [roles, setRoles] = useState<RoleType[]>([])

  const { cerrarSesion } = useSession()

  const { usuario, setRolUsuario, rolUsuario } = useAuth()

  const { sideMenuOpen, closeSideMenu, openSideMenu } = useSidebar()

  const theme = useTheme()
  const { themeMode } = useThemeContext()
  //PARA EL CONTROL DEL WIDTH DEL NAVBAR
  useMediaQuery(theme.breakpoints.only('xs'))
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const [mostrarAlertaCerrarSesion, setMostrarAlertaCerrarSesion] =
    useState(false)

  const router = useRouter()

  const cambiarRol = async (event: React.ChangeEvent<HTMLInputElement>) => {
    imprimir(`Valor al hacer el cambio: ${event.target.value}`)
    cerrarMenu()
    mostrarFullScreen(`Cambiando de rol..`)
    await delay(1000)
    await router.replace({
      pathname: '/admin/home',
    })
    await setRolUsuario({ idRol: `${event.target.value}` })
    ocultarFullScreen()
  }

  const desplegarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const cerrarMenu = () => {
    setAnchorEl(null)
  }

  const cerrarMenuSesion = async () => {
    cerrarMenu()
    await cerrarSesion()
  }

  const interpretarRoles = () => {
    imprimir(`Cambio en roles 📜`, usuario?.roles)
    if (usuario?.roles && usuario?.roles.length > 0) {
      setRoles(usuario?.roles)
    }
  }

  const abrirPerfil = async () => {
    cerrarMenu()
    await router.push('/admin/perfil')
  }

  /// Interpretando roles desde estado
  useEffect(() => {
    interpretarRoles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])

  const accionMostrarAlertaCerrarSesion = () => {
    cerrarMenu()
    setMostrarAlertaCerrarSesion(true)
  }
  const StyledBadge = styled(Badge)(() => ({
    '& .MuiBadge-badge': {
      backgroundColor: '#44b700',
      color: '#44b700',
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
      '&::after': {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'ripple 1.2s infinite ease-in-out',
        border: '1px solid currentColor',
        content: '""',
      },
    },
    '@keyframes ripple': {
      '0%': {
        transform: 'scale(.8)',
        opacity: 1,
      },
      '100%': {
        transform: 'scale(2.4)',
        opacity: 0,
      },
    },
  }))
  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaCerrarSesion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de cerrar sesión?`}
      >
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
          sx={{
            justifyContent: {
              lg: 'space-between',
              md: 'space-between',
              xs: 'space-evenly',
              sm: 'space-evenly',
            },
          }}
        >
          <Grid item>
            <Button
              variant="text"
              onClick={() => {
                setMostrarAlertaCerrarSesion(false)
              }}
              sx={{ boxShadow: 2 }}
            >
              No
            </Button>
          </Grid>
          <Grid
            item
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              direction: {
                xs: 'column',
                sm: 'row',
              },
              gap: {
                xs: 0.5,
                sm: 1,
              },
              boxShadow: 2,
            }}
          >
            <Button
              sx={{ fontWeight: 'medium' }}
              onClick={async () => {
                setMostrarAlertaCerrarSesion(false)
                await cerrarMenuSesion()
              }}
              variant={'contained'}
            >
              Sí, cerrar sesión
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backdropFilter: 'blur(12px)',
          width: '100%',
          transition: 'width 0.2s ease-out',
        }}
      >
        <Toolbar>
          <IconButton
            id={'menu-sidebar'}
            size="large"
            aria-label="Menu lateral"
            name={sideMenuOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
            edge="start"
            color={'primary'}
            onClick={() => {
              if (sideMenuOpen) {
                closeSideMenu()
              } else {
                openSideMenu()
              }
            }}
            sx={{ mr: 1 }}
          >
            {sideMenuOpen ? (
              <Icono color={'primary'}>menu_open</Icono>
            ) : (
              <Icono color={'primary'}>menu</Icono>
            )}
          </IconButton>
          <Image
            src={`${Constantes.sitePath}/wara-logo-${themeMode}.svg`}
            alt={`${Constantes.siteName}`}
            width={'80'}
            height={'40'}
          />
          <Typography
            color={'text.primary'}
            component="div"
            sx={{ flexGrow: 1, fontWeight: 'medium' }}
          >
            {siteName()}
          </Typography>
          <ThemeSwitcherButton />
          <Button size="small" onClick={desplegarMenu} color="primary">
            <StyledBadge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
            >
              <Avatar
                alt="Usuario"
                src={
                  usuario?.foto
                    ? URL.createObjectURL(convertBase64ToBlob(usuario?.foto))
                    : ''
                }
              />
            </StyledBadge>
            <Icono fontSize={'medium'}>expand_more</Icono>
          </Button>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={cerrarMenu}
            autoFocus={false}
          >
            <MenuItem
              sx={{ p: 2 }}
              onClick={() => {
                rolUsuario?.rol !== Roles.CIUDADANO_DIGITAL
                  ? abrirPerfil()
                  : () => {}
              }}
            >
              <Avatar
                alt="Usuario"
                src={
                  usuario?.foto
                    ? URL.createObjectURL(convertBase64ToBlob(usuario?.foto))
                    : ''
                }
                sx={{ width: 50, height: 50 }}
              />
              <Box width={'20px'} />
              <Box
                display={'flex'}
                flexDirection={'column'}
                alignItems={'start'}
              >
                <Typography variant={'subtitle2'} color="text.primary">
                  {titleUpperCase(usuario?.persona?.nombres ?? '')}{' '}
                  {titleUpperCase(usuario?.persona?.primerApellido ?? '')}{' '}
                  {titleUpperCase(usuario?.persona?.segundoApellido ?? '')}
                </Typography>
                <Typography
                  letterSpacing={1}
                  variant={'subtitle2'}
                  color="teal"
                  fontWeight={500}
                >
                  {titleUpperCase(`${rolUsuario?.nombre}`)}
                </Typography>
              </Box>
            </MenuItem>
            <Divider
              sx={{ my: 0.5 }}
              color={theme.palette.primary.main}
              variant={'middle'}
            />

            {roles.length > 0 && (
              <Box>
                <MenuItem
                  sx={{
                    p: 2,
                    ml: 0,
                    '&.MuiButtonBase-root:hover': {
                      bgcolor: 'transparent',
                    },
                  }}
                >
                  <Icono>switch_account</Icono>
                  <Box width={'20px'} />
                  <Typography variant={'subtitle2'}>Roles </Typography>
                </MenuItem>
                <List key={`roles`} sx={{ p: 0 }}>
                  {roles.map((rol, indexRol) => (
                    <ListItem key={`rol-${indexRol}`}>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          borderRadius: 1,
                          alignItems: 'center',
                        }}
                      >
                        <Box width={'20px'} />
                        <FormControlLabel
                          value={rol.idRol}
                          control={
                            <Radio
                              checked={rolUsuario?.idRol == rol.idRol}
                              onChange={cambiarRol}
                              color={'success'}
                              size="small"
                              value={rol.idRol}
                              name="radio-buttons"
                            />
                          }
                          componentsProps={{
                            typography: { variant: 'subtitle2' },
                          }}
                          label={rol.nombre}
                        />
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
            <Divider
              sx={{ my: 0.5 }}
              color={theme.palette.primary.main}
              variant={'middle'}
            />
            <MenuItem sx={{ p: 2 }} onClick={accionMostrarAlertaCerrarSesion}>
              <Icono>logout</Icono>
              <Box width={'20px'} />
              <Typography variant={'subtitle2'}>Cerrar sesión</Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
    </>
  )
}
