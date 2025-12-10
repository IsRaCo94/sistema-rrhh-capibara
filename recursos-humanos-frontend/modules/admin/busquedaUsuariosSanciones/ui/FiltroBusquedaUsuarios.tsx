import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import {
  FormInputDropdown,
  FormInputText,
} from '../../../../common/components/ui/form'
import { AreasType } from '../types/sancionesCRUDTypes'
import { useEffect } from 'react'
export interface FiltroType {
  filtro: string
  idUnidadOrganizacional: string
}

export interface FiltroModalUsuarioType {
  areas: AreasType[]
  filtroUsuario: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroBusquedaUsuarios = ({
  areas,
  filtroUsuario,
  accionCorrecta,
}: FiltroModalUsuarioType) => {
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      filtro: filtroUsuario,
      idUnidadOrganizacional: '',
    },
  })

  const filtroIdUnidadOrganizacional: string = watch('idUnidadOrganizacional')
  const filtro: string = watch('filtro')

  useEffect(() => {
    accionCorrecta({
      idUnidadOrganizacional: filtroIdUnidadOrganizacional,
      filtro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro])

  useEffect(() => {
    setValue('filtro', '')
    accionCorrecta({
      idUnidadOrganizacional: filtroIdUnidadOrganizacional,
      filtro: '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroIdUnidadOrganizacional])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'filtro'}
            name={'filtro'}
            control={control}
            label={'Buscar'}
            bgcolor={'background.paper'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputDropdown
            id={'idUnidadOrganizacional'}
            name="idUnidadOrganizacional"
            control={control}
            label="Unidades/Áreas"
            // disabled={loadingModal}
            options={areas.map((area) => ({
              key: area.id,
              value: area.id,
              label: area.nombre,
            }))}
            rules={{ required: 'Este campo es requerido' }}
            bgcolor={'background.paper'}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
