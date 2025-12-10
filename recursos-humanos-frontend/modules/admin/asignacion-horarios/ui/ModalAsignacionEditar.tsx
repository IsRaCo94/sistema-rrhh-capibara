import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'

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
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearEditarDesignacionHorariosCRUDType,
  DesignacionHorariosCRUDType,
  Horarios,
} from '../types/designacionHorariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'

export interface ModalDesignarType {
  designacion?: DesignacionHorariosCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
  horariosData: Horarios[]
  error: string
}

export const VistaModalDesignacionEditar = ({
  designacion,
  accionCorrecta,
  accionCancelar,
  horariosData,
  error,
}: ModalDesignarType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  // Proveedor de la sesión
  const { sesionPeticion } = useSession()

  const { handleSubmit, setValue } =
    useForm<CrearEditarDesignacionHorariosCRUDType>({
      defaultValues: {
        id: designacion?.id,
        lunes: designacion?.lunes,
        martes: designacion?.martes,
        miercoles: designacion?.miercoles,
        jueves: designacion?.jueves,
        viernes: designacion?.viernes,
        sabado: designacion?.sabado,
        domingo: designacion?.domingo,
        estado: designacion?.estado,
        prioritario: designacion?.prioritario,
        usuario: {
          id: [designacion?.usuario.id],
          nombre: [designacion?.usuario.persona.nombres],
        },
        horario: designacion?.horario,
        horarioid: designacion?.horario?.id,
      },
    })

  const guardarActualizarDesignacion = async (
    data: CrearEditarDesignacionHorariosCRUDType
  ) => {
    await guardarActualizarDesignacionPeticion(data)
  }

  const guardarActualizarDesignacionPeticion = async (
    designacion: CrearEditarDesignacionHorariosCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignacion-horarios/${designacion.id}`,
        tipo: 'patch',
        body: designacion,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al actualizar la Designación`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setVerDetalleHorario(false)
      setLoadingModal(false)
    }
  }
  if (error) {
    Alerta({ mensaje: `Error al obtener horarios`, variant: 'error' })
  }
  const [detalleHorario, setVerDetalleHorario] = useState(false)
  const [horarioSeleccionado, setHorarioSeleccionado] = useState<Horarios>()
  const [horaId, setHoraId] = useState<string>(designacion?.horario?.id ?? '')
  const handleChange = (event: SelectChangeEvent) => {
    setHoraId(event.target.value)
    setValue('horario.nombre', event.target.value)
    setValue('horarioid', event.target.value)
    const horarioSeleccionado = horariosData.find(
      (horario) => horario.id === event.target.value
    )
    setHorarioSeleccionado(horarioSeleccionado)
    setVerDetalleHorario(true)
  }

  const [lunes, setLunes] = useState<boolean>(designacion?.lunes ?? false)
  const [martes, setMartes] = useState<boolean>(designacion?.martes ?? false)
  const [miercoles, setMiercoles] = useState<boolean>(
    designacion?.miercoles ?? false
  )
  const [jueves, setJueves] = useState<boolean>(designacion?.jueves ?? false)
  const [viernes, setViernes] = useState<boolean>(designacion?.viernes ?? false)
  const [sabado, setSabado] = useState<boolean>(designacion?.sabado ?? false)
  const [domingo, setDomingo] = useState<boolean>(designacion?.domingo ?? false)

  return (
    <>
      <form onSubmit={handleSubmit(guardarActualizarDesignacion)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'GrayText'}>
                  Funcionario
                </Typography>
                <Typography variant={'subtitle2'}>
                  {LibreriaCadena.concatenarElementos(
                    [
                      designacion?.usuario.persona.nombres,
                      designacion?.usuario.persona.primerApellido,
                      designacion?.usuario.persona.segundoApellido,
                    ],
                    true
                  )}
                </Typography>
              </Grid>
              <Grid item sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Unidad Organizacional
                </Typography>
                <Typography variant={'subtitle2'}>
                  {designacion?.usuario.asignacionPuesto &&
                  designacion?.usuario.asignacionPuesto.length > 0
                    ? designacion?.usuario.asignacionPuesto[0].puesto
                        .unidadOrganizacional?.nombre
                    : designacion?.usuario.asignacionPuestoEventual &&
                      designacion?.usuario.asignacionPuestoEventual.length > 0
                    ? designacion?.usuario.asignacionPuestoEventual[0]
                        .puestoEventual.unidadOrganizacional.nombre
                    : '-'}
                </Typography>
              </Grid>
              <Grid item sm={12} md={12}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Puesto
                </Typography>
                <Typography variant={'subtitle2'}>
                  {designacion?.usuario.asignacionPuesto &&
                  designacion.usuario.asignacionPuesto.length > 0
                    ? designacion.usuario.asignacionPuesto[0].puesto.nombre
                    : designacion?.usuario.asignacionPuestoEventual &&
                      designacion.usuario.asignacionPuestoEventual.length > 0
                    ? designacion.usuario.asignacionPuestoEventual[0]
                        .puestoEventual.nombre
                    : '-'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={12}>
                <FormControl sx={{ minWidth: '100%' }} size="small">
                  <Typography
                    variant={'subtitle2'}
                    color={'GrayText'}
                    sx={{ mb: 1 }}
                  >
                    Seleccionar horario
                  </Typography>
                  <Select
                    labelId="seleccionarHorario"
                    id="seleccionarHorario"
                    value={horaId}
                    onChange={handleChange}
                  >
                    {horariosData.map((horario) => (
                      <MenuItem key={horario.id} value={horario.id}>
                        <Box
                          display={'flex'}
                          justifyContent={'space-between'}
                          flexDirection={'column'}
                        >
                          <Box
                            display={'flex'}
                            flexDirection={'row'}
                            gap={1}
                            alignItems={'flex-start'}
                          >
                            <Typography variant="subtitle2">
                              {horario.nombre}
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {detalleHorario && (
                <>
                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={12}
                    display={'flex'}
                    flexDirection={'row'}
                  >
                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={4}
                      display={'flex'}
                      flexDirection={'column'}
                      gap={1}
                      //alignItems={'flex-start'}
                      justifyContent={'space-between'}
                    >
                      <Typography variant={'subtitle2'} color={'GrayText'}>
                        Periodo(s)
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {horarioSeleccionado?.periodos.map(
                          (periodo) =>
                            periodo.horaEntrada +
                            ' - ' +
                            periodo.horaSalida +
                            ' '
                        )}
                      </Typography>
                    </Grid>

                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={4}
                      display={'flex'}
                      flexDirection={'column'}
                      gap={1}
                      justifyContent={'space-between'}
                    >
                      <Typography variant={'subtitle2'} color={'GrayText'}>
                        Fecha inicio
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {horarioSeleccionado?.fechaInicio
                          ? LibreriaFechas.formatearDDMMYYYY(
                              horarioSeleccionado?.fechaInicio
                            )
                          : '-'}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={4}
                      display={'flex'}
                      flexDirection={'column'}
                      gap={1}
                      justifyContent={'space-between'}
                    >
                      <Typography variant={'subtitle2'} color={'GrayText'}>
                        Fecha finalización
                      </Typography>
                      <Typography variant={'subtitle2'}>
                        {horarioSeleccionado?.fechaFin
                          ? LibreriaFechas.formatearDDMMYYYY(
                              horarioSeleccionado?.fechaFin
                            )
                          : 'INDEFINIDO'}
                      </Typography>
                    </Grid>
                  </Grid>
                </>
              )}
            </Grid>
            <Grid container direction="row" sx={{ my: 2 }}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Días
              </Typography>
              <Grid
                item
                xs={12}
                sm={12}
                md={12}
                direction={'row'}
                display={'flex'}
                justifyContent={'space-between'}
                sx={{ mt: 1 }}
              >
                <Button
                  sx={{
                    backgroundColor: lunes ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !lunes ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('lunes', !lunes)
                    setLunes(!lunes)
                  }}
                >
                  Lunes
                </Button>
                <Button
                  sx={{
                    backgroundColor: martes ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !martes ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('martes', !martes)
                    setMartes(!martes)
                  }}
                >
                  Martes
                </Button>
                <Button
                  sx={{
                    backgroundColor: miercoles ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !miercoles ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('miercoles', !miercoles)
                    setMiercoles(!miercoles)
                  }}
                >
                  Miercoles
                </Button>
                <Button
                  sx={{
                    backgroundColor: jueves ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !jueves ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('jueves', !jueves)
                    setJueves(!jueves)
                  }}
                >
                  Jueves
                </Button>
                <Button
                  sx={{
                    backgroundColor: viernes ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !viernes ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('viernes', !viernes)
                    setViernes(!viernes)
                  }}
                >
                  Viernes
                </Button>
                <Button
                  sx={{
                    backgroundColor: sabado ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !sabado ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('sabado', !sabado)
                    setSabado(!sabado)
                  }}
                >
                  Sabado
                </Button>
                <Button
                  sx={{
                    backgroundColor: domingo ? '#3449a8ff' : 'transparent',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid transparent',
                    color: !domingo ? '#3449a8ff' : 'white',
                    ':hover': { color: '#3449a8ff' },
                  }}
                  onClick={() => {
                    setValue('domingo', !domingo)
                    setDomingo(!domingo)
                  }}
                >
                  Domingo
                </Button>
              </Grid>
            </Grid>
            <ProgresoLineal mostrar={loadingModal} />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={() => {
              setVerDetalleHorario(false)
              accionCancelar()
            }}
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
