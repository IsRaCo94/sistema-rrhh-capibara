import type { NextPage } from 'next'
import {
  Avatar,
  Badge,
  Box,
  Card,
  Chip,
  Fab,
  Grid,
  Tooltip,
  Typography,
} from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { siteName, titleCase } from '../../common/utils'
import { Icono } from '../../common/components/ui'
import { formatoFecha } from '../../common/utils/fechas'
import { Constantes } from '../../config'
import { BotonCiudadania } from '../../modules/login/ui/BotonCiudadania'
import { FileUpload } from '@mui/icons-material'
import { convertBase64ToBlob } from '@/common/utils/images'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const Perfil: NextPage = () => {
  const { usuario } = useAuth()

  const descargarImagen = (base64String: string, nombrePublico: string) => {
    const blob = convertBase64ToBlob(base64String)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = nombrePublico
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    URL.revokeObjectURL(url)
  }

  return (
    <>
      <LayoutUser
        title={`Perfil - ${titleCase(
          usuario?.persona.nombres ?? ''
        )} - ${siteName()}`}
      >
        <Grid
          container
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant={'h5'} sx={{ fontWeight: 'medium' }}>
            Perfil
          </Typography>
        </Grid>
        <Box height={'20px'} />
        <Card
          sx={{
            borderRadius: '14px',
            padding: { xs: '16px', sm: '20px', md: '24px' },
            width: '100%',
          }}
        >
          {usuario && (
            <Grid container spacing={2} sx={{ px: 3, py: 1 }}>
              <Grid
                container
                flexDirection={'row'}
                spacing={2}
                item
                xs={12}
                sm={12}
                md={12}
                display={'flex'}
                justifyContent={'center'}
              >
                <Grid
                  item
                  xs={12}
                  sm={12}
                  md={4}
                  display={'flex'}
                  alignItems={'center'}
                  flexDirection={'column'}
                  container
                >
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={
                      <Tooltip title="Descargas imagen">
                        <Fab
                          sx={{ transform: 'rotate(180deg)' }}
                          component={'span'}
                          color="primary"
                          size="small"
                          onClick={() => {
                            if (usuario.foto && usuario.foto) {
                              descargarImagen(usuario?.foto, usuario.foto)
                            }
                          }}
                        >
                          <FileUpload />
                        </Fab>
                      </Tooltip>
                    }
                  >
                    <Avatar
                      alt="Avatar"
                      src={
                        usuario.foto
                          ? URL.createObjectURL(
                              convertBase64ToBlob(usuario?.foto)
                            )
                          : ''
                      }
                      sx={{
                        width: { xs: 120, md: 200 },
                        height: { xs: 120, md: 200 },
                      }}
                    />
                  </Badge>
                </Grid>
                <Grid item xs={12} sm={12} md={7}>
                  <Grid container display={'flex'} spacing={2}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Información personal
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Nombres
                      </Typography>
                      <Typography variant="subtitle2">
                        {usuario.persona.nombres}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Primer Apellido
                      </Typography>
                      <Typography variant="subtitle2">{`${usuario.persona.primerApellido}`}</Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Segundo Apellido
                      </Typography>
                      <Typography variant="subtitle2">{`${usuario.persona.segundoApellido}`}</Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Nro. de documento
                      </Typography>
                      <Typography variant="subtitle2">{`${usuario.persona.tipoDocumento}: ${usuario.persona.nroDocumento}`}</Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Fecha de nacimiento
                      </Typography>
                      <Typography variant="subtitle2">
                        {usuario
                          ? formatoFecha(
                              usuario?.persona.fechaNacimiento,
                              'DD/MM/YYYY'
                            )
                          : '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Correo electrónico
                      </Typography>
                      <Typography variant="subtitle2">
                        {usuario.correoElectronico}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      md={12}
                      container
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography variant="subtitle2" color={'GrayText'} mb={1}>
                        Roles
                      </Typography>
                      <Grid container spacing={1}>
                        {usuario?.roles.map((itemUsuarioRol, index) => (
                          <Grid item key={`${index}-idRol`}>
                            <Chip
                              label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
                                itemUsuarioRol.rol
                              )}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      md={12}
                      mt={2}
                      display="flex"
                      flexDirection="row"
                      justifyContent="flex-start"
                    >
                      {usuario?.ciudadania_digital && (
                        <BotonCiudadania
                          altText={'Ver perfil en Ciudadanía'}
                          accion={() => {
                            window.open(Constantes.ciudadaniaUrl, '_blank')
                          }}
                        >
                          <Typography
                            variant={'body2'}
                            sx={{ fontWeight: 'medium', pl: 1, pr: 1 }}
                          >
                            Ver perfil en Ciudadanía
                          </Typography>
                          <Box width={'10px'} />
                          <Icono color={'inherit'}>north_east</Icono>
                        </BotonCiudadania>
                      )}
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          )}
        </Card>
      </LayoutUser>
    </>
  )
}

export default Perfil
