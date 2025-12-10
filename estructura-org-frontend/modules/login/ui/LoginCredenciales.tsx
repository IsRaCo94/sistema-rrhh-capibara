import {
  Box,
  Button,
  Grid,
  Typography,
  // useMediaQuery,
  // useTheme,
} from '@mui/material'

import { FormInputText } from '@/common/components/ui/form'
import { useFullScreenLoading } from '@/context/ui'
import { useForm } from 'react-hook-form'
import { LoginType } from '../types/loginTypes'
import { useAuth } from '@/context/auth'
import { delay } from '@/common/utils'
import { useRouter } from 'next/router'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'

const LoginCredenciales = () => {
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const { ingresar, progresoLogin } = useAuth()
  // const theme = useTheme()
  // const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const router = useRouter()
  const { handleSubmit, control } = useForm<LoginType>({
    defaultValues: {
      usuario: '',
      contrasena: '',
    },
  })

  const iniciarSesion = async ({ usuario, contrasena }: LoginType) => {
    await ingresar({ usuario, contrasena })
  }
  return (
    <Grid
      container
      direction="column"
      textAlign={'center'}
      spacing={{
        xs: 1,
        sm: 2,
      }}
    >
      <form onSubmit={handleSubmit(iniciarSesion)}>
        <Box sx={{ mt: 5, mb: 2 }}></Box>
        <FormInputText
          id={'usuario'}
          control={control}
          name="usuario"
          label="Usuario"
          size={'small'}
          disabled={progresoLogin}
          rules={{ required: 'Este campo es requerido' }}
          color="#282726"
        />
        <Box sx={{ mt: 1, mb: 1 }}></Box>
        <FormInputText
          id={'contrasena'}
          control={control}
          name="contrasena"
          label="Contraseña"
          size={'small'}
          type={'password'}
          disabled={progresoLogin}
          rules={{
            required: 'Este campo es requerido',
            minLength: {
              value: 3,
              message: 'Mínimo 3 caracteres.',
            },
          }}
          color="#282726"
        />
        <Box sx={{ mt: 1, mb: 1 }}>
          <ProgresoLineal mostrar={progresoLogin} />
        </Box>
        <Box sx={{ height: 0 }}></Box>

        <Button
          type="submit"
          size="small"
          variant="contained"
          fullWidth
          disabled={progresoLogin}
          sx={{ bgcolor: '#392b58', mt: 2 }}
        >
          <Typography variant="inherit">Ingresar</Typography>
        </Button>
        <Box sx={{ height: 15 }}></Box>
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          // sx={{ height: '100%' }}
        >
          <Button
            onClick={async () => {
              mostrarFullScreen()
              await delay(500)
              await router.replace({
                pathname: '/recuperacion',
              })
              ocultarFullScreen()
            }}
            size={'small'}
            variant={'text'}
            disabled={progresoLogin}
            color={'primary'}
          >
            <Typography fontSize={'small'} variant="subtitle2">
              ¿Olvidaste tu contraseña?
            </Typography>
          </Button>
        </Grid>
      </form>
    </Grid>
  )
}
export default LoginCredenciales
