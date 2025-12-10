import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'

import { Box, Button, DialogContent, Grid } from '@mui/material'
import { FormInputText } from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearEditarOrganigramaCRUDType,
  OrganigramaCRUDType,
  OrganigramaType,
} from '../types/organigramasCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'

export interface ModalOrganigramaType {
  organigrama?: OrganigramaCRUDType
  organigramas: OrganigramaCRUDType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalOrganigrama = ({
  organigrama,
  accionCorrecta,
  accionCancelar,
}: ModalOrganigramaType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, control } = useForm<CrearEditarOrganigramaCRUDType>({
    defaultValues: {
      id: organigrama?.id,
      gestion: organigrama?.gestion,
    },
  })

  const guardarActualizarOrganigrama = async (
    data: CrearEditarOrganigramaCRUDType
  ) => {
    await guardarActualizarOrganigramasPeticion(data)
  }

  const guardarActualizarOrganigramasPeticion = async (
    organigrama: CrearEditarOrganigramaCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const body: Partial<OrganigramaType> = {
        gestion: Number(organigrama.gestion),
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/organigramas${
          organigrama.id ? `/${organigrama.id}` : ''
        }`,
        tipo: !!organigrama.id ? 'patch' : 'post',
        body,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar organigrama`, e)

      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(guardarActualizarOrganigrama)}>
      <DialogContent>
        <Grid container direction={'row'} justifyContent="space-evenly">
          <Grid
            container
            direction={'row'}
            justifyContent="space-evenly"
            spacing={{ xs: 2, sm: 1, md: 2 }}
          >
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'gestion'}
                control={control}
                name="gestion"
                label="Gestión"
                type="number"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  valueAsNumber: true,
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
          Guardar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
