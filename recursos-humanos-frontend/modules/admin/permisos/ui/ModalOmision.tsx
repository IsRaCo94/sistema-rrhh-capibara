/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import {
  Constantes,
  PeriodosOmision,
  TipoPeriodo,
  TipoUnidadMedida,
  TipoUnidadRegularizacion,
} from '../../../../config'
import {
  Alert,
  AlertTitle,
  Button,
  Card,
  DialogActions,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import {
  FormInputDate,
  FormInputRadio,
  FormInputText,
} from '../../../../common/components/ui/form'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  PermisoCRUDType,
  FlujoAprobacionOmisionesType,
  OmisionCreateType,
} from '../types/permisosCRUDTypes'
import { FeriadosType, TipoPermisoCRUDType } from '../types/tipoPermisoCRUDType'
import { useAuth } from '../../../../context/auth'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { AlertaHorarioDeUnUsuario } from './AlertHorariosUsuario'
import { LibreriaHoras } from '@/common/lib/libreria-horas'

export interface ModalPermisoType {
  permiso?: PermisoCRUDType
  tipoPermiso?: TipoPermisoCRUDType
  flujoAprobacion: FlujoAprobacionOmisionesType | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

export interface PasosType {
  funcionSiguiente: () => void
}

export interface periodoImisionRadioType {
  label: string
  value: string
  horaInicio: string
  horaFin: string
}
export const ModalOmision = ({
  flujoAprobacion,
  tipoPermiso,
  permiso,
  accionCorrecta,
  accionCancelar,
}: ModalPermisoType) => {
  const mensajeDescripcion =
    'Por medio del siguiente formulario, solicitó la revisión de cámaras, para la verificación de omisión de marcado, bajo la siguiente información.'
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { estaAutenticado, usuario } = useAuth()
  const { sesionPeticion } = useSession()
  const [feriados, setFeriados] = useState<Array<FeriadosType>>([])

  const [verificarOmisionesEnElMes, setVerificarOmisionesEnElMes] =
    useState(true)
  const [cantidadDeOmisionesDeMarcado, setCantidadDeOmisionesDeMarcado] =
    useState(0)

  const { handleSubmit, control, getValues, setValue, reset } =
    useForm<OmisionCreateType>({
      defaultValues: {
        id: permiso?.id,
        fechaInicio: permiso?.fechaInicio,
        horaInicio: permiso?.horaInicio
          ? LibreriaFechas.convertirHorasHHMM(permiso.horaInicio)
          : '',
        fechaFin: permiso?.fechaFin,
        horaFin: permiso?.horaFin
          ? LibreriaFechas.convertirHorasHHMM(permiso.horaFin)
          : '',
        motivo: permiso?.motivo,
        idPermiso: tipoPermiso?.id,
        descripcion: mensajeDescripcion,
        periodoOmision: permiso?.periodoOmision,
      },
    })

  const obtenerFeriados = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados/departamento`,
      })
      setFeriados(respuesta.datos?.filas ?? [])
    } catch (e) {
      imprimir(`Error al obtener los feriados`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const enviarPeticion = async (omision: OmisionCreateType) => {
    await guardarActualizarPermisosPeticion(omision, true)
  }
  const guardarPeticion = async (omision: OmisionCreateType) => {
    await guardarActualizarPermisosPeticion(omision, false)
  }
  const guardarActualizarPermisosPeticion = async (
    omision: OmisionCreateType,
    enviar: boolean
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const permisoId = permiso?.id
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/omision${
          permisoId ? `/${permisoId}` : ''
        }`,
        tipo: !!permisoId ? 'patch' : 'post',
        body: { ...omision, enviar: enviar },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e: any) {
      imprimir(`Error al crear o actualizar permiso`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
      reset
    }
  }

  const validacionHoraFin = (
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string
  ) => {
    if (
      LibreriaFechas.horaEsAntesDe(fechaFin, fechaInicio) ||
      LibreriaFechas.horaEsAntesDe(horaFin, horaInicio)
    ) {
      return 'La hora "hasta" debe ser posterior a hora "desde".'
    }

    if (tipoPermiso?.unidadMedida === TipoUnidadMedida.MINUTOS) {
      const diferenciaEnMinutos = LibreriaFechas.diffEnMinutosDeHoras(
        horaInicio,
        horaFin
      )
      if (diferenciaEnMinutos > Number(tipoPermiso.tiempoMaximo)) {
        return `El Máximo de minutos de revisión es ${tipoPermiso.tiempoMaximo}`
      }
      if (diferenciaEnMinutos < Number(tipoPermiso.tiempoMinimo)) {
        return `El Mínimo de minutos de revisión es ${tipoPermiso.tiempoMinimo}`
      }
    }
    return validarSiElRangoDeHorasEstaEnHorarios()
    //return true
  }

  useEffect(() => {
    if (estaAutenticado) obtenerFeriados().finally(() => {})

    if (usuario) obtenerHorarioUsuarioPeticion(usuario.id).finally(() => {})

    obtenerOmisionesDeUsuarioPeticion()
  }, [estaAutenticado])

  const obtenerOmisionesDeUsuarioPeticion = async () => {
    const respuesta = await sesionPeticion({
      url: `${Constantes.baseUrl}/permisos/omision`,
    })

    const fechaActual = new Date()
    const mesActual = fechaActual.getMonth() + 1
    let contadorDeOmisiones = 0
    respuesta.datos.filas.map((omision: any) => {
      const mesOmision = LibreriaFechas.formatearDDMMYYYY(omision.fechaCreacion)
      if (parseInt(mesOmision.substring(3, 5)) === mesActual)
        contadorDeOmisiones++
      setCantidadDeOmisionesDeMarcado(contadorDeOmisiones)
    })

    if (contadorDeOmisiones >= tipoPermiso!.cantidadDeOmisionesPermitidas) {
      setVerificarOmisionesEnElMes(false)
    }
  }

  const BotonesActions = () => {
    return (
      <>
        <DialogActions
          sx={{
            my: 1,
            mx: 2,
            justifyContent: {
              lg: 'space-between',
              md: 'flex-end',
              xs: 'center',
              sm: 'center',
            },
          }}
        >
          <Grid container justifyContent={'space-between'}>
            <Grid item justifyContent={'center'}>
              {
                <Button
                  variant={'outlined'}
                  disabled={loadingModal}
                  onClick={() => {
                    accionCancelar()
                    reset
                  }}
                >
                  Cancelar
                </Button>
              }
            </Grid>
            <Grid
              item
              display={'flex'}
              justifyContent={'flex-end'}
              gap={{ xs: 1 }}
            >
              {' '}
              {
                <Button
                  variant={'contained'}
                  disabled={
                    flujoAprobacion?.de?.puesto?.nombre &&
                    verificarOmisionesEnElMes
                      ? loadingModal
                      : true
                  }
                  color="secondary"
                  onClick={handleSubmit(guardarPeticion)}
                  type={'submit'}
                >
                  Guardar
                </Button>
              }
              {
                <Button
                  variant={'contained'}
                  disabled={
                    flujoAprobacion?.de?.puesto?.nombre &&
                    verificarOmisionesEnElMes
                      ? loadingModal
                      : true
                  }
                  type={'submit'}
                  onClick={handleSubmit(enviarPeticion)}
                >
                  Enviar
                </Button>
              }
            </Grid>
          </Grid>
        </DialogActions>
      </>
    )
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

  const obtenerMinimaFechaHabil = (fecha: string) => {
    if (tipoPermiso?.tiempoRegularizacion) {
      const tiempoRegularizacion = tipoPermiso?.tiempoRegularizacion
      const fechasFeriados = feriados.map((feriado) =>
        LibreriaFechas.armarFechaMesDia(
          feriado.diaFeriado,
          feriado.mes,
          feriado.anio
        )
      )
      const fechaMinima = LibreriaFechas.obtenerFechaMinimaHabil(
        fecha,
        tiempoRegularizacion,
        fechasFeriados
      )
      return fechaMinima
    }
    return LibreriaFechas.obtenerFechaActual()
  }

  const obtenerFechaDias = (fecha: string) => {
    if (tipoPermiso?.tiempoRegularizacion) {
      const tiempoRegularizacion = tipoPermiso?.tiempoRegularizacion
      const fechaMinima = LibreriaFechas.obtenerFechaMinima(
        fecha,
        tiempoRegularizacion
      )
      return fechaMinima
    }
    return LibreriaFechas.obtenerFechaActual()
  }
  const [optionesRadio, setOptionesRadio] = useState<periodoImisionRadioType[]>(
    []
  )
  const obtenerHorarioUsuarioPeticion = async (idUsuario: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/obtener-horarios/usuario/${idUsuario}`,
      })
      if (respuesta.datos && respuesta.datos.periodos?.length > 0) {
        const opcionesRadio: periodoImisionRadioType[] = []
        if (respuesta.datos.periodos[0]) {
          opcionesRadio.push({
            label: 'Ingreso Mañana',
            value: PeriodosOmision.INGRESO_MANANA,
            horaInicio: respuesta.datos.periodos[0].entradaMinima,
            horaFin: respuesta.datos.periodos[0].entradaMaxima,
          })
          opcionesRadio.push({
            label: 'Salida Mañana',
            value: PeriodosOmision.SALIDA_MANANA,
            horaInicio: respuesta.datos.periodos[0].horaSalida,
            horaFin: respuesta.datos.periodos[0].salidaMaxima,
          })
        }
        if (respuesta.datos.periodos[1]) {
          opcionesRadio.push({
            label: 'Ingreso Tarde',
            value: PeriodosOmision.INGRESO_TARDE,
            horaInicio: respuesta.datos.periodos[1].entradaMinima,
            horaFin: respuesta.datos.periodos[1].entradaMaxima,
          })
          opcionesRadio.push({
            label: 'Salida Tarde',
            value: PeriodosOmision.SALIDA_TARDE,
            horaInicio: respuesta.datos.periodos[1].horaSalida,
            horaFin: respuesta.datos.periodos[1].salidaMaxima,
          })
        }
        setOptionesRadio(opcionesRadio)
      }
    } catch (e) {
      imprimir(`Error al obtener horario por usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const validarSiElRangoDeHorasEstaEnHorarios = () => {
    if (optionesRadio.length > 0) {
      const criterio = getValues('periodoOmision')
      if (!criterio) {
        return 'es necesario seleccionar un periodo de omisión'
      }
      const periodoOmisionOpcion = optionesRadio.find(
        (option) => option.value === criterio
      )
      if (periodoOmisionOpcion) {
        if (
          LibreriaHoras.HoraEstaEntreRango(
            periodoOmisionOpcion.horaInicio,
            periodoOmisionOpcion.horaFin,
            getValues('horaInicio')
          ) &&
          LibreriaHoras.HoraEstaEntreRango(
            periodoOmisionOpcion.horaInicio,
            periodoOmisionOpcion.horaFin,
            getValues('horaFin')
          )
        ) {
          return
        } else {
          return 'El rango de horas no esta dentro del periodo seleccionado'
        }
      }
    }
  }
  const obtenerFechaMinima = () => {
    const fecha = LibreriaFechas.obtenerFechaActualYYYYMMDD()
    if (
      tipoPermiso?.unidadMedidaTiempoRegularizacion ===
      TipoUnidadRegularizacion.DIAS
    ) {
      return obtenerFechaDias(fecha)
    }
    if (
      tipoPermiso?.unidadMedidaTiempoRegularizacion ===
      TipoUnidadRegularizacion.DIAS_HABILES
    ) {
      return obtenerMinimaFechaHabil(fecha)
    }
    return LibreriaFechas.obtenerFechaActual()
  }

  return (
    <>
      <form>
        <DialogContent>
          <Grid
            container
            direction={'row'}
            justifyContent="left"
            alignItems="left"
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={12}>
                <Grid item xs={12}>
                  {usuario && (
                    <AlertaHorarioDeUnUsuario idUsuario={usuario.id} />
                  )}
                  <Alert sx={{ my: '10px' }} severity="warning">
                    <Typography variant="subtitle2">
                      {tipoPermiso?.tiempoRegularizacion == 0
                        ? 'La regularización se debe realizar en el transcurso del día.'
                        : `La regularización del permiso
                ${tipoPermiso?.nombre.toUpperCase()} es hasta 
                ${tipoPermiso?.tiempoRegularizacion} ${
                            tipoPermiso!.tiempoRegularizacion > 1
                              ? 'días'
                              : 'día'
                          } antes a
                la fecha actual.`}
                    </Typography>
                  </Alert>
                  {permiso?.observacion ? (
                    <Alert sx={{ my: '10px' }} severity="warning">
                      <AlertTitle>
                        Observación de regularización de marcado
                      </AlertTitle>
                      {permiso.observacion}
                    </Alert>
                  ) : null}
                  <Alert
                    severity={verificarOmisionesEnElMes ? 'warning' : 'error'}
                  >
                    <Typography variant="subtitle2">
                      {verificarOmisionesEnElMes
                        ? `Usted aún puede solicitar ${
                            tipoPermiso!.cantidadDeOmisionesPermitidas -
                            cantidadDeOmisionesDeMarcado
                          } ${
                            tipoPermiso!.cantidadDeOmisionesPermitidas -
                              cantidadDeOmisionesDeMarcado >
                            1
                              ? 'omisiones'
                              : 'omisión'
                          } de marcado este mes.`
                        : `Usted ha alcanzado el límite máximo de ${
                            tipoPermiso!.cantidadDeOmisionesPermitidas
                          } ${
                            tipoPermiso!.cantidadDeOmisionesPermitidas > 1
                              ? 'solicitudes'
                              : 'solicitud'
                          }  de omisión de marcado por mes.`}
                    </Typography>
                  </Alert>
                </Grid>

                <Grid
                  container
                  display={'flex'}
                  direction="row"
                  spacing={2}
                  justifyContent={'space-between'}
                >
                  <Grid
                    item
                    xs={12}
                    container
                    display={'flex'}
                    sx={{ flexDirection: 'row', marginTop: '20px' }}
                  >
                    <Typography
                      variant={'subtitle2'}
                      sx={{
                        pb: 1,
                        fontWeight: 'fontWeightMedium',
                        color: 'text.primary',
                        display: 'flex',
                        direction: 'row',
                      }}
                    >
                      {'Descripción de la solicitud'}
                    </Typography>
                    <Card variant="outlined" sx={{ p: 1.5 }}>
                      <Typography variant="subtitle2">
                        {mensajeDescripcion}
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12}>
                    <FormInputRadio
                      id={'periodo'}
                      control={control}
                      name="periodoOmision"
                      label="Periodo de omisión"
                      rules={{
                        required: 'El campo es requerido',
                      }}
                      options={optionesRadio.map((option, index) => {
                        return {
                          key: `${index}`,
                          label: option.label,
                          value: option.value,
                          subLabel: `${option.horaInicio} - ${option.horaFin}`,
                        }
                      })}
                      row
                    />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    md={tipoPermiso?.periodo === TipoPeriodo.DIAS ? 3 : 4}
                  >
                    <FormInputDate
                      id={'fechaInicio'}
                      control={control}
                      name="fechaInicio"
                      label={'Fecha de omisión'}
                      disabledWeekend={true}
                      disabled={
                        flujoAprobacion?.de?.puesto?.nombre
                          ? loadingModal
                          : true
                      }
                      minDate={obtenerFechaMinima()}
                      rules={{
                        required: 'Este campo es requerido',
                        onChange: (value) => {
                          setValue('fechaInicio', value.target.value)
                          setValue('fechaFin', value.target.value)
                        },
                        validate: (val?: string) => {
                          if (val) {
                            if (
                              LibreriaFechas.fechaAntesDe(
                                val,
                                String(obtenerFechaMinima())
                              )
                            ) {
                              return 'No se permite fechas anteriores al día actual.'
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
                      maxDate={LibreriaFechas.obtenerFechaActual()}
                    />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    md={tipoPermiso?.periodo === TipoPeriodo.DIAS ? 3 : 4}
                  >
                    {' '}
                    <FormInputText
                      id={'horaInicio'}
                      disabled={
                        flujoAprobacion?.de?.puesto?.nombre
                          ? loadingModal
                          : true
                      }
                      placeholder={'HH:mm'}
                      control={control}
                      name="horaInicio"
                      label={'Desde'}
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
                          if (
                            LibreriaFechas.esMayorIgualA(
                              getValues('fechaInicio'),
                              LibreriaFechas.obtenerFechaActualYYYYMMDD()
                            )
                          ) {
                            if (
                              LibreriaFechas.horaEsAntesDe(
                                LibreriaFechas.obtenerHoraMinutoActual(),
                                value
                              )
                            ) {
                              return 'No se permiten horas minutos futuros'
                            }
                          }
                          return validarSiElRangoDeHorasEstaEnHorarios()
                        },
                      }}
                    />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    md={tipoPermiso?.periodo === TipoPeriodo.DIAS ? 3 : 4}
                  >
                    <FormInputText
                      id={'horaFin'}
                      disabled={
                        flujoAprobacion?.de?.puesto?.nombre
                          ? loadingModal
                          : true
                      }
                      control={control}
                      name="horaFin"
                      placeholder={'HH:mm'}
                      label={'Hasta'}
                      rules={{
                        required: 'Este campo es requerido',
                        onChange: (value) => {
                          setValue(
                            'horaFin',
                            mascaraHora(value.target.value.toString())
                          )
                        },
                        validate: (value: string) => {
                          if (!validarFormatoHora(value.toString())) {
                            return 'Llene en formato de horas validas (24 hrs).'
                          }

                          if (
                            LibreriaFechas.esMayorIgualA(
                              getValues('fechaInicio'),
                              LibreriaFechas.obtenerFechaActualYYYYMMDD()
                            )
                          ) {
                            if (
                              LibreriaFechas.horaEsAntesDe(
                                LibreriaFechas.obtenerHoraMinutoActual(),
                                value
                              )
                            ) {
                              return 'No se permiten horas minutos futuros'
                            }
                          }

                          return validacionHoraFin(
                            ...getValues([
                              'fechaInicio',
                              'fechaFin',
                              'horaInicio',
                              'horaFin',
                            ])
                          )
                        },
                      }}
                    />
                  </Grid>
                  {tipoPermiso?.motivo && (
                    <Grid item xs={12}>
                      <FormInputText
                        id={'motivo'}
                        control={control}
                        name="motivo"
                        label="Motivo"
                        disabled={flujoAprobacion?.de?.puesto ? false : true}
                        rules={{
                          required: 'El campo es requerido',
                          minLength: {
                            value: 20,
                            message:
                              'El motivo debe ser mayor o igual a 20 caracteres.',
                          },
                          maxLength: {
                            value: 500,
                            message:
                              'El motivo debe ser menor o igual a 500 caracteres.',
                          },
                        }}
                      />
                    </Grid>
                  )}{' '}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <BotonesActions />
      </form>
    </>
  )
}
