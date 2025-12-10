import { AlertDialog } from '../../../../common/components/ui'
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Typography,
  TextField,
} from '@mui/material'
import { PermisoCRUDType } from '../types/permisosCRUDTypes'
import { useForm } from 'react-hook-form'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes, EstadoPermisos } from '../../../../config'
import { InterpreteMensajes } from '../../../../common/utils'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { useState, memo } from 'react'
import { TransitionZoom } from '../../../../common/components/ui/Animations'
import { useAlerts, useSession } from '../../../../common/hooks'
export interface DetallePermisoType {
  isOpen: boolean
  iscumple: boolean
  permiso: PermisoCRUDType
  cerrarConfirmacion: () => void
  accionCorrecta: () => Promise<void>
}

function AprobarCumple({
  isOpen,
  iscumple,
  permiso,
  cerrarConfirmacion,
  accionCorrecta,
}: DetallePermisoType) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm()
  const [observacion, setObservacion] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const abrirObservacion = () => {
    setObservacion(true)
  }
  const cerrarObservacion = () => {
    setObservacion(false)
    cerrarConfirmacion()
  }

  const GuardarObsevacionPermiso = handleSubmit(async (data) => {
    try {
      setLoading(true)
      permiso.observacion = data.observacion
      permiso.estado = EstadoPermisos.NO_CUMPLE
      permiso.cumple = false
      const permisoId = permiso.id
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cumple/${permisoId}`,
        tipo: 'patch',
        body: permiso,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      reset()
      await accionCorrecta()
      cerrarConfirmacion()
    } catch (error) {
      imprimir(
        `Error al cambiar estado NO_CUMPLE en la solicitud de salida.`,
        error
      )
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
    setLoading(false)
  })

  const CumpleAprobacion = async () => {
    try {
      setLoading(true)
      permiso.cumple = true
      const permisoId = permiso.id
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cumple/${permisoId}`,
        tipo: 'patch',
        body: permiso,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      reset()
      accionCorrecta()
      cerrarConfirmacion()
    } catch (error) {
      setLoading(false)
      imprimir(
        `Error al cambiar estado CUMPLE en la solicitud de salida.`,
        error
      )
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
    setLoading(false)
  }

  // eslint-disable-next-line react/display-name
  const ObservarPermiso = memo(() => {
    return (
      <>
        <Dialog
          open={observacion}
          onClose={cerrarObservacion}
          fullWidth
          maxWidth="sm"
          TransitionComponent={TransitionZoom}
        >
          <DialogTitle>
            <Typography variant="subtitle1" fontWeight={600}>
              Rechazar de la solicitud de salida
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Grid style={{ display: 'grid' }}>
              <TextField
                id="observacion"
                label="Descripción del motivo"
                multiline
                rows={3}
                autoFocus
                style={{ outline: 'none' }}
                {...register('observacion', {
                  required: true,
                  pattern: /^(?!\s*$).+/,
                })}
              />
              {errors.observacion && (
                <Typography variant="caption" sx={{ color: 'red' }}>
                  La observación no puede estar vacía.
                </Typography>
              )}
            </Grid>
          </DialogContent>
          <CustomDialogActions>
            <Button variant={'outlined'} onClick={cerrarObservacion}>
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              disabled={loading}
              onClick={GuardarObsevacionPermiso}
            >
              Enviar
            </Button>
          </CustomDialogActions>
        </Dialog>
      </>
    )
  })

  // eslint-disable-next-line react/display-name
  const AlertaConfirmacion = memo(() => {
    return (
      <AlertDialog
        isOpen={isOpen}
        titulo={'Confirmar acción'}
        texto={
          iscumple
            ? `¿Está seguro de consolidar la solicitud de salida como Cumple?`
            : `¿Está seguro de consolidar la solicitud de salida como No Cumple? Deberá realizar la observación.`
        }
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            onClick={cerrarConfirmacion}
            sx={{ boxShadow: 2 }}
          >
            No
          </Button>
          {iscumple ? (
            <>
              <Button
                variant={'contained'}
                disabled={loading}
                onClick={CumpleAprobacion}
                sx={{ boxShadow: 2 }}
              >
                Sí, cumple
              </Button>
            </>
          ) : (
            <Button variant={'contained'} onClick={abrirObservacion}>
              Sí, observar
            </Button>
          )}
        </Grid>
      </AlertDialog>
    )
  })
  return <>{observacion ? <ObservarPermiso /> : <AlertaConfirmacion />}</>
}

export default AprobarCumple
