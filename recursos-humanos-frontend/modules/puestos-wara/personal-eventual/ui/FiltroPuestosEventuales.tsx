import {
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import { ParametroCRUDType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'
import { Box, Grid } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'

export interface FiltroType {
  asignacion: string
  haberMensual: number
  personal: string
  unidadOrganizacional: string
}

export interface FiltroPuestoEventualType {
  filtroAsignacion: string
  filtroHaberMensual: number
  filtroPersonal: string
  filtroUnidadOrganizacional: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  tiposAsignacion?: ParametroCRUDType[]
}

export const FiltroPuestosEventuales = ({
  filtroAsignacion,
  filtroHaberMensual,
  filtroPersonal,
  filtroUnidadOrganizacional,
  accionCorrecta,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  accionCerrar,
  tiposAsignacion,
}: FiltroPuestoEventualType) => {
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      asignacion: filtroAsignacion,
      haberMensual: filtroHaberMensual,
      personal: filtroPersonal,
      unidadOrganizacional: filtroUnidadOrganizacional,
    },
  })

  const personalWatch: string | undefined = watch('personal')
  const unidadOrganizacionalWatch: string | undefined = watch(
    'unidadOrganizacional'
  )
  const filtroAsignacionWatch: string | undefined = watch('asignacion')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }
  const filtrarElTipoTodos = (arrayTipos?: ParametroCRUDType[]) => {
    const arrayOptions: optionType[] = []
    if (!arrayTipos || arrayTipos.length === 0) {
      return arrayOptions
    }
    for (const tipo of arrayTipos) {
      if (tipo.nombre !== 'TODOS') {
        arrayOptions.push({
          key: `${tipo.id}-tipo`,
          value: tipo.nombre,
          label: tipo.nombre,
        })
      }
    }
    return arrayOptions
  }
  useEffect(() => {
    actualizacionFiltros({
      asignacion: filtroAsignacionWatch || '',
      haberMensual: filtroHaberMensual,
      personal: personalWatch || '',
      unidadOrganizacional: unidadOrganizacionalWatch || '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    personalWatch,
    filtroAsignacionWatch,
    filtroHaberMensual,
    unidadOrganizacionalWatch,
  ])
  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id="personal"
            name="personal"
            control={control}
            label="Personal"
            bgcolor="background.paper"
            variant="outlined"
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id="unidadOrganizacional"
            name="unidadOrganizacional"
            control={control}
            label="Unidad Organizacional"
            bgcolor="background.paper"
            variant="outlined"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <FormInputDropdown
            id="asignacion"
            name="asignacion"
            control={control}
            label="Tipo"
            bgcolor="background.paper"
            options={filtrarElTipoTodos(tiposAsignacion)}
            onClear={() => {
              setValue('asignacion', '')
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
