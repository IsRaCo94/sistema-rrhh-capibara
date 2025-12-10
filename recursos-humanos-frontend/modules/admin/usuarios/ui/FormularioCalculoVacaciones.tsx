import { useState } from 'react'

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { useForm } from 'react-hook-form'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes } from '../../../../config'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import {
  FormInputDate,
  FormInputText,
} from '../../../../common/components/ui/form'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { Dayjs } from 'dayjs'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { PersonaCRUDType } from '../types/usuariosCRUDTypes'
import { LoadingButton } from '@mui/lab'
import { EstadoRespuesta } from '../types/saldoVacaciones'

export interface ModalFormularioCalcularProps {
  idUsuario: string
  persona: PersonaCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}
export interface ModalCalculoManualType {
  fecha: Dayjs
  idsUsuario: string
  nombreCompleto: string
}

export const FormularioGenerarCalculoAutomatico = ({
  idUsuario,
  persona,
  accionCorrecta,
  accionCancelar,
}: ModalFormularioCalcularProps) => {
  const nombreCompleto = LibreriaCadena.concatenarElementos(
    [persona.nombres, persona.primerApellido, persona.segundoApellido],
    true
  )

  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState<boolean>(false)
  const { Alerta } = useAlerts()

  const { handleSubmit, control } = useForm<ModalCalculoManualType>({
    defaultValues: {
      fecha: LibreriaFechas.obtenerFechaActual(),
      idsUsuario: idUsuario,
      nombreCompleto: nombreCompleto,
    },
  })

  const calculoManualVacacionesSubmit = async (
    data: ModalCalculoManualType
  ) => {
    setLoading(true)
    await delay(1800)
    try {
      const paramsRequest = {
        fecha: LibreriaFechas.convertirFecha(data.fecha),
        idUsuario: data.idsUsuario,
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/vacaciones`,
        params: paramsRequest,
      })

      const { estado, mensaje } = respuesta.datos

      Alerta({
        mensaje,
        variant:
          estado === EstadoRespuesta.EXITO
            ? 'success'
            : estado === EstadoRespuesta.ERROR
            ? 'error'
            : 'warning',
      })
      setLoading(false)
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al ejecutar cálculo manual de vacaciones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(calculoManualVacacionesSubmit)}>
      <DialogContent>
        <Grid container direction="row" alignItems="center">
          <Grid item xs={12}>
            <Alert severity="info">
              <Typography variant="subtitle2">
                Seleccione la fecha cuando el usuario cumplió una gestión mas
                dentro de la entidad. Para que con esta fecha se pueda generar
                las vacaciones que le corresponden en la gestión correspondiente
              </Typography>
            </Alert>
          </Grid>
          <Grid item xs={12} sx={{ my: 1 }}>
            <Alert severity="info">
              <Typography variant="subtitle2">
                Para el cálculo manual de vacaciones de un ingreso en fecha
                29/02 correspondiente a un año bisiesto, se deberá seleccionar
                la fecha 28/02 de la gestión actual.
              </Typography>
            </Alert>
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <Grid
          container
          direction="row"
          spacing={1.5}
          alignItems="center"
          py={1}
        >
          <Grid item xs={12}>
            <FormInputDate
              id={'fecha'}
              control={control}
              name={`fecha`}
              label="Fecha"
              maxDate={LibreriaFechas.obtenerFechaActual()}
              rules={{
                onChange: (value) => {
                  if (
                    !LibreriaFechas.convertirADayJs(
                      value.target.value
                    ).isValid()
                  )
                    return
                },
                required: 'Este campo es requerido',
              }}
              disabled={loading}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <FormInputText
              id={'nombreCompleto'}
              control={control}
              name="nombreCompleto"
              label="Funcionario"
              disabled={true}
              type="text"
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <ProgresoLineal mostrar={loading} />
        <Box height={'5px'} />
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'text'}
          disabled={loading}
          onClick={() => {
            accionCancelar()
          }}
          sx={{ boxShadow: 2 }}
        >
          Cancelar
        </Button>
        <LoadingButton
          variant="contained"
          type="submit"
          loading={loading}
          loadingIndicator={'Calculando...'}
          startIcon={
            loading ? <CircularProgress size={18} color="inherit" /> : null
          }
          sx={{ boxShadow: 2 }}
        >
          Calcular vacaciones
        </LoadingButton>
      </CustomDialogActions>
    </form>
  )
}
