import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { FormInputText } from '@/common/components/ui/form'
import { Button, DialogContent, Grid, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { PermisoCRUDType } from '../types/permisosCRUDTypes'
import { useState } from 'react'
import { Constantes, EstadoPermisos } from '@/config'
import { LoadingButton } from '@mui/lab'
import { delay, InterpreteMensajes } from '@/common/utils'
import { useAlerts, useSession } from '@/common/hooks'

interface ModalObservarSSProps {
  solicitudes: PermisoCRUDType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

const ModalObservarSS = ({
  solicitudes,
  accionCorrecta,
  accionCancelar,
}: ModalObservarSSProps) => {
  const [loading, setLoading] = useState<boolean>(false)
  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
  })
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const observarSolicitudes = handleSubmit(async (data) => {
    setLoading(true)
    const idsFiltradas: string[] = []
    solicitudes.forEach((solicitud) => {
      if (
        [EstadoPermisos.ACEPTADO, EstadoPermisos.ENVIADO].includes(
          solicitud.estado
        )
      ) {
        idsFiltradas.push(solicitud.id)
      }
    })
    try {
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/observacion-masiva`,
        tipo: 'POST',
        body: {
          idsSolicitudSalida: idsFiltradas,
          observacion: data.observacion,
        },
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      reset()
      accionCorrecta()
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  })

  return (
    <>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="subtitle2">
              ¿Está seguro de OBSERVAR todas las solicitudes seleccionadas? Si
              es así, describa la observación.
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormInputText
              id="observacion"
              control={control}
              name="observacion"
              label=""
              placeholder="Descripción de la observación."
              multiline
              rows={4}
              rules={{
                required: 'Este campo es requerido',
                maxLength: {
                  value: 200,
                  message: 'No puede exceder los 200 caracteres',
                },
                minLength: {
                  value: 10,
                  message: 'Debe tener al menos 10 caracteres',
                },
              }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="outlined" onClick={accionCancelar}>
          No
        </Button>
        <LoadingButton
          variant="contained"
          onClick={observarSolicitudes}
          loading={loading}
        >
          Sí, observar
        </LoadingButton>
      </CustomDialogActions>
    </>
  )
}
export default ModalObservarSS
