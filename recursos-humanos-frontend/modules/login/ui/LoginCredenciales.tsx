import {
  Box,
  Button,
  Grid,
  Typography,
  // useMediaQuery,
  // useTheme,
} from '@mui/material'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { FormInputText } from '@/common/components/ui/form'
import { useFullScreenLoading } from '@/context/ui'
import { useForm } from 'react-hook-form'
import { LoginType } from '../types/loginTypes'
import { useAuth } from '@/context/auth'
import { delay } from '@/common/utils'
import { useRouter } from 'next/router'

const LoginCredenciales = () => {
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const { ingresar, progresoLogin } = useAuth()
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
              message: 'Mínimo 3 caracteres',
            },
          }}
          color="#282726"
          bgcolor="#fff"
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
          sx={{ bgcolor: '#2D6A4F', mt: 2 }}
        >
          <Typography variant="inherit" color="#fff">
            Ingresar
          </Typography>
        </Button>
        <Box sx={{ height: 15 }}></Box>
        <Grid container justifyContent="center" alignItems="center">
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
            <Typography
              fontSize={'small'}
              color={'#2D6A4F'}
              variant="subtitle2"
            >
              ¿Olvidaste tu contraseña?
            </Typography>
          </Button>
        </Grid>
      </form>
    </Grid>
  )
}
export default LoginCredenciales
