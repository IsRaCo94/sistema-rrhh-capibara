import { NextPage } from 'next'
import { LayoutUser } from '../common/components/layouts'
import { siteName } from '../common/utils'
import { useRouter } from 'next/router'
import { Box, Button, Typography } from '@mui/material'

const Custom404: NextPage = () => {
  const router = useRouter()
  return (
    <LayoutUser title={`Recurso no encontrado - ${siteName()}`}>
      <Box
        display={'flex'}
        justifyContent={'center'}
        alignItems={'center'}
        flexDirection={'column'}
        sx={{ minHeight: 1 }}
      >
        <Typography variant="h2" fontWeight={'500'} color={'primary'}>
          404
        </Typography>
        <Box
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
          flexDirection={'column'}
        >
          <Typography variant="h6" color={'secondary'} fontWeight={'400'}>
            Recurso no encontrado
          </Typography>
          <Typography variant="caption" color={'secondary'}>
            Lo sentimos, no se encontró el recurso solicitado.
          </Typography>
        </Box>

        <Button
          onClick={async () => {
            await router.replace({
              pathname: '/',
            })
          }}
          size={'small'}
          variant="contained"
          sx={{ marginTop: '1rem' }}
        >
          Ir al Inicio
        </Button>
      </Box>
    </LayoutUser>
  )
}

export default Custom404
