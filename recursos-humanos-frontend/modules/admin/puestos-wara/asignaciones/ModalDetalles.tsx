import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { convertBase64ToBlob } from '@/common/utils/images'
import {
  Avatar,
  Button,
  Card,
  CardContent,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import { AsignacionCRUDType } from './types'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
interface CardAsignacionProps {
  puesto: puestoType | undefined | null
  accionCancelar: () => void
}

export const CardAsignacion = ({
  puesto,
  accionCancelar,
}: CardAsignacionProps) => {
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
        fechaInicio: null,
        fechaFin: null,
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
        correo: asignacion?.funcionario?.correo || '',
        foto: asignacion?.funcionario?.foto || undefined,
      },
      id: asignacion.id || '-',
      nroItem: asignacion.nroItem || 0,
      tipoAsignacion: asignacion.tipoAsignacion || '-',
      asignacion: asignacion.asignacion || '-',
      estado: asignacion.estado || '-',
      fechaInicio: asignacion.fechaInicio,
      fechaFin: asignacion.fechaFin,
      rol: asignacion.rol,
    }
  }

  const asignacion = getAsignacion(puesto?.asignacion ?? '')

  const datosAsignacion: AsignacionCRUDType = asignacion
  return (
    <>
      <DialogContent sx={{ paddingY: 0 }}>
        <Card sx={{ paddingY: 0 }}>
          <CardContent
            sx={{
              paddingX: { md: 0, xs: 4 },
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Grid
              container
              direction="column"
              spacing={{ xs: 2, sm: 1, md: 2 }}
            >
              <>
                <Grid container display={'flex'} direction={'row'}>
                  <Grid
                    item
                    xl={5}
                    md={5}
                    xs={12}
                    display={'flex'}
                    justifyContent={'center'}
                    alignItems={'center'}
                  >
                    <Avatar
                      sx={{ width: '150px', height: '150px' }}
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
                  </Grid>

                  <Grid
                    item
                    container
                    display={'flex'}
                    direction={'column'}
                    xl={7}
                    md={7}
                    xs={12}
                    gap={1}
                  >
                    <Grid item>
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Puesto
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {puesto?.nombre ?? ''}
                      </Typography>
                    </Grid>
                    <Grid item>
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Funcionario
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {LibreriaCadena.concatenarElementos(
                          [
                            `${datosAsignacion.funcionario.nombres}
                              ${datosAsignacion.funcionario.primerApellido}
                              ${datosAsignacion.funcionario.segundoApellido}`,
                          ],
                          true
                        )}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      container
                      display={'flex'}
                      direction={{ md: 'row', xs: 'column' }}
                      gap={{ md: 5, xs: 1 }}
                      flexWrap={'wrap'}
                    >
                      <Grid item>
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          CI
                        </Typography>
                        <Typography variant="subtitle2">
                          {`${datosAsignacion.funcionario.nroDocumento}`}
                        </Typography>
                      </Grid>
                      <Grid item>
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Teléfono
                        </Typography>
                        <Typography variant="subtitle2">
                          {`${datosAsignacion.funcionario.telefono}`}
                        </Typography>
                      </Grid>
                      <Grid item justifyContent="space-between">
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Nro. de ítem
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {datosAsignacion.nroItem}
                        </Typography>
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      container
                      display={'flex'}
                      direction={{ md: 'row', xs: 'column' }}
                      gap={{ md: 5, xs: 1 }}
                      flex={'wrap'}
                    >
                      <Grid item justifyContent="space-between">
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Rol
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {LibreriaCadena.reemplazarGuionBajoPorEspacio(
                            datosAsignacion.rol?.rol ?? 'USUARIO'
                          )}
                        </Typography>
                      </Grid>
                      <Grid item justifyContent="space-between">
                        <Typography
                          variant={'subtitle2'}
                          color={'text.secondary'}
                        >
                          Asignación
                        </Typography>
                        <Typography variant={'subtitle2'}>
                          {datosAsignacion.asignacion !== '-'
                            ? datosAsignacion.asignacion
                            : datosAsignacion.tipoAsignacion}
                        </Typography>
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      container
                      direction={'row'}
                      display={'flex'}
                      gap={5}
                    >
                      {datosAsignacion.fechaInicio &&
                        datosAsignacion.fechaFin && (
                          <>
                            <Grid item>
                              <Grid container direction={'column'}>
                                <Typography
                                  variant={'subtitle2'}
                                  color={'text.secondary'}
                                >{`Tiempo de ${datosAsignacion.asignacion.toLocaleLowerCase()}`}</Typography>
                                <Grid item justifyContent="space-between">
                                  <Typography variant={'subtitle2'}>
                                    {`${LibreriaFechas.formatearDDMMYYYY(
                                      datosAsignacion.fechaInicio
                                    )} - ${LibreriaFechas.formatearDDMMYYYY(
                                      datosAsignacion.fechaFin
                                    )}`}
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Grid>
                          </>
                        )}
                    </Grid>
                  </Grid>
                </Grid>
              </>
            </Grid>
          </CardContent>
        </Card>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="text" sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
