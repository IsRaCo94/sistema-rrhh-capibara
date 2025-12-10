import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Grid } from '@mui/material'
import {
  FormInputDropdownMultiple,
  FormInputText,
} from '../../../../common/components/ui/form'

import { useDebouncedCallback } from 'use-debounce'
import { RolType } from '../types/usuariosCRUDTypes'
import { estadosPermitido, NombreRoles } from '@/config'

export interface FiltroType {
  usuario: string
  roles: string[]
  correo: string
  departamento: string
  estado: string[]
}

export interface FiltroModalUsuarioType {
  personalRegistrado?: boolean
  rolesDisponibles: RolType[]
  filtroRoles: string[]
  filtroUsuario: string
  filtroCorreo: string
  filtroDepartamento: string
  filtroEstado: string[]
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroUsuarios = ({
  personalRegistrado,
  rolesDisponibles,
  filtroRoles,
  filtroUsuario,
  filtroCorreo,
  filtroDepartamento,
  filtroEstado,
  accionCorrecta,
}: FiltroModalUsuarioType) => {
  const { control, watch, setValue } = useForm<FiltroType>({
    defaultValues: {
      usuario: filtroUsuario,
      roles: filtroRoles,
      correo: filtroCorreo,
      departamento: filtroDepartamento,
      estado: filtroEstado,
    },
  })

  const filtroUsuarioWatch: string = watch('usuario')
  const filtroRolesWatch: string[] = watch('roles')
  const filtroCorreoWatch: string = watch('correo')
  const filtroDepartamentoWatch: string = watch('departamento')
  const filtroEstadoWatch: string[] = watch('estado')
  const rolesVisibles = rolesDisponibles.filter(
    (r) => r.rol !== NombreRoles.CIUDADANO_DIGITAL
  )

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      usuario: filtroUsuarioWatch,
      roles: filtroRolesWatch,
      correo: filtroCorreoWatch,
      departamento: filtroDepartamentoWatch,
      estado: filtroEstadoWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroUsuarioWatch,
    filtroRolesWatch,
    filtroCorreoWatch,
    filtroDepartamentoWatch,
    filtroEstadoWatch,
  ])

  return (
    <Box>
      <Grid
        sx={{ borderRadius: 2, p: 2, gap: 1 }}
        width={'100%'}
        display={'flex'}
        justifyContent={personalRegistrado ? 'space-around' : 'space-between'}
        bgcolor={'background.paper'}
        container
        direction="row"
      >
        <Grid
          item
          xs={12}
          sm={12}
          md={personalRegistrado ? 5.5 : 6}
          lg={personalRegistrado ? 4 : 6}
        >
          <FormInputText
            id={'nombre'}
            name={'usuario'}
            control={control}
            label={'Funcionario'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('usuario', '')
            }}
          />
        </Grid>
        <Grid
          item
          xs={12}
          sm={12}
          md={personalRegistrado ? 5.5 : 5.7}
          lg={personalRegistrado ? 3.5 : 5.7}
        >
          <FormInputText
            id={'correo'}
            name={'correo'}
            control={control}
            label={'Correo'}
            bgcolor={'background.paper'}
            onClear={() => {
              setValue('correo', '')
            }}
          />
        </Grid>
        {personalRegistrado ? (
          <>
            <Grid item xs={12} sm={12} md={5.5} lg={2}>
              <FormInputDropdownMultiple
                id={'roles'}
                name="roles"
                control={control}
                label="Roles"
                bgcolor={'background.paper'}
                options={rolesVisibles.map((rol) => ({
                  key: rol.id,
                  value: rol.id,
                  label: rol.nombre,
                }))}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={5.5} lg={2}>
              <FormInputDropdownMultiple
                id={'estado'}
                name={'estado'}
                control={control}
                label={'Estado'}
                bgcolor={'background.paper'}
                options={estadosPermitido.map((estado) => ({
                  key: `${estado.value}`,
                  value: estado.value,
                  label: estado.value,
                }))}
              />
            </Grid>
          </>
        ) : (
          <></>
        )}
      </Grid>
    </Box>
  )
}
