import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputText } from '../../../../common/components/ui/form'
import { useEffect } from 'react'

export interface FiltroType {
  buscar: string
}

export interface FiltroModalHorarioType {
  filtroHorario: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroHorarios = ({
  filtroHorario,
  accionCorrecta,
}: FiltroModalHorarioType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      buscar: filtroHorario,
    },
  })

  const filtroBuscarWatch: string = watch('buscar')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({ buscar: filtroBuscarWatch })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroBuscarWatch])

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'buscar'}
            name={'buscar'}
            control={control}
            label={'Filtro'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('buscar', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
