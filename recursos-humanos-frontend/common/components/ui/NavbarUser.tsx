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
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined'
import MenuOpenOutlined from '@mui/icons-material/MenuOpenOutlined'
import { useFullScreenLoading, useSidebar } from '../../../context/ui'
import { delay, siteName } from '../../utils'
import { useThemeContext } from '../../../context/ui/ThemeContext'
import Image from 'next/image'
import { Constantes, NombreRoles } from '../../../config'
import { useContext, useEffect, useState } from 'react'
import { RoleType } from '../../../modules/login/types/loginTypes'
import { useRouter } from 'next/router'
import { imprimir } from '../../utils/imprimir'
import { useSession } from '../../hooks'
import { useAuth } from '../../../context/auth'
import { AlertDialog } from './AlertDialog'
import { Icono } from './Icono'
import ThemeSwitcherButton from './ThemeSwitcherButton'
import { convertBase64ToBlob } from '../../utils/images'
import { DataContext } from '@/context/ui/NotificacionProvider'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

export const NavbarUser = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [roles, setRoles] = useState<RoleType[]>([])

  const { usuario, setRolUsuario, rolUsuario } = useAuth()

  const { cerrarSesion } = useSession()
  const { sideMenuOpen, closeSideMenu, openSideMenu } = useSidebar()

  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const [mostrarAlertaCerrarSesion, setMostrarAlertaCerrarSesion] =
    useState(false)
  const router = useRouter()
  //if (rolUsuario) setRolSeleccionado(rolUsuario.rol)

  const cambiarRol = async (event: React.ChangeEvent<HTMLInputElement>) => {
    imprimir(`Valor al hacer el cambio: ${event.target.value}`)
    cerrarMenu()
    mostrarFullScreen(`Cambiando de rol..`)
    await setRolUsuario({ idRol: `${event.target.value}` })
    await delay(1000)
    ocultarFullScreen()
  }

  const desplegarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
    iniciarProcesoNotificacion()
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
  const {
    numeroCasEnviados,
    casObservadas,
    notificacionesRoles,
    iniciarProcesoNotificacion,
  } = useContext(DataContext)

  interface DatosBadge {
    rolActual: string
  }

  const CantidadProcesosRolActual = ({ rolActual }: DatosBadge) => {
    let cantidad: number = 0
    for (const notificacionRol of notificacionesRoles) {
      if (notificacionRol.rol === rolActual) {
        cantidad = notificacionRol.cantidad
        if (notificacionRol.rol === NombreRoles.RECURSOS_HUMANOS) {
          cantidad = cantidad + numeroCasEnviados
        }
        if (notificacionRol.rol === NombreRoles.USUARIO) {
          cantidad = cantidad + casObservadas
        }
      }
    }
    if (cantidad > 0)
      return (
        <Badge
          sx={{ left: '1em', bottom: '0.2em' }}
          badgeContent={cantidad}
          color="error"
          max={999}
        >
          <Typography></Typography>
        </Badge>
      )
    return null
  }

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

  useEffect(() => {
    interpretarRoles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])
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
              xs: 'space-between',
              sm: 'space-between',
            },
          }}
        >
          <Grid item>
            <Button
              variant="text"
              sx={{ boxShadow: 2 }}
              onClick={() => {
                setMostrarAlertaCerrarSesion(false)
              }}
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
            }}
          >
            <Button
              sx={{ boxShadow: 2 }}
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
            {sideMenuOpen ? <MenuOpenOutlined /> : <MenuOutlinedIcon />}
          </IconButton>
          <Box textAlign={'center'} sx={{ marginX: '5px' }}>
            <Image
              src={`${Constantes.sitePath}/capibara-logo-${themeMode}.svg`}
              alt={`${Constantes.siteName}`}
              width={60}
              height={60}
              onClick={async () => await router.push('/admin/home')}
              style={{ cursor: 'pointer' }}
              priority
            />
          </Box>
          {!xs ? (
            <Typography
              variant="subtitle2"
              color={'text.primary'}
              component="div"
              ml={2}
              sx={{ flexGrow: 1, fontWeight: 'medium' }}
            >
              {siteName()}
            </Typography>
          ) : (
            <Box sx={{ flexGrow: 1 }} />
          )}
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

            <Icono fontSize={'medium'} sx={{ translate: '0 1px' }}>
              expand_more
            </Icono>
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
              sx={{
                p: 2,
                pointerEvents:
                  rolUsuario?.rol === NombreRoles.CIUDADANO_DIGITAL
                    ? 'none'
                    : 'auto',
              }}
              onClick={abrirPerfil}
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
                <Typography
                  variant={'subtitle2'}
                  color="text.primary"
                  fontWeight={500}
                >
                  {LibreriaCadena.concatenarElementos(
                    [
                      usuario?.persona.nombres,
                      usuario?.persona.primerApellido,
                      usuario?.persona.segundoApellido,
                    ],
                    true
                  )}
                </Typography>
                <Typography
                  variant={'subtitle2'}
                  className="text_wrap"
                  color="text.secondary"
                  fontWeight={500}
                >
                  {`${
                    usuario && usuario.puesto
                      ? usuario.puesto
                      : 'SIN PUESTO ASIGNADO'
                  }`}
                </Typography>
                <Typography
                  letterSpacing={1}
                  variant={'subtitle2'}
                  color="teal"
                  fontWeight={500}
                >
                  {LibreriaCadena.concatenarElementos(
                    [usuario?.tipoAsignacion, usuario?.nroItem ?? ''],
                    true
                  )}
                </Typography>
              </Box>
            </MenuItem>
            <Box px={2}>
              <Divider sx={{ my: 0.5 }} color={theme.palette.primary.main} />
            </Box>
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
                  <Typography variant={'subtitle2'} fontWeight={500}>
                    Roles{' '}
                  </Typography>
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
                        <CantidadProcesosRolActual rolActual={rol.rol} />
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
            <Box px={2}>
              <Divider sx={{ my: 0.5 }} color={theme.palette.primary.main} />
            </Box>
            <MenuItem sx={{ p: 2 }} onClick={accionMostrarAlertaCerrarSesion}>
              <Icono>logout</Icono>
              <Box width={'20px'} />
              <Typography variant={'subtitle2'} fontWeight={500}>
                Cerrar sesión
              </Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
    </>
  )
}
