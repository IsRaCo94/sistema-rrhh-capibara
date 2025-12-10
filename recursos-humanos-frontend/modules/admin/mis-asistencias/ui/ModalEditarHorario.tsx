import {
  Box,
  Button,
  DialogContent,
  FormControl,
  Grid,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import {
  MisAsistenciasType,
  UsuarioAsitenciaType,
} from '../types/mis-asistenciasCRUDTypes'
import { HorarioType } from '../../horario/types/HorarioType'
import {
  EditarHorarioAsistenciaUsuarioType,
  Horarios,
} from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { useForm } from 'react-hook-form'

import { Constantes } from '@/config'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '@/common/hooks'
import { delay, InterpreteMensajes } from '@/common/utils'
import { useAuth } from '@/context/auth'
import { imprimir } from '@/common/utils/imprimir'

export interface ModalEditarHorarioType {
  asistenciaDelDia: MisAsistenciasType | null
  idAsistenciaSeleccionada: string
  idAsistenciaHorarioSeleccionado: string
  accionCancelar: () => void
  accionCorrecta: () => void
}

const DetalleHorario = ({ horario }: { horario: HorarioType }) => {
  const { periodos } = horario
  return (
    <>
      {periodos.map((periodo, indice) => (
        <Grid
          key={indice}
          item
          container
          justifyContent={'center'}
          alignItems={'center'}
          xs={12}
          sm={11}
          md={11}
        >
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Periodo
              </Typography>
              <Typography variant={'subtitle2'}>{indice + 1}</Typography>
            </Grid>
          </Grid>
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Entrada
              </Typography>
              <Typography variant={'subtitle2'}>
                {periodo.horaEntrada}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={4}>
            <Grid item>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Salida
              </Typography>
              <Typography variant={'subtitle2'}>
                {periodo.horaSalida}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      ))}
    </>
  )
}

export const ModalEditarHorario = ({
  asistenciaDelDia,
  idAsistenciaSeleccionada,
  idAsistenciaHorarioSeleccionado,
  accionCancelar,
  accionCorrecta,
}: ModalEditarHorarioType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const { estaAutenticado } = useAuth()
  const { handleSubmit, setValue } =
    useForm<EditarHorarioAsistenciaUsuarioType>({
      defaultValues: {
        idAsistencia: idAsistenciaSeleccionada,
        idHorario: idAsistenciaHorarioSeleccionado || '1',
      },
    })

  const [horaId, setHoraId] = useState<string>('')
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [horarioData, setHorarioData] = useState<Horarios[]>([])

  const obtenerHorarioPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/listar`,
      })
      setHorarioData(respuesta.datos?.filas)
    } catch (e) {
      imprimir(`Error al obtener horarios`, e)
    }
  }

  const nombreFuncionario = (nombreCompleto: string | undefined) => {
    if (nombreCompleto) {
      return LibreriaCadena.capitalizarTexto(nombreCompleto)
    }
    return '-'
  }

  const cargoFuncionario = (usuaio: UsuarioAsitenciaType | undefined) => {
    if (usuaio) {
      if (usuaio.asignacionPuesto.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuesto[0].puesto.nombre
        )
      } else if (usuaio.asignacionPuestoEventual.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuestoEventual[0].puestoEventual.nombre
        )
      }
    }
    return '-'
  }

  const unidadOrganizacional = (usuaio: UsuarioAsitenciaType | undefined) => {
    if (usuaio) {
      if (usuaio.asignacionPuesto.length > 0) {
        return (
          usuaio.asignacionPuesto[0].puesto.unidadOrganizacional &&
          LibreriaCadena.capitalizarTexto(
            usuaio.asignacionPuesto[0].puesto.unidadOrganizacional.nombre
          )
        )
      } else if (usuaio.asignacionPuestoEventual.length > 0) {
        return LibreriaCadena.capitalizarTexto(
          usuaio.asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional
            .nombre
        )
      }
    }
    return '-'
  }

  const guardarActualizarDesignacion = async (
    data: EditarHorarioAsistenciaUsuarioType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asistencias/${idAsistenciaSeleccionada}`,
        tipo: 'PATCH',
        body: data,
      })

      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      setLoadingModal(false)
      accionCorrecta()
    } catch (error) {
      accionCancelar()
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    }
  }

  const handleChange = (event: SelectChangeEvent) => {
    setHoraId(event.target.value)
    setValue('idHorario', event.target.value)
  }

  useEffect(() => {
    if (estaAutenticado) {
      obtenerHorarioPeticion()
      setHoraId(idAsistenciaHorarioSeleccionado)
    }
  }, [estaAutenticado])

  return (
    <>
      <form onSubmit={handleSubmit(guardarActualizarDesignacion)}>
        <DialogContent>
          <Grid container spacing={2} justifyContent="space-between">
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Funcionario
              </Typography>
              <Typography variant="subtitle2">
                {nombreFuncionario(
                  `${asistenciaDelDia?.usuario?.persona.nombres} 
                ${asistenciaDelDia?.usuario?.persona.primerApellido} 
                ${asistenciaDelDia?.usuario?.persona.segundoApellido}`
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Cargo
              </Typography>
              <Typography variant="subtitle2">
                {cargoFuncionario(asistenciaDelDia?.usuario)}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Unidad Organizacional
              </Typography>
              <Typography variant="subtitle2">
                {unidadOrganizacional(asistenciaDelDia?.usuario)}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Fecha
              </Typography>
              <Typography variant="subtitle2">
                {asistenciaDelDia &&
                  LibreriaFechas.formatearFechaEnEspanol(
                    asistenciaDelDia.fecha
                  )}
              </Typography>
            </Grid>
            <Grid item container spacing={1} xs={12}>
              <Grid item xs={12} sm={12} md={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  {asistenciaDelDia?.horario.nombre}
                </Typography>
              </Grid>
              {asistenciaDelDia && asistenciaDelDia.horario && (
                <Grid
                  item
                  container
                  justifyContent="center"
                  alignItems="center"
                  spacing={0.5}
                >
                  <DetalleHorario horario={asistenciaDelDia.horario} />
                </Grid>
              )}
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid container direction={'column'} justifyContent="space-evenly">
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12}>
                <Typography variant={'subtitle2'} sx={{ mb: 1 }}>
                  Seleccionar horario
                </Typography>
                <FormControl sx={{ minWidth: '100%' }} size="small">
                  <Select
                    labelId="seleccionarHorario"
                    id="seleccionarHorario"
                    value={horaId}
                    label=""
                    onChange={handleChange}
                  >
                    {horarioData.map((horario) => (
                      <MenuItem key={horario.id} value={horario.id}>
                        <Box
                          display={'flex'}
                          justifyContent={'space-between'}
                          flexDirection={'column'}
                        >
                          <Typography variant="subtitle2">
                            {horario.nombre}
                          </Typography>
                          <Box
                            display={'flex'}
                            flexDirection={'row'}
                            gap={1}
                            alignItems={'flex-start'}
                          >
                            {horario.periodos.map((periodo, index) => (
                              <>
                                <Typography
                                  variant="subtitle2"
                                  color={'text.secondary'}
                                  key={index}
                                >
                                  {`${periodo.horaEntrada} - ${periodo.horaSalida}`}
                                </Typography>
                              </>
                            ))}
                            <Typography
                              variant="subtitle2"
                              color={'text.secondary'}
                            >
                              (
                              {LibreriaFechas.formatearDDMMYYYY(
                                horario.fechaInicio
                              )}{' '}
                              -{' '}
                              {horario.fechaFin
                                ? LibreriaFechas.formatearDDMMYYYY(
                                    horario.fechaFin
                                  )
                                : 'INDEFINIDO'}
                              )
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Box height={'10px'} />
            </Grid>
            <Box height={'10px'} />
            <ProgresoLineal mostrar={loadingModal} />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>
          <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
            Guardar
          </Button>
        </CustomDialogActions>
      </form>
    </>
  )
}
