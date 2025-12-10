import React, { useEffect, useState } from 'react'

import {
  Alert,
  Box,
  Button,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { useForm } from 'react-hook-form'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes } from '../../../../config'
import { InterpreteMensajes, nombreCompleto } from '../../../../common/utils'
import {
  FormInputDate,
  optionType,
} from '../../../../common/components/ui/form'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { Dayjs } from 'dayjs'
import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
import { UsuarioCRUDType } from '../../permisos/types/usuarioCRUDType'

export interface ModalMarcarType {
  accionCorrecta: () => void
  accionCancelar: () => void
}

export interface ModalMarcacionesFormType {
  fecha: Dayjs
  idsUsuarios?: string[]
}

export const VistaModalObtenerMarcacion = ({
  accionCorrecta,
  accionCancelar,
}: ModalMarcarType) => {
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
    shouldFetch: true,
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

  const formaterListaFuncionario = (funcionarios?: UsuarioCRUDType[]) => {
    const OpcionesFuncionario: {
      key: string
      value: string
      label: string
      subLabel: string
    }[] = [
      {
        key: '-1',
        value: '-1',
        label: 'TODOS',
        subLabel: `Todos los Funcionarios`,
      },
    ]
    if (!funcionarios || funcionarios.length === 0) {
      return OpcionesFuncionario
    }
    funcionarios.map((funcionario) => {
      OpcionesFuncionario.push({
        key: funcionario.id,
        value: funcionario.id,
        label: nombreCompleto(funcionario.persona),
        subLabel: `CI: ${
          funcionario.persona.nroDocumento
        } - ${obtenerPuestoFuncionario(funcionario)}`,
      })
    })

    return OpcionesFuncionario
  }

  const optionsFuncionarios: optionType<UsuarioCRUDType>[] =
    formaterListaFuncionario(funcionarios ? funcionarios.filas : undefined)

  const { sesionPeticion } = useSession()
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [generarReporte, setGenerarReporte] = useState<boolean>(false)
  const { Alerta } = useAlerts()

  const { handleSubmit, control, watch } = useForm<ModalMarcacionesFormType>({
    defaultValues: {
      fecha: LibreriaFechas.obtenerFechaActual(),
      idsUsuarios: ['-1'],
    },
  })

  useEffect(() => {
    const idsUsuarios = watch('idsUsuarios')
    const fecha = watch('fecha')
    if (idsUsuarios && idsUsuarios.length > 0 && fecha) {
      setGenerarReporte(false)
    } else {
      setGenerarReporte(true)
    }
  }, [watch('fecha'), watch('idsUsuarios')])

  const obtenerMarcacionesEnRangoFechas = async (
    data: ModalMarcacionesFormType
  ) => {
    try {
      setLoadingModal(true)
      const paramsRequest = {
        fecha: LibreriaFechas.convertirFecha(data.fecha),
        filtroIdsUsusarios: data.idsUsuarios,
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/marcaciones/obtener-por-rango-fechas`,
        params: paramsRequest,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al obtener marcaciones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(obtenerMarcacionesEnRangoFechas)}>
      <DialogContent>
        <Grid container direction="row" spacing={1.5} alignItems="center">
          <Grid item xs={12}>
            <Alert severity="info">
              <Typography variant="subtitle2">
                Seleccione la fecha para la generación de la ficha de
                asistencia. En la generación de la ficha de asistencia también
                se sincronizarán las marcaciones y asistencias.
              </Typography>
            </Alert>
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <Grid container direction="row" spacing={1.5} alignItems="center">
          <Grid item xs={12}>
            <FormInputDate
              id={'fecha'}
              control={control}
              name={`fecha`}
              label="Fecha"
              maxDate={LibreriaFechas.obtenerFechaActual()}
              rules={{
                onChange: (value) => {
                  if (
                    !LibreriaFechas.convertirADayJs(
                      value.target.value
                    ).isValid()
                  )
                    return
                },
                required: 'Este campo es requerido',
              }}
              disabled={loadingModal}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={12}>
            <FormInputAutocompleteMultiCheck
              label="Funcionarios"
              name="idsUsuarios"
              id="idsUsuarios"
              control={control}
              loading={loadingFuncionarios}
              options={optionsFuncionarios}
              renderOption={(props, option, { selected }) => (
                <li {...props}>
                  <Box>
                    <Typography
                      variant="subtitle2"
                      fontWeight={500}
                      color={selected ? 'teal' : ''}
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
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <ProgresoLineal mostrar={loadingModal} />
        <Box height={'5px'} />
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'outlined'}
          disabled={loadingModal}
          onClick={accionCancelar}
        >
          Cancelar
        </Button>
        <Button variant={'contained'} disabled={generarReporte} type={'submit'}>
          Generar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
