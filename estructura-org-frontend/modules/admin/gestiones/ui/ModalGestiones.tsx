import { FormInputText } from '@/common/components/ui/form'
import { FormInputRadioIcon } from '@/common/components/ui/form/FormInputRadioIcon'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import { Constantes } from '@/config'
import {
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Stack,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useGestionesMutation } from '../hooks/useGestionesMutation'
import { GestionCRUDType, ModalGestionesType } from '../types'

export const ModalGestiones = ({
  xs,
  accionCancelar,
  accionCorrecta,
}: ModalGestionesType) => {
  const { Alerta } = useAlerts()
  const { handleSubmit, control, formState } = useForm<GestionCRUDType>({
    mode: 'onChange',
  })

  const { crearGestion, isLoading } = useGestionesMutation()

  const [, setModificado] = useState(false)
  const theme = useTheme() // Obtiene el tema actual

  const guardarGestion = async (gestion: GestionCRUDType) => {
    try {
      const respuesta = await crearGestion(gestion)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (error) {
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      accionCorrecta()
    }
  }

  const validateYear = (value: string) => {
    const year = parseInt(value, 10)
    if (isNaN(year)) {
      return 'Por favor, introduce una gestión valida.'
    }
    if (year < 2010 || year > 2040) {
      return 'Por favor, introduce una gestión valida.'
    }
    return true
  }

  return (
    <form onSubmit={handleSubmit(guardarGestion)}>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormInputText
              id="periodo"
              name="periodo"
              label="Gestión"
              control={control}
              rules={{
                validate: validateYear,
                required: 'Este campo es requerido',
              }}
              inputProps={{
                maxLength: 4,
                minLength: 4,
              }}
              InputProps={{
                placeholder: 'Ejemplo: 2024',
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <FormInputRadioIcon
              id="tipo"
              name="tipo"
              control={control}
              label=""
              onChangeInput={(e) => {
                setModificado(e)
              }}
              options={[
                {
                  value: 'NACIONAL',
                  label: 'Nacional',
                  descripcion:
                    'Si tu entidad no cuenta con regionales y solo existe una administración en el país.',
                  srcImage:
                    theme.palette.mode === 'dark'
                      ? `${Constantes.sitePath}/tipo-entidad/bolivia_nacional_dark.svg`
                      : `${Constantes.sitePath}/tipo-entidad/bolivia_nacional.svg`,
                },
                {
                  value: 'REGIONAL',
                  label: 'Regional',
                  descripcion:
                    'Si tu entidad tiene más de una regional en el país y se organiza mediante la MAE y autoridades regionales.',
                  srcImage:
                    theme.palette.mode === 'dark'
                      ? `${Constantes.sitePath}/tipo-entidad/bolivia_regional_dark.svg`
                      : `${Constantes.sitePath}/tipo-entidad/bolivia_regional.svg`,
                },
              ]}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          my: 1,
          mx: 2,
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
        }}
      >
        <Stack
          direction={'row'}
          justifyContent={xs ? 'space-evenly' : 'space-between'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Grid item>
            <Button
              variant="text"
              color="secondary"
              onClick={accionCancelar}
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>

          <Grid
            item
            direction={xs ? 'column' : 'row'}
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <Button
              variant="contained"
              color="primary"
              disabled={
                formState.isSubmitting || isLoading || !formState.isValid
              }
              type="submit"
              sx={{ boxShadow: 2 }}
            >
              Guardar
            </Button>
          </Grid>
        </Stack>
      </DialogActions>
    </form>
  )
}
