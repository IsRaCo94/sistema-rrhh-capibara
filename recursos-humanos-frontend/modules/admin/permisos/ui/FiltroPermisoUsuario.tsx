import { Box, Grid } from '@mui/material'
import {
  FormInputDate,
  FormInputDropdownMultiple,
  FormInputText,
} from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { ArrayEstadosPermisos } from '../../../../config'

export interface FiltroType {
  tipoPermiso: string[]
  cite: string
  fechaAprobacion: string
  estado: string[]
  fechaSolicitud: string
}

export interface FiltroPermisoType {
  bandeja: 'SOLICITADO' | 'OBSERVADO' | 'APROBADO'
  tipoPermisosData: Array<any>
  filtroTipoPermiso: string[]
  filtroCite?: string
  filtroFechaAprobacion: string
  filtroEstado: string[]
  filtroFechaSolicitud: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroPermisoUsuario = ({
  tipoPermisosData,
  filtroTipoPermiso,
  filtroCite,
  filtroFechaAprobacion,
  filtroEstado,
  filtroFechaSolicitud,
  accionCorrecta,
}: FiltroPermisoType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      tipoPermiso: filtroTipoPermiso,
      cite: filtroCite,
      fechaAprobacion: filtroFechaAprobacion,
      estado: filtroEstado,
      fechaSolicitud: filtroFechaSolicitud,
    },
  })

  const filtroTipoPermisoWatch: string[] = watch('tipoPermiso')
  const filtroCiteWatch: string = watch('cite')
  const filtroFechaAprobacionWatch: string = watch('fechaAprobacion')
  const filtroEstadoWatch: string[] = watch('estado')
  const filtroFechaSolicitudWatch: string = watch('fechaSolicitud')
  useEffect(() => {
    actualizacionFiltros({
      tipoPermiso: filtroTipoPermisoWatch,
      cite: filtroCiteWatch,
      fechaAprobacion: filtroFechaAprobacionWatch,
      estado: filtroEstadoWatch,
      fechaSolicitud: filtroFechaSolicitudWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroTipoPermisoWatch,
    filtroCiteWatch,
    filtroFechaAprobacionWatch,
    filtroEstadoWatch,
    filtroFechaSolicitudWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box>
      <Grid
        container
        direction="row"
        sx={{ borderRadius: 2, p: 2, gap: 1 }}
        bgcolor={'background.paper'}
      >
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDropdownMultiple
            id={'tipoPermiso'}
            name={'tipoPermiso'}
            control={control}
            label={'Permiso'}
            options={tipoPermisosData.map((tipoPermiso) => ({
              key: tipoPermiso.id,
              value: tipoPermiso.id,
              label: tipoPermiso.nombre,
            }))}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={2}>
          <FormInputDate
            id={'fechaModificacion'}
            name={'fechaSolicitud'}
            control={control}
            label={'Fecha creación'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={2}>
          <FormInputText
            id={'cite'}
            name={'cite'}
            control={control}
            label={'Cite'}
          />
        </Grid>

        <Grid item xs={12} sm={12} md={2}>
          <FormInputDate
            id={'fechaModificacion'}
            name={'fechaAprobacion'}
            control={control}
            label={'Fecha aprobación'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={2.65}>
          <FormInputDropdownMultiple
            id={'estado'}
            name={'estado'}
            control={control}
            label={'estado'}
            bgcolor={'background.paper'}
            options={ArrayEstadosPermisos.map((estado) => ({
              key: `${estado.value}`,
              value: estado.value,
              label: estado.value,
            }))}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
