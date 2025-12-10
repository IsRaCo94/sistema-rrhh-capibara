import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'
import { CrearEditarCAS } from '../../../types/ficha-personal/fichaPersonalType'
import { useContext, useEffect, useState } from 'react'
import {
  AlertDialog,
  CustomDialog,
} from '../../../../../../common/components/ui'
import { CardPreviewDoc } from '../CarPreviewDoc'
import { FormInputText } from '../../../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { Constantes, EstadosCas } from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { DataContext } from '@/context/ui/NotificacionProvider'

interface VerCasProps {
  Cas: CrearEditarCAS | null
  accionCerrar: () => void
  accionCorrecta: () => void
}

interface datosCas {
  Cas: CrearEditarCAS
}
export const VerCas = ({ Cas, accionCerrar, accionCorrecta }: VerCasProps) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [verConfimacionAprobacion, setVerConfirmacionAprobacion] =
    useState<boolean>(false)
  const [verConfimacionObservacion, setVerConfirmacionObservacion] =
    useState<boolean>(false)
  const [verCas, setVerCas] = useState<boolean>(false)
  const procesarCas = () => {
    setVerCas(true)
  }

  const verAlertAprobacion = () => {
    setVerConfirmacionAprobacion(true)
    setVerCas(false)
  }
  const cancelarAprobacion = () => {
    setVerConfirmacionAprobacion(false)
    setVerCas(true)
  }
  const cerrarVerCas = () => {
    setVerConfirmacionObservacion(false)
    setVerConfirmacionAprobacion(false)
    setVerCas(false)
    accionCerrar()
  }
  const verObservacion = () => {
    setVerConfirmacionObservacion(true)
    setVerCas(false)
  }
  const cancelObservacion = () => {
    setVerConfirmacionObservacion(false)
    setVerCas(true)
  }
  const DatosCas = ({ Cas }: datosCas) => {
    return (
      <Grid container direction={'row'} spacing={1} sx={{ p: 2 }}>
        <Grid item xs={6}>
          <Typography variant="subtitle2">
            <span style={{ fontWeight: '600' }}>Codigo/Nro de Cas: </span>
            {Cas.numero_cas}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2">
            <span style={{ fontWeight: '600' }}>Años de Servicio: </span>
            {Cas.anios}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2">
            <span style={{ fontWeight: '600' }}>Meses de Servicio: </span>
            {Cas.meses}
          </Typography>
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2">
            <span style={{ fontWeight: '600' }}>Días de Servicio: </span>
            {Cas.dias}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          {Cas.documento && Cas.documento[0] && (
            <>
              <Typography variant="subtitle2" fontWeight={600}>
                Documento:
              </Typography>
              <CardPreviewDoc documento={Cas.documento[0]} SoloVer={true} />
            </>
          )}{' '}
        </Grid>
        <Grid
          item
          container
          xs={12}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2 }}
        >
          <Button variant="outlined" onClick={cerrarVerCas}>
            Cancelar
          </Button>
          <Box>
            <Button variant="outlined" sx={{ mr: 2 }} onClick={verObservacion}>
              Observar
            </Button>
            <Button variant="contained" onClick={verAlertAprobacion}>
              Aprobar
            </Button>
          </Box>
        </Grid>
      </Grid>
    )
  }
  const { actualizarCas } = useContext(DataContext)
  const procesaEstadoFlujo = async (
    estado: EstadosCas,
    cas: CrearEditarCAS,
    observacion?: string
  ) => {
    if (!cas.id) {
      return
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/flujo/${cas.id}`,
        tipo: 'PATCH',
        body: {
          estado: estado,
          observacion: observacion ? observacion : undefined,
        },
      })

      Alerta({ mensaje: 'El CAS ha sido aprobado.', variant: 'success' })
      await accionCorrecta()
      cerrarVerCas()
      actualizarCas()
    } catch (error) {
      imprimir(`Error al procesar flujo cas`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }
  const confirmarAprobacionPeticion = async () => {
    if (Cas) {
      await procesaEstadoFlujo(EstadosCas.APROBADO, Cas)
    }
  }
  const Observar = () => {
    const { control, handleSubmit } = useForm<{
      observacion: string
    }>({
      defaultValues: {
        observacion: undefined,
      },
    })
    const observarCasPeticition = async (data: { observacion: string }) => {
      if (Cas) {
        await procesaEstadoFlujo(EstadosCas.OBSERVADO, Cas, data.observacion)
      }
    }
    return (
      <DialogContent>
        <form onSubmit={handleSubmit(observarCasPeticition)}>
          <Grid container>
            <Grid item xs={12}>
              <FormInputText
                name="observacion"
                control={control}
                id="observacionId"
                label="Describa la Observación:"
                multiline
                rows={3}
              />
            </Grid>
            <Grid
              item
              container
              xs={12}
              justifyContent="space-between"
              alignItems="center"
              sx={{ mt: 2 }}
            >
              <Button onClick={cancelObservacion} variant="outlined">
                Cancelar
              </Button>

              <Button variant="contained" type="submit">
                Observar
              </Button>
            </Grid>
          </Grid>
        </form>
      </DialogContent>
    )
  }
  useEffect(() => {
    if (Cas) {
      procesarCas()
    }
  }, [Cas])
  return (
    <Grid>
      <AlertDialog
        isOpen={verConfimacionAprobacion}
        titulo="Confirmar acción"
        texto={`¿Está seguro de aprobar el CAS?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button onClick={cancelarAprobacion} variant="outlined">
            No
          </Button>
          <Button variant="contained" onClick={confirmarAprobacionPeticion}>
            Sí, aprobar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={verConfimacionObservacion}
        handleClose={cancelObservacion}
        title={'Detalle Certificado Años de Servicio - Cas'}
        maxWidth="md"
        disableBackdropClick
        disableEscapeKeyDown
      >
        {Cas && <Observar />}
      </CustomDialog>
      <CustomDialog
        isOpen={verCas}
        handleClose={cerrarVerCas}
        title={'Detalle Certificado Años de Servicio - Cas'}
        maxWidth="md"
        disableBackdropClick
        disableEscapeKeyDown
      >
        {Cas && (
          <DialogContent>
            <DatosCas Cas={Cas} />
          </DialogContent>
        )}
      </CustomDialog>
    </Grid>
  )
}
