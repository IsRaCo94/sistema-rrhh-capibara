'use client'

import Link from 'next/link'
import Image from 'next/image'
import Button from '@mui/material/Button'
import { Constantes, ConfiguracionAplicacion } from '@/config'
import { FC } from 'react'

interface IBotonEnlace {
  ruta: string
  texto: string
  variant?: 'text' | 'outlined' | 'contained'
  startIcon?: string
  onClick?: () => void
  xs?: boolean
}

const BotonEnlace: FC<IBotonEnlace> = ({
  ruta,
  texto,
  variant = 'contained',
  startIcon,
  onClick,
  xs = false,
}) => (
  <Link href={ruta} passHref>
    <Button
      size="small"
      startIcon={
        startIcon ? (
          <Image
            src={`${Constantes.sitePath}/${startIcon}`}
            alt={texto}
            width={xs ? 25 : 28}
            height={xs ? 25 : 28}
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

export default BotonEnlace
