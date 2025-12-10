/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Button,
  DialogContent,
  Grid,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputText,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { InterpreteMensajes, delay } from '../../../../common/utils'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes, Estados } from '../../../../config'
import { ModalHorarioType } from '../types/ModalHorarioType'
import {
  CrearHorariosCRUDType,
  HoraCRUDType,
  NewHoraCRUDType,
} from '../types/CrearEditarHorarioType'
import { TablaHorasPeriodos } from './tablasHoras'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputCheckbox } from '../../../../common/components/ui/form/FormInputCheckbox'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
export const VistaModalHorario = ({
  horario,
  accionCorrecta,
  accionCancelar,
}: ModalHorarioType) => {
  const pasos = ['Primer Paso', 'Segundo Paso']

  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pasoActivo, setPasoActivo] = useState<number>(0)
  const [esRequeridofechaFin, setEsRequeridoFechaFin] = useState<boolean>(
    !horario?.esPrincipal
  )
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues, trigger, watch } =
    useForm<CrearHorariosCRUDType>({
      defaultValues: {
        id: horario?.id || '',
        nombre: horario?.nombre,
        esPrincipal: horario?.esPrincipal,
        descripcion: horario?.descripcion,
        respaldo: horario?.respaldo,
        cantidadPeriodos: horario?.cantidadPeriodos || 2,
        modalidad: horario?.modalidad,
        estado: horario?.estado ? horario?.estado : Estados.ACTIVO,
        periodos: horario?.periodos,
        fechaInicio: horario?.fechaInicio,
        fechaFin: horario?.fechaFin,
        esRefrigerio: horario?.esRefrigerio ?? false,
        horasTrabajo: horario?.horasTrabajo,
      },
    })
  const guardarActualizarHorario = async (data: CrearHorariosCRUDType) => {
    const horarioData: CrearHorariosCRUDType = {
      id: data?.id,
      nombre: data.nombre,
      esPrincipal: data?.esPrincipal,
      descripcion: data.descripcion,
      respaldo: data?.respaldo,
      modalidad: 'PRESENCIAL',
      cantidadPeriodos: data.cantidadPeriodos,
      estado: data.estado,
      periodos: data.periodos,
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      esRefrigerio: data.esRefrigerio,
      horasTrabajo: Number(data.horasTrabajo),
    }

    await guardarActualizarHorarioPeticion(horarioData)
  }
  const guardarActualizarHorarioPeticion = async (
    horarios: CrearHorariosCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const arraysHoras: NewHoraCRUDType[] = []
      horarios.periodos.map((a) => {
        const x = {
          horaEntrada: a.horaEntrada,
          horaSalida: a.horaSalida,
          entradaMaxima: a.entradaMaxima,
          salidaMaxima: a.salidaMaxima,
          entradaMinima: a.entradaMinima,
          salidaMinima: a.salidaMinima,
          incluirMinutosTolerancia: a.incluirMinutosTolerancia,
          minutosTolerancia: a.minutosTolerancia,
        }
        arraysHoras.push(x)
      })

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios${
          horarios.id ? `/${horarios.id}` : ''
        }`,
        tipo: !!horarios.id ? 'patch' : 'post',
        body: {
          nombre: horarios.nombre,
          descripcion: horarios.descripcion,
          respaldo: horarios.respaldo,
          modalidad: horarios.modalidad,
          fechaInicio: horarios.fechaInicio,
          fechaFin: horarios.fechaFin,
          cantidadPeriodos: horarios.cantidadPeriodos,
          estado: horarios.estado,
          periodos: arraysHoras,
          esRefrigerio: horarios.esRefrigerio,
          horasTrabajo: horarios.horasTrabajo,
          esPrincipal: horarios?.esPrincipal,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar el Horario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }
  const guardarHoras = (
    hora: HoraCRUDType[],
    periodos: number,
    esRefrigerio: boolean
  ) => {
    setValue('periodos', hora)
    setValue('cantidadPeriodos', periodos)
    setValue('esRefrigerio', esRefrigerio)
  }
  const newObject: HoraCRUDType[] = [
    {
      id: 1,
      horaEntrada: '08:30',
      entradaMaxima: '09:30',
      entradaMinima: '06:00',
      horaSalida: '12:30',
      salidaMaxima: '13:30',
      salidaMinima: '12:30',
      minutosTolerancia: '5',
      incluirMinutosTolerancia: true,
    },
    {
      id: 2,
      horaEntrada: '14:30',
      entradaMaxima: '15:30',
      entradaMinima: '13:31',
      horaSalida: '18:30',
      salidaMaxima: '23:55',
      salidaMinima: '18:30',
      minutosTolerancia: '5',
      incluirMinutosTolerancia: true,
    },
  ]
  const regexp = {
    number: /^[0-9]\d*(\.\d+)?$/,
    phone: /^([23467]{1})([0-9]{6})/,
    integer: /^[1-9]+[0-9]*$/,
    codigos: /^[a-zA-Z-_0-9 ]+$/,
    alfanumericoCaracteresEspeciales: /^[A-Za-z0-9Ña-zñáéíóúÁÉÍÓÚ'°/#_ \s-]+$/g,
    nombreApellidos: /^[A-ZÑa-zñáéíóúÁÉÍÓÚ'° \s]+$/,
    website:
      /^[(http(s)?):\/\/(www\.)?a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/,
  }

  const handleNext = async () => {
    const esValido = await trigger()
    if (esValido) {
      setPasoActivo((prevStep) => prevStep + 1)
    }
  }

  const handleBack = () => {
    setPasoActivo((prevActiveStep) => prevActiveStep - 1)
  }

  const PrimerPaso = () => {
    return (
      <>
        <Grid container direction={'row'} justifyContent="space-evenly">
          <Grid
            container
            direction="row"
            spacing={{ xs: 2, sm: 1, md: 2, lg: 2, xl: 2 }}
          >
            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                inputProps={{ maxLength: 40 }}
                label="Nombre Horario"
                disabled={loadingModal}
                rules={{
                  pattern: {
                    value: regexp.alfanumericoCaracteresEspeciales,
                    message: 'Este campo solo admite alfanumericos',
                  },
                  maxLength: {
                    value: 40,
                    message: 'La longitud máxima es de 30 caracteres.',
                  },
                  minLength: {
                    value: 3,
                    message: 'La longitud mínima es de 10 caracteres.',
                  },
                  required: {
                    value: true,
                    message: 'Este campo es requerido',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
              <FormInputText
                id={'respaldo'}
                control={control}
                name="respaldo"
                inputProps={{ maxLength: { value: 255 } }}
                label="Respaldo"
                disabled={loadingModal}
                rules={{
                  pattern: {
                    value: regexp.alfanumericoCaracteresEspeciales,
                    message: 'Este campo solo permite valores alfanumericos',
                  },
                  maxLength: {
                    value: 255,
                    message: 'La longitud máxima es de 30 caracteres.',
                  },
                  minLength: {
                    value: 5,
                    message: 'La longitud mínima es de 5 caracteres.',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'100px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'descripcion'}
                control={control}
                name="descripcion"
                label="Descripción"
                inputProps={{ maxLength: { value: 255 } }}
                multiline
                rows={2}
                disabled={loadingModal}
                rules={{
                  pattern: {
                    value: regexp.alfanumericoCaracteresEspeciales,
                    message: 'Este campo solo admite valores alfanumericos',
                  },
                  maxLength: {
                    value: 255,
                    message: 'La longitud máxima es de 250 caracteres.',
                  },
                  minLength: {
                    value: 5,
                    message: 'La longitud mínima es de 15 caracteres.',
                  },
                  required: {
                    value: true,
                    message: 'Este campo es requerido',
                  },
                }}
                onChange={(event) => {
                  const value = event.target.value
                  return Number(value)
                }}
              />
            </Grid>
          </Grid>
          <Box height={'100px'} />
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'100px'} />
        </Grid>
      </>
    )
  }

  const validacionFechaInicio = (
    fechaInicio: Date | string,
    fechaFin: Date | string | null
  ) => {
    if (fechaInicio && fechaFin) {
      if (fechaFin < fechaInicio) {
        return 'La fecha de inicio debe ser anterior a la fecha fin'
      }
      return true
    }
    return true
  }

  const obtenerFecha = (fecha: string | null) => {
    if (!fecha) return
    return LibreriaFechas.convertirFechaDJS(fecha)
  }

  useEffect(() => {
    if (watch('esPrincipal')) {
      setValue('fechaFin', null)
    }
    setEsRequeridoFechaFin(!watch('esPrincipal'))
  }, [watch('esPrincipal')])

  useEffect(() => {
    obtenerFecha(getValues('fechaInicio'))
  }, [watch('fechaInicio')])

  useEffect(() => {
    obtenerFecha(getValues('fechaFin'))
  }, [watch('fechaFin')])

  const SegundoPaso = () => {
    return (
      <>
        <Grid
          container
          direction="column"
          justifyContent={'center'}
          spacing={{ xs: 2, sm: 1, md: 2 }}
        >
          <Grid item xs={12} sm={12} md={12}>
            <Typography variant={'subtitle2'}>Duración:</Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={12} sx={{ paddingBottom: 1 }}>
            <FormInputCheckbox
              id={'esPrincipal'}
              control={control}
              name="esPrincipal"
              label="Es horario Principal (por defecto)"
              disabled={loadingModal}
            />
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            display={'flex'}
            justifyContent={'space-between'}
          >
            <Grid item xs={12} sm={12} md={5} lg={5}>
              <FormInputDate
                id={'fechaInicio'}
                name="fechaInicio"
                control={control}
                label="Inicio"
                maxDate={obtenerFecha(getValues('fechaFin'))}
                rules={{
                  required: 'Este campo es requerido',
                  validate: () =>
                    validacionFechaInicio(
                      ...getValues(['fechaInicio', 'fechaFin'])
                    ),
                }}
              />
            </Grid>
            {esRequeridofechaFin && (
              <>
                <Grid
                  display="flex"
                  flexDirection="column"
                  justifyContent={'center'}
                >
                  <ArrowForwardIcon />
                </Grid>
                <Grid item xs={12} sm={12} md={5} lg={5}>
                  <FormInputDate
                    id={'fechaFin'}
                    name="fechaFin"
                    control={control}
                    minDate={obtenerFecha(getValues('fechaInicio'))}
                    label="Fin"
                    rules={
                      esRequeridofechaFin
                        ? {
                            required: 'Este campo es requerido',
                          }
                        : {}
                    }
                  />
                </Grid>
              </>
            )}
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <Grid
          container
          direction={'row'}
          justifyContent="center"
          style={{ width: '100%' }}
        >
          <TablaHorasPeriodos
            esPrincipalOriginal={getValues('esPrincipal')}
            esRefrigerioOriginal={getValues('esRefrigerio')}
            items={getValues('periodos') ? getValues('periodos') : newObject}
            periodos={getValues('cantidadPeriodos')}
            control={control}
            getValues={getValues}
            setValueForm={setValue}
            guardar={guardarHoras}
          />
        </Grid>
      </>
    )
  }

  const BotonesAccion = () => {
    return (
      <CustomDialogActions>
        <Grid item justifyContent={'center'}>
          {pasoActivo >= 0 && (
            <Button
              variant={'outlined'}
              disabled={loadingModal}
              onClick={accionCancelar}
            >
              Cancelar
            </Button>
          )}
        </Grid>

        <Grid item display={'flex'} justifyContent={'flex-end'} gap={{ xs: 1 }}>
          {pasoActivo > 0 && (
            <Button onClick={handleBack} variant={'outlined'}>
              Atrás
            </Button>
          )}
          {pasoActivo < pasos.length - 1 && (
            <Button
              onClick={() => {
                handleNext()
              }}
              variant={'contained'}
            >
              Siguiente
            </Button>
          )}

          {pasoActivo === pasos.length - 1 && (
            <Button
              variant={'contained'}
              disabled={loadingModal}
              type={'submit'}
            >
              Guardar
            </Button>
          )}
        </Grid>
      </CustomDialogActions>
    )
  }

  const stepperPasos = (step: number) => {
    switch (step) {
      case 0:
        return <PrimerPaso />
      case 1:
        return <SegundoPaso />
      default:
        return null
    }
  }

  return (
    <>
      <Stepper activeStep={pasoActivo} sx={{ py: 1 }} alternativeLabel>
        {pasos.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      <form
        onSubmit={handleSubmit(guardarActualizarHorario)}
        style={{ justifySelf: 'center' }}
      >
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            {stepperPasos(pasoActivo)}
          </Grid>
        </DialogContent>
        <BotonesAccion />
      </form>
    </>
  )
}
