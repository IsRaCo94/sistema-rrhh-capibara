import { MouseEventHandler, ReactNode } from 'react'
import {
  Box,
  Button,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Link from 'next/link'
import { ConfiguracionAplicacion, Constantes } from '@/config'
import Image from 'next/image'

const CabeceraInicio = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))

  return (
    <Box
      sx={{
        textAlign: 'center',
        position: 'absolute',
        top: '14rem',
        width: '100%',
        zIndex: 1,
      }}
    >
      <Link href="/" passHref>
        <Image
          src={`${Constantes.sitePath}/capibara-logo-dark.svg`}
          alt={`${Constantes.siteName}`}
          width={xs ? '150' : !mdUp ? '200' : '300'}
          height={xs ? '150' : !mdUp ? '200' : '300'}
          style={{ display: 'block', margin: '0 auto' }}
          priority
        />
      </Link>

      <Typography
        variant={'subtitle2'}
        color="white"
        sx={{ marginTop: -3, display: 'block', textAlign: 'center' }}
      >
        Sistema de Recursos Humanos
      </Typography>
      <Stack
        direction="row"
        spacing={2}
        justifyContent="center"
        sx={{ marginTop: '2rem' }}
      >
        {Constantes.configuracionAplicacion ===
        ConfiguracionAplicacion.CIUDADANIA ? (
          <BotonEnlace
            ruta="/login"
            variant="contained"
            startIcon="ventanilla/cd-logo-dark.svg"
            texto="Iniciar sesión"
            xs={xs}
            onClick={() => {
              window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
            }}
          />
        ) : (
          <BotonEnlace
            ruta="/login"
            variant="contained"
            texto="Iniciar sesión"
            xs={xs}
          />
        )}
      </Stack>
    </Box>
  )
}

export default CabeceraInicio

interface IBotonEnlace {
  ruta: string
  variant: 'text' | 'outlined' | 'contained'
  texto: string
  startIcon?: ReactNode
  onClick?: MouseEventHandler<any> | undefined
  xs: boolean
}

const BotonEnlace = ({
  ruta,
  texto,
  variant,
  startIcon,
  onClick,
  xs,
}: IBotonEnlace) => (
  <Link href={ruta} passHref>
    <Button
      size="large"
      fullWidth
      startIcon={
        startIcon ? (
          <Image
            src={`${Constantes.sitePath}/${startIcon}`}
            alt={texto}
            width={xs ? 22 : 32}
            height={xs ? 22 : 32}
            priority
          />
        ) : null
      }
      variant={variant}
      sx={{
        px: 1.5,
        borderRadius: 6,
        backgroundColor:
          Constantes.configuracionAplicacion ===
          ConfiguracionAplicacion.CIUDADANIA
            ? '#2b3486'
            : 'primary.main',
        transition: 'all 0.3s ease',
        '&:hover': {
          backgroundColor:
            Constantes.configuracionAplicacion ===
            ConfiguracionAplicacion.CIUDADANIA
              ? '#444C97'
              : 'primary.secondary',
          transform: 'scale(1.1)',
        },
        '&:active': {
          transform: 'scale(1.05)',
        },
      }}
      onClick={onClick}
    >
      {texto}
    </Button>
  </Link>
)
