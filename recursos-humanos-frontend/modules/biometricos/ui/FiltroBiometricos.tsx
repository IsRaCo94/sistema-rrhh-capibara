import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import {
  FormInputDropdown,
  FormInputText,
} from '../../../common/components/ui/form'
import { TipoBiometrico } from '@/config'

export interface FiltroType {
  biometrico: string
  tipoBiometrico: string // AGETIC - ZKTECO - TODOS
}

export interface FiltroBiometricosType {
  filtroBiometrico: string
  filtroTipoBiometrico: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const Filtrobiometricos = ({
  filtroBiometrico,
  filtroTipoBiometrico,
  accionCorrecta,
}: FiltroBiometricosType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      biometrico: filtroBiometrico,
      tipoBiometrico: filtroTipoBiometrico,
    },
  })

  const biometricoFiltroWatch: string | undefined = watch('biometrico')
  const tipoBiometricoFiltroWatch: string | undefined = watch('tipoBiometrico')

  useEffect(() => {
    actualizacionFiltros({
      biometrico: biometricoFiltroWatch,
      tipoBiometrico: tipoBiometricoFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [biometricoFiltroWatch, tipoBiometricoFiltroWatch])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const listaOpcionesBiometricosTipo = [
    ...Object.entries(TipoBiometrico).map(([key, value]) => ({
      key: key,
      value: value,
      label: value,
    })),
    { key: 'TODOS', value: 'TODOS', label: 'TODOS' },
  ]

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid
        container
        direction="row"
        spacing={{ xs: 2, sm: 1, md: 2 }}
        display={'flex'}
        justifyContent={'space-between'}
      >
        <Grid item xs={12} sm={12} md={6}>
          <FormInputText
            id={'biometrico'}
            name={'biometrico'}
            control={control}
            label={'Buscar biométrico'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('biometrico', '')
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputDropdown
            id="tipoBiometrico"
            control={control}
            label="Tipo"
            name="tipoBiometrico"
            options={listaOpcionesBiometricosTipo}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
