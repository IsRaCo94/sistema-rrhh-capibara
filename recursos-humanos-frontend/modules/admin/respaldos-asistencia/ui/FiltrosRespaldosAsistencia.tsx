import {
  FormInputDate,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
import { useFetch } from '@/common/hooks'
import { Box, Card, Grid, Typography } from '@mui/material'
import { Dispatch, SetStateAction, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { UsuarioCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import { nombreCompleto } from '@/common/utils'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'

export interface FiltroRespaldosAsistenciaProps {
  setFuncionarios: Dispatch<SetStateAction<string[]>>
  setCite: Dispatch<SetStateAction<string | undefined>>
  setFechaInicio: Dispatch<SetStateAction<string | null>>
  setFechaFin: Dispatch<SetStateAction<string | null>>
  setFechaDocumento: Dispatch<SetStateAction<string | null>>
}

const FiltrosRespaldosAsistencia = ({
  setFuncionarios,
  setCite,
  setFechaInicio,
  setFechaFin,
  setFechaDocumento,
}: FiltroRespaldosAsistenciaProps) => {
  const { control, watch } = useForm()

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
  })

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

  const cite = watch('cite')
  const funcionariosSeleccionados = watch('funcionarios')
  const fechaInicio = watch('fechaInicio')
  const fechaFin = watch('fechaFin')
  const fechaDocumento = watch('fechaDocumento')

  const debouncedCite = useDebouncedCallback((value: string) => {
    setCite(value)
  }, 1000)

  const debouncedFuncionarios = useDebouncedCallback(
    (funcionarios: string[]) => {
      setFuncionarios(funcionarios)
    },
    1000
  )

  const debouncedFechaInicio = useDebouncedCallback((fecha: string | null) => {
    if (fecha) {
      setFechaInicio(LibreriaFechas.formatearYYYYMMDD(fecha))
    } else {
      setFechaInicio(null)
    }
  }, 1000)

  const debouncedFechaFin = useDebouncedCallback((fecha: string | null) => {
    if (fecha) {
      setFechaFin(LibreriaFechas.formatearYYYYMMDD(fecha))
    } else {
      setFechaFin(null)
    }
  }, 1000)

  const debouncedFechaDocumento = useDebouncedCallback(
    (fecha: string | null) => {
      if (fecha) {
        setFechaDocumento(LibreriaFechas.formatearYYYYMMDD(fecha))
      } else {
        setFechaDocumento(null)
      }
    },
    1000
  )

  useEffect(() => {
    debouncedCite(cite)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cite])

  useEffect(() => {
    debouncedFuncionarios(funcionariosSeleccionados)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [funcionariosSeleccionados])

  useEffect(() => {
    debouncedFechaInicio(fechaInicio)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaInicio])

  useEffect(() => {
    debouncedFechaFin(fechaFin)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaFin])

  useEffect(() => {
    debouncedFechaDocumento(fechaDocumento)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaDocumento])

  return (
    <Card
      sx={{
        padding: 2,
      }}
    >
      <Grid container spacing={1}>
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
        <Grid item xs={12} sm={12} md={3}>
          <FormInputText id="cite" name="cite" label="Cite" control={control} />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id="fechaInicio"
            name="fechaInicio"
            label="Fecha inicio"
            control={control}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id="fechaFin"
            name="fechaFin"
            label="Fecha fin"
            control={control}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3}>
          <FormInputDate
            id="fechaDocumento"
            name="fechaDocumento"
            label="Fecha documento"
            control={control}
          />
        </Grid>
      </Grid>
    </Card>
  )
}
export default FiltrosRespaldosAsistencia
