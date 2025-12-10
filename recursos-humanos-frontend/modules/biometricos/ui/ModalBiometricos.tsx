import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Box, Button, DialogContent, Grid } from '@mui/material'
import { CrearEditarBiometricoCRUDType } from '../types/biometricosCRUDTypes'
import { useAlerts, useSession } from '../../../common/hooks'
import {
  FormInputDropdown,
  FormInputText,
} from '../../../common/components/ui/form'
import { InterpreteMensajes, delay } from '../../../common/utils'
import {
  Constantes,
  ModelosBiometricosAgetic,
  ModelosBiometricosZkteco,
  TipoBiometrico,
} from '../../../config'
import ProgresoLineal from '../../../common/components/ui/ProgresoLineal'
import { imprimir } from '../../../common/utils/imprimir'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'

export interface ModalBiometricoType {
  biometrico?: CrearEditarBiometricoCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalBiometrico = ({
  biometrico,
  accionCorrecta,
  accionCancelar,
}: ModalBiometricoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const { handleSubmit, control, getValues, watch, setValue } =
    useForm<CrearEditarBiometricoCRUDType>({
      defaultValues: {
        id: biometrico?.id,
        nombre: biometrico?.nombre,
        usuario: biometrico?.usuario,
        estado: biometrico?.estado,
        ubicacion: biometrico?.ubicacion,
        modelo:
          biometrico?.modelo || Object.values(ModelosBiometricosAgetic)[0],
        url: biometrico?.url,
        puerto: biometrico?.puerto,
        tipo: biometrico?.tipo || TipoBiometrico.AGETIC,
      },
    })
  const guardarActualizarBiometrico = async (
    data: CrearEditarBiometricoCRUDType
  ) => {
    const datosAEnviar = {
      ...data,
      puerto: Number(data.puerto),
    }
    await guardarActualizarBiometricosPeticion(datosAEnviar)
  }

  const guardarActualizarBiometricosPeticion = async (
    biometrico: CrearEditarBiometricoCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos${
          biometrico.id ? `/${biometrico.id}` : ''
        }`,
        tipo: !!biometrico.id ? 'patch' : 'post',
        body: biometrico,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar biométrico`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const isValidIP = () => {
    const url = getValues('url')
    const expresionValidaIP =
      /^(https?:\/\/)(([\da-zA-Z0-9-]+)\.)+([a-zA-Z0-9-]{2,6})(\/[^/\s][\w.-]*)*\/?$/
    try {
      const regex = new RegExp(expresionValidaIP)
      if (!regex.test(url)) {
        return false
      }
      new URL(url)
      return true
    } catch {
      return false
    }
  }
  const isValidPort = () => {
    const puerto = getValues('puerto')
    const portRegex =
      /^([0-9]{1,4}|[1-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5])$/

    return portRegex.test(puerto.toString())
  }

  const tipoSeleccionado = useWatch({ control, name: 'tipo' })
  const modeloActual = useWatch({ control, name: 'modelo' })

  const obtenerModelosPorTipo = (tipo: string) => {
    switch (tipo) {
      case TipoBiometrico.AGETIC:
        return Object.values(ModelosBiometricosAgetic).map((value) => ({
          key: value as string,
          value: value as string,
          label: value as string,
        }))
      case TipoBiometrico.ZKTECO:
        return Object.values(ModelosBiometricosZkteco).map((value) => ({
          key: value as string,
          value: value as string,
          label: value as string,
        }))
      default:
        return []
    }
  }

  useEffect(() => {
    if (tipoSeleccionado) {
      const modelosDisponibles = obtenerModelosPorTipo(tipoSeleccionado)
      const modeloExiste = modelosDisponibles.some(
        (m) => m.value === modeloActual
      )

      if (!modeloExiste && modelosDisponibles.length > 0) {
        setValue('modelo', modelosDisponibles[0].value, {
          shouldValidate: true,
        })
      }
    }
  }, [tipoSeleccionado, modeloActual, setValue])

  const modelosOpcionSeleccionada = tipoSeleccionado
    ? obtenerModelosPorTipo(tipoSeleccionado)
    : []

  return (
    <form onSubmit={handleSubmit(guardarActualizarBiometrico)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) =>
                    /^\d+$|^-?\d*\.?\d+$/.test(value)
                      ? 'No se permiten solo números'
                      : true,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDropdown
                id={'tipo'}
                control={control}
                name="tipo"
                label="Tipo"
                disabled={loadingModal}
                options={Object.entries(TipoBiometrico).map(([key, value]) => ({
                  key: key,
                  value: value,
                  label: value,
                }))}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDropdown
                id={'modelo'}
                control={control}
                name="modelo"
                label="Modelo"
                disabled={loadingModal}
                options={modelosOpcionSeleccionada}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'url'}
                control={control}
                name="url"
                placeholder="http://0.0.0.0"
                label="Dirección IP"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: () => {
                    if (!isValidIP()) {
                      return 'Debe ingresar una IP válida.'
                    }
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'puerto'}
                control={control}
                name="puerto"
                placeholder="0000"
                label="Número de Puerto"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: () => {
                    if (!isValidPort()) {
                      return 'Debe ingresar un Puerto válido.'
                    }
                  },
                }}
              />
            </Grid>
          </Grid>
          {watch('tipo') === TipoBiometrico.AGETIC ? (
            <>
              <Box height={'15px'} />
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid item xs={12} sm={12} md={12}>
                  <FormInputText
                    id={'usuario'}
                    control={control}
                    name="usuario"
                    label="Usuario"
                    disabled={loadingModal}
                    rules={{
                      required: 'Este campo es requerido',
                      validate: (value) =>
                        /^\d+$|^-?\d*\.?\d+$/.test(value)
                          ? 'No se permiten solo números'
                          : true,
                    }}
                  />
                </Grid>
              </Grid>
            </>
          ) : (
            <></>
          )}
          {!biometrico?.id && (
            <>
              <Box height={'15px'} />
              <Grid
                container
                direction="column"
                spacing={{ xs: 2, sm: 1, md: 2 }}
              >
                <Grid item xs={12} sm={12} md={12}>
                  <FormInputText
                    id={'contrasenia'}
                    control={control}
                    name="contrasenia"
                    label="Contraseña"
                    disabled={loadingModal}
                    rules={{
                      required: 'Este campo es requerido',
                    }}
                    type={'password'}
                  />
                </Grid>
              </Grid>
              <Box height={'15px'} />
            </>
          )}
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'ubicacion'}
                control={control}
                name="ubicacion"
                label="Ubicación del biometrico"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) =>
                    /^\d+$|^-?\d*\.?\d+$/.test(value)
                      ? 'No se permiten solo números'
                      : true,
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
