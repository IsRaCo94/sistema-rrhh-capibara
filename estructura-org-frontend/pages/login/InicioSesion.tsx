import { Box, useMediaQuery, useTheme, Paper } from '@mui/material'
import Typography from '@mui/material/Typography'
import { delay, InterpreteMensajes, versionNumber } from '../../common/utils'
import { ConfiguracionAplicacion, Constantes } from '../../config'
import { useFullScreenLoading } from '../../context/ui'
import { useEffect } from 'react'
import { useAlerts } from '../../common/hooks'
import Image from 'next/image'
import Link from 'next/link'
import dayjs from 'dayjs'
import BotonInicioSesion from '@/common/components/ui/botones/BotonInicioSesion'

const LoginSesion = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const esCiudadaniaDigital =
    Constantes.configuracionAplicacion === ConfiguracionAplicacion.CIUDADANIA

  const { Alerta } = useAlerts()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const obtenerEstado = async () => {
    try {
      mostrarFullScreen()
      await delay(1000)
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      ocultarFullScreen()
    }
  }

  useEffect(() => {
    obtenerEstado().then(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  const version = (
    <Typography
      color="GrayText"
      variant={'caption'}
    >{`v${versionNumber()}`}</Typography>
  )

  const siglaEntidadPiePagina = (
    <Typography sx={{ color: xs ? '#595959' : 'white' }} variant="caption">
      <Link
        href={`${Constantes.urlEntidad}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: 'inherit',
          textDecoration: 'none',
        }}
      >
        {Constantes.siglaEntidad}
      </Link>{' '}
      {dayjs().year()}
    </Typography>
  )
  useEffect(() => {
    const mensaje = localStorage.getItem('logoutMensaje')
    if (mensaje) {
      Alerta({ mensaje, variant: 'error' })
      localStorage.removeItem('logoutMensaje')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background:
          'linear-gradient(to top, #392B58, #4c3a73, #5f4990, #7358ae, #8867cd)',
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
          maxWidth: sm ? 680 : 1000,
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
            px: xs ? 1 : 5,
            minHeight: '320px',
            mt: 2,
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
            <Box
              display={'flex'}
              alignItems={'flex-end'}
              justifyContent={'flex-end'}
            >
              <Image
                src={'/wara-logo-light.svg'}
                alt={`${Constantes.siteName}`}
                width={xs ? 79 : 79}
                height={xs ? 70 : 70}
                style={{ display: 'block', alignItems: 'revert-layer' }}
                priority
              />
            </Box>
            <Typography variant="h4" sx={{ mt: 2, color: '#282726' }}>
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
            <BotonInicioSesion />
          </Box>
        </Box>

        {xs && (
          <Box
            sx={{
              textAlign: 'center',
              py: 1,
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

export default LoginSesion
