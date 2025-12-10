import { Button } from '@mui/material'
import Link from 'next/link'
import Image from 'next/image'
import { MouseEventHandler, ReactNode } from 'react'
import { ConfiguracionAplicacion, Constantes } from '@/config'

interface IBotonEnlace {
  ruta: string
  variant: 'text' | 'outlined' | 'contained'
  texto: string
  startIcon?: ReactNode
  onClick?: MouseEventHandler<any> | undefined
  xs: boolean
}

export const BotonEnlace = ({
  ruta,
  texto,
  variant,
  startIcon,
  onClick,
  xs,
}: IBotonEnlace) => (
  <Link href={ruta} passHref>
    <Button
      size="small"
      startIcon={
        startIcon ? (
          <Image
            src={`${Constantes.sitePath}/${startIcon}`}
            alt={texto}
            width={xs ? 22 : 28}
            height={xs ? 22 : 28}
            priority
          />
        ) : null
      }
      variant={variant}
      sx={{
        my: 4,
        px: 1,
        color:
          Constantes.configuracionAplicacion ===
          ConfiguracionAplicacion.CIUDADANIA
            ? 'white'
            : '#275e46',
        borderRadius: 6,
        backgroundColor:
          Constantes.configuracionAplicacion ===
          ConfiguracionAplicacion.CIUDADANIA
            ? '#2b3486'
            : '',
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
