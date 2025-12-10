import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
import { useFetch } from '@/common/hooks'
import { nombreCompleto } from '@/common/utils'
import { Box, Card, Grid, Typography } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import {
  FormInputDropdownFilter,
  FormInputText,
  optionType,
} from '../../../../../common/components/ui/form'
import {
  FiltroEscalaSalarialType,
  FiltroFuncionarioOrganigramaType,
  FiltroUnidadesOrganizacionalesType,
} from '../../types/filtroVistaOrganigramaType'
import { FormInputCheckbox } from '@/common/components/ui/form/FormInputCheckbox'

export interface FiltroOrganigramaType {
  nombreFuncionario: string | undefined
  unidadOrganizacional: string | undefined
  puesto: string | undefined
  cargo: Array<string>
  nroItem: string | undefined
  mostrarAcefalos: boolean
}

export interface FiltroOnganigramaProps {
  idGestion: string | undefined | string[]
  accionCorrecta: (filtros: FiltroOrganigramaType) => void
}

export const FiltroVistaOrganigrama = ({
  idGestion,
  accionCorrecta,
}: FiltroOnganigramaProps) => {
  const { data: funcionarios, isLoading: loadingFuncionarios } = useFetch<
    FiltroFuncionarioOrganigramaType[]
  >({
    url: '/usuarios/listar/con-puesto-item',
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      revalidateOnMount: true,
    },
  })

  const { data: unidadesOrganizacionales, isLoading: loadingUnidades } =
    useFetch<[FiltroUnidadesOrganizacionalesType[], number]>({
      url: `/unidades-organizacionales/listar-por-gestion/${idGestion}`,
      options: {
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        revalidateOnMount: true,
      },
    })

  const { data: escalasSalariales, isLoading: loadingEscalasSalariales } =
    useFetch<FiltroEscalaSalarialType[]>({
      url: `/escalas-salariales/listar-por-gestion/${idGestion}`,
      options: {
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        revalidateOnMount: true,
      },
    })

  const { control, setValue, watch } = useForm({
    mode: 'onChange',
  })

  const nombreFuncionarioWatch = watch('nombreFuncionario')
  const unidadOrganizacionalWatch = watch('unidadOrganizacional')
  const puestoWatch = watch('puesto')
  const cargoWatch = watch('cargo')
  const nroItemWatch = watch('nroItem')
  const mostrarAcefalosWatch = watch('mostrarAcefalos')

  const optionsFuncionarios: optionType<FiltroFuncionarioOrganigramaType>[] =
    funcionarios && funcionarios.length > 0
      ? funcionarios.map((funcionario) => ({
          key: funcionario.id,
          value: funcionario.id,
          label: nombreCompleto(funcionario.persona),
          subLabel: `C.I: ${funcionario.persona.nroDocumento} `,
        }))
      : []

  const optionsUnidadesOrganizacionales: optionType<FiltroUnidadesOrganizacionalesType>[] =
    unidadesOrganizacionales &&
    unidadesOrganizacionales.length > 0 &&
    unidadesOrganizacionales[0].length > 0
      ? unidadesOrganizacionales[0].map((unidadOrganizacional) => ({
          key: unidadOrganizacional.id,
          value: unidadOrganizacional.id,
          label: unidadOrganizacional.nombre,
        }))
      : []

  const optionsCargos: optionType<FiltroEscalaSalarialType>[] =
    escalasSalariales && escalasSalariales.length > 0
      ? escalasSalariales.map((escalaSalarial) => ({
          key: escalaSalarial.id,
          value: escalaSalarial.id,
          label: escalaSalarial.cargo,
        }))
      : []

  useEffect(() => {
    actualizacionFiltros({
      nombreFuncionario: nombreFuncionarioWatch,
      unidadOrganizacional: unidadOrganizacionalWatch,
      puesto: puestoWatch,
      cargo: cargoWatch,
      nroItem: nroItemWatch,
      mostrarAcefalos: mostrarAcefalosWatch,
    })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nombreFuncionarioWatch,
    unidadOrganizacionalWatch,
    puestoWatch,
    cargoWatch,
    nroItemWatch,
    mostrarAcefalosWatch,
  ])

  const debounced = useDebouncedCallback((filtros: FiltroOrganigramaType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroOrganigramaType) => {
    debounced(filtros)
  }
  return (
    <Card sx={{ p: 2, borderRadius: 2 }}>
      <Grid
        container
        direction="row"
        spacing={{ xs: 2, sm: 1, md: 1, xl: 1.5 }}
      >
        <Grid item xs={12} sm={6} md={6} xl={3}>
          <FormInputDropdownFilter
            id={'filtroNombreFuncionario'}
            name={'nombreFuncionario'}
            control={control}
            label={'Funcionario'}
            options={optionsFuncionarios}
            setValue={setValue}
            disabled={loadingFuncionarios}
            renderOption={(props, option, { selected }) => (
              <li {...props}>
                <Box>
                  <Typography
                    variant="subtitle2"
                    fontWeight={
                      selected ? 'fontWeightMedium' : 'fontWeightRegular'
                    }
                  >
                    {option.label}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    fontSize={13}
                    color={'text.secondary'}
                  >
                    {option.subLabel}
                  </Typography>
                </Box>
              </li>
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={6} xl={3}>
          <FormInputDropdownFilter
            id={'filtroUnidadOrganizacional'}
            name={'unidadOrganizacional'}
            control={control}
            label={'Unidad Organizacional'}
            options={optionsUnidadesOrganizacionales}
            disabled={loadingUnidades}
            setValue={setValue}
            renderOption={(props, option, { selected }) => (
              <li {...props}>
                <Box>
                  <Typography
                    variant="subtitle2"
                    fontWeight={
                      selected ? 'fontWeightMedium' : 'fontWeightRegular'
                    }
                  >
                    {option.label}
                  </Typography>
                </Box>
              </li>
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={5} xl={2}>
          <FormInputText
            id={'filtroPuesto'}
            name={'puesto'}
            control={control}
            label={'Puesto'}
            bgcolor={'background.paper'}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={5} xl={2}>
          <FormInputAutocompleteMultiCheck
            id={'filtroCargo'}
            name={'cargo'}
            control={control}
            label={'Cargo'}
            options={optionsCargos}
            inputLabel={true}
            loading={loadingEscalasSalariales}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={2} xl={2}>
          <FormInputText
            id={'filtroNroItem'}
            name={'nroItem'}
            control={control}
            label={'Nro. de ítem'}
            bgcolor={'background.paper'}
            rules={{
              pattern: {
                value: /^[0-9]*$/,
                message: 'Solo se permiten números',
              },
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={12} xl={12}>
          <FormInputCheckbox
            id="filtroMostarAcefalos"
            name="mostrarAcefalos"
            control={control}
            label="Mostrar Acefalos"
          />
        </Grid>
      </Grid>
    </Card>
  )
}
