import { Button, Grid, Typography } from '@mui/material'
import {
  AdjuntoType,
  CrearEditarExperienciaLaboral,
} from '../../../types/ficha-personal/fichaPersonalType'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '../../../../../../common/components/ui/form'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
} from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import { CardPreviewDoc } from '../CarPreviewDoc'
import { useEffect, useState } from 'react'
import FormInputFileVerificacion from '../../../../../../common/components/ui/form/FormInputFileVerificacion'
import { FormInputAutocomplete } from '../../../../../../common/components/ui/form/FormInputAutocomplete'
import {
  ParametroArchivoType,
  ParametroCRUDType,
} from '../../../../parametros/types/parametrosCRUDTypes'

interface FormCasType {
  idFichaPersonal: string
  experienciaLaboral?: CrearEditarExperienciaLaboral
  titulo: string
  accionCancelar: () => void
  accionGuardar: () => void
}
export const FormExperienciaLaboral = ({
  idFichaPersonal,
  experienciaLaboral,
  titulo,
  accionCancelar,
  accionGuardar,
}: FormCasType) => {
  const [paises, setPaises] = useState<ParametroCRUDType[]>([])
  const [loadind, setLoading] = useState<boolean>(false)
  const [paisSearch, SetPaisSearch] = useState<string | null>(
    experienciaLaboral ? null : 'Bolivia'
  )
  const [tieneDocumento, setTieneDocumento] = useState<AdjuntoType[] | null>(
    experienciaLaboral &&
      experienciaLaboral.documento &&
      experienciaLaboral.documento[0]
      ? [experienciaLaboral.documento[0]]
      : null
  )
  const quitarArchivo = () => {
    if (experienciaLaboral && experienciaLaboral.documento) {
      setValue('adjuntoEliminado', experienciaLaboral.documento[0])
      setTieneDocumento(null)
    }
  }
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [tiposEntidad, setTiposEntidad] = useState<ParametroCRUDType[]>([])

  const { control, handleSubmit, watch, setValue } =
    useForm<CrearEditarExperienciaLaboral>({
      defaultValues: {
        id: experienciaLaboral?.id,
        entidad: experienciaLaboral?.entidad,
        cargo: experienciaLaboral?.cargo,
        pais: experienciaLaboral?.pais,
        fechaInicio: experienciaLaboral?.fechaInicio,
        fechaFin: experienciaLaboral?.fechaFin,
        tipoEntidad: experienciaLaboral?.tipoEntidad,
        documento: experienciaLaboral?.documento,
        adjunto: undefined,
        adjuntoEliminado: undefined,
      },
    })
  const guardarActualizarExperienciaLaboral = async (
    data: CrearEditarExperienciaLaboral
  ) => {
    if (data.pais && typeof data.pais !== 'string') {
      data.pais = data.pais.value
    }
    if (
      (!data.adjunto && !experienciaLaboral) ||
      (data.adjuntoEliminado && !data.adjunto)
    ) {
      Alerta({
        mensaje: 'Debe adicionar un documento adjunto.',
        variant: 'error',
      })
      return
    }
    const form = new FormData()
    if (data.adjunto && data.adjunto.length > 0) {
      form.append('entidad', `${data.entidad}`)
      form.append('cargo', `${data.cargo}`)
      form.append('pais', `${data.pais}`)
      form.append('fechaInicio', `${data.fechaInicio}`)
      form.append('fechaFin', `${data.fechaFin}`)
      form.append('tipoEntidad', `${data.tipoEntidad}`)
      if (experienciaLaboral && data.adjuntoEliminado) {
        form.append('adjuntoEliminado', data.adjuntoEliminado.nombre)
      }
      form.append('adjunto', data.adjunto[0])
    }
    if (!data.adjuntoEliminado && experienciaLaboral && !data.adjunto) {
      data.documento = undefined
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/experiencia-labroral${
          experienciaLaboral?.id
            ? `/${experienciaLaboral.id}`
            : `/ficha-personal/${idFichaPersonal}`
        }`,
        tipo: experienciaLaboral?.id ? 'PATCH' : 'POST',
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
          mensaje: 'El documento se adjunto exitosamente',
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje: 'El documento adjunto está firmado digitalmente por usted.',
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

  const cancelar = () => {
    accionCancelar()
  }

  const obtenerPaisessPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.PAIS}/${paisSearch}/listadoNombre`,
      })
      setPaises(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener paises`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  const obtenerTiposEntidadPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.TIPO_ENTIDAD}/listado`,
      })
      setTiposEntidad(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener Tipos entidad`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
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

  useEffect(() => {
    if (paisSearch) {
      obtenerPaisessPeticion()
        .then(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paisSearch])

  useEffect(() => {
    obtenerCantidadTamanoArchivo()
    obtenerTiposEntidadPeticion()
      .then(() => {})
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <form onSubmit={handleSubmit(guardarActualizarExperienciaLaboral)}>
        <Grid item xs={12} sx={{ pb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {titulo}
          </Typography>
        </Grid>
        <Grid container spacing={2} justifyContent="center" alignItems="center">
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id="entidad"
              control={control}
              label="Nombre de entidad o empresa"
              name="entidad"
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (value) => {
                  const regex = /^[a-zA-Z0-9\p{L}\p{M}\-/+ ]+$/u
                  if (!regex.test(value)) {
                    return 'Este campo contiene caracteres no permitidos.'
                  }
                },
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres.',
                },
                maxLength: {
                  value: 150,
                  message: 'Máximo 150 caracteres.',
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id="cargo"
              control={control}
              label="Cargo"
              name="cargo"
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (value) => {
                  const regex = /^[a-zA-Z0-9\p{L}\p{M}\-/+ ]+$/u
                  if (!regex.test(value)) {
                    return 'Este campo contiene caracteres no permitidos.'
                  }
                },
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres.',
                },
                maxLength: {
                  value: 150,
                  message: 'Máximo 150 caracteres.',
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputAutocomplete
              id="Pais "
              control={control}
              label="País"
              name="pais"
              rules={{ required: 'Este campo es obligatorio.' }}
              loading={loadind}
              options={paises.map((pais) => ({
                label: `${pais.nombre}`,
                key: pais.id,
                value: pais.nombre,
              }))}
              getOptionLabel={(option: optionType) => option.label}
              renderOption={(option: optionType) => <>{option.label}</>}
              onInputChange={(evet, value) => {
                if (value) {
                  SetPaisSearch(value)
                }
              }}
              InputProps={{ placeholder: 'Buscar país...' }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDropdown
              id="tipoEntidad"
              control={control}
              label="Tipo de entidad"
              name="tipoEntidad"
              options={tiposEntidad.map((tipo, index) => {
                return {
                  key: `${tipo.id}-${index}`,
                  value: tipo.nombre,
                  label: tipo.nombre,
                  data: tipo.descripcion,
                }
              })}
              rules={{ required: 'Este campo es obligatorio.' }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDate
              id="fechaInicio"
              control={control}
              label="Fecha inicio"
              name="fechaInicio"
              maxDate={LibreriaFechas.obtenerFechaActual()}
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (val?: string) => {
                  if (val) {
                    if (!LibreriaFechas.validarFecha(val)) {
                      return 'La fecha no es válida.'
                    }
                    if (
                      LibreriaFechas.fechaAntesIgualDe(
                        String(LibreriaFechas.obtenerFechaActual()),
                        val
                      )
                    )
                      return 'No puedes ingresar fechas futuras.'
                  }
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDate
              id="fechaFin"
              control={control}
              label="Fecha fin"
              name="fechaFin"
              minDate={LibreriaFechas.convertirADayJs(watch('fechaInicio'))}
              maxDate={LibreriaFechas.obtenerFechaActual()}
              rules={{
                required: 'Este campo es obligatorio.',
                validate: (val?: string) => {
                  if (val) {
                    if (!LibreriaFechas.validarFecha(val)) {
                      return 'La fecha no es válida.'
                    }
                    if (
                      LibreriaFechas.fechaAntesDe(
                        val,
                        String(watch('fechaInicio'))
                      )
                    ) {
                      return 'No puedes poner fechas anteriores a fecha inicio'
                    }
                    if (
                      LibreriaFechas.fechaAntesIgualDe(
                        String(LibreriaFechas.obtenerFechaActual()),
                        val
                      )
                    )
                      return 'No puedes ingresar fechas futuras.'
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
            <Button variant="contained" type="submit">
              Guardar
            </Button>
          </Grid>
        </Grid>
      </form>
    </>
  )
}
