import { Constantes } from '@/config'
import { Box } from '@mui/material'

const FondoInicio = () => {
  return (
    <Box
      id="home"
      sx={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100vh',
          backgroundImage: `url(${Constantes.sitePath}/ventanilla/fondo.svg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
    </Box>
  )
}

export default FondoInicio
