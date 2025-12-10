import {
  Box,
  Button,
  DialogContent,
  FormControlLabel,
  FormGroup,
  Grid,
  Switch,
  Typography,
} from '@mui/material'
import { ChangeEvent, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  FormInputText,
  FormInputDropdown,
} from '../../../../../common/components/ui/form'
import { FormInputCheckbox } from '../../../../../common/components/ui/form/FormInputCheckbox'
import ProgresoLineal from '../../../../../common/components/ui/ProgresoLineal'
import { useSession } from '../../../../../common/hooks'
import { useAlerts } from '../../../../../common/hooks/useAlerts'
import { delay, InterpreteMensajes } from '../../../../../common/utils'
import { imprimir } from '../../../../../common/utils/imprimir'
import {
  Constantes,
  GruposParametricas,
} from '../../../../../config/Constantes'
import {
  OpcionesType,
  PermisoType,
  PropiedadCampo,
  Propiedades,
  TipoPermisoCRUDType,
} from '../../types/tipoPermisoCRUDType'
import CustomDialogActions from '../../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocompleteMultiCheck } from '../../../../../common/components/ui/form/FormInputAutocompleteMultiCheck'
import { InfoTooltip } from '@/common/components/ui/InfoTooltip'
import { JustificacionType } from '../../types/justificacionCRUDType'

export interface ModalTipoPermisoType {
  tipoPermiso?: TipoPermisoCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalTipoPermiso = ({
  tipoPermiso,
  accionCorrecta,
  accionCancelar,
}: ModalTipoPermisoType) => {
  const [opcionesGrupo, setOpcionesGrupo] = useState<Array<OpcionesType>>([])
  const [opcionesAplicabilidad, setOpcionesAplicabilidad] = useState<
    Array<OpcionesType>
  >([])
  const [opcionesPeriodos, setOpcionesPeriodos] = useState<Array<OpcionesType>>(
    []
  )
  const [opcionesUnidadMedida, setOpcionesUnidadMedida] = useState<
    Array<OpcionesType>
  >([])
  const [opcionesJustificacion, setOpcionesJustificacion] = useState<
    Array<JustificacionType>
  >([])
  const [
    opcionesUnidadMedidaRegularizacion,
    setOpcionesUnidadMedidaRegularizacion,
  ] = useState<Array<OpcionesType>>([])
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [propiedades, setPropiedades] = useState<PropiedadCampo[]>(
    tipoPermiso ? tipoPermiso?.propiedadesCampos : []
  )

  const obtenerValorCampo = (campo: string, propiedad: string) => {
    if (tipoPermiso?.propiedadesCampos) {
      const campoRecuperado = tipoPermiso?.propiedadesCampos.find(
        (item) => item.campo === campo
      )
      if (campoRecuperado) {
        const propiedadCampo = campoRecuperado?.propiedades.find(
          (item) => item.propiedad === propiedad
        )
        return propiedadCampo ? true : false
      }
    }
    return false
  }

  const { handleSubmit, control, watch, setValue } =
    useForm<TipoPermisoCRUDType>({
      defaultValues: {
        id: tipoPermiso?.id,
        cantidad: tipoPermiso?.cantidad,
        conGoceHaberes: tipoPermiso?.conGoceHaberes ?? false,
        nombre: tipoPermiso?.nombre,
        sigla: tipoPermiso?.sigla,
        grupo: tipoPermiso?.grupo,
        tiempoMinimo: tipoPermiso?.tiempoMinimo,
        tiempoMaximo: tipoPermiso?.tiempoMaximo,
        unidadMedida: tipoPermiso?.unidadMedida,
        periodo: tipoPermiso?.periodo,
        limiteTiempo: !!tipoPermiso?.limiteTiempo,
        tiempoTotal: tipoPermiso?.tiempoTotal,
        aplicabilidad: tipoPermiso?.aplicabilidad,
        compensable: !!tipoPermiso?.compensable,
        observacion: !!tipoPermiso?.observacion,
        porcentajeCompensable: tipoPermiso?.porcentajeCompensable,
        motivo: !!tipoPermiso?.motivo,
        lugar: !!tipoPermiso?.lugar,
        adjunto: !!tipoPermiso?.adjunto,
        unidoVacacion: !!tipoPermiso?.unidoVacacion,
        unidoFeriado: !!tipoPermiso?.unidoFeriado,
        esOmision: tipoPermiso?.esOmision,
        estaDentrofechaCorte: tipoPermiso?.estaDentrofechaCorte,
        tiempoRegularizacion: Number(tipoPermiso?.tiempoRegularizacion),
        unidadMedidaTiempoRegularizacion:
          tipoPermiso?.unidadMedidaTiempoRegularizacion,
        propiedades: {
          campo_motivo: obtenerValorCampo('motivo', 'required'),
          campo_lugar: obtenerValorCampo('lugar', 'required'),
          campo_adjunto: obtenerValorCampo('adjunto', 'required'),
        },
        justificaciones: tipoPermiso?.justificaciones ?? [],
        esVistaSaldo: tipoPermiso?.esVistaSaldo ?? false,
      },
    })

  const obtenerTipoUnidadMedida = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_PERMISO_UNIDAD_MEDIDA}/listado`,
      })
      setOpcionesUnidadMedida(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoUnidadMedidaRegularizacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_PERMISO_UNIDAD_MEDIDA_REGULARIZACION}/listado`,
      })
      setOpcionesUnidadMedidaRegularizacion(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoAplicabilidad = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_PERMISO_APLICABILIDAD}/listado`,
      })
      setOpcionesAplicabilidad(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoPeriodos = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_PERMISO_PERIODO}/listado`,
      })
      setOpcionesPeriodos(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoEmpleado = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_SOLICITANTE}/listado`,
      })
      if (respuesta.datos.length > 0) {
        setOpcionesGrupo(
          respuesta.datos.filter(
            (dato: OpcionesType) => dato.nombre !== 'RECURSOS_HUMANOS'
          )
        )
      }
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoJustificacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/justificacion/tipos-de-justificacion`,
        params: { pagina: 1, limite: 50 },
      })
      setOpcionesJustificacion(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const guardarActualizarTipoPermiso = async (datos: TipoPermisoCRUDType) => {
    const { justificaciones } = datos
    delete datos.propiedades
    delete datos.justificaciones
    const tipoPermiso = {
      ...datos,
      tiempoRegularizacion: Number(datos.tiempoRegularizacion),
      cantidad: datos.cantidad ? Number(datos.cantidad) : undefined,
      propiedadesCampos: propiedades,
    }
    await guardarActualizarTipoPermisosPeticion({
      tipoPermiso,
      justificaciones,
    })
  }

  const guardarActualizarTipoPermisosPeticion = async (
    tipoPermiso: PermisoType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos${
          tipoPermiso.tipoPermiso.id ? `/${tipoPermiso.tipoPermiso.id}` : ''
        }`,
        tipo: !!tipoPermiso.tipoPermiso.id ? 'patch' : 'post',
        body: tipoPermiso,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar el tipo de permiso`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const handleChangePropiedades = (
    campo: string,
    propiedad: string,
    valor: boolean
  ) => {
    const nombreCampo = campo.replace('campo_', '')
    let camposPropiedades = propiedades.filter(
      (pc: PropiedadCampo) => pc.campo !== nombreCampo
    )
    let campoPropiedad = propiedades.find((pc: PropiedadCampo) => {
      pc.campo === nombreCampo
    })
    let propiedadesDelCampo: Propiedades[] = []
    propiedadesDelCampo = campoPropiedad
      ? campoPropiedad.propiedades.filter(
          (p: Propiedades) => p.propiedad !== propiedad
        )
      : []
    let propiedadDelCampo = campoPropiedad?.propiedades.find(
      (p: Propiedades) => {
        p.propiedad === propiedad
      }
    )
    if (valor) {
      propiedadDelCampo = { propiedad, valor }
      propiedadesDelCampo.push(propiedadDelCampo)
    }
    if (propiedadesDelCampo.length > 0) {
      campoPropiedad = { campo: nombreCampo, propiedades: propiedadesDelCampo }
      camposPropiedades.push(campoPropiedad)
    }
    setPropiedades(camposPropiedades)
  }

  const [esCompensable, setEsCompensable] = useState(true)

  useEffect(() => {
    if (!watch('compensable')) {
      setValue('porcentajeCompensable', 0)
    } else {
      setValue(
        'porcentajeCompensable',
        tipoPermiso?.porcentajeCompensable
          ? tipoPermiso?.porcentajeCompensable
          : 100
      )
    }
    setEsCompensable(!watch('compensable'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('compensable')])

  useEffect(() => {
    obtenerTipoAplicabilidad()
      .catch(() => {})
      .finally(() => {})
    obtenerTipoPeriodos()
      .catch(() => {})
      .finally(() => {})
    obtenerTipoEmpleado()
      .catch(() => {})
      .finally(() => {})
    obtenerTipoUnidadMedida()
      .catch(() => {})
      .finally(() => {})
    obtenerTipoUnidadMedidaRegularizacion()
      .catch(() => {})
      .finally(() => {})
    obtenerTipoJustificacion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarActualizarTipoPermiso)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'}>
                <strong>Información Básica</strong>
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre:"
                disabled={tipoPermiso ? !tipoPermiso.esEditable : loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla:"
                disabled={tipoPermiso ? !tipoPermiso.esEditable : loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputDropdown
                id={'grupo'}
                control={control}
                name="grupo"
                label="Grupo aplicable:"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
                options={opcionesGrupo.map((dato) => {
                  return {
                    key: dato.id,
                    value: dato.nombre,
                    label: dato.nombre,
                  }
                })}
                textoToolTip={
                  'El grupo de tipo de funcionarios al cual se aplica el permiso.'
                }
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormInputText
                id={'cantidad'}
                control={control}
                name="cantidad"
                label="Cantidad:"
                type={'number'}
                disabled={loadingModal}
                textoToolTip={
                  'La cantidad límite de permisos que se puede solicitar al mes. En blanco si no hay limite'
                }
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Grid>
                <FormInputCheckbox
                  id={'conGoceHaberes'}
                  control={control}
                  name="conGoceHaberes"
                  label="Con goce de haberes"
                  disabled={loadingModal}
                  textoToolTip={
                    'Si se contempla el permiso con goce de haberes no se aplican sanciones'
                  }
                />
              </Grid>
            </Grid>
            <Grid item xs={12} sm={3} md={3}></Grid>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'}>
                <strong>Duración</strong>
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputDropdown
                id={'unidadMedida'}
                control={control}
                name="unidadMedida"
                label="Unidad de medida:"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
                options={opcionesUnidadMedida.map((dato) => {
                  return {
                    key: dato.id,
                    value: dato.codigo,
                    label: dato.nombre,
                  }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'tiempoMinimo'}
                control={control}
                name="tiempoMinimo"
                label="Tiempo mínimo:"
                type={'number'}
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
                textoToolTip={
                  'La cantidad mínima de horas o minutos que un funcionario debe solicitar para un permiso.'
                }
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'tiempoMaximo'}
                control={control}
                name="tiempoMaximo"
                label="Tiempo máximo:"
                type={'number'}
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
                textoToolTip={
                  'La cantidad máxima de horas o minutos que un funcionario puede solicitar para un permiso.'
                }
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputDropdown
                id={'periodo'}
                control={control}
                name="periodo"
                label="Periodo:"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
                options={opcionesPeriodos.map((dato) => {
                  return {
                    key: dato.id,
                    value: dato.codigo,
                    label: dato.nombre,
                  }
                })}
                textoToolTip={
                  'Define la modalidad de tiempo para solicitar un permiso, especificando tanto la solicitud por horas como por días.'
                }
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Grid
                container
                direction={'column'}
                spacing={{ xs: 2, sm: 1, md: 2 }}
              >
                <Grid item>
                  <Typography variant={'subtitle2'}>
                    <strong>Regularización</strong>
                  </Typography>
                </Grid>
                <Grid
                  item
                  container
                  direction={'row'}
                  spacing={{ xs: 2, sm: 1, md: 2 }}
                >
                  <Grid item xs={12} sm={6} md={6}>
                    <FormInputDropdown
                      id={'unidadMedidaTiempoRegularizacion'}
                      control={control}
                      name="unidadMedidaTiempoRegularizacion"
                      label="Unidad de medida:"
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      options={opcionesUnidadMedidaRegularizacion.map(
                        (dato) => {
                          return {
                            key: dato.id,
                            value: dato.codigo,
                            label: dato.nombre,
                          }
                        }
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <FormInputText
                      id={'tiempoRegularizacion'}
                      control={control}
                      name="tiempoRegularizacion"
                      label="Tiempo regularización:"
                      type={'number'}
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      textoToolTip={
                        'Tiempo de regularización del permiso en días.'
                      }
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Grid
                container
                direction={'column'}
                spacing={{ xs: 2, sm: 1, md: 2 }}
              >
                <Grid item>
                  <Grid
                    container
                    display={'flex'}
                    direction={'row'}
                    justifyContent={'space-between'}
                    alignItems={'center'}
                  >
                    <Typography variant={'subtitle2'}>
                      <strong>Restricción</strong>
                    </Typography>
                  </Grid>
                </Grid>
                <Grid
                  item
                  container
                  direction={'row'}
                  spacing={{ xs: 2, sm: 1, md: 2 }}
                >
                  <Grid item xs={12} sm={6} md={6}>
                    <FormInputText
                      id={'tiempoTotal'}
                      control={control}
                      name="tiempoTotal"
                      label="Tiempo total (horas):"
                      type={'number'}
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      textoToolTip={
                        'La cantidad máxima total de horas que un funcionario puede solicitar en un período específico, como por mes o por año.'
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <FormInputDropdown
                      id={'aplicabilidad'}
                      control={control}
                      name="aplicabilidad"
                      label="Aplicabilidad:"
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      options={opcionesAplicabilidad.map((dato) => {
                        return {
                          key: dato.id,
                          value: dato.codigo,
                          label: dato.nombre,
                        }
                      })}
                      textoToolTip={
                        'Indica la frecuencia con la que se aplica el tiempo total máximo de el permiso.'
                      }
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ height: '10px' }} />
          <Grid
            container
            direction="row"
            justifyContent="space-evenly"
            spacing={2}
          >
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'}>
                <strong>Justificaciones</strong>
              </Typography>
            </Grid>

            <Grid item alignItems={'end'} xs={12} sm={12} md={12}>
              <FormInputAutocompleteMultiCheck
                id="justificaciones"
                name="justificaciones"
                control={control}
                label="Seleccione las justificaciones que aplican al permiso:"
                loading={loadingModal}
                options={opcionesJustificacion.map((justificacion) => ({
                  key: justificacion.id,
                  value: justificacion.id,
                  label: justificacion.nombre,
                  data: `${
                    justificacion.esDescontableRefrigerio ? 'Es' : 'No es'
                  } descontable del refrigerio`,
                }))}
              />
            </Grid>
          </Grid>
          <Box sx={{ height: '10px' }} />
          <Grid container display={'flex'} direction={'row'}>
            <Grid item md={6}>
              <Grid item>
                <Typography variant={'subtitle2'}>
                  <strong>Configuración</strong>
                </Typography>
              </Grid>
              <Box sx={{ height: '10px' }} />
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid
                  item
                  display={'flex'}
                  alignItems={'end'}
                  xs={12}
                  sm={12}
                  md={12}
                >
                  <FormInputCheckbox
                    id={'limiteTiempo'}
                    control={control}
                    name="limiteTiempo"
                    label="Es con límite de tiempo"
                    disabled={loadingModal}
                  />
                  <InfoTooltip
                    texto={
                      'Para este permiso se tomará en cuenta el límite de tiempo asignado.'
                    }
                  />
                </Grid>
              </Grid>
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid
                  item
                  display={'flex'}
                  alignItems={'end'}
                  xs={12}
                  sm={12}
                  md={12}
                >
                  <FormInputCheckbox
                    id={'esOmision'}
                    control={control}
                    name="esOmision"
                    label="Es para regularización de marcado"
                    disabled={loadingModal}
                  />
                  <InfoTooltip
                    texto={
                      'A través de este permiso se regularizarán las omisiones marcado de asistencia.'
                    }
                  />
                </Grid>
              </Grid>
              <Box sx={{ height: '5px' }} />
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid
                  item
                  display={'flex'}
                  alignItems={'end'}
                  xs={12}
                  sm={12}
                  md={12}
                >
                  <FormInputCheckbox
                    id={'estaDentrofechaCorte'}
                    control={control}
                    name="estaDentrofechaCorte"
                    label="Está dentro del periodo de cierre"
                    disabled={loadingModal}
                  />
                  <InfoTooltip
                    texto={
                      'Este permiso se contabilizará dentro del periodo de cierre.'
                    }
                  />
                </Grid>
              </Grid>

              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid
                  item
                  display={'flex'}
                  alignItems={'end'}
                  xs={12}
                  sm={12}
                  md={12}
                >
                  <FormInputCheckbox
                    id={'esVistaSaldo'}
                    control={control}
                    name="esVistaSaldo"
                    label="Es modificable el saldo del permiso"
                    disabled={loadingModal}
                  />
                  <InfoTooltip
                    texto={
                      'Este permiso se podra modificar los saldos respectivos.'
                    }
                  />
                </Grid>
              </Grid>
              <Box sx={{ height: '5px' }} />

              <Grid
                container
                direction="row"
                alignItems={'center'}
                spacing={{ xs: 2, sm: 1, md: 2 }}
              >
                <Grid
                  item
                  display={'flex'}
                  alignItems={'end'}
                  xs={12}
                  sm={12}
                  md={12}
                >
                  <FormInputCheckbox
                    id={'compensable'}
                    control={control}
                    name="compensable"
                    label="Porcentaje compensable:"
                    disabled={loadingModal}
                  />
                  <InfoTooltip
                    texto={
                      'Este permiso será considerado para compensar las horas que se soliciten.'
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={6}>
                  <FormInputText
                    id={'porcentajeCompensable'}
                    control={control}
                    name="porcentajeCompensable"
                    rules={{ required: 'Este campo es requerido' }}
                    type={'number'}
                    label=""
                    disabled={esCompensable}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <Grid item xs={12}>
                  <Typography variant={'subtitle2'}>
                    <strong>Configuración adicional</strong>
                  </Typography>
                  <Grid container alignItems="center">
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputCheckbox
                        id={'motivo'}
                        control={control}
                        name="motivo"
                        label="Motivo"
                        disabled={loadingModal}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={6}>
                      <Controller
                        control={control}
                        name="propiedades.campo_motivo"
                        render={({ field }) => (
                          <FormGroup>
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  {...field}
                                  checked={field.value}
                                  onChange={(
                                    value: ChangeEvent<HTMLInputElement>
                                  ) => {
                                    field.onChange(value.target.checked)
                                    const inputValue = watch('motivo')
                                    handleChangePropiedades(
                                      'campo_motivo',
                                      'required',
                                      inputValue
                                    )
                                  }}
                                />
                              }
                              label="Es obligatorio"
                            />
                          </FormGroup>
                        )}
                      />
                    </Grid>
                  </Grid>
                  <Grid container alignItems="center">
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputCheckbox
                        id={'lugar'}
                        control={control}
                        name="lugar"
                        label="Lugar"
                        disabled={loadingModal}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={6}>
                      <Controller
                        control={control}
                        name="propiedades.campo_lugar"
                        render={({ field }) => (
                          <FormGroup>
                            <FormControlLabel
                              control={
                                <Switch
                                  {...field}
                                  size="small"
                                  checked={field.value}
                                  onChange={(
                                    value: ChangeEvent<HTMLInputElement>
                                  ) => {
                                    field.onChange(value.target.checked)
                                    const inputValue = watch('lugar')
                                    handleChangePropiedades(
                                      'campo_lugar',
                                      'required',
                                      inputValue
                                    )
                                  }}
                                />
                              }
                              label="Es obligatorio"
                            />
                          </FormGroup>
                        )}
                      />
                    </Grid>
                  </Grid>
                  <Grid container alignItems="center">
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputCheckbox
                        id={'adjunto'}
                        control={control}
                        name="adjunto"
                        label="Adjunto"
                        disabled={loadingModal}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={6}>
                      <Controller
                        control={control}
                        name="propiedades.campo_adjunto"
                        render={({ field }) => (
                          <FormGroup>
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  {...field}
                                  checked={field.value}
                                  onChange={(
                                    value: ChangeEvent<HTMLInputElement>
                                  ) => {
                                    field.onChange(value.target.checked)
                                    const inputValue = watch('adjunto')
                                    handleChangePropiedades(
                                      'campo_adjunto',
                                      'required',
                                      inputValue
                                    )
                                  }}
                                />
                              }
                              label="Es obligatorio"
                            />
                          </FormGroup>
                        )}
                      />
                    </Grid>
                  </Grid>
                  <Grid container alignItems="center">
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputCheckbox
                        id={'unidoVacacion'}
                        control={control}
                        name="unidoVacacion"
                        label="Unido a vacación"
                        disabled={loadingModal}
                      />
                    </Grid>
                  </Grid>
                  <Grid container alignItems="center">
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputCheckbox
                        id={'unidoFeriado'}
                        control={control}
                        name="unidoFeriado"
                        label="Unido a feriado"
                        disabled={loadingModal}
                      />
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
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
  )
}
