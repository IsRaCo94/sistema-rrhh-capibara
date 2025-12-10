import { titleUpperCase } from '@/common/utils'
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
import { PuestoEventualAsignacionType, PuestoEventualCRUDTYpe } from '../types'

interface CardAsignacionProps {
  puesto: PuestoEventualCRUDTYpe | undefined | null
}

export const ModalEventalDetalles = ({ puesto }: CardAsignacionProps) => {
  function getAsignacion(
    asignacion: PuestoEventualAsignacionType | string
  ): PuestoEventualAsignacionType {
    if (typeof asignacion === 'string') {
      return {
        idAsignacionPuestoEventual: '',
        idUsuario: '',
        nombres: 'ACEFALO',
        primerApellido: '',
        segundoApellido: '',
      }
    }

    return {
      idAsignacionPuestoEventual: asignacion?.idAsignacionPuestoEventual,
      idUsuario: asignacion?.idUsuario,
      nombres: asignacion?.nombres || '-',
      primerApellido: asignacion?.primerApellido || '',
      segundoApellido: asignacion?.segundoApellido || '',
    }
  }

  const asignacion = getAsignacion(puesto?.asignacionPuestoEventual ?? '')

  const datosAsignacion: PuestoEventualAsignacionType = asignacion
  return (
    <>
      <DialogContent>
        <Card>
          <Paper>
            <CardContent>
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid item xl={5} md={5} xs={12}>
                  <Box
                    sx={{
                      width: '100%',
                      // backgroundColor: 'primary.main',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      transition: 'all 0.1s ease-out !important',
                      p: 2,
                    }}
                  >
                    <Avatar sx={{ width: '150px', height: '150px' }} />
                  </Box>
                </Grid>
                <Grid
                  item
                  xl={7}
                  md={7}
                  xs={12}
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Grid container direction={'column'} spacing={2}>
                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Nombre del Funcionario
                      </Typography>
                      <Typography variant="subtitle2">
                        {titleUpperCase(
                          `${datosAsignacion.nombres} 
                            ${datosAsignacion.primerApellido} 
                            ${datosAsignacion.segundoApellido}`
                        )}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      justifyContent="space-between"
                      direction={'column'}
                    >
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Puesto
                      </Typography>
                      <Typography variant="subtitle2">{`${
                        puesto?.nombre ?? ''
                      }`}</Typography>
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
