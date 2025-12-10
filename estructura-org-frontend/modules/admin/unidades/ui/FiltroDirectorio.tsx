import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Grid } from '@mui/material'
import { useDebouncedCallback } from 'use-debounce'
import { useSession } from '@/common/hooks'
import { Constantes } from '@/config/Constantes'
import {
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import { imprimir } from '@/common/utils/imprimir'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import {
  UnidadOrganizacionalEstado,
  RegionalEstado,
  RegionalType,
} from '../types/unidadOrganizacionalCRUDType'
import { useRouter } from 'next/router'

export interface FiltroType {
  nombre: string
  estado: string
  regional: optionType | undefined
}

export const estados = [
  { value: UnidadOrganizacionalEstado.ACTIVO, label: 'ACTIVO' },
  { value: UnidadOrganizacionalEstado.INACTIVO, label: 'INACTIVO' },
]

export interface FiltroModalUnidadType {
  tipoEntidadRegional: boolean | undefined
  filtroNombre: string
  filtroEstado: string
  filtroRegional: optionType | undefined
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroUnidadOrganizacional = ({
  tipoEntidadRegional,
  filtroNombre,
  filtroEstado,
  filtroRegional,
  accionCorrecta,
}: FiltroModalUnidadType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroNombre,
      estado: filtroEstado,
      regional: filtroRegional,
    },
  })

  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])
  const { sesionPeticion } = useSession()

  const filtroNombreWatch: string = watch('nombre')
  const filtroEstadoWatch: string = watch('estado')
  const filtroRegionalWatch: optionType | undefined = watch('regional')

  const router = useRouter()
  const { id } = router.query

  const debounced = useDebouncedCallback(
    // function
    (filtros: FiltroType) => {
      accionCorrecta(filtros)
    },
    // delay in ms
    1000
  )

  const obtenerRegionalesPeticion = async (filtroNombre?: string) => {
    try {
      setLoadingSelect(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regionales/filtrado/${id}`,
        params: {
          ...(filtroNombre?.length == 0 ? {} : { filtro: filtroNombre }),
          estado: RegionalEstado.ACTIVO,
        },
      })
      setRegionalesData(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
    }
    setLoadingSelect(false)
  }

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const debouncedRegional = useDebouncedCallback((filtroNombre: string) => {
    obtenerRegionalesPeticion(filtroNombre)
  }, 1000)

  useEffect(() => {
    if (tipoEntidadRegional) {
      obtenerRegionalesPeticion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoEntidadRegional])

  useEffect(() => {
    actualizacionFiltros({
      nombre: filtroNombreWatch,
      estado: filtroEstadoWatch,
      regional: filtroRegionalWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroNombreWatch, filtroEstadoWatch, filtroRegionalWatch])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'nombre'}
            name={'nombre'}
            control={control}
            label={'Nombre o sigla de la unidad organizacional'}
            bgcolor={'background.paper'}
            variant="outlined"
            clearable
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <FormInputDropdown
            id={'estado'}
            name="estado"
            control={control}
            label="Estado"
            bgcolor={'background.paper'}
            options={estados.map((estados) => ({
              key: estados.value,
              value: estados.value,
              label: estados.label,
            }))}
            clearable
          />
        </Grid>
        {tipoEntidadRegional && (
          <Grid item xs={12} sm={6} md={3}>
            <FormInputAutocomplete
              id={'regional'}
              loading={loadingSelect}
              control={control}
              name="regional"
              label="Regional de la que depende"
              disabled={false}
              bgcolor={'background.paper'}
              options={regionalesData?.map((region) => ({
                key: region.id,
                value: region.id,
                label: region.nombre,
              }))}
              onInputChange={(event, value) => {
                debouncedRegional(value)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
