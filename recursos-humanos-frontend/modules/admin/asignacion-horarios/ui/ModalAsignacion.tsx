import React, { ReactNode, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'

import {
  Box,
  Button,
  ButtonGroup,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  Area,
  DesignacionCreacionHorariosCRUDType,
  DesignacionHorariosCRUDType,
  Horarios,
  UsuarioSeleccionado,
  general,
} from '../types/designacionHorariosCRUDTypes'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../common/components/ui'
import { ColumnaType } from '../../../../common/types'
import { Excluidos } from './excluidos'
import PersonIcon from '@mui/icons-material/Person'
import GroupsIcon from '@mui/icons-material/Groups'
import CorporateFareIcon from '@mui/icons-material/CorporateFare'
import VisibilityIcon from '@mui/icons-material/Visibility'
import { ListaAutocompletado } from '../../../../common/components/ui/Autocomplete'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline'
import PeopleIcon from '@mui/icons-material/People'
import BusinessIcon from '@mui/icons-material/Business'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
export interface ModalDesignarType {
  designacion?: DesignacionHorariosCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
  horariosData: Horarios[]
  error: string
}

export const VistaModalDesignacion = ({
  designacion,
  accionCorrecta,
  accionCancelar,
  horariosData,
  error,
}: ModalDesignarType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [valueAsignarPor, setValueAsignarPor] = useState<string>('1')
  const [faltaDestinatario, setFaltaDestinatario] = useState<boolean>(false)
  const [faltaHorario, setFaltaHorario] = useState<boolean>(false)
  const handleChangeAsignarPor = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setValoresSeleccionados([])
    setValue('destinatarios', [])
    setValueAsignarPor((event.target as HTMLInputElement).value)
  }

  const { data: usuariosUnidades, isLoading } = useFetch<{
    usuarios: general[]
    unidades: general[]
  }>({
    url: '/asignacion-horarios/usuario-organizacion',
  })

  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, setValue, getValues } =
    useForm<DesignacionCreacionHorariosCRUDType>({
      defaultValues: {
        id: '1',
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
        sabado: false,
        domingo: false,
        prioritario: 1,
        destinatarios: [],
        usuariosExcluidos: ['0'],
        horarioid: undefined,
      },
    })
  function tieneDuplicados(array: string[]) {
    const set = new Set(array)
    return set.size !== array.length
  }

  const guardarActualizarDesignacion = async (
    data: DesignacionCreacionHorariosCRUDType
  ) => {
    const destinatarios: string[] = data.destinatarios
    if (!getValues('horarioid')) {
      setFaltaHorario(true)
      return
    } else {
      setFaltaHorario(false)
    }
    if (getValues('destinatarios').length === 0) {
      setFaltaDestinatario(true)
      return
    } else {
      setFaltaDestinatario(false)
    }
    if (destinatarios.includes('1-T')) {
      if (destinatarios.length > 1) {
        Alerta({
          mensaje: `Selecciono a todos y no se admite asignación doble`,
          variant: 'error',
        })
      } else {
        await guardarActualizarDesignacionPeticion(data)
      }
    } else {
      if (tieneDuplicados(destinatarios)) {
        Alerta({ mensaje: `No se puede asignar Doble`, variant: 'error' })
      } else {
        await guardarActualizarDesignacionPeticion(data)
      }
    }
  }

  const guardarActualizarDesignacionPeticion = async (
    designacion: DesignacionCreacionHorariosCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignacion-horarios/todo`,
        tipo: 'post',
        body: {
          lunes: designacion.lunes,
          martes: designacion.martes,
          miercoles: designacion.miercoles,
          jueves: designacion.jueves,
          viernes: designacion.viernes,
          sabado: designacion.sabado,
          domingo: designacion.domingo,
          prioritario: designacion.prioritario,
          destinatarios: designacion.destinatarios,
          usuariosExcluidos: designacion.usuariosExcluidos,
          horarioid: designacion.horarioid,
        },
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
      setLoadingModal(false)
    }
  }
  if (error) {
    Alerta({ mensaje: `Error al obtener horarios`, variant: 'error' })
  }

  const [horaId, setHoraId] = useState<string>(designacion?.horario?.id ?? '')

  const handleChange = (event: SelectChangeEvent) => {
    setHoraId(event.target.value)
    setValue('horarioid', event.target.value)
  }

  const [lunes, setLunes] = useState<boolean>(getValues('lunes'))
  const [martes, setMartes] = useState<boolean>(getValues('martes'))
  const [miercoles, setMiercoles] = useState<boolean>(getValues('miercoles'))
  const [jueves, setJueves] = useState<boolean>(getValues('jueves'))
  const [viernes, setViernes] = useState<boolean>(getValues('viernes'))
  const [sabado, setSabado] = useState<boolean>(getValues('sabado'))
  const [domingo, setDomingo] = useState<boolean>(getValues('domingo'))

  const [areas, setAreas] = useState<Area>()
  const [usuarios, setUsuarios] = useState<UsuarioSeleccionado[] | undefined>()

  const [errorDataAreas, setErrorDataAreas] = useState<any>()
  const obtenerAreas = async (id: string) => {
    try {
      if (id !== '1-T') {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/unidades-organizacionales/${id
            .split(/[-UO]/)
            .join('')}`,
        })
        setAreas(respuesta.datos)
      } else if (id === '1-T') {
        const respuesta = await sesionPeticion({
          url: `${
            Constantes.baseUrl
          }/asignacion-horarios/${'usuarios-sin-horario'}`,
        })
        // Solo existe seleccionar todos en usuarios
        const usuarios: UsuarioSeleccionado[] = respuesta.datos
        setUsuarios(usuarios)
      }

      setErrorDataAreas(null)
    } catch (e) {
      imprimir(`Error al obtener roles`, e)
      setErrorDataAreas(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)} ${errorDataAreas}`,
        variant: 'error',
      })
    } finally {
    }
  }

  const obtenerOpciones = () => {
    const todos: general[] =
      valueAsignarPor === '1'
        ? usuariosUnidades
          ? usuariosUnidades.usuarios.length > 0
            ? usuariosUnidades.usuarios.concat([
                {
                  id: '1-T',
                  nombres: Constantes.seleccionTodos.replace(/_/g, ' '),
                },
              ])
            : []
          : []
        : usuariosUnidades
        ? usuariosUnidades.unidades
        : []
    return todos
  }

  const [valoresSeleccionados, setValoresSeleccionados] = useState<general[]>(
    []
  )
  const [mostrarExclusion, setMostrarExclusion] = useState(false)
  const editarExclusionModal = (idExcluirEnArea: string) => {
    obtenerAreas(idExcluirEnArea)
    setMostrarExclusion(true)
  }
  useEffect(() => {
    obtenerAreas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarExclusion])
  const contenidoTablaSeleccionados: Array<Array<ReactNode>> =
    valoresSeleccionados.map((seleccionados) => [
      <Typography
        key={`${seleccionados.id}`}
        variant={'subtitle2'}
        display={'flex'}
        alignItems={'center'}
      >
        {seleccionados.id.includes('-U') ? (
          <PersonIcon />
        ) : seleccionados.id.includes('-O') ? (
          <CorporateFareIcon />
        ) : seleccionados.id.includes('-T') ? (
          <GroupsIcon />
        ) : (
          ''
        )}{' '}
        {`${seleccionados.nombres}`}
      </Typography>,
      !seleccionados.id.includes('U') ? (
        <IconoTooltip
          key={`${seleccionados.id}`}
          id={'excluir'}
          titulo={'Excluir'}
          color={'primary'}
          accion={() => {
            imprimir(`Excluiremos`, seleccionados)
            editarExclusionModal(
              seleccionados.id === '1-T'
                ? '1-T'
                : seleccionados.id.split(/[-UO]/).join('')
            )
          }}
          icono={'person_remove'}
          name={'Detalle'}
        />
      ) : (
        ''
      ),
    ])
  const columnasSeleccionados: Array<ColumnaType> = [
    { campo: 'empty', nombre: 'Seleccionados' },
    { campo: 'entrada', nombre: 'Opciones' },
  ]
  const [mostrarTablaAsignados, setMostrarTablaAsignados] =
    useState<boolean>(false)
  const funcionMostrarTablaAsignados = () => {
    setMostrarTablaAsignados(!mostrarTablaAsignados)
  }
  return (
    <>
      <CustomDialog
        isOpen={mostrarExclusion}
        handleClose={() => {
          setMostrarExclusion(false)
        }}
        title={'Excluír de la asignación de horario'}
      >
        <Excluidos
          excluidos={getValues('usuariosExcluidos').map((a) => parseInt(a))}
          area={areas}
          usuarios={usuarios}
          accionGuardar={(a) => {
            setValue(
              'usuariosExcluidos',
              a.map((n) => n.toString())
            )
            setMostrarExclusion(false)
          }}
          accionCancelar={() => {
            setMostrarExclusion(false)
          }}
        />
      </CustomDialog>
      <form onSubmit={handleSubmit(guardarActualizarDesignacion)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            <Box
              sx={{
                width: '100%',
              }}
            >
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Seleccionar tipo de asignación
              </Typography>
              <FormControl>
                <RadioGroup
                  row
                  value={valueAsignarPor}
                  onChange={handleChangeAsignarPor}
                  sx={{
                    pl: 2,
                  }}
                >
                  <FormControlLabel
                    value="1"
                    control={
                      <Radio
                        icon={<PeopleOutlineIcon />}
                        checkedIcon={<PeopleIcon />}
                      />
                    }
                    label="Funcionarios"
                  />
                  <FormControlLabel
                    value="2"
                    control={
                      <Radio
                        icon={<BusinessIcon />}
                        checkedIcon={<BusinessIcon />}
                      />
                    }
                    label="Unidades Organizacionales"
                  />
                </RadioGroup>
              </FormControl>
            </Box>
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12}>
                <ListaAutocompletado
                  titulo={`Seleccionar ${
                    valueAsignarPor === '1'
                      ? 'funcionarios'
                      : 'unidades organizacionales'
                  }`}
                  placeHolder={`${
                    valueAsignarPor === '1'
                      ? 'Funcionarios'
                      : 'Unidades Organizacionales'
                  }`}
                  todos={obtenerOpciones()}
                  valores={valoresSeleccionados}
                  setValoresSeleccionados={(value) =>
                    setValoresSeleccionados(value)
                  }
                  setValue={(destinatarios, value) =>
                    setValue('destinatarios', value)
                  }
                  loading={isLoading}
                />
                {faltaDestinatario && (
                  <FormHelperText sx={{ color: 'red' }}>
                    El campo es requerido
                  </FormHelperText>
                )}
              </Grid>
              <Grid item xs={12} sm={12} md={12}>
                <Button
                  variant="text"
                  startIcon={
                    !mostrarTablaAsignados ? (
                      <VisibilityIcon />
                    ) : (
                      <VisibilityOffIcon />
                    )
                  }
                  color="info"
                  onClick={funcionMostrarTablaAsignados}
                >
                  {mostrarTablaAsignados ? 'Ocultar lista' : 'Ver lista'}
                </Button>
                {mostrarTablaAsignados && (
                  <CustomDataTable
                    columnas={columnasSeleccionados}
                    contenidoTabla={contenidoTablaSeleccionados}
                  />
                )}
              </Grid>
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
                    {horariosData.map((horario) => (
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
                  {faltaHorario && (
                    <FormHelperText sx={{ color: 'red' }}>
                      El campo es requerido
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Box height={'10px'} />
            </Grid>
            <Box height={'10px'} />
            <Typography variant={'subtitle2'}>Seleccionar días</Typography>
            <Box height={'10px'} />
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ButtonGroup fullWidth={true} size="small" variant="contained">
                <Button
                  onClick={() => {
                    setValue('lunes', !lunes)
                    setLunes(!lunes)
                  }}
                  variant={lunes ? 'contained' : 'text'}
                >
                  Lunes
                </Button>
                <Button
                  onClick={() => {
                    setValue('martes', !martes)
                    setMartes(!martes)
                  }}
                  variant={martes ? 'contained' : 'text'}
                >
                  Martes
                </Button>
                <Button
                  onClick={() => {
                    setValue('miercoles', !miercoles)
                    setMiercoles(!miercoles)
                  }}
                  variant={miercoles ? 'contained' : 'text'}
                >
                  Miercoles
                </Button>
                <Button
                  onClick={() => {
                    setValue('jueves', !jueves)
                    setJueves(!jueves)
                  }}
                  variant={jueves ? 'contained' : 'text'}
                >
                  Jueves
                </Button>
                <Button
                  onClick={() => {
                    setValue('viernes', !viernes)
                    setViernes(!viernes)
                  }}
                  variant={viernes ? 'contained' : 'text'}
                >
                  Viernes
                </Button>
                <Button
                  onClick={() => {
                    setValue('sabado', !sabado)
                    setSabado(!sabado)
                  }}
                  variant={sabado ? 'contained' : 'text'}
                >
                  Sabado
                </Button>
                <Button
                  onClick={() => {
                    setValue('domingo', !domingo)
                    setDomingo(!domingo)
                  }}
                  variant={domingo ? 'contained' : 'text'}
                >
                  Domingo
                </Button>
              </ButtonGroup>
            </Box>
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
