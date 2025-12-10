import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Grid } from '@mui/material'
import { FormInputText } from '../../../common/components/ui/form'

import { useDebouncedCallback } from 'use-debounce'

export interface FiltroType {
  usuario: string
}

export interface FiltroUsuarioBiometricoType {
  filtroUsuario: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroUsuariosBiometricos = ({
  filtroUsuario,
  accionCorrecta,
}: FiltroUsuarioBiometricoType) => {
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      usuario: filtroUsuario,
    },
  })

  const filtroUsuarioWatch: string = watch('usuario')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      usuario: filtroUsuarioWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroUsuarioWatch])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'nombre'}
            name={'usuario'}
            control={control}
            label={'Nombre'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('usuario', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
