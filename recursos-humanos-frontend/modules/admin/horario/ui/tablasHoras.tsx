import {
  Alert,
  Box,
  Card,
  Checkbox,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import {
  CrearHorariosCRUDType,
  HoraCRUDType,
  TypeConfig,
} from '../types/CrearEditarHorarioType'
import { useAlerts, useSession } from '../../../../common/hooks'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { IconoTooltip } from '../../../../common/components/ui'
import { InfoTooltip } from '@/common/components/ui/InfoTooltip'
import { FormInputDate, FormInputText } from '@/common/components/ui/form'
import { Control, UseFormGetValues, UseFormSetValue } from 'react-hook-form'
import { Constantes } from '@/config'
import { InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
export interface tablaHoraPeriodosType {
  esPrincipalOriginal: boolean
  esRefrigerioOriginal: boolean
  horaCorteOriginal?: string
  items: HoraCRUDType[]
  periodos: number | undefined
  control: Control<CrearHorariosCRUDType>
  getValues: UseFormGetValues<CrearHorariosCRUDType>
  setValueForm: UseFormSetValue<CrearHorariosCRUDType>
  guardar: (
    horas: HoraCRUDType[],
    periodos: number,
    esRefrigerio: boolean,
    esPrincipal: boolean,
    horaCorte: string
  ) => void
}
export const TablaHorasPeriodos = ({
  esPrincipalOriginal,
  esRefrigerioOriginal,
  horaCorteOriginal,
  items,
  periodos,
  control,
  getValues,
  setValueForm,
  guardar,
}: tablaHoraPeriodosType) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [desactivado, setDesactivado] = useState(false)
  const [config, setConfig] = useState<TypeConfig[]>([])
  const [esRefrigerio, setEsRefrigerio] =
    useState<boolean>(esRefrigerioOriginal)
  const [esPrincipalFecha, setEsPrincipalFecha] =
    useState<boolean>(esPrincipalOriginal)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [data, setData] = useState<HoraCRUDType[]>(items)
  const [elementos, setCantidadElementos] = useState(periodos ? periodos : 2)
  const emptyObject = {
    id: elementos + 1,
    horaEntrada: '08:30',
    entradaMaxima: '09:30',
    entradaMinima: '06:00',
    horaSalida: '12:30',
    salidaMaxima: '13:00',
    salidaMinima: '12:30',
    minutosTolerancia: '5',
    incluirMinutosTolerancia: true,
  }

  const [horaCorte, setHoraCorte] = useState(horaCorteOriginal)

  const obtenerConfigPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/configuracion-sistema/cantidad-maxima-periodos`,
      })
      setConfig(respuesta.datos?.filas)
    } catch (e) {
      imprimir(`Error al obtener configuraciones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
    }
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

  const handleInputChange = (values: string, id: any, field: string) => {
    let value = values
    value = values.replace(/[^0-9:]/g, (match) => {
      return /^[0-9:]$/.test(match) ? match : ''
    })
    const updatedData = data.map((row) => {
      if (row.id === id) {
        return {
          ...row,
          [field]: value,
        }
      }
      return row
    })
    setData(updatedData)
  }

  const handleInputChangeBoolean = (value: boolean, id: any, field: string) => {
    const updatedData = data.map((row) => {
      if (row.id === id) {
        return {
          ...row,
          [field]: value,
        }
      }
      return row
    })
    setData(updatedData)
  }

  const configCantidadPeridos: TypeConfig[] = config.filter(
    (Obj) => Obj.definicion === Constantes.cantidadPeriodos
  )

  let arrayDinamico: number[] = Array(elementos).fill(null)

  const eliminarElemento = async (i: number) => {
    arrayDinamico.splice(i, 1)
    setData(data.filter((item, index) => index !== i))
    setCantidadElementos(elementos - 1)
  }

  const aumentarCantidadElementos = async () => {
    const nuevoElemento = {
      id: data.length + 1,
      horaEntrada: '08:30',
      entradaMaxima: '09:30',
      entradaMinima: '06:00',
      horaSalida: '12:30',
      salidaMaxima: '13:00',
      salidaMinima: '12:30',
      minutosTolerancia: '5',
      incluirMinutosTolerancia: true,
    }
    setData([...data, nuevoElemento])
    setCantidadElementos(elementos + 1)
  }
  
  const saveItem = (
    data: HoraCRUDType[],
    elementos: number,
    esRefrigerio: boolean,
    esPrincipal: boolean,
    horaCorte?: string
  ) => {
    guardar(data, elementos, esRefrigerio, esPrincipal, horaCorte ?? '')
  }

  useEffect(() => {
    obtenerConfigPeticion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    saveItem(data, elementos, esRefrigerio, esPrincipalFecha, horaCorte)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, elementos, esRefrigerio])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value
    if (!/^[0-9]\d*(\.\d+)?$/.test(inputValue)) {
      setError('(Formato Incorrecto) Solo admite números')
    } else if (inputValue.length > 3) {
      setError(
        '(Formato Incorrecto) Este campo solo admite números (3 dígitos)'
      )
    } else if (inputValue.length === 0) {
      setError('Este campo es requerido')
    } else {
      setError('')
    }
    setValue(inputValue)
  }

  const handleChecboxChangeRefrigerio = (value: boolean) => {
    setEsRefrigerio(value)
    if (!value) {
      setValueForm('horasTrabajo', 0)
    }
  }

  const handleChecboxChangePrincipal = (value: boolean) => {
    setEsPrincipalFecha(value)
    setValueForm('esPrincipal', !esPrincipalFecha)
  }

  const tablaPeriodos = arrayDinamico.map((_, index) => {
    return (
      <Grid
        key={index}
        container
        direction="column"
        xs={12}
        sm={12}
        md={12}
        lg={arrayDinamico.length > 1 ? 5.9 : 12}
      >
        <Grid
          container
          direction="column"
          sx={{
            width: '100%',
            padding: 2,
            borderRadius: 2,
            boxShadow: 2,
          }}
        >
          <Grid
            container
            direction="row"
            sx={{ xs: 12, md: 12 }}
            justifyContent={'space-between'}
          >
            <Typography
              variant={'subtitle2'}
              display="flex"
              flexDirection="row"
              alignItems={'center'}
              justifyContent={'space-between'}
              sx={{ fontWeight: '600' }}
              color={'text.secondary'}
            >
              Periodo Nro. {data !== undefined ? index + 1 : ''}
            </Typography>
            <Grid>
              {elementos > 1 ? (
                <IconoTooltip
                  color="error"
                  id={'botonBorrarHorario'}
                  titulo={'Borrar periodo'}
                  key={'accionFiltrarUsuarioToggle'}
                  icono={'delete'}
                  desactivado={desactivado}
                  name={'Borrar periodo'}
                  accion={() => {
                    if (elementos > 1) {
                      eliminarElemento(index)
                    } else {
                      setDesactivado(true)
                      Alerta({
                        mensaje: `No puedes tener menos de un periodo`,
                        variant: 'warning',
                      })
                    }
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: '30px',
                    height: '30px',
                  }}
                ></Box>
              )}
            </Grid>
          </Grid>

          <Grid container>
            <Grid
              container
              direction="row"
              sx={{ padding: '5px', xs: 12, md: 12 }}
              justifyContent={'space-between'}
              color={'text.secondary'}
            >
              <Typography variant={'subtitle2'}>Datos de entrada</Typography>
            </Grid>
            <Grid
              container
              direction="row"
              sx={{ padding: '5px', xs: 12, md: 12 }}
              justifyContent={'space-around'}
            >
              <Grid
                item
                xs={12}
                md={4}
                display={'flex'}
                justifyContent={'center'}
              >
                <TextField
                  value={data[index].entradaMinima}
                  placeholder="23:59"
                  type="hour"
                  onChange={(e) =>
                    handleInputChange(
                      e.target.value.toString(),
                      data[index].id ?? '',
                      'entradaMinima'
                    )
                  }
                  error={
                    !LibreriaFechas.errorHorasMinimo(
                      data[index].horaEntrada,
                      data[index].entradaMinima
                    )
                  }
                  helperText={
                    !LibreriaFechas.errorHorasMinimo(
                      data[index].horaEntrada,
                      data[index].entradaMinima
                    )
                      ? 'Debe ser Menor o Igual a Hora Entrada'
                      : ''
                  }
                  sx={{
                    width: '160px',
                  }}
                  label="Entrada mínima"
                  variant="outlined"
                  defaultValue={data[index].entradaMinima}
                />
              </Grid>
              <Grid
                item
                xs={12}
                md={4}
                display={'flex'}
                justifyContent={'center'}
              >
                <TextField
                  value={data[index].horaEntrada}
                  placeholder="23:59"
                  type="hour"
                  onChange={(e) =>
                    handleInputChange(
                      e.target.value.toString(),
                      data[index].id ?? '',
                      'horaEntrada'
                    )
                  }
                  error={
                    !LibreriaFechas.errorHoras(data[index].horaEntrada, '00:00')
                  }
                  helperText={
                    !LibreriaFechas.errorHoras(data[index].horaEntrada, '00:00')
                      ? 'Error de hora'
                      : ''
                  }
                  sx={{
                    width: '160px',
                  }}
                  label="Hora entrada"
                  variant="outlined"
                  defaultValue={data[index].horaEntrada}
                />
              </Grid>
              <Grid
                item
                xs={12}
                md={4}
                display={'flex'}
                justifyContent={'center'}
              >
                <TextField
                  value={data[index].entradaMaxima}
                  placeholder="23:59"
                  type="hour"
                  onChange={(e) =>
                    handleInputChange(
                      e.target.value.toString(),
                      data[index].id ?? '',
                      'entradaMaxima'
                    )
                  }
                  error={
                    !LibreriaFechas.errorHoras(
                      data[index].entradaMaxima,
                      data[index].horaEntrada
                    )
                  }
                  helperText={
                    !LibreriaFechas.errorHoras(
                      data[index].entradaMaxima,
                      data[index].horaEntrada
                    )
                      ? 'Debe ser Mayor a Hora Entrada'
                      : ''
                  }
                  sx={{
                    width: '160px',
                  }}
                  label="Entrada máxima"
                  variant="outlined"
                  defaultValue={data[index].entradaMaxima}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
            color={'text.secondary'}
          >
            <Typography variant={'subtitle2'}>Datos de salida</Typography>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-around'}
          >
            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].salidaMinima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'salidaMinima'
                  )
                }
                error={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaSalida,
                    data[index].salidaMinima
                  )
                }
                helperText={
                  !LibreriaFechas.errorHorasMinimo(
                    data[index].horaSalida,
                    data[index].salidaMinima
                  )
                    ? 'Debe ser Menor o Igual a Hora Salida'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Salida mínima"
                variant="outlined"
                defaultValue={data[index].salidaMinima}
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].horaSalida}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'horaSalida'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(
                    data[index].horaSalida,
                    data[index].horaEntrada
                  )
                }
                helperText={
                  !LibreriaFechas.errorHoras(
                    data[index].horaSalida,
                    data[index].horaEntrada
                  )
                    ? 'Debe ser Mayor a la Hora de Entrada'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Hora salida"
                variant="outlined"
                defaultValue={data[index].horaSalida}
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={4}
              display={'flex'}
              justifyContent={'center'}
            >
              <TextField
                value={data[index].salidaMaxima}
                placeholder="23:59"
                type="hour"
                onChange={(e) =>
                  handleInputChange(
                    e.target.value.toString(),
                    data[index].id ?? '',
                    'salidaMaxima'
                  )
                }
                error={
                  !LibreriaFechas.errorHoras(
                    data[index].salidaMaxima,
                    data[index].horaSalida
                  )
                }
                helperText={
                  !LibreriaFechas.errorHoras(
                    data[index].salidaMaxima,
                    data[index].horaSalida
                  )
                    ? 'Debe ser Mayor a Hora Salida'
                    : ''
                }
                sx={{
                  width: '160px',
                }}
                label="Salida máxima"
                variant="outlined"
                defaultValue={data[index].salidaMaxima}
              />
            </Grid>
          </Grid>

          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-between'}
            color={'text.secondary'}
          >
            <Typography variant={'subtitle2'}>Datos de tolerancia</Typography>
          </Grid>
          <Grid
            container
            direction="row"
            sx={{ padding: '5px', xs: 12, md: 12 }}
            justifyContent={'space-around'}
            alignItems={'center'}
          >
            <Grid item display="flex" flexDirection="row" alignItems={'center'}>
              <Typography variant={'subtitle2'}>Minutos tolerancia</Typography>
              <TextField
                sx={{ maxWidth: '100px', margin: '6px' }}
                type="number"
                value={data[index] ? data[index].minutosTolerancia : value}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  const inputValue = event.target.value
                  handleChange(event)
                  handleInputChange(
                    inputValue,
                    data[index] !== undefined ? data[index].id : '',
                    'minutosTolerancia'
                  )
                }}
                error={!!error}
                helperText={error}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item display="flex" flexDirection="row" alignItems={'center'}>
              <Checkbox
                defaultChecked={data[index].incluirMinutosTolerancia}
                onChange={(e) =>
                  handleInputChangeBoolean(
                    e.target.checked,
                    data[index] !== undefined ? data[index].id : '',
                    'incluirMinTolerancia'
                  )
                }
              />
              <Typography variant={'subtitle2'}>
                Incluir minutos de tolerancia
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    )
  })

  return (
    <>
      <Grid container gap={1} justifyContent={'space-between'} mb={2}>
        <Grid sm={12} md={5.9} mt={2}>
          <Card
            sx={{
              p: 1,
              py: 2,
              borderRadius: 2,
              boxShadow: 2,
              height: '100%',
            }}
          >
            <Grid item px={{ xs: 1, md: 2 }} mb={1}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Duración
              </Typography>
            </Grid>

            <Grid item container>
              <Grid item xs={12} md={12} px={{ xs: 1, md: 2 }} mb={2}>
                <Grid
                  item
                  display="flex"
                  flexDirection="row"
                  alignItems={'center'}
                >
                  <Checkbox
                    defaultChecked={esPrincipalFecha}
                    onChange={(e) =>
                      handleChecboxChangePrincipal(e.target.checked)
                    }
                  />
                  <Typography variant={'subtitle2'}>
                    Es horario principal (por defecto)
                  </Typography>
                </Grid>
              </Grid>
              {esPrincipalFecha && (
                <Grid item xs={12} md={12} px={{ xs: 1, md: 2 }} mb={2}>
                  <Alert severity="info">
                    <Typography variant="subtitle2">
                      Si el horario es por defecto la fecha fin no es requerida
                    </Typography>
                  </Alert>
                </Grid>
              )}
              <Grid item container>
                <Grid item xs={12} md={6} px={{ xs: 1, md: 2 }}>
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
                <Grid item xs={12} md={6} px={{ xs: 1, md: 2 }}>
                  <FormInputDate
                    id="fechaFin"
                    name="fechaFin"
                    control={control}
                    label="Fin"
                    disabled={esPrincipalFecha}
                    minDate={obtenerFecha(getValues('fechaInicio'))}
                    rules={{
                      validate: (value) => {
                        if (esPrincipalFecha && value) {
                          return 'Este campo es requerido'
                        }
                        return true
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Card>
        </Grid>
        <Grid sm={12} md={5.9} mt={2}>
          <Card
            sx={{
              p: 1,
              py: 2,
              borderRadius: 2,
              boxShadow: 2,
              height: '100%',
            }}
          >
            <Grid item px={{ xs: 1, md: 2 }} mb={1}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Pago de refrigerio
              </Typography>
            </Grid>

            <Grid item container>
              <Grid item xs={12} md={12} px={{ xs: 1, md: 2 }} mb={2}>
                <Grid
                  item
                  display="flex"
                  flexDirection="row"
                  alignItems={'center'}
                >
                  <Checkbox
                    defaultChecked={esRefrigerio}
                    onChange={(e) =>
                      handleChecboxChangeRefrigerio(e.target.checked)
                    }
                  />
                  <Typography variant={'subtitle2'}>
                    Pago de refrigerio
                  </Typography>
                </Grid>

                <Grid
                  item
                  display="flex"
                  flexDirection="row"
                  sx={{ padding: '5px', xs: 12, md: 12 }}
                  justifyContent={'space-around'}
                  alignItems={'center'}
                >
                  <Typography variant={'subtitle2'}>
                    Horas de trabajo
                  </Typography>
                  <Grid item xs={4} md={4}>
                    <FormInputText
                      id={'horasTrabajo'}
                      control={control}
                      name="horasTrabajo"
                      label=""
                      disabled={!esRefrigerio}
                      type="number"
                      inputProps={{ min: 0 }}
                      rules={{
                        required: esRefrigerio
                          ? 'Este campo es requerido'
                          : false,
                        maxLength: {
                          value: 2,
                          message: 'Máximo de 2 caracteres',
                        },
                        validate: (value) => {
                          if (Number(value) > 8) {
                            return 'Las horas de trabajo máximo es 8.'
                          }
                          if (Number(value) < 0) {
                            return 'No se aceptan horas negativas.'
                          }
                          if (esRefrigerio && Number(value) <= 0) {
                            return 'Debe especificar las horas de trabajo mínimo para refrigerio.'
                          }
                        },
                      }}
                    />
                  </Grid>
                  <Grid
                    item
                    display="flex"
                    flexDirection="row"
                    alignItems={'center'}
                  >
                    <InfoTooltip
                      texto={
                        'Es necesario especificar la cantidad mínima de horas de trabajo para recibir el pago del refrigerio.'
                      }
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Card>
        </Grid>
      </Grid>
      <Card
        sx={{
          p: 2,
          borderRadius: 2,
          boxShadow: 2,
          mb: 2,
        }}
      >
        <Grid item container justifyContent={'space-between'}>
          <Grid item px={{ xs: 1, md: 2 }} mb={1} alignContent={'center'}>
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              Detalle de periodos
            </Typography>
          </Grid>
          <Grid item>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                margin: '0px 3.6px 0px 0px',
              }}
            >
              <IconoTooltip
                id={'botonAdicionarPeriodo'}
                icono={'add_circle'}
                titulo={'Agregar periodo'}
                name={'Agregar periodo'}
                accion={() => {
                  const maxPeriodos = configCantidadPeridos?.[0]?.configuracionDefault 
                    ? parseInt(configCantidadPeridos[0].configuracionDefault) 
                    : 10
                  
                  if (elementos < maxPeriodos) {
                    aumentarCantidadElementos()
                    setDesactivado(false)
                  } else {
                    Alerta({
                      mensaje: `No puedes crear más de ${maxPeriodos} periodos`,
                      variant: 'warning',
                    })
                  }
                }}
              />
            </Box>
          </Grid>
        </Grid>
        <Grid
          container
          display={'flex'}
          p={1}
          gap={2}
          justifyContent={'space-between'}
        >
          {tablaPeriodos}
        </Grid>
        {tablaPeriodos.length === 1 && (
          <Grid
            container
            display={'flex'}
            p={1}
            gap={2}
            justifyContent={'space-between'}
          >
            <Card
              sx={{
                p: 2,
                borderRadius: 2,
                boxShadow: 2,
                width: '100%',
              }}
            >
              <Grid container alignItems="center" spacing={1}>
                <Grid item>
                  <Typography variant="subtitle2">
                    Hora de corte 1/2 de periodo
                  </Typography>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" width="100px">
                    <FormInputText
                      id="horaCorte"
                      name="horaCorte"
                      control={control}
                      label=""
                      type="hour"
                      placeholder="00:00"
                      onChange={(e) => setHoraCorte(e.target.value)}
                      rules={{
                        required: 'Este campo es requerido',
                        pattern: {
                          value: /^([01]\d|2[0-3]):([0-5]\d)$/,
                          message: 'Formato de hora inválido (HH:mm)',
                        },
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Card>
          </Grid>
        )}
      </Card>
    </>
  )
}
