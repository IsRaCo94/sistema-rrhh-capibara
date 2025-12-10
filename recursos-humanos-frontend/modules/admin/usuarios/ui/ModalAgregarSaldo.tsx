import { Box, Button, DialogContent, Grid } from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { AplicabilidadTipoPermiso, Constantes } from '@/config'
import { delay, InterpreteMensajes } from '@/common/utils'
import { CrearEditarSaldoVacacionesType } from '../types/saldoVacaciones'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { useForm } from 'react-hook-form'
import { FormInputText } from '@/common/components/ui/form'
import { imprimir } from '@/common/utils/imprimir'
import { PermisoSimpleType } from '../../permisos/types/tipoPermisoCRUDType'
interface CrearActualizarSaldoType {
  cancelarEditar: () => void
  editarFila?: any
  accionCorrecta: () => void
  accionCancelar: () => void
  loading: (cargando: boolean) => void
  permiso?: PermisoSimpleType
  idUsuario?: string
}

export const SaldoVacacionesForm = ({
  cancelarEditar,
  editarFila,
  accionCorrecta,
  accionCancelar,
  loading,
  permiso,
  idUsuario,
}: CrearActualizarSaldoType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const tieneGestion = permiso?.sigla === 'V'
  const tieneMes = permiso?.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL

  const { handleSubmit, control, trigger, setError, getValues } =
    useForm<CrearEditarSaldoVacacionesType>({
      defaultValues: {
        totalDias: editarFila?.totalDias ?? null,
        totalHoras: editarFila?.totalHoras ?? null,
        totalMinutos: editarFila?.totalMinutos ?? null,
        diasSaldo: editarFila?.diasSaldo ?? null,
        horasSaldo: editarFila?.horasSaldo ?? null,
        minutosSaldo: editarFila?.minutosSaldo ?? null,
        mes: editarFila?.mes ?? LibreriaFechas.obtenerMesActual() + 1,
      },
    })

  const convertirATotalMinutos = (
    dias: number,
    horas: number,
    minutos: number
  ) => {
    const diasNum = Number(dias)
    const horasNum = Number(horas)
    const minutosNum = Number(minutos)
    return diasNum * 24 * 60 + horasNum * 60 + minutosNum
  }
  const validarTotalMayorIgualSaldo = () => {
    const totalDias = getValues('totalDias') || 0
    const totalEnMinutos = convertirATotalMinutos(
      totalDias,
      getValues('totalHoras') || 0,
      getValues('totalMinutos') || 0
    )

    const saldoEnMinutos = convertirATotalMinutos(
      getValues('diasSaldo') || 0,
      getValues('horasSaldo') || 0,
      getValues('minutosSaldo') || 0
    )

    if (totalEnMinutos < saldoEnMinutos && totalDias < 41) {
      setError('totalMinutos', {
        type: 'manual',
        message: 'El Total debe ser mayor o igual al Saldo',
      })
      setError('totalHoras', {
        type: 'manual',
        message: 'El Total debe ser mayor o igual al Saldo',
      })
    }

    return (
      totalEnMinutos >= saldoEnMinutos ||
      'El Total debe ser mayor o igual al Saldo'
    )
  }

  const convertirValoresANumeros = (
    datos: CrearEditarSaldoVacacionesType
  ): CrearEditarSaldoVacacionesType => {
    return Object.fromEntries(
      Object.entries(datos).map(([key, value]) => [
        key,
        typeof value === 'number' || !isNaN(Number(value))
          ? Number(value)
          : value,
      ])
    )
  }

  const guardarActualizarSaldoVacaciones = async (
    datos: CrearEditarSaldoVacacionesType
  ) => {
    const datosConvertidos: CrearEditarSaldoVacacionesType =
      convertirValoresANumeros(datos)

    if (!editarFila) {
      datosConvertidos.idPermiso = permiso?.id
      datosConvertidos.idUsuario = idUsuario
    }

    if (tieneGestion && !editarFila) {
      datosConvertidos.diasSaldo = datosConvertidos.totalDias
      datosConvertidos.horasSaldo = datosConvertidos.totalHoras
      datosConvertidos.minutosSaldo = datosConvertidos.totalMinutos
    }

    if (!tieneMes) delete datosConvertidos.mes

    await guardarActualizarSaldosPeticion(datosConvertidos)
  }

  const guardarActualizarSaldosPeticion = async (
    datos: CrearEditarSaldoVacacionesType
  ) => {
    try {
      loading(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/saldo-permisos${
          !!editarFila ? `/${editarFila.id}` : '/crear'
        }`,
        tipo: !!editarFila ? 'patch' : 'post',
        body: datos,
      })

      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e: any) {
      imprimir(`Error al crear o actualizar saldo de permisos: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      accionCancelar()
    }
  }

  return (
    <Grid>
      <form onSubmit={handleSubmit(guardarActualizarSaldoVacaciones)}>
        <DialogContent>
          <Grid container item spacing={1} xs={12} md={12}>
            <Grid item xs={12} md={3}>
              <FormInputText
                size="small"
                id={'gestion'}
                control={control}
                name="gestion"
                label="Gestión"
                type="text"
                inputProps={{
                  placeholder: '2025',
                  inputMode: 'numeric',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    const currentYear = new Date().getFullYear()
                    const minYear = currentYear - 4

                    if (!/^\d{4}$/.test(value)) {
                      return 'El valor debe ser un año válido de 4 dígitos'
                    }

                    const year = parseInt(value, 10)
                    if (year < minYear || year > currentYear) {
                      return `El año debe estar entre ${minYear} y ${currentYear}`
                    }

                    return true
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormInputText
                size="small"
                id={'totalDias'}
                control={control}
                name="totalDias"
                label="Días"
                type="text"
                inputProps={{
                  placeholder: '15',
                  inputMode: 'numeric',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  validate: {
                    rango: (value) => {
                      const number = parseInt(value, 10)
                      return (
                        (number >= 0 && number <= 40) ||
                        'El valor debe estar entre 0 y 40'
                      )
                    },
                    totalVsSaldo: async () => {
                      await trigger([
                        'totalHoras',
                        'totalMinutos',
                        'diasSaldo',
                        'horasSaldo',
                        'minutosSaldo',
                      ])
                      return validarTotalMayorIgualSaldo()
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormInputText
                id={'totalHoras'}
                control={control}
                name="totalHoras"
                label="Horas"
                type="text"
                inputProps={{
                  placeholder: '0',
                  inputMode: 'numeric',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    const regex = /^[0-9]+$/

                    if (!regex.test(value)) {
                      return 'El valor debe contener solo números'
                    }

                    const number = parseInt(value, 10)

                    if (number < 0 || number > 7) {
                      return 'El valor debe estar entre 0 y 7'
                    }

                    return true
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormInputText
                id={'totalMinutos'}
                control={control}
                name="totalMinutos"
                label="Minutos"
                type="text"
                inputProps={{
                  placeholder: '0',
                  inputMode: 'numeric',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    const regex = /^[0-9]+$/

                    if (!regex.test(value)) {
                      return 'El valor debe contener solo números'
                    }

                    const number = parseInt(value, 10)

                    if (number < 0 || number > 59) {
                      return 'El valor debe estar entre 0 y 59'
                    }

                    return true
                  },
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mt: 2,
            justifyContent: 'flex-end',
          }}
        >
          <Button variant="outlined" onClick={cancelarEditar}>
            Cancelar
          </Button>
          <Button variant={'contained'} type={'submit'}>
            Guardar
          </Button>
        </Box>
      </form>
    </Grid>
  )
}
