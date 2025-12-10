import { Box, Grid } from '@mui/material'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputDropdown, FormInputText } from '@/common/components/ui/form'

export interface FiltroType {
  cargo: string
  haberMensual: string
  estado: string
}

export interface FiltroEscalaSalarialType {
  filtroCargo: string
  filtroEstado: string
  filtroHaberMensual: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroEscalasSalariales = ({
  filtroCargo,
  filtroHaberMensual,
  filtroEstado,
  accionCorrecta,
}: FiltroEscalaSalarialType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      cargo: filtroCargo,
      estado: filtroEstado,
      haberMensual: filtroHaberMensual,
    },
  })

  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const cargoFiltroWatch: string | undefined = watch('cargo')
  const estadoFiltroWatch: string | undefined = watch('estado')
  const haberMensualFiltroWatch: string | undefined = watch('haberMensual')

  useEffect(() => {
    actualizacionFiltros({
      cargo: cargoFiltroWatch,
      estado: estadoFiltroWatch,
      haberMensual: haberMensualFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargoFiltroWatch, estadoFiltroWatch, haberMensualFiltroWatch])
  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 22, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputText
            id="cargo"
            name="cargo"
            control={control}
            label="Cargo"
            bgcolor="background.paper"
            variant="outlined"
            clearable
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputText
            id="haberMensual"
            name="haberMensual"
            control={control}
            label="Haber mensual"
            bgcolor="background.paper"
            variant="outlined"
            clearable
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDropdown
            id="estado"
            name="estado"
            control={control}
            label="Estado"
            options={opcionesEstado}
            bgcolor="background.paper"
            clearable
          />
        </Grid>
      </Grid>
    </Box>
  )
}
