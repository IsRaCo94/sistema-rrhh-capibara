import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { titleUpperCase } from '@/common/utils'
import { convertBase64ToBlob } from '@/common/utils/images'
import {
  Avatar,
  Box,
  Card,
  CardContent,
  DialogContent,
  Grid,
  Paper,
  Typography,
} from '@mui/material'
import { AsignacionCRUDType } from './types'

interface CardAsignacionProps {
  puesto: puestoType | undefined | null
}

export const CardAsignacion = ({ puesto }: CardAsignacionProps) => {
  function getAsignacion(
    asignacion: AsignacionCRUDType | string
  ): AsignacionCRUDType {
    if (typeof asignacion === 'string') {
      return {
        funcionario: {
          idUsuario: '',
          nombres: 'ACEFALO',
          primerApellido: '',
          segundoApellido: '',
          nroDocumento: 'SIN DOCUMENTO',
          telefono: 'SIN TELEFONO',
          correo: 'SIN CORREO',
          foto: undefined,
        },
        id: '',
        nroItem: 0,
        tipoAsignacion: 'SIN ASIGNACION',
        asignacion: 'SIN ASIGNACION',
        estado: '-',
        unidadOrganizacionalComision: null,
        rol: null,
      }
    }

    return {
      funcionario: {
        idUsuario: asignacion?.funcionario?.idUsuario || '',
        nombres: asignacion?.funcionario?.nombres || '-',
        primerApellido: asignacion?.funcionario?.primerApellido || '',
        segundoApellido: asignacion?.funcionario?.segundoApellido || '',
        nroDocumento: asignacion?.funcionario?.nroDocumento || '-',
        telefono: asignacion?.funcionario?.telefono || '-',
        correo: asignacion?.funcionario?.correo || '-',
        foto: asignacion?.funcionario?.foto || undefined,
      },
      id: asignacion.id || '-',
      nroItem: asignacion.nroItem || 0,
      tipoAsignacion: asignacion.tipoAsignacion || '-',
      asignacion: asignacion.asignacion || '-',
      estado: asignacion.estado || '-',
      unidadOrganizacionalComision: null,
      rol: asignacion.rol,
    }
  }

  const asignacion = getAsignacion(puesto?.asignacion ?? '')

  const datosAsignacion: AsignacionCRUDType = asignacion
  return (
    <>
      <DialogContent>
        <Card variant="outlined" sx={{ borderRadius: '15px' }}>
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
                        datosAsignacion.funcionario.foto
                          ? URL.createObjectURL(
                              convertBase64ToBlob(
                                datosAsignacion.funcionario.foto
                              )
                            )
                          : ''
                      }
                    />
                    <Typography
                      mt={2}
                      variant="subtitle2"
                    >{` CI.: ${datosAsignacion.funcionario.nroDocumento}`}</Typography>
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
                  <Grid container direction={'column'} spacing={1}>
                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography fontWeight={600}>
                        Nombre del Funcionario
                      </Typography>
                      <Typography>
                        {titleUpperCase(
                          `${datosAsignacion.funcionario.nombres} 
                            ${datosAsignacion.funcionario.primerApellido} 
                            ${datosAsignacion.funcionario.segundoApellido}`
                        )}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography sx={{ fontWeight: 'medium' }}>
                        Puesto
                      </Typography>
                      <Typography>{`${puesto?.nombre ?? ''}`}</Typography>
                    </Grid>

                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography sx={{ fontWeight: 'medium' }}>
                        Telefono
                      </Typography>
                      <Typography>{`${datosAsignacion.funcionario.telefono}`}</Typography>
                    </Grid>
                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography sx={{ fontWeight: 'medium' }}>
                        Correo
                      </Typography>
                      <Typography>{`${datosAsignacion.funcionario.correo}`}</Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </CardContent>
          </Paper>
        </Card>
      </DialogContent>
    </>
  )
}
