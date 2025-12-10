import { Box, Button, Card, useMediaQuery, useTheme, Link } from '@mui/material'
import Typography from '@mui/material/Typography'
import { useAuth } from '../../../context/auth'
import { useForm } from 'react-hook-form'
import { LoginType } from '../types/loginTypes'
import { useRouter } from 'next/router'
import { useFullScreenLoading } from '../../../context/ui'
import { delay } from '../../../common/utils'
import { BotonCiudadania } from './BotonCiudadania'
import { ConfiguracionAplicacion, Constantes } from '../../../config/Constantes'
import Image from 'next/image'
import { useThemeContext } from '../../../context/ui/ThemeContext'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { FormInputText } from '@/common/components/ui/form'

const LoginRegistroContainer = () => {
  const theme = useTheme()
  const { ingresar, progresoLogin } = useAuth()
  const { themeMode } = useThemeContext()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const router = useRouter()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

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
    <Card sx={{ borderRadius: 4, p: 2, maxWidth: '450px' }}>
      <Box
        display={'grid'}
        justifyContent={'center'}
        alignItems={'center'}
        sx={{ borderRadius: 12 }}
      >
        <form onSubmit={handleSubmit(iniciarSesion)}>
          {Constantes.configuracionAplicacion ===
          ConfiguracionAplicacion.CIUDADANIA ? (
            <Box display={'grid'}>
              <Box textAlign={'center'}>
                <Image
                  src={`${Constantes.sitePath}/cd-logo-${themeMode}.svg`}
                  alt={`${Constantes.siteName}`}
                  width={sm || xs ? '120' : '180'}
                  height={sm || xs ? '120' : '180'}
                />
              </Box>
              <Typography
                variant="subtitle2"
                style={{ marginTop: 10, marginBottom: 10 }}
                fontSize={'1em'}
              >
                A continuación inicie sesión con Ciudadanía Digital.
              </Typography>
              <BotonCiudadania
                disabled={progresoLogin}
                altText={'Ingresar con Ciudadanía Digital'}
                accion={() => {
                  window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 'medium', pl: 1, pr: 1 }}
                >
                  Iniciar Sesión
                </Typography>
              </BotonCiudadania>
              <Link
                href={`${Constantes.ciudadaniaDigitalRecuperarContrasena}`}
                target="_blank"
                rel="noreferrer"
                pt={2}
              >
                <Typography style={{ marginTop: 5 }} variant="subtitle2">
                  ¿Olvidaste tu contraseña?
                </Typography>
              </Link>
            </Box>
          ) : (
            <>
              <Box display={'flex'} justifyContent={'center'}>
                <Box sx={{ pb: 1 }}>
                  <Typography variant="subtitle2" fontSize={'1.2em'}>
                    Iniciar sesión
                  </Typography>
                </Box>
              </Box>
              <FormInputText
                id={'usuario'}
                control={control}
                name="usuario"
                label="Usuario"
                size={'medium'}
                labelVariant={'subtitle1'}
                disabled={progresoLogin}
                rules={{ required: 'Este campo es requerido' }}
              />
              <Box sx={{ mt: 1, mb: 1 }}></Box>
              <FormInputText
                id={'contrasena'}
                control={control}
                name="contrasena"
                label="Contraseña"
                size={'medium'}
                labelVariant={'subtitle1'}
                type={'password'}
                disabled={progresoLogin}
                rules={{
                  required: 'Este campo es requerido',
                  minLength: {
                    value: 3,
                    message: 'Mínimo 3 caracteres.',
                  },
                }}
              />
              <Box sx={{ mt: 1, mb: 1 }}>
                <ProgresoLineal mostrar={progresoLogin} />
              </Box>
              <Box sx={{ height: 0 }}></Box>
              <Box display="flex" flex="1" justifyContent="start">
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
                    variant="subtitle2"
                    fontSize={'small'}
                    sx={{ fontWeight: 'medium', textTransform: 'none' }}
                  >
                    ¿Olvidaste tu contraseña?
                  </Typography>
                </Button>
              </Box>
              <Box sx={{ height: 15 }}></Box>
              <Button type="submit" fullWidth disabled={progresoLogin}>
                <Typography
                  sx={{ fontWeight: 'medium', textTransform: 'none' }}
                >
                  Iniciar Sesión
                </Typography>
              </Button>
            </>
          )}
        </form>
      </Box>
    </Card>
  )
}

export default LoginRegistroContainer
