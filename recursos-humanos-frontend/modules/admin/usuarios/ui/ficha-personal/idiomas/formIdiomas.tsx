import { Button, Grid, Typography } from '@mui/material'
import {
  AdjuntoType,
  CrearEditarEstudiosAcademicos,
  EstudiosAcademicosCRUDType,
} from '../../../types/ficha-personal/fichaPersonalType'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
} from '../../../../../../common/components/ui/form'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
} from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { CardPreviewDoc } from '../CarPreviewDoc'
import { useEffect, useState } from 'react'
import FormInputFileVerificacion from '../../../../../../common/components/ui/form/FormInputFileVerificacion'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import {
  ParametroArchivoType,
  ParametroCRUDType,
} from '../../../../parametros/types/parametrosCRUDTypes'

interface FormCasType {
  idFichaPersonal: string
  idioma?: EstudiosAcademicosCRUDType
  titulo: string
  accionCancelar: () => void
  accionGuardar: () => void
}

export const FormIdiomas = ({
  idFichaPersonal,
  idioma,
  titulo,
  accionCancelar,
  accionGuardar,
}: FormCasType) => {
  const [idiomas, setIdiomas] = useState<ParametroCRUDType[]>([])
  const [tieneDocumento, setTieneDocumento] = useState<AdjuntoType[] | null>(
    idioma && idioma.documento && idioma.documento[0]
      ? [idioma.documento[0]]
      : null
  )
  const [nivelDominio, setNivelDominio] = useState<ParametroCRUDType[]>([])
  const quitarArchivo = () => {
    if (idioma && idioma.documento) {
      setValue('adjuntoEliminado', idioma.documento[0])
      setTieneDocumento(null)
    }
  }
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const { control, handleSubmit, setValue, watch } =
    useForm<CrearEditarEstudiosAcademicos>({
      defaultValues: {
        tipo: 'IDIOMA',
        areaEstudio: idioma?.areaEstudio,
        institucion: idioma?.institucion,
        fechaEmision: idioma?.fechaEmision,
        nivel: idioma?.nivel,
        otro: idioma?.otro,
        documento: idioma?.documento,
        adjunto: undefined,
        adjuntoEliminado: undefined,
      },
    })

  const guardarActualizarEstudiosAcademicosIdioma = async (
    data: CrearEditarEstudiosAcademicos
  ) => {
    if (
      (!data.adjunto && !idioma) ||
      (data.adjuntoEliminado && !data.adjunto)
    ) {
      Alerta({
        mensaje: 'Debe adicionar un documento adjunto.',
        variant: 'error',
      })
      return
    }
    if (
      data.areaEstudio !== 'Otro Idioma' &&
      typeof data.areaEstudio === 'string'
    ) {
      data.otro = null
    }
    if (data.areaEstudio && typeof data.areaEstudio !== 'string') {
      data.areaEstudio = data.areaEstudio.value
      if (data.areaEstudio !== 'Otro Idioma') {
        data.otro = null
      }
    }
    const form = new FormData()
    if (data.adjunto && data.adjunto.length > 0) {
      form.append('tipo', `${data.tipo}`)
      form.append('areaEstudio', `${data.areaEstudio}`)
      form.append('fechaEmision', `${data.fechaEmision}`)
      form.append('institucion', `${data.institucion}`)
      form.append('nivel', `${data.nivel}`)
      form.append('otro', `${data.otro ? data.otro : ''}`)
      if (idioma && data.adjuntoEliminado) {
        form.append('adjuntoEliminado', data.adjuntoEliminado.nombre)
      }
      form.append('adjunto', data.adjunto[0])
    }
    if (!data.adjuntoEliminado && idioma && !data.adjunto) {
      data.documento = undefined
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos${
          idioma?.id ? `/${idioma.id}` : `/ficha-personal/${idFichaPersonal}`
        }`,
        tipo: idioma?.id ? 'PATCH' : 'POST',
        body: data.adjunto ? form : data,
      })
      Alerta({
        mensaje: `Registro guardado exitosamente`,
        variant: 'success',
      })
      accionGuardar()
    } catch (error) {
      imprimir(
        `Error al guardar o actualizar datos de estudios académicos`,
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
  const obtenerIdiomasPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.IDIOMAS}/listado`,
      })
      setIdiomas(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener paises`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const obtenerNivelesDominioPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.NIVEL_IDIOMA}/listado`,
      })
      setNivelDominio(respuesta.datos)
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
  const cancelar = () => {
    accionCancelar()
  }

  useEffect(() => {
    obtenerCantidadTamanoArchivo()
    obtenerNivelesDominioPeticion()
      .then(() => {})
      .finally(() => {})
    obtenerIdiomasPeticion()
      .then(() => {})
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <form onSubmit={handleSubmit(guardarActualizarEstudiosAcademicosIdioma)}>
        <Grid item xs={12} sx={{ pb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {titulo}
          </Typography>
        </Grid>
        <Grid container spacing={2} justifyContent="center" alignItems="center">
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDropdown
              id="NombreIdioma "
              control={control}
              label="Idioma"
              name="areaEstudio"
              rules={{ required: 'Este campo es obligatorio.' }}
              options={idiomas.map((idioma) => ({
                label: `${idioma.nombre}`,
                key: idioma.id,
                value: idioma.nombre,
              }))}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputDropdown
              id="nivelDominio"
              control={control}
              label="Nivel de Dominio"
              name="nivel"
              options={nivelDominio.map((nivel, index) => {
                return {
                  key: `${nivel.id}-${index}`,
                  value: nivel.nombre,
                  label: nivel.nombre,
                  data: nivel.descripcion,
                }
              })}
              rules={{ required: 'Este campo es obligatorio.' }}
            />
          </Grid>
          {(watch('areaEstudio.label') === 'Otro Idioma' ||
            watch('areaEstudio') === 'Otro Idioma') && (
            <Grid item xs={12}>
              <FormInputText
                id="otro"
                control={control}
                label="Otro Idioma"
                name="otro"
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
          )}
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id="establecimientoEstudio "
              control={control}
              label="Establecimiento de Estudio"
              name="institucion"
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
            <FormInputDate
              id="fechaCertificado"
              control={control}
              label="Fecha de Certificado"
              name="fechaEmision"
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
                        String(LibreriaFechas.reducirAniosAlaFechaActual(60))
                      )
                    ) {
                      return 'No se permite fechas anterior a 60 años de la fecha actual.'
                    }
                    if (
                      LibreriaFechas.fechaAntesIgualDe(
                        String(LibreriaFechas.obtenerFechaActual()),
                        val
                      )
                    )
                      return 'No se puede ingresar una fecha futura.'
                  }
                },
              }}
              maxDate={LibreriaFechas.obtenerFechaActual()}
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
