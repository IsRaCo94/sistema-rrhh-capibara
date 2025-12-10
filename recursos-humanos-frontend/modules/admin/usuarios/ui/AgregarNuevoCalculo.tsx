import { Grid, Button, Box, DialogContent } from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import {
  CrearCalculoSistemaType,
  CrearEditarSaldoVacacionesType,
} from '../types/saldoVacaciones'
import { delay, InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { FormInputDate, FormInputText } from '@/common/components/ui/form'
import { useForm } from 'react-hook-form'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'

interface CrearActualizarSaldoType {
  accionCorrecta: () => void
  accionCancelar: () => void
  loading: (cargando: boolean) => void
  idSaldo: string
  idPermiso: string
  idUsuario: string
  gestion: number
  cas: number | null
}

export const AgregarSaldoVacacion = ({
  accionCorrecta,
  accionCancelar,
  loading,
  idSaldo,
  idPermiso,
  idUsuario,
}: CrearActualizarSaldoType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const { handleSubmit, control } = useForm<CrearCalculoSistemaType>({})

  const guardarActualizarSaldoVacaciones = async (
    datos: CrearCalculoSistemaType
  ) => {
    datos.idSaldo = idSaldo
    datos.idPermiso = idPermiso
    datos.idUsuario = idUsuario
    datos.diasGestion = Number(datos.diasGestion)

    datos.fechaRespaldo = modificarFechaRespaldo(datos.fechaRespaldo)

    await guardarActualizarSaldosPeticion(datos)
  }

  const guardarActualizarSaldosPeticion = async (
    datos: CrearEditarSaldoVacacionesType
  ) => {
    try {
      loading(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/saldo-permisos/registrar-calculo`,
        tipo: 'post',
        body: datos,
      })

      accionCorrecta()
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e: any) {
      imprimir(`Error al crear o actualizar saldo de permisos: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      accionCancelar()
    }
  }

  const modificarFechaRespaldo = (fechaInicial: string) => {
    const fecha = new Date(fechaInicial)

    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')
    const fechaFormateada = `${anio}-${mes}-${dia}`
    return fechaFormateada
  }

  return (
    <Grid>
      <form onSubmit={handleSubmit(guardarActualizarSaldoVacaciones)}>
        <DialogContent>
          <Grid
            container
            item
            spacing={1}
            xs={12}
            md={12}
            sx={{ display: 'flex', justifyContent: 'center' }}
          >
            <Grid item xs={12} sm={12} md={4}>
              <FormInputDate
                id={'fechaRespaldo'}
                control={control}
                name="fechaRespaldo"
                label="Fecha de respaldo"
                maxDate={LibreriaFechas.obtenerFechaActual()}
                onChange={(value) => {
                  modificarFechaRespaldo(value?.toString())
                }}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormInputText
                size="small"
                id={'diasGestion'}
                control={control}
                name="diasGestion"
                label="Días por gestión"
                type="text"
                inputProps={{
                  placeholder: '15',
                  inputMode: 'numeric',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) =>
                    Number(value) <= 30 || 'Debe ser un menor a 30',
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormInputText
                id={'observacion'}
                control={control}
                name="observacion"
                label="Observación"
                type="text"
                inputProps={{
                  placeholder: 'CITE/0000/0000',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  pattern: {
                    value: /^[A-Za-z0-9\-\/]+$/,
                    message:
                      'Solo se permiten letras, números, guiones y barras',
                  },
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            mt: 1,
            justifyContent: 'flex-end',
          }}
        >
          <Button variant="text" sx={{ boxShadow: 2 }} onClick={accionCancelar}>
            Cancelar
          </Button>
          <Button variant={'contained'} sx={{ boxShadow: 2 }} type={'submit'}>
            Guardar
          </Button>
        </Box>
      </form>
    </Grid>
  )
}
