import { Alert, Grid } from '@mui/material'

interface MensajeSinAccesoProps {
  mensaje: string
}
export const MensajeSinAcceso = ({ mensaje }: MensajeSinAccesoProps) => {
  return (
    <Grid
      container
      item
      xs={12}
      direction="row"
      justifyContent="center"
      alignItems="center"
    >
      <Alert severity="warning" color="warning">
        {mensaje}
      </Alert>
    </Grid>
  )
}
