import { Box, Grid } from '@mui/material'
import { FormInputText } from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'

export interface FiltroType {
  entidad: string
}

export interface FiltroEntidadesType {
  filtroEntidad: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroEntidades = ({
  filtroEntidad,
  accionCorrecta,
}: FiltroEntidadesType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      entidad: filtroEntidad,
    },
  })

  const entidadFiltro: string | undefined = watch('entidad')

  useEffect(() => {
    actualizacionFiltros({
      entidad: entidadFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entidadFiltro])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputText
            id={'entidad'}
            name={'entidad'}
            control={control}
            label={'Buscar entidad'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('entidad', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
