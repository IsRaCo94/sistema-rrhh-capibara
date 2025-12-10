import { FormInputDropdown, FormInputText } from '@/common/components/ui/form'
import { Box, Grid } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'

export interface FiltroType {
  nombre: string
  estado: string
  funcionario: string
}

export interface FiltroPuestoType {
  filtroNombre: string
  filtroEstado: string
  filtroFuncionario: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroPuestos = ({
  filtroNombre,
  filtroEstado,
  filtroFuncionario,
  accionCorrecta,
}: FiltroPuestoType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroNombre,
      estado: filtroEstado,
      funcionario: filtroFuncionario,
    },
  })

  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]

  const nombreFiltro: string | undefined = watch('nombre')
  const estadoFiltro: string | undefined = watch('estado')
  const funcionarioFiltro: string | undefined = watch('funcionario')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      nombre: nombreFiltro || '',
      estado: estadoFiltro || '',
      funcionario: funcionarioFiltro || '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreFiltro, estadoFiltro, funcionarioFiltro])
  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={12}>
          <FormInputText
            id="nombre"
            name="nombre"
            label="Nombre del puesto"
            bgcolor="background.paper"
            control={control}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={12}>
          <FormInputText
            id="funcionario"
            name="funcionario"
            label="Nombre del funcionario"
            bgcolor="background.paper"
            control={control}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={12}>
          <FormInputDropdown
            id="estado"
            name="estado"
            control={control}
            label="Estado"
            options={opcionesEstado}
            bgcolor="background.paper"
          />
        </Grid>
      </Grid>
    </Box>
  )
}
