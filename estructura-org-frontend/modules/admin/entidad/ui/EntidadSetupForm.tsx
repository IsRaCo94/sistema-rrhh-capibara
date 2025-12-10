import { FormInputText } from '@/common/components/ui/form'
import { FormInputAvatar } from '@/common/components/ui/form/FormInputAvatar'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes, delay } from '@/common/utils'
import { convertBase64ToBlob } from '@/common/utils/images'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes } from '@/config'
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Stack,
} from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { EntidadCRUDType } from '../types/entidadTypes'

interface EntidadSetupFormProps {
  entidad?: EntidadCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}
export const EntidadSetupForm = ({
  entidad,
  accionCorrecta,
  accionCancelar,
}: EntidadSetupFormProps) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, control } = useForm<EntidadCRUDType>({
    defaultValues: {
      id: entidad?.id || '',
      nombre: entidad?.nombre || '',
      sigla: entidad?.sigla || '',
      correoElectronico: entidad?.correoElectronico || '',
      direccion: entidad?.direccion || '',
      nit: entidad?.nit || '',
      telefono: entidad?.telefono || '',
      logo: convertBase64ToBlob(entidad?.logo ?? '') || '',
      codigoEntidad: entidad?.codigoEntidad || '',
      fuente: entidad?.fuente || '',
      codigoFuente: entidad?.codigoFuente || '',
      organismo: entidad?.organismo || '',
      codigoOrganismo: entidad?.codigoOrganismo || '',
    },
    mode: 'onChange',
  })

  const guardarEditarEntidadesPeticion = async (datos: EntidadCRUDType) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const formData = new FormData()

      Object.entries(datos).forEach(([key, value]) => {
        if (key !== 'logo') {
          formData.append(key, value as string)
        }
      })
      if (datos.logo instanceof File) {
        formData.append('logo', datos.logo)
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/entidades${datos.id ? `/${datos.id}` : ''}`,
        method: !!datos.id ? 'patch' : 'post',
        body: formData,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar regional`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(guardarEditarEntidadesPeticion)}>
      <DialogContent>
        <Grid container>
          <Grid
            container
            spacing={2}
            padding={2}
            display={'flex'}
            justifyContent="center"
            alignItems="center"
          >
            <Grid item xs={12} sm={4} md={4}>
              <FormInputAvatar
                id={'logo2'}
                name="logo"
                control={control}
                label={'Logo de la Entidad'}
                sxStyles={{ width: '135px', height: '135px' }}
                tamanioMaximo={1}
                TiposPemitidos={[]}
              />
            </Grid>
            <Grid item xs={12} md={8} sm={8}>
              <FormInputText
                id={'nombre'}
                rows={3}
                multiline={true}
                control={control}
                name="nombre"
                size="medium"
                label="Nombre"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 255,
                    message: 'Máximo 255 caracteres.',
                  },
                  minLength: {
                    value: 3,
                    message: 'Mínimo 3 caracteres.',
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  validate: (value) => {
                    if (/\s/.test(value)) {
                      return 'La sigla no debe contener espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 20,
                    message: 'Máximo 20 caracteres.',
                  },
                  minLength: {
                    value: 2,
                    message: 'Mínimo 2 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'nit'}
                control={control}
                name="nit"
                label="NIT"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 50,
                    message: 'Máximo 50 caracteres.',
                  },
                  minLength: {
                    value: 8,
                    message: 'Mínimo 8 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'telefono'}
                control={control}
                name="telefono"
                label="Teléfono"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 250,
                    message: 'Máximo 250 caracteres.',
                  },
                  minLength: {
                    value: 7,
                    message: 'Mínimo 7 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'codigoEntidad'}
                control={control}
                name="codigoEntidad"
                label="Código Entidad"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 10,
                    message: 'Máximo 10 caracteres.',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo 1 caracter',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'fuente'}
                control={control}
                name="fuente"
                label="Fuente"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 50,
                    message: 'Máximo 50 caracteres.',
                  },
                  minLength: {
                    value: 3,
                    message: 'Mínimo 3 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'codigoFuente'}
                control={control}
                name="codigoFuente"
                label="Código Fuente"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 10,
                    message: 'Máximo 10 caracteres.',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo 1 caracter',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'organismo'}
                control={control}
                name="organismo"
                label="Organismo"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 50,
                    message: 'Máximo 50 caracteres.',
                  },
                  minLength: {
                    value: 3,
                    message: 'Mínimo 3 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputText
                id={'codigoOrganismo'}
                control={control}
                name="codigoOrganismo"
                label="Código Organismo"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 10,
                    message: 'Máximo 10 caracteres.',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo 1 caracter',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12}>
              <FormInputText
                id={'correoElectronico'}
                control={control}
                name="correoElectronico"
                label="Correo Electrónico"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 50,
                    message: 'Máximo 50 caracteres.',
                  },
                  minLength: {
                    value: 6,
                    message: 'Mínimo 6 caracteres.',
                  },
                  pattern: {
                    value:
                      /^(?=[^@\s]+@[^@\s]+\.[^@\s]+$)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/,
                    message:
                      'Ingrese un correo electrónico válido sin espacios en blanco.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12}>
              <FormInputText
                id={'direccion'}
                control={control}
                name="direccion"
                disabled={loadingModal}
                label="Dirección"
                multiline
                rows={3}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 255,
                    message: 'Máximo 255 caracteres.',
                  },
                  minLength: {
                    value: 5,
                    message: 'Mínimo 5 caracteres.',
                  },
                }}
              />
            </Grid>
            <Box height={'10px'} />
            <ProgresoLineal mostrar={loadingModal} />
            <Box height={'5px'} />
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
              lg: 'space-between',
              md: 'space-between',
              xs: 'space-evenly',
              sm: 'space-evenly',
            },
          }}
        >
          <Grid item>
            <Button
              variant={'text'}
              disabled={loadingModal}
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
              disabled={loadingModal}
              type={'submit'}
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
export default EntidadSetupForm
