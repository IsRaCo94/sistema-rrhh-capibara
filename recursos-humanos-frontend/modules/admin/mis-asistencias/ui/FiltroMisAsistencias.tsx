import { Box, Card, Grid, Typography } from '@mui/material'
import { Dispatch, SetStateAction, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputDropdown,
  optionType,
} from '../../../../common/components/ui/form'

import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
import { useFetch } from '@/common/hooks'
import { nombreCompleto } from '@/common/utils'
import dayjs from 'dayjs'
import { TiposObservacion } from '../../../../config'
import { TipoPermisoCRUDType } from '../../permisos/types/tipoPermisoCRUDType'
import { UsuarioCRUDType } from '../../permisos/types/usuarioCRUDType'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { useDebouncedCallback } from 'use-debounce'

export interface FiltroModalAsistenciasType {
  setFechaDesde: Dispatch<SetStateAction<string | null>>
  setFechaHasta: Dispatch<SetStateAction<string | null>>
  setObservaciones: Dispatch<SetStateAction<string[]>>
  setTipoPermiso: Dispatch<SetStateAction<string>>
  mostrarFiltroFuncionarios?: boolean
  setFuncionarios?: Dispatch<SetStateAction<string[]>>
}

export const FiltroAsistencias = ({
  setFechaDesde,
  setFechaHasta,
  setObservaciones,
  setTipoPermiso,
  mostrarFiltroFuncionarios = true,
  setFuncionarios,
}: FiltroModalAsistenciasType) => {
  const { control, watch, setValue } = useForm()

  const fechaDesde = watch('fechaDesde')
  const fechaHasta = watch('fechaHasta')

  const observaciones = watch('observaciones')
  const tipoPermiso = watch('tipoPermiso')
  const idFuncionarios = watch('funcionarios')

  const { data: funcionarios, isLoading: loadingFuncionarios } = useFetch<{
    total: number
    filas: UsuarioCRUDType[]
  }>({
    url: '/usuarios/listar-nombres',
    options: {
      revalidateOnFocus: false,
      revalidateOnMount: true,
      revalidateOnReconnect: true,
    },
    shouldFetch: mostrarFiltroFuncionarios,
  })

  const { data: tiposPermisos } = useFetch<{
    total: number
    filas: TipoPermisoCRUDType[]
  }>({
    url: '/permisos/tipos-de-permisos',
    params: {
      pagina: 1,
      limite: 50,
    },
    options: {
      revalidateOnFocus: false,
      revalidateOnMount: true,
      revalidateOnReconnect: true,
    },
  })

  const optionsObservaciones: string[] = [
    TiposObservacion.ATRASO,
    TiposObservacion.COMPENSACION,
    TiposObservacion.AUSENCIA,
    TiposObservacion.INASISTENCIA,
    TiposObservacion.OMISION,
    TiposObservacion.FERIADO,
    TiposObservacion.PERMISO,
    // TiposObservacion.MARCACION_ALTERADA,
  ]

  const obtenerPuestoFuncionario = (funcionario: UsuarioCRUDType) => {
    const { asignacionPuesto, asignacionPuestoEventual } = funcionario
    if (asignacionPuesto && asignacionPuesto.length > 0) {
      return asignacionPuesto[0].puesto.nombre
    }
    if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
      return asignacionPuestoEventual[0].puestoEventual.nombre
    }
    return 'Sin puesto asignado'
  }

  const optionsFuncionarios: optionType<UsuarioCRUDType>[] =
    funcionarios && funcionarios.filas.length > 0
      ? funcionarios.filas.map((funcionario) => {
          return {
            key: funcionario.id,
            value: funcionario.id,
            label: nombreCompleto(funcionario.persona),
            subLabel: `C.I: ${
              funcionario.persona.nroDocumento
            } - ${obtenerPuestoFuncionario(funcionario)}`,
          }
        })
      : []

  const optionsTipoPermiso: optionType<TipoPermisoCRUDType>[] =
    tiposPermisos && tiposPermisos.filas.length > 0
      ? tiposPermisos.filas.map((tipoPermiso) => {
          return {
            key: tipoPermiso.id,
            value: tipoPermiso.nombre,
            label: tipoPermiso.nombre,
          }
        })
      : []

  const debouncedFechaDesde = useDebouncedCallback((fecha: string | null) => {
    if (fecha) {
      setFechaDesde(LibreriaFechas.formatearYYYYMMDD(fecha))
    } else {
      setFechaDesde(null)
    }
  }, 1000)

  const debouncedFechaHasta = useDebouncedCallback((fecha: string | null) => {
    if (fecha) {
      setFechaHasta(LibreriaFechas.formatearYYYYMMDD(fecha))
    } else {
      setFechaHasta(null)
    }
  }, 1000)

  const debouncedObservaciones = useDebouncedCallback(
    (observaciones: string[]) => {
      setObservaciones(observaciones)
    },
    1000
  )

  const debouncedTipoPermiso = useDebouncedCallback((tipoPermiso: string) => {
    setTipoPermiso(tipoPermiso)
  }, 1000)

  const debouncedFuncionarios = useDebouncedCallback(
    (funcionarios: string[]) => {
      if (setFuncionarios) {
        setFuncionarios(funcionarios)
      }
    },
    1000
  )

  useEffect(() => {
    if (fechaDesde) {
      debouncedFechaDesde(fechaDesde)
    }
    if (fechaDesde === null) {
      setValue('fechaHasta', null)
      debouncedFechaHasta(null)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaDesde])

  useEffect(() => {
    if (fechaHasta) {
      debouncedFechaHasta(fechaHasta)
    }
    if (fechaHasta === null) {
      setValue('fechaDesde', null)
      debouncedFechaDesde(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaHasta])

  useEffect(() => {
    debouncedObservaciones(observaciones)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [observaciones])

  useEffect(() => {
    debouncedTipoPermiso(tipoPermiso)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoPermiso])

  useEffect(() => {
    debouncedFuncionarios(idFuncionarios)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idFuncionarios])

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: '8px',
        boxShadow: 'none',
      }}
    >
      <Grid container spacing={1} direction="column">
        {mostrarFiltroFuncionarios && (
          <Grid item xs={12} sm={12} md={12} lg={12}>
            <FormInputAutocompleteMultiCheck
              label="Funcionarios"
              name="funcionarios"
              id="idsFuncionarios"
              control={control}
              loading={loadingFuncionarios}
              options={optionsFuncionarios}
              renderOption={(props, option, { selected }) => (
                <li {...props}>
                  <Box>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: selected ? 'teal' : null }}
                    >
                      {option.label}
                    </Typography>
                    <Typography variant="subtitle2" color={'text.secondary'}>
                      {option.subLabel}
                    </Typography>
                  </Box>
                </li>
              )}
            />
          </Grid>
        )}
        <Grid item container direction="row" spacing={1}>
          <Grid item xs={12} sm={12} md={4} lg={3}>
            <FormInputDate
              id={'rangoInicio'}
              name="fechaDesde"
              control={control}
              label="Fecha desde"
              inputLabel={false}
              maxDate={fechaHasta ? dayjs(fechaHasta) : dayjs()}
              rules={{
                validate: (value) =>
                  value <= fechaHasta || 'Fecha desde debe ser menor',
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={4} lg={3}>
            <FormInputDate
              id={'rangoFin'}
              name="fechaHasta"
              control={control}
              label="Fecha hasta"
              inputLabel={false}
              maxDate={fechaHasta ? dayjs(fechaHasta) : dayjs()}
              minDate={fechaDesde ? dayjs(fechaDesde) : undefined}
              disabled={!fechaDesde}
              rules={{
                validate: (value) =>
                  value >= fechaDesde || 'Fecha hasta debe ser mayor',
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={4} lg={3}>
            <FormInputAutocompleteMultiCheck
              label="Tipo observación"
              name="observaciones"
              id="tipoObservacion"
              control={control}
              loading={false}
              options={optionsObservaciones.map((obs) => ({
                key: obs,
                value: obs,
                label: obs,
              }))}
              inputLabel={false}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={4} lg={3}>
            <FormInputDropdown
              id={'permiso'}
              name="tipoPermiso"
              control={control}
              label="Tipo permiso"
              options={optionsTipoPermiso}
              onClear={() => {
                setValue('tipoPermiso', '')
              }}
              inputLabel={false}
            />
          </Grid>
        </Grid>
      </Grid>
    </Card>
  )
}
