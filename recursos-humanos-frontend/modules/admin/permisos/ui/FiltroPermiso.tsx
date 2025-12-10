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
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

export interface FiltroType {
  solicitante: string
  unidadOrganizacional: string
  tipoPermiso: string[]
  fechaAprobacion: string
  cite: string
  fechaSolicitud: string
  estado: string[]
}

export interface FiltroPermisoType {
  filtroSolicitante: string
  filtroUnidadOrganizacional: string
  filtroCite: string
  tipoPermisosData: Array<any>
  filtroTipoPermiso: string[]
  filtroFechaAprobado: string
  filtroFechaSolicitud: string
  filtroEstado: string[]
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroPermiso = ({
  filtroSolicitante,
  filtroUnidadOrganizacional,
  tipoPermisosData,
  filtroTipoPermiso,
  filtroFechaAprobado,
  filtroCite,
  filtroFechaSolicitud,
  filtroEstado,
  accionCorrecta,
}: FiltroPermisoType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      tipoPermiso: filtroTipoPermiso,
      solicitante: filtroSolicitante,
      unidadOrganizacional: filtroUnidadOrganizacional,
      fechaAprobacion: filtroFechaAprobado,
      cite: filtroCite,
      fechaSolicitud: filtroFechaSolicitud,
      estado: filtroEstado,
    },
  })

  const filtroSolicitanteWatch: string = watch('solicitante')
  const filtroUnidadOrganizacionalWatch: string = watch('unidadOrganizacional')
  const filtroTipoPermisoWatch: string[] = watch('tipoPermiso')
  const filtroFechaAprobacionWatch: string = watch('fechaAprobacion')
  const filtroCiteWatch: string = watch('cite')
  const filtroFechaSolicitudWatch: string = watch('fechaSolicitud')
  const filtroEstadoWatch: string[] = watch('estado')
  useEffect(() => {
    actualizacionFiltros({
      solicitante: filtroSolicitanteWatch,
      unidadOrganizacional: filtroUnidadOrganizacionalWatch,
      tipoPermiso: filtroTipoPermisoWatch,
      fechaAprobacion: filtroFechaAprobacionWatch,
      cite: filtroCiteWatch,
      fechaSolicitud: filtroFechaSolicitudWatch,
      estado: filtroEstadoWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroTipoPermisoWatch,
    filtroSolicitanteWatch,
    filtroFechaAprobacionWatch,
    filtroUnidadOrganizacionalWatch,
    filtroCiteWatch,
    filtroFechaSolicitudWatch,
    filtroEstadoWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Box sx={{ borderRadius: 2, p: 2 }} bgcolor={'background.paper'}>
      <Grid bgcolor={'background.paper'} container direction="row" spacing={2}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'solicitante'}
            name={'solicitante'}
            control={control}
            label={'Solicitante'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'unidadOrganizacional'}
            name={'unidadOrganizacional'}
            control={control}
            label={'Unidad Organizacional'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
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
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id={'fechaSolicitud'}
            name={'fechaSolicitud'}
            control={control}
            label={'Fecha creación'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputText
            id={'cite'}
            name={'cite'}
            control={control}
            label={'Cite'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id={'fechaAprobacion'}
            name={'fechaAprobacion'}
            control={control}
            label={'Fecha aprobación'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDropdownMultiple
            id={'estado'}
            name={'estado'}
            control={control}
            label={'Estado'}
            bgcolor={'background.paper'}
            options={ArrayEstadosPermisos.map((estado) => ({
              key: `${estado.value}`,
              value: estado.value,
              label: LibreriaCadena.reemplazarGuionBajoPorEspacio(estado.value),
            }))}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
