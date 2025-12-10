import { useEffect } from 'react'
import { Box, Paper, Typography, useMediaQuery, useTheme } from '@mui/material'
import Link from 'next/link'
import { ConfiguracionAplicacion, Constantes } from '@/config'
import Image from 'next/image'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import LoginCredenciales from '../../../modules/login/ui/LoginCredenciales'
import LoginCiudadania from '@/modules/login/ui/LoginCiudadania'
import { versionNumber } from '@/common/utils'
import { useAlerts } from '@/common/hooks'

const CabeceraInicio = () => {
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const logoCapibara = '/capibara-logo-light.svg'
  const esCiudadaniaDigital =
    Constantes.configuracionAplicacion === ConfiguracionAplicacion.CIUDADANIA

  const botonInicioSesion = esCiudadaniaDigital ? (
    <LoginCiudadania />
  ) : (
    <LoginCredenciales />
  )

  const version = (
    <Typography
      color="GrayText"
      variant={'caption'}
    >{`v${versionNumber()}`}</Typography>
  )

  const siglaEntidadPiePagina = (
    <Typography sx={{ color: xs ? 'GrayText' : 'white' }} variant="caption">
      <Link
        href={`${Constantes.urlEntidad}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: xs ? 'GrayText' : 'inherit',
          textDecoration: 'none',
        }}
      >
        {Constantes.siglaEntidad}
      </Link>{' '}
      {LibreriaFechas.obtenerGestionActual()}
    </Typography>
  )

  useEffect(() => {
    const setAppHeight = () => {
      const appHeight = window.innerHeight
      document.documentElement.style.setProperty(
        '--app-height',
        `${appHeight}px`
      )
    }

    setAppHeight()
    window.addEventListener('resize', setAppHeight)
    return () => window.removeEventListener('resize', setAppHeight)
  }, [])

  useEffect(() => {
    const mensaje = localStorage.getItem('logoutMensaje')
    if (mensaje) {
      Alerta({ mensaje, variant: 'error' })
      localStorage.removeItem('logoutMensaje')
    }
  }, [])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background:
          'linear-gradient(to top, #1b4332, #275e46, #357b5c, #439872, #52b788)',
        height: xs ? 'var(--app-height)' : '100vh',
        padding: xs ? 0 : 1,
        minHeight: '500px',
      }}
    >
      <Paper
        elevation={2}
        sx={{
          p: 2,
          width: '100%',
          maxWidth: sm ? 800 : 1000,
          margin: '0 auto',
          borderRadius: xs ? 0 : 5,
          height: xs ? 'var(--app-height)' : 'auto',
          backgroundColor: '#fff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: xs ? 'center' : 'flex-start',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: xs ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            px: xs ? 1 : 4,
            minHeight: '320px',
            mt: xs ? -4 : 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: xs ? 'center' : 'flex-start',
              justifyContent: xs ? 'center' : 'flex-start',
              textAlign: xs ? 'center' : 'left',
              flex: 1,
              mr: xs ? 0 : 2,
            }}
          >
            <Box>
              <Image
                src={logoCapibara}
                alt={`${Constantes.siteName}`}
                width={xs ? 150 : 100}
                height={xs ? 90 : 67}
                style={{ display: 'block', alignItems: 'revert-layer' }}
                priority
              />
            </Box>
            <Typography variant="h4" sx={{ my: 2, color: '#282726' }}>
              {Constantes.siteName}
            </Typography>

            <Typography
              variant="inherit"
              color={'GrayText'}
              align={xs ? 'center' : 'left'}
              sx={{ mr: xs ? 0 : 7 }}
            >
              {!esCiudadaniaDigital
                ? 'Inicie sesión con sus credenciales de acceso.'
                : 'Inicie sesión con su cuenta de Ciudadanía Digital.'}
            </Typography>
            <Typography variant="h4" sx={{ my: { xs: 2, md: 4 } }}></Typography>
            {!xs && version}
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}
          >
            {botonInicioSesion}
          </Box>
        </Box>
        {xs && (
          <Box
            sx={{
              textAlign: 'center',
              py: 0,
              position: 'absolute',
              bottom: 10,
              left: 0,
              right: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {siglaEntidadPiePagina}
            {xs && version}
          </Box>
        )}
      </Paper>
      {!xs && (
        <Box
          display={'center'}
          alignItems={'center'}
          justifyContent={'center'}
          sx={{ mt: 1 }}
        >
          {siglaEntidadPiePagina}
        </Box>
      )}
    </Box>
  )
}

export default CabeceraInicio
