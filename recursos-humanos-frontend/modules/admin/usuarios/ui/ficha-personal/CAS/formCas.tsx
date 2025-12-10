import { Alert, Box, Button, Grid, Typography } from '@mui/material'
import {
  AdjuntoType,
  CrearEditarCAS,
  eventoFlujo,
} from '../../../types/ficha-personal/fichaPersonalType'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputText,
} from '../../../../../../common/components/ui/form'
import { Constantes, EstadosCas } from '../../../../../../config'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { useEffect, useState } from 'react'
import { CardPreviewDoc } from '../CarPreviewDoc'
import FormInputFileVerificacion from '../../../../../../common/components/ui/form/FormInputFileVerificacion'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import { ParametroArchivoType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'

interface FormCasType {
  idFichaPersonal: string
  cas?: CrearEditarCAS
  titulo: string
  accionCancelar: () => void
  accionGuardar: () => void
}

export const FormCas = ({
  idFichaPersonal,
  cas,
  titulo,
  accionCancelar,
  accionGuardar,
}: FormCasType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [tieneDocumento, setTieneDocumento] = useState<AdjuntoType[] | null>(
    cas && cas.documento && cas.documento[0] ? [cas.documento[0]] : null
  )
  const quitarArchivo = () => {
    if (cas && cas.documento) {
      setValue('adjuntoEliminado', cas.documento[0])
      setTieneDocumento(null)
    }
  }
  const { control, handleSubmit, setValue } = useForm<CrearEditarCAS>({
    defaultValues: {
      id: cas?.id,
      numero_cas: cas?.numero_cas,
      anios: cas?.anios ? cas?.anios : 0,
      meses: cas?.meses ? cas?.meses : 0,
      dias: cas?.dias ? cas?.dias : 0,
      fechaEmision: cas?.fechaEmision,
      estado: cas?.estado,
      documento: cas?.documento,
      adjunto: undefined,
      adjuntoEliminado: undefined,
    },
  })

  function obtenerObjetoConIdMasAlto(
    arr: {
      id: string
      eventoFlujo: eventoFlujo[]
    }[]
  ) {
    let idMasAlto = -Infinity
    let objetoConIdMasAlto = null

    for (let i = 0; i < arr.length; i++) {
      const idNumerico = parseInt(arr[i].id, 10) // Convertir el ID a número
      if (idNumerico > idMasAlto) {
        idMasAlto = idNumerico
        objetoConIdMasAlto = arr[i]
      }
    }

    return objetoConIdMasAlto
  }

  const cancelar = () => {
    accionCancelar()
  }

  const enviarCas = async (data: CrearEditarCAS) => {
    data.estado = EstadosCas.ENVIADO
    await guardarActualizarCas(data)
  }

  const guardarActualizarCas = async (data: CrearEditarCAS) => {
    if ((!data.adjunto && !cas) || (data.adjuntoEliminado && !data.adjunto)) {
      Alerta({
        mensaje: 'El documento adjunto no está firmado digitalmente por usted.',
        variant: 'error',
      })
      return
    }

    const form = new FormData()
    if (data.adjunto && data.adjunto.length > 0) {
      form.append('numero_cas', `${data.numero_cas}`)
      form.append('anios', `${data.anios}`)
      form.append('meses', `${data.meses}`)
      form.append('dias', `${data.dias}`)
      form.append('fechaEmision', `${data.fechaEmision}`)
      if (data.estado) {
        form.append('estado', `${data.estado}`)
      }
      form.append('adjunto', data.adjunto[0])
      if (cas && data.adjuntoEliminado) {
        form.append('adjuntoEliminado', data.adjuntoEliminado.nombre)
      }
    }
    if (!data.adjuntoEliminado && cas && !data.adjunto) {
      data.documento = undefined
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/cas${
          cas?.id ? `/${cas.id}` : `/ficha-personal/${idFichaPersonal}`
        }`,
        tipo: cas?.id ? 'PATCH' : 'POST',
        body: data.adjunto ? form : data,
      })
      Alerta({
        mensaje: 'Registro guardado exitosamente',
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

  const verificacionPeticion = async (files: FileList) => {
    if (!files) {
      return {
        firma: false,
        firmadores: [],
      }
    }
    try {
      const formVericacion = new FormData()
      formVericacion.append('adjunto', files[0])
      const response = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar-firma`,
        tipo: 'POST',
        body: formVericacion,
      })
      if (response.datos.firma) {
        Alerta({
          mensaje: 'El documento se adjunto exitosamente.',
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje:
            'El documento adjunto no está firmado digitalmente por usted.',
          variant: 'error',
        })
      }
      return {
        firma: response.datos.firma,
        firmadores: response.datos.firmadores,
      }
    } catch (error: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      error.mensaje =
        traducirMensajes[error.mensaje as keyof typeof traducirMensajes] ||
        error.mensaje
      imprimir(`Error al verificar firma de documento`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      return {
        firma: false,
        firmadores: [],
      }
    }
  }

  useEffect(() => {
    obtenerCantidadTamanoArchivo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const obtenerCantidadTamanoArchivo = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
      })
      setConfiguracionArchivo(respuesta)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  return (
    <>
      <form>
        <Grid item xs={12} sx={{ pb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {titulo}
          </Typography>
        </Grid>
        {cas && cas.flujo.length > 0 && cas.estado === EstadosCas.OBSERVADO && (
          <Grid item xs={12} sx={{ mb: 2 }}>
            <Alert
              severity={
                cas.estado === EstadosCas.OBSERVADO ? 'warning' : 'info'
              }
            >
              <Box display={'flex'}>
                <Typography sx={{ mr: 2, fontWeight: 600 }}>
                  {cas ? `${cas.estado} ` : 'sin datos'}
                </Typography>
                {cas && cas.estado === EstadosCas.OBSERVADO && (
                  <Typography>
                    {obtenerObjetoConIdMasAlto(cas?.flujo)?.eventoFlujo[0]
                      .observacion
                      ? obtenerObjetoConIdMasAlto(cas?.flujo)?.eventoFlujo[0]
                          .observacion
                      : '-'}
                  </Typography>
                )}
              </Box>
            </Alert>
          </Grid>
        )}
        <Grid container spacing={2} justifyContent="center" alignItems="center">
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id="numeroCas"
              control={control}
              label="Código o número de CAS"
              placeholder="00000/0000"
              name="numero_cas"
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  const regex = /^[a-zA-Z0-9/-]+$/
                  if (!regex.test(value)) {
                    return 'Este campo contiene caracteres no permitidos.'
                  }
                },
                minLength: {
                  value: 8,
                  message: 'Mínimo 8 caracteres.',
                },
                maxLength: {
                  value: 12,
                  message: 'Máximo 12 caracteres.',
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDate
              id="fechaEmision"
              control={control}
              label="Fecha de emisión"
              name="fechaEmision"
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (val?: string) => {
                  if (val) {
                    if (!LibreriaFechas.validarFecha(val)) {
                      return 'fecha no valida'
                    }
                    if (
                      LibreriaFechas.fechaAntesDe(
                        val,
                        String(LibreriaFechas.reducirAniosAlaFechaActual(99))
                      )
                    ) {
                      return 'No se permite fechas anterior a 99 años de la fecha actual.'
                    }
                    if (
                      LibreriaFechas.fechaAntesIgualDe(
                        String(LibreriaFechas.obtenerFechaActual()),
                        val
                      )
                    )
                      return 'No se puede ingresar fechas futuras.'
                  }
                },
              }}
              maxDate={LibreriaFechas.obtenerFechaActual()}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id="AnosSevicio"
              control={control}
              label="Años de servicio"
              name="anios"
              rules={{
                validate: (value) => {
                  const regex = /^[0-9]+$/
                  if (!regex.test(value)) {
                    return 'Este campo debe contener solo números.'
                  }
                  if (value > 99) {
                    return 'No puede ingresar más de 99 años'
                  }
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id="mesesServicio "
              control={control}
              label="Meses de servicio "
              name="meses"
              rules={{
                validate: (value) => {
                  const regex = /^[0-9]+$/
                  if (!regex.test(value)) {
                    return 'Este campo debe contener solo números.'
                  }
                  if (value > 12) {
                    return 'No puede ingresar más de 12 meses'
                  }
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={4}>
            <FormInputText
              id="diasServicio"
              control={control}
              label="Días de servicio"
              name="dias"
              rules={{
                validate: (value) => {
                  const regex = /^[0-9]+$/
                  if (!regex.test(value)) {
                    return 'Este campo debe contener solo números.'
                  }
                  if (value > 31) {
                    return 'No puede ingresar más de 31 días'
                  }
                },
              }}
            />
          </Grid>
          <Grid item xs={12}>
            {tieneDocumento ? (
              <CardPreviewDoc
                quitarArchivo={quitarArchivo}
                documento={tieneDocumento[0]}
              />
            ) : (
              <FormInputFileVerificacion
                id="documento"
                control={control}
                label=""
                name="adjunto"
                tiposPermitidos={['pdf']}
                funcVerificacion={verificacionPeticion}
                tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
              />
            )}
          </Grid>
          <Grid
            item
            xs={12}
            container
            justifyContent="space-between"
            alignItems="center"
            sx={{ mt: 1 }}
          >
            <Button variant="outlined" onClick={cancelar}>
              Cancelar
            </Button>
            <Grid
              item
              xs={12}
              sm={12}
              md={6}
              display={'flex'}
              justifyContent={'flex-end'}
              gap={{ xs: 1 }}
            >
              {((cas && cas.estado === EstadosCas.REGISTRADO) || !cas) && (
                <Button
                  variant="contained"
                  type="submit"
                  color="secondary"
                  onClick={handleSubmit(guardarActualizarCas)}
                >
                  Guardar
                </Button>
              )}
              <Button
                variant="contained"
                type="submit"
                onClick={handleSubmit(enviarCas)}
                sx={{ mr: 2 }}
              >
                Enviar
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </form>
    </>
  )
}
