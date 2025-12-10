import { Button, DialogContent, Grid, Typography } from '@mui/material'
import { ModalHorarioDetalleType } from '../types/ModalHorarioType'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
export const VistaDetalleModalHorario = ({
  horario,
  accionCancelar,
}: ModalHorarioDetalleType) => {
  const DatosHorario = () => {
    return (
      <Grid container>
        <Grid container spacing={2} direction="row">
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Horario
            </Typography>
            <Typography variant={'subtitle2'}>{horario?.nombre}</Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Respaldo
            </Typography>
            <Typography variant={'subtitle2'}>
              {horario?.respaldo && horario?.respaldo.length > 0
                ? horario?.respaldo
                : '-'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Modalidad
            </Typography>
            <Typography variant={'subtitle2'}>{horario?.modalidad}</Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Descripción
            </Typography>
            <Typography variant={'subtitle2'}>
              {horario?.descripcion}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Duración
            </Typography>
            <Typography variant={'subtitle2'}>
              {horario?.fechaInicio
                ? LibreriaFechas.formatearDDMMYYYY(horario?.fechaInicio)
                : 'Sin fecha definida'}{' '}
              -{' '}
              {horario?.fechaFin
                ? LibreriaFechas.formatearDDMMYYYY(horario?.fechaFin)
                : 'INDEFINIDO'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Estado
            </Typography>
            <Typography variant={'subtitle2'}>{horario?.estado}</Typography>
          </Grid>
        </Grid>
      </Grid>
    )
  }

  const DatosPeriodos = () => {
    return (
      <>
        {horario?.periodos && horario?.periodos.length > 0 && (
          <Grid container flexDirection={'column'}>
            {horario?.periodos.map((horario, indice) => (
              <Grid
                item
                key={horario.id}
                xs={12}
                sm={12}
                md={12}
                lg={12}
                xl={12}
              >
                <Grid item sx={{ my: 1 }}>
                  <Typography variant={'subtitle2'} fontWeight={600}>
                    Periodo {indice + 1}
                  </Typography>
                </Grid>
                <Grid
                  container
                  spacing={{ xs: 1, sm: 1, md: 1 }}
                  xs={12}
                  sm={12}
                  md={12}
                  lg={12}
                  xl={12}
                >
                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Entrada
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.horaEntrada}{' '}
                    </Typography>
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Salida
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.horaSalida}{' '}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Entrada máxima
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.entradaMaxima}{' '}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Salida máxima
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.salidaMaxima}{' '}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Entrada mínima
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.entradaMinima}{' '}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={3}
                    lg={3}
                    xl={3}
                    direction={'column'}
                  >
                    <Typography variant={'subtitle2'} color={'GrayText'}>
                      Salida mínima
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {' '}
                      {horario.salidaMinima}{' '}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
            ))}
          </Grid>
        )}
      </>
    )
  }

  const BotonesAccion = () => {
    return (
      <CustomDialogActions>
        {
          <Button variant={'outlined'} onClick={accionCancelar}>
            Cerrar
          </Button>
        }
      </CustomDialogActions>
    )
  }

  return (
    <>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <DatosHorario />
          <DatosPeriodos />
        </Grid>
      </DialogContent>
      <BotonesAccion />
    </>
  )
}
