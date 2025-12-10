import { Box, Grid } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputText } from '../../../../common/components/ui/form'

export interface FiltroPersonalType {
  nombre: string
}

export interface FiltroPersonalUsuarioType {
  filtroPersonal: string
  accionCorrecta: (filtros: FiltroPersonalType) => void
  accionCerrar: () => void
}

export const FiltroPersonal = ({
  filtroPersonal,
  accionCorrecta,
}: FiltroPersonalUsuarioType) => {
  const { control, watch, setValue } = useForm<FiltroPersonalType>({
    defaultValues: {
      nombre: filtroPersonal,
    },
  })

  const filtroPersonalWatch: string = watch('nombre')

  const debounced = useDebouncedCallback((filtros: FiltroPersonalType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroPersonalType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      nombre: filtroPersonalWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroPersonalWatch])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'nombre'}
            name={'nombre'}
            control={control}
            label={'Nombre'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('nombre', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
