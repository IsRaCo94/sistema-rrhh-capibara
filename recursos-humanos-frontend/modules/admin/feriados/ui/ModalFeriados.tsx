import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { Box, Button, DialogContent, Grid } from '@mui/material'
import {
  FormInputDropdown,
  FormInputText,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearEditarFeriadosCRUDType,
  DepartamentoType,
  FeriadosCRUDType,
} from '../types/feriadosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'

export interface ModalFeriadoType {
  feriado: FeriadosCRUDType
  departamentos: DepartamentoType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalFeriado = ({
  feriado,
  departamentos,
  accionCorrecta,
  accionCancelar,
}: ModalFeriadoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, watch } = useForm<CrearEditarFeriadosCRUDType>(
    {
      defaultValues: {
        id: feriado?.id,
        nombre: feriado?.nombre,
        dia: feriado?.diaFeriado,
        mes: feriado?.mes,
        esFeriadoNacional: !!feriado?.esFeriadoNacional,
        departamento: {
          id: feriado?.departamento?.id,
          nombre: feriado?.departamento?.nombre,
        },
      },
    }
  )

  const mes = [
    { id: '1', nombre: 'Enero' },
    { id: '2', nombre: 'Febrero' },
    { id: '3', nombre: 'Marzo' },
    { id: '4', nombre: 'Abril' },
    { id: '5', nombre: 'Mayo' },
    { id: '6', nombre: 'Junio' },
    { id: '7', nombre: 'Julio' },
    { id: '8', nombre: 'Agosto' },
    { id: '9', nombre: 'Septiembre' },
    { id: '10', nombre: 'Octubre' },
    { id: '11', nombre: 'Noviembre' },
    { id: '12', nombre: 'Diciembre' },
  ]

  const guardarActualizarFeriado = async (
    data: CrearEditarFeriadosCRUDType
  ) => {
    await guardarActualizarFeriadosPeticion(data)
  }

  const guardarActualizarFeriadosPeticion = async (
    feriado: CrearEditarFeriadosCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados${
          feriado.id ? `/${feriado.id}` : ''
        }`,
        tipo: !!feriado.id ? 'patch' : 'post',
        body: {
          id: feriado.id,
          nombre: feriado.nombre,
          dia: String(feriado.dia),
          mes: String(feriado.mes),
          esFeriadoNacional: feriado.esFeriadoNacional,
          idDepartamento: feriado.esFeriadoNacional
            ? null
            : feriado.departamento.id,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar feriado`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(guardarActualizarFeriado)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="column" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre"
                type="text"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    const regex = /^[A-Za-z0-9áéíóúñÁÉÍÓÚÑ\s]+$/
                    if (!regex.test(value)) {
                      return 'El nombre contiene caracteres no permitidos.'
                    }
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'dia'}
                control={control}
                name="dia"
                label="Día"
                disabled={loadingModal}
                inputProps={{
                  maxLength: 2,
                  placeholder: '00',
                }}
                rules={{
                  required: 'Este campo es requerido',
                  pattern: {
                    value: /^(0*[1-9]|[1-2]\d|30|31)$/,
                    message: 'Día inválido.',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDropdown
                id={'mes'}
                control={control}
                name="mes"
                label="Mes"
                disabled={loadingModal}
                options={mes.map((m) => ({
                  key: m.id,
                  value: m.id,
                  label: m.nombre,
                }))}
                rules={{
                  required: 'Este campo es requerido',
                  pattern: {
                    value: /^(0*[1-9]|1[012])$/,
                    message: 'Mes inválido.',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="column" spacing={{ xs: 2, sm: 1, md: 2 }}>
            {!watch('esFeriadoNacional') && (
              <Grid item xs={12} sm={12} md={6}>
                <FormInputDropdown
                  id={'departamento'}
                  control={control}
                  name="departamento.id"
                  label="Departamento"
                  disabled={loadingModal}
                  options={departamentos.map((dep) => ({
                    key: dep.id,
                    value: dep.id,
                    label: dep.nombre,
                  }))}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            )}
          </Grid>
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
        <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
          Guardar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
