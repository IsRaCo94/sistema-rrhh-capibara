import React, { useEffect, useState } from 'react'
import {
  CrearHorariosCRUDType,
  HoraCRUDType,
  NewHoraCRUDType,
} from '../types/CrearEditarHorarioType'
import { useAlerts, useSession } from '@/common/hooks'
import { useForm } from 'react-hook-form'
import { Constantes, Estados } from '@/config'
import { delay, InterpreteMensajes } from '@/common/utils'
import { Box, Button, Card, Grid, Typography } from '@mui/material'
import { FormInputText } from '@/common/components/ui/form'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { TablaHorasPeriodos } from './tablasHoras'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { imprimir } from '@/common/utils/imprimir'
import { useRouter } from 'next/router'

export interface VistaCrearHorarioProps {
  horario?: CrearHorariosCRUDType
  accion: string
}

const VistaCrearHorario: React.FC<VistaCrearHorarioProps> = ({
  horario,
  accion,
}) => {
  const router = useRouter()

  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues, watch, resetField } =
    useForm<CrearHorariosCRUDType>({
      defaultValues: {
        id: horario?.id || '',
        nombre: horario?.nombre,
        esPrincipal: (horario && horario.esPrincipal) ?? false,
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
        horaCorte: horario?.horaCorte,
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
      horaCorte: data.horaCorte,
    }
    await guardarActualizarHorarioPeticion(horarioData)
  }

  const esPrincipal = watch('esPrincipal')
  useEffect(() => {
    if (esPrincipal) {
      resetField('fechaFin')
    }
  }, [esPrincipal, resetField])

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
          esPrincipal: horarios.esPrincipal,
          horaCorte: horarios.horaCorte ?? '',
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      router.push('/admin/gestion-horarios/horarios')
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
    esRefrigerio: boolean,
    esPrincipal: boolean,
    horaCorte: string
  ) => {
    setValue('periodos', hora)
    setValue('cantidadPeriodos', periodos)
    setValue('esRefrigerio', esRefrigerio)
    setValue('esPrincipal', esPrincipal)
    setValue('horaCorte', horaCorte)
  }

  const cancelarCrearEditarHorario = () => {
    router.push('/admin/gestion-horarios/horarios')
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

  const obtenerFecha = (fecha: string | null) => {
    if (!fecha) return
    return LibreriaFechas.convertirFechaDJS(fecha)
  }

  useEffect(() => {
    obtenerFecha(getValues('fechaInicio'))
  }, [watch('fechaInicio')])

  useEffect(() => {
    obtenerFecha(getValues('fechaFin'))
  }, [watch('fechaFin')])

  const BotonesAccion = () => {
    return (
      <CustomDialogActions>
        <Grid item justifyContent={'center'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            onClick={cancelarCrearEditarHorario}
          >
            Cancelar
          </Button>
        </Grid>

        <Grid item display={'flex'} justifyContent={'flex-end'} gap={{ xs: 1 }}>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            type={'submit'}
          >
            Guardar
          </Button>
        </Grid>
      </CustomDialogActions>
    )
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={1}
      sx={{
        mb: 2,
        pb: 2,
      }}
    >
      <Typography variant="h6" fontWeight={600}>
        {`${accion} Horario`}
      </Typography>
      <form onSubmit={handleSubmit(guardarActualizarHorario)}>
        <Card
          sx={{
            p: 1,
            pb: 3,
            borderRadius: 2,
            boxShadow: 2,
            mb: 0,
          }}
        >
          <Grid container>
            <Grid item xs={12} md={6} p={{ xs: 1, md: 2 }}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                inputProps={{ maxLength: 40 }}
                label="Nombre"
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
            <Grid item xs={12} md={6} p={{ xs: 1, md: 2 }}>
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
            <Grid item xs={12} md={12} px={{ xs: 1, md: 2 }}>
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
        </Card>

        <TablaHorasPeriodos
          esPrincipalOriginal={getValues('esPrincipal')}
          esRefrigerioOriginal={getValues('esRefrigerio')}
          horaCorteOriginal={getValues('horaCorte')}
          items={getValues('periodos') ? getValues('periodos') : newObject}
          periodos={getValues('cantidadPeriodos')}
          control={control}
          getValues={getValues}
          setValueForm={setValue}
          guardar={guardarHoras}
        />

        <Card
          sx={{
            boxShadow: 2,
            borderRadius: 2,
          }}
        >
          <BotonesAccion />
        </Card>
      </form>
    </Box>
  )
}

export default VistaCrearHorario
