import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { FormInputText } from '@/common/components/ui/form'
import { useAlerts, useSession } from '@/common/hooks'
import { delay, InterpreteMensajes } from '@/common/utils'
import { Constantes, EstadoPermisos } from '@/config'
import { LoadingButton } from '@mui/lab'
import { Button, DialogContent, Grid, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { PermisoCRUDType } from '../types/permisosCRUDTypes'

interface ModalNoCumpleSSProps {
  solicitudes: PermisoCRUDType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

const ModalNoCumpleSS = ({
  solicitudes,
  accionCancelar,
  accionCorrecta,
}: ModalNoCumpleSSProps) => {
  const [loading, setLoading] = useState<boolean>(false)
  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
  })
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const noCumpleSolicitudes = handleSubmit(async (data) => {
    const idsFiltradas: string[] = []
    solicitudes.forEach((solicitud) => {
      if (
        solicitud.estado === EstadoPermisos.APROBADO ||
        solicitud.estado === EstadoPermisos.ENVIADO
      ) {
        idsFiltradas.push(solicitud.id)
      }
    })
    setLoading(true)
    try {
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cumple-masivo`,
        tipo: 'POST',
        body: {
          idsSolicitudSalida: idsFiltradas,
          observacion: data.observacion,
          cumple: false,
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
        <Grid container>
          <Grid item xs={12}>
            <Typography variant="subtitle2">
              ¿Está seguro de consolidar como No Cumple las solicitudes de
              salidas seleccionadas? Si es así, entonces ingrese la descripción
              del motivo.
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormInputText
              id="observacion"
              control={control}
              name="observacion"
              label=""
              placeholder="Descripción del motivo."
              multiline
              rows={4}
              rules={{
                required: 'Este campo es requerido',
                maxLength: {
                  value: 200,
                  message: 'No puede exceder los 200 caracteres',
                },
                minLength: {
                  value: 20,
                  message: 'Debe tener al menos 20 caracteres',
                },
              }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="text" onClick={accionCancelar} sx={{ boxShadow: 2 }}>
          Cancelar
        </Button>
        <LoadingButton
          variant="contained"
          color="error"
          sx={{ boxShadow: 2 }}
          onClick={noCumpleSolicitudes}
          loading={loading}
        >
          No cumple
        </LoadingButton>
      </CustomDialogActions>
    </>
  )
}
export default ModalNoCumpleSS
