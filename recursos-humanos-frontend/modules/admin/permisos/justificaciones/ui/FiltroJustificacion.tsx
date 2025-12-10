import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { FormInputText } from '../../../../../common/components/ui/form'

export interface FiltroType {
  justificacion: string
}

export interface FiltroJustificacionType {
  filtroJustificacion: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroJustificacion = ({
  filtroJustificacion,
  accionCorrecta,
}: FiltroJustificacionType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      justificacion: filtroJustificacion,
    },
  })

  const justificacionFiltro: string | undefined = watch('justificacion')

  useEffect(() => {
    actualizacionFiltros({
      justificacion: justificacionFiltro,
    })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justificacionFiltro])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputText
            id={'filtroJustificacion'}
            name={'justificacion'}
            control={control}
            label={'Buscar justificacion'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('justificacion', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
