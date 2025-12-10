import { ChangeEvent, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import {
  Constantes,
  TODOS_OPTION_TYPE,
  TiposJustificacionesRespaldoSalida,
  TiposPermisoRRHH,
} from '../../../../config'

import {
  Box,
  Button,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdownFilter,
  FormInputText,
  optionType,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearEditarRespaldosAsistenciaCRUDType,
  RespaldosAsistenciaReadType,
} from '../types/respaldosAsistenciaCRUDTypes'
import { FormInputCheckbox } from '../../../../common/components/ui/form/FormInputCheckbox'
import { UsuarioCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { DocumentoType } from '../../permisos/types/permisosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocompleteMultiCheck } from '../../../../common/components/ui/form/FormInputAutocompleteMultiCheck'
import { ParametroArchivoType } from '../../parametros/types/parametrosCRUDTypes'
import FormInputFileVerificacion, {
  ArchivoFirmadoType,
} from '@/common/components/ui/form/FormInputFileVerificacion'
import dayjs from 'dayjs'

export interface ModalRespaldosAsistenciaType {
  respaldosAsistencia?: RespaldosAsistenciaReadType
  modoLectura?: boolean
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalRespaldosAsistencia = ({
  respaldosAsistencia,
  modoLectura,
  accionCorrecta,
  accionCancelar,
}: ModalRespaldosAsistenciaType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [funcionariosOptions, setFuncionariosOptions] = useState<optionType[]>(
    []
  )
  const [justificacionesOptions, setJustificacionesOptions] = useState<
    {
      key: string
      label: string
      value: string
    }[]
  >([])
  const [errorDataUsuarios, setErrorDataUsuarios] = useState<any>()

  const [seleccionarMasDeUno, setSeleccionarMasDeUno] = useState<boolean>(true)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const esModificacion = () => {
    if (respaldosAsistencia?.id) {
      return true
    }
    return false
  }
  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const { handleSubmit, control, setValue, watch, resetField } =
    useForm<CrearEditarRespaldosAsistenciaCRUDType>({
      defaultValues: {
        id: respaldosAsistencia?.id,
        cite: respaldosAsistencia?.cite,
        fechaDocumento: respaldosAsistencia?.fechaDocumento,
        fechaInicio: respaldosAsistencia?.fechaInicio,
        horaInicio: respaldosAsistencia?.horaInicio,
        fechaFin: respaldosAsistencia?.fechaFin,
        horaFin: respaldosAsistencia?.horaFin,
        observacion: respaldosAsistencia?.observacion,
        idsFuncionarios: respaldosAsistencia?.idsFuncionarios,
        diaCompleto: respaldosAsistencia?.diaCompleto,
        justificacion: respaldosAsistencia?.justificacion.id,
      },
    })
  const justificacion = watch('justificacion')

  const obtenerUsuariosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar-nombres`,
      })
      setFuncionariosOptions([
        ...respuesta.datos?.filas.map((usuario: UsuarioCRUDType) => ({
          label: `${usuario.persona.nroDocumento} - ${usuario.persona.nombres} ${usuario.persona.primerApellido} ${usuario.persona.segundoApellido}`,
          key: usuario.id,
          value: usuario.id,
        })),
      ])
      setErrorDataUsuarios(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, errorDataUsuarios, e)
      setErrorDataUsuarios(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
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
  const obtenerJustificacionesPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/justificacion/tipos-de-justificacion/listar-todos`,
        params: {
          tipoPermiso: TiposPermisoRRHH.RESPALDO_DE_SALIDA,
        },
      })
      setJustificacionesOptions(
        respuesta.datos?.map(
          (justificacion: { id: string; nombre: string; sigla: string }) => ({
            key: justificacion.id,
            label: justificacion.nombre,
            value: justificacion.id,
          })
        )
      )
    } catch (error) {
      imprimir(`Error al obtener justificaciones`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  const guardarActualizarRespaldosAsistencia = async (
    data: CrearEditarRespaldosAsistenciaCRUDType
  ) => {
    const formDataRespaldoSalida = new FormData()

    if (respaldosAsistencia?.id) {
      formDataRespaldoSalida.append('id', String(respaldosAsistencia?.id))
    }

    if (data.idsFuncionarios.includes(TODOS_OPTION_TYPE.value)) {
      const seleccionTodos = true
      formDataRespaldoSalida.append('seleccionTodos', seleccionTodos.toString())
    }
    formDataRespaldoSalida.append('idJustificacion', data.justificacion)
    formDataRespaldoSalida.append(
      'idFuncionarios',
      JSON.stringify(data.idsFuncionarios)
    )
    formDataRespaldoSalida.append('cite', data.cite)
    formDataRespaldoSalida.append('fechaDocumento', data.fechaDocumento)
    formDataRespaldoSalida.append('fechaInicio', data.fechaInicio)
    formDataRespaldoSalida.append('fechaFin', data.fechaFin)
    formDataRespaldoSalida.append('horaFin', data.horaFin)
    formDataRespaldoSalida.append('horaInicio', data.horaInicio)
    formDataRespaldoSalida.append('diaCompleto', String(data.diaCompleto))
    if (data.adjuntos && data.adjuntos.length > 0)
      formDataRespaldoSalida.append('adjuntos', data.adjuntos[0])
    formDataRespaldoSalida.append('observacion', data.observacion)
    if (data.esPagoRefrigerio) {
      formDataRespaldoSalida.append(
        'esPagoRefrigerio',
        String(data.esPagoRefrigerio)
      )
    }
    await guardarActualizarRespaldosAsistenciasPeticion(formDataRespaldoSalida)
  }

  const guardarActualizarRespaldosAsistenciasPeticion = async (
    respaldosAsistencia: FormData
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respaldoId = respaldosAsistencia.get('id')
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/respaldo-salida${
          respaldoId ? `/${respaldoId}` : ''
        }`,
        tipo: !!respaldoId ? 'patch' : 'post',
        body: respaldosAsistencia,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar parámetro`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }
  const documentosFirmados: ArchivoFirmadoType[] = []
  const obtenerDocumentosPermisos = async () => {
    if (respaldosAsistencia?.documento) {
      const adjunto = await obtenerDocumentoPorNombre(
        respaldosAsistencia.documento
      )
      if (adjunto) {
        try {
          const dataTransfer = new DataTransfer()
          dataTransfer.items.add(adjunto)
          const documentoFirmado = await verificarFirmaDocumento(
            dataTransfer.files
          )
          documentosFirmados.push({
            nombreArchivo: adjunto.name,
            pesoArchivo: adjunto.size,
            firmas: documentoFirmado.firmadores,
          })
        } catch (error) {
          Alerta({
            mensaje: 'Ocurio un error al obtener la firma del archivo.',
            variant: 'error',
          })
        }
        setValue('adjuntos', [adjunto])
      }
    }
  }

  const verificarFirmaDocumento = async (files: FileList) => {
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

  const mascaraHora = (cadena: string) => {
    const regex = /^[0-9]+$/
    const horas = cadena.slice(0, 2)
    const minutos = cadena.slice(2)
    let formattedValue = cadena
    if (cadena.length > 2 && regex.test(cadena)) {
      formattedValue = horas + ':' + minutos
    }
    if (!regex.test(cadena.replace(':', ''))) {
      const longitud = formattedValue.length
      formattedValue = formattedValue.slice(0, longitud - 1)
    }
    formattedValue = formattedValue.slice(0, 5)
    return formattedValue
  }

  const validarFormatoHora = (cadena: string) => {
    const regex = /^(0\d|1\d|2[0-3]):[0-5]\d$/
    return regex.test(cadena)
  }
  useEffect(() => {
    obtenerUsuariosPeticion()
    obtenerDocumentosPermisos()
    obtenerJustificacionesPeticion()
    obtenerCantidadTamanoArchivo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (justificacion) {
      const justificacionSeleccionada = justificacionesOptions.find(
        (justificacionOption) => justificacionOption.value === justificacion
      )
      if (
        justificacionSeleccionada?.label.includes(
          TiposJustificacionesRespaldoSalida.COMISION_VIAJE
        ) ||
        justificacionSeleccionada?.label.includes(
          TiposJustificacionesRespaldoSalida.BAJA_MEDICA
        )
      ) {
        setSeleccionarMasDeUno(false)
        setFuncionariosOptions(() => {
          return funcionariosOptions.filter(
            (funcionario) => funcionario.value !== TODOS_OPTION_TYPE.value
          )
        })
        resetField('idsFuncionarios')
      } else {
        setSeleccionarMasDeUno(true)
        setFuncionariosOptions(() => {
          return [TODOS_OPTION_TYPE, ...funcionariosOptions]
        })
      }
    } else {
      resetField('idsFuncionarios')
      resetField('esPagoRefrigerio')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justificacion])

  const validarFechasHoras = () => {
    const fechaInicio = watch('fechaInicio')
    const horaInicio = watch('horaInicio')
    const fechaFin = watch('fechaFin')
    const horaFin = watch('horaFin')

    if (!fechaInicio || !horaInicio || !fechaFin || !horaFin) {
      return {
        valido: false,
        mensaje: 'Fechas u horas incompletas',
      }
    }

    const fechaInicioStr = dayjs(fechaInicio).format('YYYY-MM-DD')
    const fechaFinStr = dayjs(fechaFin).format('YYYY-MM-DD')

    if (fechaInicioStr === fechaFinStr) {
      const inicio = dayjs(`${fechaInicioStr}T${horaInicio}`)
      const fin = dayjs(`${fechaFinStr}T${horaFin}`)

      if (inicio.isAfter(fin)) {
        return {
          valido: false,
          mensaje:
            'La hora de inicio debe ser menor que la hora de fin en el mismo día',
        }
      }
    } else {
      if (dayjs(fechaInicio).isAfter(dayjs(fechaFin))) {
        return {
          valido: false,
          mensaje: 'La fecha de inicio debe ser menor que la fecha de fin',
        }
      }
    }

    return {
      valido: true,
      mensaje: '',
    }
  }

  return (
    <form onSubmit={handleSubmit(guardarActualizarRespaldosAsistencia)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputDropdownFilter
                id={'justificacion'}
                control={control}
                setValue={setValue}
                name="justificacion"
                label="Justificación"
                options={justificacionesOptions}
                rules={{ required: 'Este campo es requerido.' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={8}>
              <FormInputAutocompleteMultiCheck
                label="Funcionarios"
                name="idsFuncionarios"
                id="idsFuncionarios"
                control={control}
                loading={loadingModal}
                options={funcionariosOptions}
                disabled={loadingModal || modoLectura}
                rules={{ required: 'Este campo es requerido.' }}
                seleccionarMasDeUno={seleccionarMasDeUno}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'cite'}
                control={control}
                name="cite"
                label="Cite"
                disabled={loadingModal || modoLectura}
                rules={{ required: 'Este campo es requerido.' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDate
                id={'fechaDocumento'}
                control={control}
                name="fechaDocumento"
                label="Fecha Documento"
                disabled={loadingModal || modoLectura}
                rules={{ required: 'Este campo es requerido.' }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputFileVerificacion
                id="adjuntos"
                name="adjuntos"
                control={control}
                label="Documento adjunto"
                multiple={false}
                tiposPermitidos={['pdf']}
                funcVerificacion={verificarFirmaDocumento}
                limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
                archivosFirmados={documentosFirmados}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputDate
                id={'fechaInicio'}
                control={control}
                name="fechaInicio"
                label="Fecha Inicio Salida"
                disabled={loadingModal || modoLectura}
                minDate={LibreriaFechas.obtenerUnMesAnteriorDeUnaFecha(
                  watch('fechaDocumento')
                )}
                maxDate={LibreriaFechas.aumentarDiasAUnaFecha(
                  watch('fechaDocumento'),
                  5
                )}
                rules={{
                  required: 'Este campo es requerido.',
                  validate: (val?: string) => {
                    if (val) {
                      if (
                        LibreriaFechas.fechaAntesDe(
                          val,
                          String(
                            LibreriaFechas.obtenerUnMesAnteriorDeUnaFecha(
                              watch('fechaDocumento')
                            )
                          )
                        )
                      ) {
                        return 'No se permite fechas anterios a 30 dias de la actual.'
                      }
                      if (
                        LibreriaFechas.fechaAntesDe(
                          String(
                            LibreriaFechas.aumentarDiasAUnaFecha(
                              watch('fechaDocumento'),
                              5
                            )
                          ),
                          val
                        )
                      ) {
                        return 'No puedes ingresar fechas futuras maximo 5 dias.'
                      }
                    }
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputText
                id={'horaInicio'}
                disabled={loadingModal || modoLectura || watch('diaCompleto')}
                placeholder={'HH:mm'}
                control={control}
                name="horaInicio"
                label={'Hora Inicio'}
                rules={{
                  required: 'Este campo es requerido',
                  onChange: (value) => {
                    setValue(
                      'horaInicio',
                      mascaraHora(value.target.value.toString())
                    )
                  },
                  validate: (value: string) => {
                    if (!validarFormatoHora(value.toString())) {
                      return 'Llene en formato de horas validas (24 hrs).'
                    }
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputCheckbox
                id={'diaCompleto'}
                control={control}
                name="diaCompleto"
                label="Día Completo"
                disabled={loadingModal || modoLectura}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (e.target.checked) {
                    setValue('horaInicio', '00:00')
                    setValue('horaFin', '23:59')
                  }
                }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputDate
                id={'fechaFin'}
                control={control}
                name="fechaFin"
                label="Fecha Fin Salida"
                disabled={loadingModal || modoLectura}
                rules={{
                  required: 'Este campo es requerido.',
                  validate: (val?: string) => {
                    if (val) {
                      if (
                        LibreriaFechas.fechaAntesDe(val, watch('fechaInicio'))
                      ) {
                        return 'No se permite fechas anterios a la fecha Inicio.'
                      }
                    }
                  },
                }}
                minDate={watch('fechaInicio') as any}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputText
                id={'horaFin'}
                disabled={loadingModal || modoLectura || watch('diaCompleto')}
                placeholder={'HH:mm'}
                control={control}
                name="horaFin"
                label={'Hora Fin'}
                rules={{
                  required: 'Este campo es requerido',
                  onChange: (value) => {
                    setValue(
                      'horaFin',
                      mascaraHora(value.target.value.toString())
                    )
                  },
                  validate: (value: string) => {
                    const { mensaje, valido } = validarFechasHoras()

                    if (!valido) return mensaje

                    if (!validarFormatoHora(value.toString())) {
                      return 'Llene en formato de horas validas (24 hrs).'
                    }
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          {justificacionesOptions
            .find(
              (justificacionOption) =>
                justificacionOption.value === justificacion
            )
            ?.label.includes(
              TiposJustificacionesRespaldoSalida.OTRAS_COMISIONES
            ) && (
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12}>
                <FormControl>
                  <FormLabel id="pago-refrigerio">
                    ¿Se considera para pago de refrigerio?
                  </FormLabel>
                  <Controller
                    name="esPagoRefrigerio"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <RadioGroup
                          row
                          aria-labelledby="pago-refrigerio"
                          {...field}
                        >
                          <FormControlLabel
                            value={true}
                            control={<Radio />}
                            label="Si"
                          />
                          <FormControlLabel
                            value={false}
                            control={<Radio />}
                            label="No"
                          />
                        </RadioGroup>
                        {!!error && (
                          <FormHelperText error>
                            {error?.message}
                          </FormHelperText>
                        )}
                      </>
                    )}
                    rules={{
                      required: 'Este campo es requerido.',
                    }}
                  />
                </FormControl>
              </Grid>
            </Grid>
          )}
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'observacion'}
                multiline
                rows={2}
                control={control}
                name="observacion"
                label="Observación"
                disabled={loadingModal || modoLectura}
                rules={{
                  maxLength: {
                    value: 250,
                    message: 'No debe exceder los 250 caracteres',
                  },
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
        {!modoLectura && (
          <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
            {esModificacion() ? 'Actualizar' : 'Guardar'}
          </Button>
        )}
      </CustomDialogActions>
    </form>
  )
}
