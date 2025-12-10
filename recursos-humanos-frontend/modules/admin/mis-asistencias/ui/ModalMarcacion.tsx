import React, { useEffect, useState } from 'react'

import { Button } from '@mui/material'
import { Typography } from '@mui/material'

export interface ModalMarcarType {
  accionCorrecta: (marcado: string) => void
  accionCancelar: () => void
}

export const VistaModalMarcar = ({ accionCorrecta }: ModalMarcarType) => {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timerID = setInterval(() => tick(), 1000)

    return () => {
      clearInterval(timerID)
    }
  }, [])

  const tick = () => {
    setTime(new Date())
  }
  function accionBoton(hora: string) {
    accionCorrecta(hora)

    return
  }
  return (
    <>
      <div>
        <div
          style={{
            textAlign: 'center',
            marginTop: '30px',
            marginBottom: '60px',
          }}
        >
          <Typography
            variant="h1"
            component="h1"
            sx={{
              fontFamily: 'Arial, sans-serif',
              fontSize: '24px',
              color: '#333',
              marginBottom: '10px',
            }}
          >
            Reloj
          </Typography>
          <Typography
            variant="h2"
            component="h2"
            sx={{
              fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
              fontSize: '48px',
              color: '#555',
              marginBottom: '0',
            }}
          >
            {time.toLocaleTimeString()}
          </Typography>
          <Button
            variant={'contained'}
            disabled={false}
            sx={{ margin: '30px' }}
            onClick={() => accionBoton(time.toLocaleTimeString())}
          >
            MARCAR
          </Button>
        </div>
      </div>
    </>
  )
}
