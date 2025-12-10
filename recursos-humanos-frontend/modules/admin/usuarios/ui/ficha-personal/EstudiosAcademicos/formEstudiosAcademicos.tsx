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
//import FormInputFile from '../../../../../../common/components/ui/form/FormInputFile'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
  TiposEstudio,
} from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { useEffect, useState } from 'react'
import { CardPreviewDoc } from '../CarPreviewDoc'
import FormInputFileVerificacion from '../../../../../../common/components/ui/form/FormInputFileVerificacion'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import {
  ParametroArchivoType,
  ParametroCRUDType,
} from '../../../../parametros/types/parametrosCRUDTypes'

interface FormEstudiosAcademicosType {
  idFichaPersonal: string
  estudioAcademico?: EstudiosAcademicosCRUDType
  titulo: string
  accionCancelar: () => void
  accionGuardar: () => void
}
export const FormEstudiosAcademicos = ({
  idFichaPersonal,
  estudioAcademico,
  titulo,
  accionCancelar,
  accionGuardar,
}: FormEstudiosAcademicosType) => {
  const [tieneDocumento, setTieneDocumento] = useState<AdjuntoType[] | null>(
    estudioAcademico &&
      estudioAcademico.documento &&
      estudioAcademico.documento[0]
      ? [estudioAcademico.documento[0]]
      : null
  )
  const quitarArchivo = () => {
    if (estudioAcademico && estudioAcademico.documento) {
      setValue('adjuntoEliminado', estudioAcademico.documento[0])
      setTieneDocumento(null)
    }
  }
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [nivelEstudio, setNivelEstudio] = useState<ParametroCRUDType[]>([])

  const { control, handleSubmit, watch, setValue } =
    useForm<CrearEditarEstudiosAcademicos>({
      defaultValues: {
        id: estudioAcademico?.id,
        tipo: 'ACADEMICO',
        areaEstudio: estudioAcademico?.areaEstudio,
        fechaEmision: estudioAcademico?.fechaEmision,
        institucion: estudioAcademico?.institucion,
        nivel: estudioAcademico?.nivel,
        horasAcademicas: estudioAcademico?.horasAcademicas
          ? estudioAcademico?.horasAcademicas
          : 0,
        otro: estudioAcademico?.otro,
        documento: estudioAcademico?.documento,
        adjunto: undefined,
        adjuntoEliminado: undefined,
      },
    })

  const guardarActualizarEstudiosAcademicos = async (
    data: CrearEditarEstudiosAcademicos
  ) => {
    if (
      (!data.adjunto && !estudioAcademico) ||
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
      form.append('tipo', `${data.tipo}`)
      form.append('areaEstudio', `${data.areaEstudio}`)
      form.append('fechaEmision', `${data.fechaEmision}`)
      form.append('institucion', `${data.institucion}`)
      form.append('nivel', `${data.nivel}`)
      form.append('horasAcademicas', `${data.horasAcademicas}`)
      form.append('otro', `${data.otro ? data.otro : ''}`)
      if (estudioAcademico && data.adjuntoEliminado) {
        form.append('adjuntoEliminado', data.adjuntoEliminado.nombre)
      }
      form.append('adjunto', data.adjunto[0])
    }
    if (!data.adjuntoEliminado && estudioAcademico && !data.adjunto) {
      data.documento = undefined
    }
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos${
          estudioAcademico?.id
            ? `/${estudioAcademico.id}`
            : `/ficha-personal/${idFichaPersonal}`
        }`,
        tipo: estudioAcademico?.id ? 'PATCH' : 'POST',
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
  const obtenerNivelesEstudioPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.NIVEL_ESTUDIO}/listado`,
      })
      setNivelEstudio(respuesta.datos)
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
    obtenerNivelesEstudioPeticion()
      .then(() => {})
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <form onSubmit={handleSubmit(guardarActualizarEstudiosAcademicos)}>
        <Grid item xs={12} sx={{ pb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {titulo}
          </Typography>
        </Grid>
        <Grid container spacing={2} justifyContent="center" alignItems="center">
          <Grid item xs={12}>
            <FormInputDropdown
              id="nivelStudio"
              control={control}
              label="Nivel o tipo estudio"
              name="nivel"
              options={nivelEstudio.map((nivelEstudio, index) => {
                return {
                  key: `${nivelEstudio.id}-${index}`,
                  label: nivelEstudio.nombre,
                  value: nivelEstudio.nombre,
                  data: nivelEstudio.descripcion,
                }
              })}
              rules={{ required: 'Este campo es obligatorio.' }}
            />
          </Grid>
          {watch('nivel') === TiposEstudio.OTROS && (
            <Grid item xs={12}>
              <FormInputText
                id="otro"
                control={control}
                label="Otro tipo de estudio"
                name="otro"
                textoToolTip="En este campo puede registros otros cursos y/o estudios que realizo"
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
              id="AreaEstudio"
              control={control}
              label="Área de estudio"
              name="areaEstudio"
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
              id="FechaCertificado"
              control={control}
              label="Fecha de certificado o título"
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
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id="institucion"
              control={control}
              label="Establecimiento de estudio"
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
            <FormInputText
              id="horasAcademicas"
              control={control}
              label="Horas académicas"
              name="horasAcademicas"
              textoToolTip="Este campo es opcional, en caso de no tener carga horaria definir con el valor 0."
              placeholder="0"
              rules={{
                validate: (value) => {
                  const regex = /^(0|[1-9]\d*)(\.\d)?$/
                  if (!regex.test(value)) {
                    return 'Este campo debe contener solo números o números con un decimal.'
                  }
                },
                maxLength: {
                  value: 10,
                  message: 'Maximo 10 caracteres.',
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
