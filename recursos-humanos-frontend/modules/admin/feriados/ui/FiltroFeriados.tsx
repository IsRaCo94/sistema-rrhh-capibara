import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '../../../../common/components/ui/form'
import { useEffect } from 'react'
import { DepartamentoType } from '../types/feriadosCRUDTypes'
import { useDebouncedCallback } from 'use-debounce'
export interface FiltroType {
  nombre: string
  fechaFeriado: string
  tipo: string
  idDepartamento: string
}

export interface FiltrFeriadosType {
  filtroNombre: string
  filtroFechaFeriado: string
  filtroTipo: string
  filtroIdDepartamento: string
  departamentos: DepartamentoType[]
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroBusquedaFeriado = ({
  filtroNombre,
  filtroFechaFeriado,
  filtroTipo,
  filtroIdDepartamento,
  departamentos,
  accionCorrecta,
}: FiltrFeriadosType) => {
  const TipoArray: optionType[] = [
    { key: `${1}-tipo`, value: 'true', label: 'NACIONAL' },
    { key: `${2}-tipo`, value: 'false', label: 'DEPARTAMENTAL' },
  ]
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroNombre,
      fechaFeriado: filtroFechaFeriado,
      tipo: filtroTipo,
      idDepartamento: filtroIdDepartamento,
    },
  })

  const filtroNombreWatch: string = watch('nombre')
  const filtroFechaFeriadoWatch: string = watch('fechaFeriado')
  const filtroTipoWatch: string = watch('tipo')
  const filtroIdDepartamentoWatch: string = watch('idDepartamento')

  useEffect(() => {
    actualizacionFiltros({
      nombre: filtroNombreWatch,
      fechaFeriado: filtroFechaFeriadoWatch,
      tipo: filtroTipoWatch,
      idDepartamento: filtroIdDepartamentoWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroNombreWatch,
    filtroFechaFeriadoWatch,
    filtroTipoWatch,
    filtroIdDepartamentoWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputText
            id={'nombre'}
            name={'nombre'}
            control={control}
            label={'Nombre'}
            bgcolor={'background.paper'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id={'fechaFeriado'}
            name={'fechaFeriado'}
            control={control}
            label={'Fecha Feriado'}
            bgcolor={'background.paper'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDropdown
            id={'tipo'}
            name="tipo"
            control={control}
            label="Tipo"
            options={TipoArray}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('tipo', '')
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDropdown
            id={'alcance'}
            name="idDepartamento"
            control={control}
            label="Alcance"
            options={departamentos.map((departamento) => ({
              key: departamento.id,
              value: departamento.id,
              label: departamento.nombre,
            }))}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('idDepartamento', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
