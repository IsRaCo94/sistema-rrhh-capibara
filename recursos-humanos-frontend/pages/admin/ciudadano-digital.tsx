import type { NextPage } from 'next'
import {
  Divider,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Image from 'next/image'
import { Constantes } from '@/config'

interface CiudadanoDigitalProps {
  nombreUsuario: string
}

const CiudadanoDigital: NextPage<CiudadanoDigitalProps> = ({
  nombreUsuario,
}) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Grid
      border={`1px solid ${theme.palette.divider}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '20px',
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Grid p={2}>
        <Typography variant="h6">Inicio</Typography>
      </Grid>
      <Divider />
      <Grid display={'flex'} flexDirection={'column'}>
        <Grid>
          <Image
            src={`${Constantes.sitePath}/ventanilla/inicio-usuario-ciudadano.png`}
            alt={`${Constantes.siteName}`}
            width={xs ? 200 : 340}
            height={xs ? 200 : 340}
            style={{ display: 'block', margin: '0 auto' }}
          />
        </Grid>
        <Grid
          p={2}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography>{`Bienvenid@ ${nombreUsuario}`}</Typography>
          <Typography align="center">
            El administrador de la plataforma, le asignará el rol
            correspondiente en breve.
          </Typography>
        </Grid>
      </Grid>
    </Grid>
  )
}
export default CiudadanoDigital
