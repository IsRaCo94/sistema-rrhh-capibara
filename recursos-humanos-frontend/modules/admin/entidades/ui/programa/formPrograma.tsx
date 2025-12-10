import { Button, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import {
  CrearEditarParametroCRUDType,
  ParametroCRUDType,
} from '../../../parametros/types/parametrosCRUDTypes'
import { FormInputText } from '../../../../../common/components/ui/form'
import { useAlerts, useSession } from '../../../../../common/hooks'
import { imprimir } from '../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../common/utils'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
} from '../../../../../config'

interface FormProgramaType {
  programa?: ParametroCRUDType
  accionCancelar: () => void
  accionGuardar: () => void
}

export const FormPrograma = ({
  programa,
  accionCancelar,
  accionGuardar,
}: FormProgramaType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const { control, handleSubmit } = useForm<CrearEditarParametroCRUDType>({
    defaultValues: {
      codigo: programa?.codigo,
      nombre: programa?.nombre,
      grupo: programa?.grupo,
      descripcion: programa?.descripcion,
    },
  })

  const guardarActualizarPrograma = async (
    data: CrearEditarParametroCRUDType
  ) => {
    if (!programa) {
      data.codigo = `${data.nombre}-NROP`
      data.grupo = `${GrupoParametricasFichaPersonal.NRO_PROGRAMA}`
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros${
          programa?.id ? `/${programa.id}` : ``
        }`,
        tipo: programa?.id ? 'PATCH' : 'POST',
        body: data,
      })
      Alerta({
        mensaje: `Registro guardado exitosamente`,
        variant: 'success',
      })
      accionGuardar()
    } catch (error) {
      imprimir(
        `Error al guardar o actualizar datos de estudios academicos`,
        error
      )
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }
  return (
    <>
      <form
        onSubmit={handleSubmit(guardarActualizarPrograma)}
        style={{ width: '100%' }}
      >
        <Grid item xs={12} md={12} container>
          <Grid item xs={12} md={4} p={1}>
            <FormInputText
              id="Programa"
              control={control}
              label="Nro Programa"
              name="nombre"
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (value) => {
                  const regex = /^[0-9]+$/
                  if (!regex.test(value) || value === 0) {
                    return 'El valor debe contener solo números mayores que 0.'
                  }
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={8} p={1}>
            <FormInputText
              id="descripcion "
              control={control}
              label="Descripción"
              name="descripcion"
              rules={{ required: 'Este campo es obligatorio.' }}
            />
          </Grid>
          <Grid
            item
            xs={12}
            md={12}
            container
            justifyContent="space-between"
            alignItems="center"
            p={1}
          >
            <Button
              variant="text"
              sx={{ boxShadow: 2 }}
              onClick={accionCancelar}
            >
              Cancelar
            </Button>
            <Button variant="contained" sx={{ boxShadow: 2 }} type="submit">
              Guardar
            </Button>
          </Grid>
        </Grid>
      </form>
    </>
  )
}
