import { Button, DialogContent, ListItemText, Typography } from '@mui/material'
import CustomDialogActions from './CustomDialogActions'

interface mensajeAlertaProps {
  mensaje: string
  accionCorrecta: () => void
  accionCancelar: () => void
}
export const MensajeAlerta = ({
  mensaje,
  accionCancelar,
  accionCorrecta,
}: mensajeAlertaProps) => {
  return (
    <>
      <DialogContent>
        <ListItemText
          primary={
            <Typography
              variant="subtitle2"
              textAlign={'center'}
              sx={{ fontWeight: 600, fontSize: 22, mb: 2 }}
            >
              Mensaje de Confirmación
            </Typography>
          }
          secondary={
            <Typography variant="subtitle2" textAlign={'center'}>
              {mensaje}
            </Typography>
          }
        />
      </DialogContent>
      <CustomDialogActions>
        <Button variant="outlined" onClick={accionCancelar}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={accionCorrecta}>
          Confirmar
        </Button>
      </CustomDialogActions>
    </>
  )
}
