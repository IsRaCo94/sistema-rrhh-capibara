'use client'

import { Constantes, ConfiguracionAplicacion } from '@/config'
import { FC } from 'react'
import LoginCredenciales from '@/modules/login/ui/LoginCredenciales'
import LoginCiudadania from '@/modules/login/ui/LoginCiudadania'

const BotonInicioSesion: FC = () => {
  const esCiudadaniaDigital =
    Constantes.configuracionAplicacion === ConfiguracionAplicacion.CIUDADANIA

  if (esCiudadaniaDigital) {
    return <LoginCiudadania />
  }

  return <LoginCredenciales />
}

export default BotonInicioSesion
