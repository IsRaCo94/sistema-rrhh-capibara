import { useForm } from 'react-hook-form'
import {
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Stack,
} from '@mui/material'
import { useAlerts } from '@/common/hooks'
import { FormInputText } from '@/common/components/ui/form'

import { InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { CrearEditarNivelCRUDType } from '../nivelesCRUDTypes'
import { useNivelesMutacion } from '../hooks'
import { LimiteNiveles } from '@/config'

export interface ModalNivelType {
  nivel?: CrearEditarNivelCRUDType | null
  idGestion: string
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalNivel = ({
  nivel,
  idGestion,
  accionCorrecta,
  accionCancelar,
}: ModalNivelType) => {
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const { handleSubmit, control, formState } =
    useForm<CrearEditarNivelCRUDType>({
      defaultValues: {
        id: nivel?.id,
        nombre: nivel?.nombre,
        grado: nivel?.grado,
      },
      mode: 'onChange',
    })

  const { crearActualizarNivel, isLoading } = useNivelesMutacion()

  const guardarActualizarNivel = async (data: CrearEditarNivelCRUDType) => {
    try {
      const respuesta = await crearActualizarNivel(idGestion as string, data)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (error) {
      imprimir(`Error al crear o actualizar el nivel`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }
  return (
    <form onSubmit={handleSubmit(guardarActualizarNivel)}>
      <DialogContent>
        <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
          <Grid item xs={12} sm={12} md={12}>
            <FormInputText
              id={'nombre'}
              control={control}
              name="nombre"
              label="Nombre"
              disabled={isLoading}
              onChange={() => {}}
              rules={{
                required: 'Este campo es requerido',
                maxLength: {
                  value: 150,
                  message: 'Máximo 150 caracteres.',
                },
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres.',
                },
              }}
            />
          </Grid>
        </Grid>
        <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
          <Grid item xs={12} sm={12} md={12} mt={2}>
            <FormInputText
              id={'grado'}
              control={control}
              name="grado"
              label="Grado"
              disabled={nivel ? nivel.grado === LimiteNiveles.grado : false}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (/\s/.test(value)) {
                    return 'Este campo no debe contener espacios en blanco.'
                  }
                  return true
                },
                maxLength: {
                  value: 20,
                  message: 'Máximo 20 caracteres.',
                },
                minLength: {
                  value: 1,
                  message: 'Mínimo 1 caracter.',
                },
              }}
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
          alignItems={'center'}
          spacing={2}
          width={'100%'}
          sx={{
            justifyContent: {
              xs: 'space-evenly',
              sm: 'space-between',
            },
          }}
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
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              direction: {
                xs: 'column',
                sm: 'row',
              },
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
