import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  DialogContent,
  Grid,
  Paper,
  Typography,
} from '@mui/material'
import { UsuarioCRUDType } from '../types/usuariosCRUDTypes'
import { convertBase64ToBlob } from '@/common/utils/images'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { InterpreteMensajes } from '@/common/utils'

export interface ModalUsuarioType {
  usuario?: UsuarioCRUDType | undefined | null
  accionCancelar: () => void
}
export const ModalFotoUsuario = ({
  usuario,
  accionCancelar,
}: ModalUsuarioType) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [fotoUsuario, setFotoUsuario] = useState('')
  const obtenerImagenUsuario = async () => {
    if (usuario && usuario.id) {
      try {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/usuarios/obtener-archivo/${usuario.id}`,
        })
        setFotoUsuario(respuesta.datos)
      } catch (e) {
        imprimir(`Error al foto de perfil del usuario`, e)
        Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      }
    }
  }
  useEffect(() => {
    obtenerImagenUsuario()
  }, [])
  return (
    <>
      <DialogContent>
        <Card>
          <Paper>
            <CardContent>
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid item xl={6} md={6} xs={12}>
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      transition: 'all 0.1s ease-out !important',
                      p: 2,
                    }}
                  >
                    <Avatar
                      sx={{ width: '200px', height: '200px' }}
                      src={
                        usuario && usuario
                          ? URL.createObjectURL(
                              convertBase64ToBlob(fotoUsuario)
                            )
                          : ''
                      }
                    />
                  </Box>
                </Grid>
                <Grid
                  item
                  xl={6}
                  md={6}
                  xs={12}
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {usuario && (
                    <Grid container spacing={2} direction="column">
                      <Grid
                        item
                        justifyContent="space-between"
                        xl={6}
                        md={6}
                        xs={12}
                      >
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Nombre:
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {LibreriaCadena.concatenarElementos(
                            [
                              usuario.persona.nombres,
                              usuario.persona.primerApellido,
                              usuario.persona.segundoApellido,
                            ],
                            true
                          )}
                        </Typography>
                      </Grid>
                      <Grid
                        item
                        justifyContent="space-between"
                        xl={6}
                        md={6}
                        xs={12}
                      >
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          CI:
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {usuario.persona.nroDocumento ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid
                        item
                        justifyContent="space-between"
                        xl={6}
                        md={6}
                        xs={12}
                      >
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Departamento:
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {usuario.departamento.nombre ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid
                        item
                        justifyContent="space-between"
                        xl={6}
                        md={6}
                        xs={12}
                      >
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Fecha de Nacimiento:
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {LibreriaFechas.convertirFormatoFecha(
                            usuario.persona.fechaNacimiento
                          ) ?? '-'}
                        </Typography>
                      </Grid>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Paper>
        </Card>
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
