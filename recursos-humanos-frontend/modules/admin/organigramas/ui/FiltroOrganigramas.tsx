import { Box, Grid } from '@mui/material'
import { FormInputText } from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'

export interface FiltroType {
  organigrama: string
}

export interface FiltroOrganigramasType {
  filtroOrganigrama: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroOrganigramas = ({
  filtroOrganigrama,
  accionCorrecta,
}: FiltroOrganigramasType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      organigrama: filtroOrganigrama,
    },
  })

  const organigramaFiltro: string | undefined = watch('organigrama')

  useEffect(() => {
    actualizacionFiltros({
      organigrama: organigramaFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organigramaFiltro])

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
            id={'organigrama'}
            name={'organigrama'}
            control={control}
            label={'Buscar organigrama'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('organigrama', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
