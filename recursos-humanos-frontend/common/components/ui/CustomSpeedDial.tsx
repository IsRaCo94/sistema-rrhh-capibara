import { SpeedDial, SpeedDialAction, SpeedDialIcon } from '@mui/material'
import { Box } from '@mui/system'
import { Icono } from './Icono'
import { ReactNode } from 'react'

interface AccionType {
  permiso: boolean
  id: string
  icono: string
  titulo: string
  accion: () => void
}

interface CustomSpeedDialType {
  acciones: Array<AccionType>
  color?: string
  icono?: ReactNode
  direccion: 'up' | 'left' | 'right' | 'down'
}

export const CustomSpeedDial = ({
  direccion,
  color,
  icono,
  acciones,
}: CustomSpeedDialType) => {
  return (
    <Box sx={{ ml: 2 }}>
      <SpeedDial
        ariaLabel="acciones"
        icon={icono ?? <SpeedDialIcon />}
        direction={direccion}
        FabProps={{ sx: { backgroundColor: color, width: 35, height: 6 } }}
      >
        {acciones.map(
          (accion, index) =>
            accion.permiso && (
              <SpeedDialAction
                key={index}
                id={accion.id}
                icon={<Icono color={'primary'}>{accion.icono}</Icono>}
                tooltipTitle={accion.titulo}
                onClick={accion.accion}
              />
            )
        )}
      </SpeedDial>
    </Box>
  )
}
