import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Stack,
} from '@mui/material'
import { useForm } from 'react-hook-form'

import { FormInputText } from '@/common/components/ui/form'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { useRouter } from 'next/router'
import ProgresoLineal from '../../../../common/components/ui/progreso/ProgresoLineal'
import { useEscalasSalarialesMutation } from '../hooks'
import {
  CrearEditarEscalaSalarialCRUDType,
  EscalaSalarialCRUDType,
} from '../types/escalasSalarialesCRUDTypes'

export interface ModalEscalaSalarialType {
  escalaSalarial?: EscalaSalarialCRUDType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalEscalaSalarial = ({
  escalaSalarial,
  accionCorrecta,
  accionCancelar,
}: ModalEscalaSalarialType) => {
  const { Alerta } = useAlerts()

  const router = useRouter()
  const { id } = router.query

  const { handleSubmit, control } = useForm<CrearEditarEscalaSalarialCRUDType>({
    defaultValues: {
      id: escalaSalarial?.id,
      cargo: escalaSalarial?.cargo,
      haberMensual: escalaSalarial?.haberMensual,
      nivelSalarial: escalaSalarial?.nivelSalarial,
      frecuencia: escalaSalarial?.frecuencia,
    },
  })

  const { crearActualizarEscalaSalarial, isLoading } =
    useEscalasSalarialesMutation()

  const guardarActualizarEscalaSalarial = async (
    data: CrearEditarEscalaSalarialCRUDType
  ) => {
    try {
      const respuesta = await crearActualizarEscalaSalarial(id as string, data)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (error) {
      imprimir(`Error al crear o actualizar escala salarial`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  return (
    <form onSubmit={handleSubmit(guardarActualizarEscalaSalarial)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid item xs={12} sm={12} md={12}>
            <FormInputText
              id={'cargo'}
              control={control}
              name="cargo"
              label="Cargo"
              disabled={isLoading}
              rules={{
                required: 'Este campo es requerido.',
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
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'haberMensual'}
                control={control}
                name="haberMensual"
                label="Haber mensual"
                disabled={isLoading}
                type="number"
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 9,
                    message: 'Máximo 9 digitos.',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo 1 digito.',
                  },
                  min: {
                    value: 0,
                    message: 'No se permiten valores negativos.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'nivelSalarial'}
                control={control}
                name="nivelSalarial"
                label="Nivel salarial"
                disabled={isLoading}
                type="number"
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 4,
                    message: 'Máximo 4 digitos.',
                  },
                  min: {
                    value: 0,
                    message: 'No se permiten valores negativos.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'frecuencia'}
                control={control}
                name="frecuencia"
                label="Frecuencia"
                disabled={isLoading}
                type="number"
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 5,
                    message: 'Máximo 5 digitos.',
                  },
                  min: {
                    value: 0,
                    message: 'No se permiten valores negativos.',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={isLoading} />
          <Box height={'5px'} />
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
          justifyContent={'space-between'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Grid item>
            <Button
              variant={'text'}
              disabled={isLoading}
              onClick={accionCancelar}
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            direction={'row'}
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
            <Button variant={'contained'} type={'submit'} sx={{ boxShadow: 2 }}>
              Guardar
            </Button>
          </Grid>
        </Stack>
      </DialogActions>
    </form>
  )
}
