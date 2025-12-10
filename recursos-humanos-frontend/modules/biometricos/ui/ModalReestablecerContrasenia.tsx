import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogContent, Grid } from '@mui/material'
import {
  ActualizarCredenciales,
  CrearEditarBiometricoCRUDType,
} from '../types/biometricosCRUDTypes'
import { useAlerts, useSession } from '../../../common/hooks'
import { FormInputText } from '../../../common/components/ui/form'
import { InterpreteMensajes, delay } from '../../../common/utils'
import { Constantes } from '../../../config'
import ProgresoLineal from '../../../common/components/ui/ProgresoLineal'
import { imprimir } from '../../../common/utils/imprimir'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'

export interface ModalContraseniaType {
  biometrico?: CrearEditarBiometricoCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalContrasenia = ({
  biometrico,
  accionCorrecta,
  accionCancelar,
}: ModalContraseniaType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, control, getValues } = useForm<ActualizarCredenciales>({
    defaultValues: {
      id: biometrico?.id,
      contrasenaNueva: '',
      contrasenaNuevaRepetida: '',
    },
  })

  const guardarActualizarBiometrico = async (data: ActualizarCredenciales) => {
    await guardarActualizarBiometricosPeticion(data)
  }

  const guardarActualizarBiometricosPeticion = async (
    biometrico: ActualizarCredenciales
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos/credenciales`,
        tipo: 'patch',
        body: biometrico,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar biométrico`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }
  const compararContrasenia = (
    contraseniaNueva: string,
    contraseniaNuevaRepetida: string
  ) => {
    if (!(contraseniaNueva === contraseniaNuevaRepetida)) {
      return false
    }
    return true
  }
  return (
    <form onSubmit={handleSubmit(guardarActualizarBiometrico)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                type="password"
                id={'contrasenaNueva'}
                control={control}
                name="contrasenaNueva"
                label="Nueva contraseña"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                type="password"
                id={'contrasenaNuevaRepetida'}
                control={control}
                name="contrasenaNuevaRepetida"
                label="Repita la contraseña"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (
                      !compararContrasenia(value, getValues('contrasenaNueva'))
                    ) {
                      return 'La contraseña repetida no coincide.'
                    }
                  },
                  onChange: (value) => {
                    if (
                      !compararContrasenia(
                        value,
                        getValues('contrasenaNuevaRepetida')
                      )
                    ) {
                      return 'La contraseña repetida no coincide con la nueva contraseña.'
                    }
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'5px'} />
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'outlined'}
          disabled={loadingModal}
          onClick={accionCancelar}
        >
          Cancelar
        </Button>
        <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
          Cambiar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
