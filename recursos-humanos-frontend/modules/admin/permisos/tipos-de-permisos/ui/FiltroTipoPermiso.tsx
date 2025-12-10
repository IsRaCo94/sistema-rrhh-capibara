import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { FormInputText } from '../../../../../common/components/ui/form'

export interface FiltroType {
  tipoPermiso: string
}

export interface FiltroTipoPermisoType {
  filtroTipoPermiso: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroTipoPermiso = ({
  filtroTipoPermiso,
  accionCorrecta,
}: FiltroTipoPermisoType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      tipoPermiso: filtroTipoPermiso,
    },
  })

  const tipoPermisoFiltro: string | undefined = watch('tipoPermiso')

  useEffect(() => {
    actualizacionFiltros({
      tipoPermiso: tipoPermisoFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoPermisoFiltro])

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
            id={'filtroTipoPermiso'}
            name={'tipoPermiso'}
            control={control}
            label={'Buscar tipo de permiso'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('tipoPermiso', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
