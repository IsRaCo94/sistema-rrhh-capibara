import { useState } from 'react'
import { JustificacionType } from '../../types/justificacionCRUDType'
import { useAlerts, useSession } from '../../../../../common/hooks'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes, delay } from '../../../../../common/utils'
import { Constantes } from '../../../../../config'
import { imprimir } from '../../../../../common/utils/imprimir'
import {
  Box,
  Button,
  DialogContent,
  FormControlLabel,
  Grid,
  Switch,
} from '@mui/material'
import { FormInputText } from '../../../../../common/components/ui/form'
import ProgresoLineal from '../../../../../common/components/ui/ProgresoLineal'
import CustomDialogActions from '../../../../../common/components/ui/CustomDialogActions'
import { InfoTooltip } from '@/common/components/ui/InfoTooltip'

export interface ModalJustificacionType {
  justificacion?: JustificacionType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalJustificacion = ({
  justificacion,
  accionCorrecta,
  accionCancelar,
}: ModalJustificacionType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSwitchCheck(event.target.checked)
  }
  const [swithcChetck, setSwitchCheck] = useState<boolean>(false)
  const { handleSubmit, control, reset } = useForm<JustificacionType>({
    defaultValues: {
      id: justificacion?.id,
      sigla: justificacion?.sigla,
      nombre: justificacion?.nombre,
      descripcion: justificacion?.descripcion,
      esDescontableRefrigerio: justificacion?.esDescontableRefrigerio,
    },
  })
  const estadoActual = () => {
    if (justificacion) return justificacion?.esDescontableRefrigerio
    return false
  }
  const guardarActualizarJustificacion = async (data: JustificacionType) => {
    data.esDescontableRefrigerio = swithcChetck
    await guardarActualizarJustificacionesPeticion(data)
  }

  const guardarActualizarJustificacionesPeticion = async (
    Justificacion: JustificacionType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/justificacion/tipos-de-justificacion${
          Justificacion.id ? `/${Justificacion.id}` : ''
        }`,
        tipo: !!Justificacion.id ? 'patch' : 'post',
        body: {
          sigla: Justificacion.sigla,
          nombre: Justificacion.nombre,
          descripcion: Justificacion.descripcion,
          esDescontableRefrigerio: Justificacion.esDescontableRefrigerio,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar justificación`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      reset
      setLoadingModal(false)
    }
  }
  return (
    <form onSubmit={handleSubmit(guardarActualizarJustificacion)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla:"
                disabled={justificacion ? !justificacion?.esEditable : false}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre:"
                disabled={justificacion ? !justificacion?.esEditable : false}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'descripcion'}
                control={control}
                name="descripcion"
                label="Descripción:"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid
              item
              display={'flex'}
              alignItems={'end'}
              xs={12}
              sm={12}
              md={12}
            >
              <FormControlLabel
                control={
                  <Switch
                    onChange={handleChangeCheck}
                    name={'esDescontableRefrigerio'}
                    defaultChecked={estadoActual()}
                  />
                }
                label="Es descontable para refrigerio"
              />
              <InfoTooltip
                texto={
                  'El permiso asociado a esta justificación será sujeto a descuento en el pago del refrigerio'
                }
              />
            </Grid>
          </Grid>
          <Box height={'20px'} />
          <ProgresoLineal mostrar={loadingModal} />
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
