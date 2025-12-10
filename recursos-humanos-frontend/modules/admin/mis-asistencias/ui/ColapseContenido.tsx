import { Box, Button } from '@mui/material'
import { ReactNode, useState } from 'react'

export interface ColapseContenidoProps {
  contenido: ReactNode[]
  id: string
}
export const ColapseContenido = ({ contenido, id }: ColapseContenidoProps) => {
  const [verMas, setVerMas] = useState<boolean>(false)
  return (
    <Box>
      {contenido.length > 0 && (
        <ul style={{ paddingLeft: '1rem', marginBottom: '.25rem' }}>
          {contenido
            .slice(0, verMas ? contenido.length : 1)
            .map((contenido, index) => (
              <li key={`contenido-${index}-${id}`}>{contenido}</li>
            ))}
        </ul>
      )}
      <Button
        onClick={() => {
          setVerMas(!verMas)
        }}
      >
        {verMas ? 'Ver menos' : 'Ver más'}
      </Button>
    </Box>
  )
}
