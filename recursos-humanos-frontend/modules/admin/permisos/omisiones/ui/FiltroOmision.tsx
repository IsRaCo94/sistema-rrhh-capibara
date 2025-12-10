import { Box, Grid } from '@mui/material'
import {
  FormInputDate,
  FormInputText,
} from '../../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'

export interface FiltroType {
  cite: string
  fechaSolicitud: string
  fechaOmision: string
  solicitante: string
  unidadOrganizacional: string
}

export interface FiltroPermisoType {
  bandeja: 'APRBACION' | 'VERIFICACION' | 'OMISION_MARCADO'
  filtroCite?: string
  filtroFechaSolicitud?: string
  filtroFechaOmision?: string
  filtroSolicitante?: string
  filtroUnidadOrganizacional?: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroOmision = ({
  bandeja,
  filtroCite,
  filtroFechaSolicitud,
  filtroFechaOmision,
  filtroSolicitante,
  filtroUnidadOrganizacional,
  accionCorrecta,
}: FiltroPermisoType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      cite: filtroCite,
      fechaSolicitud: filtroFechaSolicitud,
      fechaOmision: filtroFechaOmision,
      solicitante: filtroSolicitante,
      unidadOrganizacional: filtroUnidadOrganizacional,
    },
  })

  const filtroCiteWatch: string = watch('cite')
  const filtroFechaSolicitudWatch: string = watch('fechaSolicitud')
  const filtroFecheOmisionWatch: string = watch('fechaOmision')
  const filtroSolicitanteWatch: string = watch('solicitante')
  const filtroUnidadOrganizacionalWatch: string = watch('unidadOrganizacional')

  useEffect(() => {
    actualizacionFiltros({
      cite: filtroCiteWatch,
      fechaSolicitud: filtroFechaSolicitudWatch,
      fechaOmision: filtroFecheOmisionWatch,
      solicitante: filtroSolicitanteWatch,
      unidadOrganizacional: filtroUnidadOrganizacionalWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroCiteWatch,
    filtroFechaSolicitudWatch,
    filtroFecheOmisionWatch,
    filtroSolicitanteWatch,
    filtroUnidadOrganizacionalWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        {bandeja !== 'VERIFICACION' && (
          <Grid item xs={12} sm={12} md={4}>
            <FormInputText
              id={'cite'}
              name={'cite'}
              control={control}
              label={'CITE'}
              bgcolor={'background.paper'}
            />
          </Grid>
        )}

        <Grid item xs={12} sm={12} md={4}>
          <FormInputDate
            id={'fechaSolicitud'}
            name={'fechaSolicitud'}
            control={control}
            label={'Fecha Solicitud'}
            bgcolor={'background.paper'}
          />
        </Grid>

        <Grid item xs={12} sm={12} md={4}>
          <FormInputDate
            id={'fechaOmision'}
            name={'fechaOmision'}
            control={control}
            label={'Fecha Omision'}
            bgcolor={'background.paper'}
          />
        </Grid>
        {bandeja !== 'OMISION_MARCADO' && (
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'solicitante'}
              name={'solicitante'}
              control={control}
              label={'Solicitante'}
              bgcolor={'background.paper'}
            />
          </Grid>
        )}
        {bandeja !== 'OMISION_MARCADO' && (
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'unidadOrganizacional'}
              name={'unidadOrganizacional'}
              control={control}
              label={'Unidad organizacional'}
              bgcolor={'background.paper'}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
