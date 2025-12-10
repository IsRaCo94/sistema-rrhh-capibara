import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { FormInputText } from '@/common/components/ui/form'

export interface FiltroType {
  flujo: string
}

export interface FiltroFlujoType {
  filtroFlujo: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroFlujo = ({
  filtroFlujo,
  accionCorrecta,
}: FiltroFlujoType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      flujo: filtroFlujo,
    },
  })

  const flujoFiltro: string | undefined = watch('flujo')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      flujo: flujoFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flujoFiltro])
  return (
    <Box>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={12}>
          <FormInputText
            id={'filtroFlujo'}
            name={'flujo'}
            control={control}
            label={''}
            placeholder="Buscar"
            bgcolor={'background.paper'}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
