import { Card, Grid } from '@mui/material'
import {
  FormInputDropdown,
  FormInputDropdownMultiple,
  FormInputText,
} from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { TiposAsignacionPuesto } from '@/config'

export interface FiltroType {
  funcionario: string
  asignacion: string
  idunidadOrganizacional: string
  idhorario: string[]
  estado: string
}

export interface FiltroParametrosType {
  filtrofuncionario: string
  filtroasignacion: string
  filtrounidadOrganizacional: string
  filtrohorario: string[]
  filtroEstado: string
  unidadOrganizacionales: any[]
  horarios: any[]
  accionCorrecta: (filtros: FiltroType) => void
}

export const FiltroDesignacion = ({
  filtrofuncionario,
  filtroasignacion,
  filtrounidadOrganizacional,
  filtrohorario,
  filtroEstado,
  unidadOrganizacionales,
  horarios,
  accionCorrecta,
}: FiltroParametrosType) => {
  const { control, setValue, watch } = useForm<FiltroType>({
    defaultValues: {
      funcionario: filtrofuncionario,
      asignacion: filtroasignacion,
      idunidadOrganizacional: filtrounidadOrganizacional,
      idhorario: filtrohorario,
      estado: filtroEstado,
    },
  })
  const tiposFuncionario: string[] = [
    TiposAsignacionPuesto.ITEM,
    TiposAsignacionPuesto.CONSULTORIA,
    TiposAsignacionPuesto.PASANTIA,
  ]
  // const estados: string[] = [Estados.ACTIVO, Estados.INACTIVO]
  const filtrofuncionarioWatch: string = watch('funcionario')
  const filtroasignacionWatch: string = watch('asignacion')
  const filtrounidadOrganizacionalWatch: string = watch(
    'idunidadOrganizacional'
  )
  const filtrohorarioWatch: string[] = watch('idhorario')
  const filtroEstadoWatch: string = watch('estado')

  useEffect(() => {
    actualizacionFiltros({
      funcionario: filtrofuncionarioWatch,
      asignacion: filtroasignacionWatch,
      idunidadOrganizacional: filtrounidadOrganizacionalWatch,
      idhorario: filtrohorarioWatch,
      estado: filtroEstadoWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtrofuncionarioWatch,
    filtroasignacionWatch,
    filtrounidadOrganizacionalWatch,
    filtrohorarioWatch,
    filtroEstadoWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  return (
    <Card
      sx={{
        pt: 2,
        pl: 2,
        pr: 2,
        pb: 2.5,
        boxShadow: 'none',
      }}
    >
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputText
            id={'funcionario'}
            name={'funcionario'}
            control={control}
            label={'Funcionario'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('funcionario', '')
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputDropdown
            id={'idunidadOrganizacional'}
            name="idunidadOrganizacional"
            control={control}
            label="Unidad Organizacional"
            // disabled={loadingModal}
            options={unidadOrganizacionales.map((unidad) => ({
              key: unidad.id,
              value: unidad.id,
              label: unidad.sigla + ' - ' + unidad.nombre,
            }))}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('idunidadOrganizacional', '')
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputDropdown
            id={'asignacion'}
            name={'asignacion'}
            control={control}
            label={'Tipo Funcionario'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('asignacion', '')
            }}
            options={tiposFuncionario.map((tipos) => ({
              key: tipos,
              value: tipos,
              label: tipos,
            }))}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <FormInputDropdownMultiple
            id={'idhorario'}
            name={'idhorario'}
            control={control}
            label={'Horario'}
            bgcolor={'background.paper'}
            options={horarios.map((horario) => ({
              key: horario.id,
              value: horario.id,
              label: horario.nombre,
            }))}
          />
        </Grid>
        {/* <Grid item xs={12} sm={12} md={4}>
          <FormInputDropdown
            id={'estado'}
            name={'estado'}
            control={control}
            label={'Estado asignación de horario'}
            bgcolor={'background.paper'}
            options={estados.map((estado) => ({
              key: estado,
              value: estado,
              label: estado,
            }))}
          />
        </Grid> */}
      </Grid>
    </Card>
  )
}
