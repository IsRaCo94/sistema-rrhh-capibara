/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import {
  Constantes,
  TiposPermisoRRHH,
  TipoPeriodo,
  TipoUnidadRegularizacion,
  TiposPermiso,
  PARTICIPANTES,
  TipoAccionSolicitudSalida,
} from '../../../../config'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  DialogContent,
  Divider,
  FormHelperText,
  Grid,
  List,
  ListItem,
  ListItemText,
  Step,
  StepLabel,
  Stepper,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  PermisoCRUDType,
  PermisoCreateType,
  FechasCompensacionType,
  DocumentoType,
  FlujoAprobacionType,
  Required,
  Flujo,
  OpcionesType,
  fechaHoraInicioHoraFin,
  PermisoEspecialUsuarioType,
  AsigancionPuestoFlujo,
} from '../types/permisosCRUDTypes'
import { TipoPermisoCRUDType, FeriadosType } from '../types/tipoPermisoCRUDType'
import { useAuth } from '../../../../context/auth'
import dayjs from 'dayjs'
import { AlertDialog, IconoTooltip } from '../../../../common/components/ui'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import FormInputFile from '../../../../common/components/ui/form/FormInputFile'
import { FormInputAutocomplete } from '../../../../common/components/ui/form/FormInputAutocomplete'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { Horarios } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { LibreriaHoras } from '../../../../common/lib/libreria-horas'
import { ParametroArchivoType } from '../../parametros/types/parametrosCRUDTypes'
import { FormInputCheckbox } from '@/common/components/ui/form/FormInputCheckbox'
import { Method } from 'axios'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

export interface ModalPermisoType {
  permiso?: PermisoCRUDType
  tipoPermisos: Array<TipoPermisoCRUDType>
  flujoAprobacion: FlujoAprobacionType | undefined
  mensajeFlujo: string
  esModificacion: boolean
  horarioUsuario: Horarios | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}
interface IncrustarValue {
  nombre: any
  value: string
}
interface CalculoDeHorasACompensar {
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
}
export interface PasosType {
  funcionSiguiente: () => void
}

export const ModalPermiso = ({
  permiso,
  flujoAprobacion,
  mensajeFlujo,
  tipoPermisos,
  horarioUsuario,
  esModificacion,
  accionCorrecta,
  accionCancelar,
}: ModalPermisoType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [pasos, setPasos] = useState<Array<string>>([
    'Datos Iniciales',
    'Horarios',
    'Datos Adicionales',
  ])
  const [pasoActivo, setPasoActivo] = useState<number>(0)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [totalTiempoCompensacion, setTotalTiempoCompensacion] = useState({
    total: 0,
    horas: 0,
    minutos: 0,
  })
  const [permisosEspecialUsuario, setPermisosEspecialUsuario] = useState<
    Array<PermisoEspecialUsuarioType>
  >([])

  const [permisoEspecialData, setPermisoEspecialData] =
    useState<PermisoEspecialUsuarioType>()
  const [isPermisoEspecial, setIsPermisoEspecial] = useState<boolean>(false)

  const horario = horarioUsuario?.periodos ?? []
  const [totalHorasPermiso, setTotalHorasPermiso] = useState<number>(0)
  const [fechasCompensacion, setFechasCompensacion] = useState<
    Array<FechasCompensacionType>
  >(
    permiso?.metadata.detallesCompensacion &&
      permiso.metadata.detallesCompensacion.length > 0
      ? permiso.metadata.detallesCompensacion
      : []
  )
  const [fechaHoraFinInicio, setFechaHoraFinInicio] = useState<
    fechaHoraInicioHoraFin[]
  >(
    permiso?.horasDinamicas &&
      permiso.arrayHorasDinamicas &&
      permiso.arrayHorasDinamicas?.length > 0
      ? permiso.arrayHorasDinamicas
      : []
  )
  const [horasRestantes, setHorasRestantes] = useState({
    total: 0,
    horas: 0,
    minutos: 0,
  })

  const [tipoPermisoSeleccionado, setTipoPermisoSeleccionado] =
    useState<TipoPermisoCRUDType>()

  const calculoTimpoCompensarInicioEdicion = (
    datos: CalculoDeHorasACompensar[]
  ) => {
    let tiempo = 0
    const HorasACompesar = {
      total: 0,
      horas: 0,
      minutos: 0,
    }
    if (datos.length === 0) {
      return HorasACompesar
    }

    for (const dato of datos) {
      const { cantidadHoras, horasTotal } = LibreriaHoras.calcularHorasPorDias(
        dato.fechaInicio,
        dato.fechaFin,
        dato.horaInicio,
        dato.horaFin,
        horario
      )
      if (tipoPermisoSeleccionado?.limiteTiempo) {
        tiempo =
          (horasTotal * tipoPermisoSeleccionado?.porcentajeCompensable) / 100
      } else {
        tiempo = cantidadHoras
      }
      ;(HorasACompesar.total = HorasACompesar.total + tiempo),
        (HorasACompesar.horas = HorasACompesar.horas + Math.trunc(tiempo))
      HorasACompesar.minutos = HorasACompesar.minutos + (tiempo % 1) * 60
    }
    return HorasACompesar
  }

  const [tiempoACompensar, setTiempoACompensar] = useState(
    permiso?.metadata.detallesCompensacion &&
      permiso.metadata.detallesCompensacion.length > 0
      ? calculoTimpoCompensarInicioEdicion([
          {
            fechaInicio: permiso.fechaInicio,
            fechaFin: permiso.fechaFin,
            horaInicio: permiso.horaInicio,
            horaFin: permiso.horaFin,
          },
        ])
      : {
          total: 0,
          horas: 0,
          minutos: 0,
        }
  )

  const [feriados, setFeriados] = useState<Array<FeriadosType>>([])

  const [horarioDesignado, setHoraDesignada] = useState<string[]>([])

  const obtenerPropiedadCampo = (campo: string) => {
    const required: Required = {}
    if (tipoPermisoSeleccionado?.propiedadesCampos) {
      const campoSeleccionado = tipoPermisoSeleccionado?.propiedadesCampos.find(
        (item) => item.campo === campo
      )
      const propiedadesCampo = campoSeleccionado?.propiedades.find(
        (item) => item.propiedad === 'required'
      )
      if (propiedadesCampo) {
        const required: Required = {
          required: 'El campo es requerido',
        }

        return required
      }
    }
    return required
  }

  const [rulesMotivo, setRulesMotivo] = useState<Required>(
    obtenerPropiedadCampo('motivo')
  )
  const [rulesLugar, setRulesLugar] = useState<Required>(
    obtenerPropiedadCampo('lugar')
  )
  const [rulesAdjunto, setRulesAdjunto] = useState<Required>(
    obtenerPropiedadCampo('adjunto')
  )
  const [mostrarObservacionAdjuntos, setMostrarObservacionAdjuntos] =
    useState<boolean>(false)
  const [horarioPermiso, setHorarioPermiso] = useState<boolean>(
    permiso?.metadata.detallesCompensacion &&
      permiso.metadata.detallesCompensacion.length > 0
      ? true
      : false
  )
  const adjuntosPrueba: Array<any> = []

  const esRequeridoYNoHayAdjunto = () => {
    if (
      rulesAdjunto.required === 'El campo es requerido' &&
      watch('adjuntos').length === 0
    ) {
      setMostrarObservacionAdjuntos(true)
      return true
    }
    setMostrarObservacionAdjuntos(false)
    return false
  }

  const buscarIdParticipante = (
    flujo: Flujo[] | undefined,
    tipoParticipacion: string
  ) => {
    if (!flujo || flujo.length === 0) {
      return undefined
    }
    const flujoPara = flujo.find(
      (flujo) => flujo.tipoParticipacion === tipoParticipacion
    )
    if (flujoPara) {
      return flujoPara.usuarioRol.idUsuario
    }
    return undefined
  }

  const buscarIdVia = (flujo: Flujo[] | undefined) => {
    if (!flujo || esModificacion) {
      return undefined
    }
    const flujoVia = flujo.find((flujo) => flujo.tipoParticipacion === 'VIA')
    if (flujoVia) {
      return flujoVia.usuarioRol.idUsuario
    }
    return undefined
  }

  const [justificaciones, setJustificaciones] = useState<Array<OpcionesType>>(
    permiso?.permisoJustificacion ?? []
  )

  const obtenerParticipante = (flujo: Flujo[] | undefined) => {
    if (esModificacion) {
      return (
        buscarIdParticipante(flujo, PARTICIPANTES.VIA) ??
        buscarIdParticipante(flujo, PARTICIPANTES.PARA)
      )
    }
    return buscarIdParticipante(flujo, PARTICIPANTES.PARA)
  }

  const armarOpciones = (participanteFlujo: Array<AsigancionPuestoFlujo>) => {
    return participanteFlujo.map((participante) => ({
      key: participante.id,
      label:
        `${participante.usuarioRol.usuario.persona.nombres} ${participante.usuarioRol.usuario.persona.primerApellido} ${participante.usuarioRol.usuario.persona.segundoApellido}`.toUpperCase(),
      data: `${participante.puesto.nombre}`.toUpperCase(),
      value: participante.id,
    }))
  }

  const armarOpcionesPara = () => {
    if (flujoAprobacion) {
      if (esModificacion || permiso?.idSolicitudReferencia) {
        const opcionesVia = armarOpciones(flujoAprobacion?.via)
        if (opcionesVia.length > 0) return opcionesVia
        return armarOpciones(flujoAprobacion.para)
      }
      return armarOpciones(flujoAprobacion?.para)
    }
    return []
  }

  const obtenerUltimoCicloFlujo = async (idPermiso?: string) => {
    if (!idPermiso) {
      return []
    }
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${idPermiso}/obtener-participantes-ultimo-ciclo`,
      })
      const hasPermisoEspIdInArray =
        permisosEspecialUsuario.length > 0
          ? permisosEspecialUsuario.find((permisoEsp) => {
              return permisoEsp.tipoPermisos.includes(idPermiso) ? true : false
            })
          : undefined

      setValue('idAsignacionPuestoVia', '')
      if (!hasPermisoEspIdInArray) {
        setValue('idAsignacionPuestoVia', buscarIdVia(respuesta))
      }

      setValue('idAsignacionPuestoPara', obtenerParticipante(respuesta))
    } catch (error) {
      imprimir(`Error al obtener flujo de ultimo ciclo`, error)
    }
  }

  const { handleSubmit, control, getValues, setValue, trigger, watch, reset } =
    useForm<PermisoCreateType>({
      defaultValues: {
        id: permiso?.id,
        fechaInicio: permiso?.fechaInicio,
        horaInicio: permiso?.horaInicio
          ? LibreriaFechas.convertirHorasHHMM(permiso.horaInicio)
          : '',
        fechaFin: permiso?.fechaFin,
        horaFin: permiso?.horaFin
          ? LibreriaFechas.convertirHorasHHMM(permiso.horaFin)
          : '',
        fechaInicioCompensacion: '',
        horaInicioCompensacion: '',
        fechaFinCompensacion: '',
        horaFinCompensacion: '',
        permiso: {
          key: permiso?.permiso.id,
          value: permiso?.permiso.id,
          label: permiso
            ? `${permiso?.permiso.nombre} (${permiso?.permiso.sigla})`
            : '',
        },
        compensaciones: [],
        motivo: permiso?.motivo,
        lugar: permiso?.lugar,
        adjuntos: adjuntosPrueba,
        justificacion: {
          key: permiso?.justificacion?.id,
          value: permiso?.justificacion ? permiso?.justificacion?.id : '',
          label: permiso ? `${permiso?.justificacion?.nombre}` : '',
        },
        dataHorasDinamicas: fechaHoraFinInicio,
        horasDinamicas: permiso?.horasDinamicas,
        metadata: fechasCompensacion,
        tipoAccion: permiso?.tipoAccion,
        justificacionAnulacion: permiso?.justificacionAnulacion ?? '',
      },
    })

  const generarFechaHoraFinComponente = () => {
    const fechaInicio = getValues('fechaInicio')
    const fechaFin = getValues('fechaFin')
    let fechaCheck = String(fechaInicio)
    const fechaHoraInicioFinData: fechaHoraInicioHoraFin[] = []
    if (
      fechaInicio &&
      fechaFin &&
      tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
    ) {
      while (
        LibreriaFechas.fechaAntesIgualDe(String(fechaCheck), String(fechaFin))
      ) {
        if (!LibreriaFechas.verSiFechaEsFinDeSemana(fechaCheck)) {
          fechaHoraInicioFinData.push({
            fecha: fechaCheck,
            horaInicio: '',
            horaFin: '',
          })
        }
        fechaCheck = String(LibreriaFechas.aumentarUnDiaAUnaFecha(fechaCheck))
      }
      setFechaHoraFinInicio(fechaHoraInicioFinData)
    }
    setValue('dataHorasDinamicas', fechaHoraInicioFinData)
  }

  const calculoTiempoCompensar = (
    fechaInicioIn?: string,
    fechaFinIn?: string,
    horaInicioIn?: string,
    horaFinIn?: string
  ) => {
    let tiempo
    const fechaInicio = fechaInicioIn ? fechaInicioIn : getValues('fechaInicio')
    const fechaFin = fechaFinIn ? fechaFinIn : getValues('fechaFin')
    const horaInicio = horaInicioIn ? horaInicioIn : getValues('horaInicio')
    const horaFin = horaFinIn ? horaFinIn : getValues('horaFin')

    if (!(fechaInicio && fechaFin && horaInicio && horaFin)) {
      Alerta({
        mensaje: 'Debe ingresar los campos de permiso',
        variant: 'warning',
      })
      return
    }
    if (fechaInicio > fechaFin) {
      Alerta({
        mensaje: 'La fecha de inicial no puede ser mayor a la fecha final',
        variant: 'warning',
      })
      return
    }
    if (horaInicio > horaFin) {
      Alerta({
        mensaje: 'La hora de inicial no puede ser mayor a la hora final',
        variant: 'warning',
      })
      return
    }
    if (horaInicio === horaFin) {
      Alerta({
        mensaje: 'La hora de inicial no puede ser igual a la hora final',
        variant: 'warning',
      })
      return
    }
    const validoHoraInicio = LibreriaHoras.validacionHorarioLaboral(
      horaInicio,
      horarioDesignado
    )
    const validoHoraFin = LibreriaHoras.validacionHorarioLaboral(
      horaFin,
      horarioDesignado
    )
    if (!validoHoraInicio || !validoHoraFin) {
      Alerta({
        mensaje: 'La solicitud esta fuera del horario laboral',
        variant: 'warning',
      })
      return
    }

    const { cantidadHoras, horasTotal } = LibreriaHoras.calcularHorasPorDias(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      horario
    )
    if (tipoPermisoSeleccionado?.limiteTiempo) {
      if (horasTotal > horasRestantes.total) {
        Alerta({
          mensaje: 'El tiempo de permiso es mayor al tiempo restante.',
          variant: 'warning',
        })
        return
      }
      tiempo =
        (horasTotal * tipoPermisoSeleccionado?.porcentajeCompensable) / 100
    } else {
      tiempo = cantidadHoras
    }
    setTiempoACompensar({
      total: tiempo,
      horas: Math.trunc(tiempo),
      minutos: +((tiempo % 1) * 60).toFixed(2),
    })
    guardarHorarioPermiso()
  }

  const obtenerAsignacionHorario = () => {
    let asignacionHorario: string[] = []
    for (let index = 0; index < horario.length; index++) {
      asignacionHorario.push(horario[index].horaEntrada)
      asignacionHorario.push(horario[index].horaSalida)
    }
    setHoraDesignada(asignacionHorario)
  }

  const obtenerDocumentosPermisos = async () => {
    if (permiso && permiso.documentos) {
      for await (const documento of permiso.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        adjuntosPrueba.push(adjunto)
      }
    }
    setValue('adjuntos', adjuntosPrueba)
  }

  const resetFormularioExepcion = () => {
    setHorarioPermiso(false)
    setFechasCompensacion([])
    setTotalTiempoCompensacion({
      total: 0,
      horas: 0,
      minutos: 0,
    })
    setTiempoACompensar({
      total: 0,
      horas: 0,
      minutos: 0,
    })
  }

  const armarParticipantesFlujo = (permiso: PermisoCreateType) => {
    if (esModificacion) {
      return JSON.stringify({
        idAsignacionPuestoPara: permiso.idAsignacionPuestoPara,
      })
    }
    return JSON.stringify({
      idAsignacionPuestoVia: permiso.idAsignacionPuestoVia,
      idAsignacionPuestoPara: permiso.idAsignacionPuestoPara,
    })
  }

  const guardarActualizarSolicitudSalida = async (
    permiso: PermisoCreateType,
    esEnvio: boolean
  ) => {
    const formData = new FormData()
    if (fechasCompensacion.length > 0) {
      formData.append(
        'detallesCompensacion',
        JSON.stringify(fechasCompensacion)
      )
    }
    const participantesFlujoSolicitud = armarParticipantesFlujo(permiso)

    formData.append('participantesFlujo', participantesFlujoSolicitud)

    if (permiso.id) {
      formData.append('id', permiso.id)
      if (esModificacion) formData.append('idSolicitudReferencia', permiso.id)
      if (
        esModificacion ||
        permiso.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION
      ) {
        formData.append(
          'justificacionAnulacion',
          permiso.justificacionAnulacion ?? ''
        )
      }
    }
    if (tipoPermisoSeleccionado?.adjunto) {
      if (esRequeridoYNoHayAdjunto()) return
      for (let i = 0; i < permiso.adjuntos.length; i++) {
        formData.append('adjuntos', permiso.adjuntos[i])
      }
    }
    if (tipoPermisoSeleccionado?.lugar) {
      if (permiso.lugar.trim().length < 5) {
        Alerta({
          mensaje: 'lugar debe ser mayor o igual a 5 caracteres.',
          variant: 'error',
        })
        return
      }
      formData.append('lugar', permiso.lugar)
    }
    if (tipoPermisoSeleccionado?.motivo) {
      if (permiso.motivo.trim().length < 20) {
        Alerta({
          mensaje: 'motivo debe ser mayor o igual a 20 caracteres.',
          variant: 'error',
        })
        return
      }
      formData.append('motivo', permiso.motivo)
    }
    if (tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS) {
      formData.append('fechaFin', dayjs(permiso.fechaFin).format('MM/DD/YYYY'))
    }
    formData.append(
      'fechaInicio',
      dayjs(permiso.fechaInicio).format('MM/DD/YYYY')
    )
    formData.append(
      'horaInicio',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? '00:00'
        : permiso.horaInicio
    )
    formData.append('diaCompleto', 'false')
    formData.append(
      'horaFin',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? '00:00'
        : permiso.horaFin
    )
    formData.append('idPermiso', permiso.permiso.value)
    formData.append('esEnvio', esEnvio.toString())
    if (permiso.justificacion.value.trim() !== '') {
      formData.append('idJustificacion', permiso.justificacion.value)
    }
    //horas dinamicas
    formData.append(
      'horasDinamicas',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? String(permiso.horasDinamicas)
        : String(false)
    )
    formData.append(
      'arrayHorasDinamicas',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? JSON.stringify(permiso.dataHorasDinamicas)
        : JSON.stringify([])
    )
    await guardarActualizarSolicitudSalidaPeticion(formData)
  }

  const obtenerUrl = (solicitudSalida: FormData) => {
    const idSolicitudSalida = solicitudSalida.get('id')
    let url = `${Constantes.baseUrl}/permisos`
    if (esModificacion) {
      url = `${url}?esModificacion=${esModificacion}`
    } else {
      url = `${url}${
        idSolicitudSalida ? `/${idSolicitudSalida}` : ''
      }?esModificacion=${esModificacion}`
    }
    const tipoUrl: Method = esModificacion
      ? 'post'
      : !!idSolicitudSalida
      ? 'patch'
      : 'post'
    return { url, tipoUrl }
  }

  const guardarActualizarSolicitudSalidaPeticion = async (
    solicitudSalida: FormData
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const { url, tipoUrl } = obtenerUrl(solicitudSalida)
      const respuesta = await sesionPeticion({
        url: url,
        tipo: tipoUrl,
        body: solicitudSalida,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
      reset()
    } catch (error: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      error.mensaje =
        traducirMensajes[error.mensaje as keyof typeof traducirMensajes] ||
        error.mensaje
      imprimir(`Error al crear o actualizar permiso`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      reset()
      resetFormularioExepcion()
      setLoadingModal(false)
      setPasoActivo(0)
    }
  }
  const obtenerHorasSolicitadasPermiso = async () => {
    try {
      if (tipoPermisoSeleccionado?.limiteTiempo) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/permisos/horas-solicitadas/${
            tipoPermisoSeleccionado?.id
          }${
            permiso
              ? `?menosEstosIds=${permiso.id}${
                  permiso.idSolicitudReferencia
                    ? `,${permiso.idSolicitudReferencia}`
                    : ''
                }`
              : ''
          }`,
        })
        const horasTotal = respuesta < 0 ? 0 : respuesta
        setHorasRestantes({
          total: horasTotal,
          horas: Math.trunc(horasTotal),
          minutos: +((horasTotal % 1) * 60).toFixed(2),
        })
      }
    } catch (e) {
      imprimir(`Error al obtener horas restantes del permiso seleccionado`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const obtenerCantidadTamanioArchivo = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
      })
      setConfiguracionArchivo(respuesta)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const validacionFechaFin = (
    fechaInicio: Date | string,
    fechaFin: Date | string
  ) => {
    if (fechaInicio && fechaFin) {
      if (
        fechaFin < fechaInicio ||
        LibreriaFechas.esMayorA(String(fechaInicio), String(fechaFin))
      ) {
        return 'La fecha de fin debe ser posterior a la fecha de inicio'
      }
      return true
    }
  }

  const validacionHoraFin = (
    fechaInicio: Date | string,
    fechaFin: Date | string,
    horaInicio: Date | string,
    horaFin: Date | string
  ) => {
    if (horaFin < horaInicio) {
      return 'La hora de fin debe ser posterior a la hora de inicio'
    }
    if (horaFin === horaInicio) {
      return 'La hora de inicio no debe ser igual a la hora de fin'
    }
    return true
  }

  const validacionHoraLaboral = (horaIngresada: Date | string) => {
    return LibreriaHoras.validacionHorarioLaboral(
      horaIngresada,
      horarioDesignado
    )
  }

  const validarTiempoSolicitudPermiso = (
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string
  ) => {
    const horasTotal = LibreriaHoras.obtenerHorasTotales(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      horario
    )
    if (tipoPermisoSeleccionado?.limiteTiempo) {
      if (horasTotal > horasRestantes.total && !watch('horasDinamicas'))
        return false
    }
    return true
  }

  const validarTiempoSolicitudPermisoConHorasDinamicas = () => {
    let cantidadMinutos = 0
    if (
      watch('horasDinamicas') &&
      fechaHoraFinInicio.length > 0 &&
      tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
    ) {
      fechaHoraFinInicio.map((_, index) => {
        if (
          getValues(`dataHorasDinamicas.${index}.horaInicio`).trim() !== '' &&
          getValues(`dataHorasDinamicas.${index}.horaFin`).trim() !== ''
        ) {
          cantidadMinutos =
            cantidadMinutos +
            LibreriaHoras.calcularDiferenciaEntreDosHoras(
              ...getValues([
                `dataHorasDinamicas.${index}.horaInicio`,
                `dataHorasDinamicas.${index}.horaFin`,
              ])
            )
        }
      })
    }
    const horasDePermisoDeSolicitud =
      cantidadMinutos > 0 ? cantidadMinutos / 60 : 0
    setTotalHorasPermiso(horasDePermisoDeSolicitud)
    if (tipoPermisoSeleccionado?.limiteTiempo) {
      if (horasDePermisoDeSolicitud > horasRestantes.total) return false
    }
    return true
  }

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const guardarSolicitudSalida = handleSubmit(async (solicitudSalida) => {
    guardarActualizarSolicitudSalida(solicitudSalida, false)
  })

  const enviarSolicitudSalida = handleSubmit(async (solicitudSalida) => {
    guardarActualizarSolicitudSalida(solicitudSalida, true)
  })

  const obtenerPermisoEspecialUsuarioPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permiso-especial/usuario`,
      })
      setPermisosEspecialUsuario(respuesta.datos)
    } catch (error) {
      imprimir(`Error al obtener usuarios`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  const guardarHorarioPermiso = () => {
    setHorarioPermiso(true)
  }

  const editarHorarioPermiso = () => {
    setHorarioPermiso(false)
  }

  const eliminarHorarioCompensacion = (indice: number) => {
    const fechas = fechasCompensacion.slice()
    fechas.splice(indice, 1)
    setFechasCompensacion(fechas)
  }

  const adicionarHorarioPermiso = () => {
    const [
      fechaInicioCompensacion,
      fechaFinCompensacion,
      horaInicioCompensacion,
      horaFinCompensacion,
    ] = getValues([
      'fechaInicioCompensacion',
      'fechaFinCompensacion',
      'horaInicioCompensacion',
      'horaFinCompensacion',
    ])
    if (
      !(
        fechaInicioCompensacion &&
        fechaFinCompensacion &&
        horaInicioCompensacion &&
        horaFinCompensacion
      )
    ) {
      Alerta({
        mensaje: 'Debe ingresar los campos de compensacion.',
        variant: 'error',
      })
      return
    }
    if (fechaInicioCompensacion > fechaFinCompensacion) {
      Alerta({
        mensaje:
          'La fecha de inicial de compensación no puede ser mayor a la fecha final de compensación.',
        variant: 'warning',
      })
      return
    }
    if (horaInicioCompensacion > horaFinCompensacion) {
      Alerta({
        mensaje: 'La hora de inicial no puede ser mayor a la hora final.',
        variant: 'warning',
      })
      return
    }
    if (horaInicioCompensacion === horaFinCompensacion) {
      Alerta({
        mensaje: 'La hora inicial no puede ser igual a la hora final.',
        variant: 'warning',
      })
      return
    }
    const valido = LibreriaHoras.validacionFueraHoraLaboral(
      horaInicioCompensacion,
      horaFinCompensacion,
      horarioDesignado
    )
    if (valido) {
      Alerta({
        mensaje: 'Las horas por compensar debe ser fuera del horario laboral',
        variant: 'warning',
      })
      return
    }
    const { horasTotal } = LibreriaFechas.calculoHorasPorDiasCompensable(
      fechaInicioCompensacion,
      fechaFinCompensacion,
      horaInicioCompensacion,
      horaFinCompensacion
    )
    const total = fechasCompensacion.reduce(
      (acc, item) => acc + item.totalCompensado,
      0
    )
    let sumaHoras = total + horasTotal
    if (sumaHoras > tiempoACompensar.total) {
      Alerta({
        mensaje: `Las ${sumaHoras} hrs exceden las ${tiempoACompensar.total} hrs de compensación.`,
        variant: 'warning',
      })
      return
    }
    setFechasCompensacion([
      ...fechasCompensacion,
      {
        fechaInicio: getValues('fechaInicioCompensacion'),
        fechaFin: getValues('fechaFinCompensacion'),
        horaInicio: getValues('horaInicioCompensacion'),
        horaFin: getValues('horaFinCompensacion'),
        totalCompensado: horasTotal,
      },
    ])
    setValue('fechaInicioCompensacion', '')
    setValue('fechaFinCompensacion', '')
    setValue('horaInicioCompensacion', '')
    setValue('horaFinCompensacion', '')
  }

  const mascaraHora = (cadena: string) => {
    const regex = /^[0-9]+$/
    const horas = cadena.slice(0, 2)
    const minutos = cadena.slice(2)
    let formattedValue = cadena
    if (cadena.length > 2 && regex.test(cadena)) {
      formattedValue = horas + ':' + minutos
    }
    if (!regex.test(cadena.replace(':', ''))) {
      const longitud = formattedValue.length
      formattedValue = formattedValue.slice(0, longitud - 1)
    }
    formattedValue = formattedValue.slice(0, 5)
    return formattedValue
  }

  const validarFormatoHora = (cadena: string) => {
    const regex = /^(0\d|1\d|2[0-3]):[0-5]\d$/
    return regex.test(cadena)
  }

  const [verMensajeCancelacion, setVerMensajeCancelacion] =
    useState<boolean>(false)
  const confirmaCancelacion = () => {
    setVerMensajeCancelacion(false)
    reset()
    setPasoActivo(0)
    accionCancelar()
  }

  const CancelarMensaje = () => {
    setVerMensajeCancelacion(false)
  }

  const CancelarSolicitud = () => {
    setVerMensajeCancelacion(true)
  }

  const obtenerFeriados = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados/departamento`,
      })
      setFeriados(respuesta.datos?.filas ?? [])
    } catch (e) {
      imprimir(`Error al obtener los feriados`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const limiteSolicitud = () => {
    const resultado = flujoAprobacion?.de?.puesto ? loadingModal : true
    return resultado
  }

  const handleNext = async () => {
    const esValido = await trigger()
    if (!validarTiempoSolicitudPermisoConHorasDinamicas() && pasoActivo == 1) {
      Alerta({
        mensaje: 'EL tiempo total de la petición es mayor al tiempo restante.',
        variant: 'error',
      })
    }
    if (esValido) {
      if (
        pasoActivo == 1 &&
        tiempoACompensar.total > totalTiempoCompensacion.total
      ) {
        Alerta({
          mensaje: 'Falta tiempo por compensar',
          variant: 'warning',
        })
        return
      }
      setPasoActivo((prevStep) => prevStep + 1)
    }
  }

  const handleBack = () => {
    setPasoActivo((prevActiveStep) => prevActiveStep - 1)
  }

  const PrimerPaso = () => {
    return (
      <>
        <Grid container direction="row" spacing={2}>
          <Grid item xs={12} sm={12}>
            <FormInputAutocomplete
              id="permiso"
              control={control}
              name="permiso"
              label="Permiso"
              forcePopupIcon
              freeSolo
              newValues
              disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
              onChange={(event: any) => {
                setValue('justificacion', { key: '', value: '', label: '' })

                const permisoSeleccionado = tipoPermisos.find(
                  (d) => d.id === event.value
                )
                setIsPermisoEspecial(false)

                const hasPermisoEspIdInArray =
                  permisosEspecialUsuario.length > 0
                    ? permisosEspecialUsuario.find((permisoEsp) => {
                        return permisoEsp.tipoPermisos.includes(event.value)
                          ? true
                          : false
                      })
                    : undefined

                if (hasPermisoEspIdInArray) {
                  setPermisoEspecialData(hasPermisoEspIdInArray)
                  setValue('idAsignacionPuestoVia', undefined)
                  setIsPermisoEspecial(true)
                }

                setTipoPermisoSeleccionado(permisoSeleccionado)
                setJustificaciones(
                  permisoSeleccionado?.permisoJustificacion ?? []
                )
              }}
              options={tipoPermisos.map((tipo) => {
                return {
                  key: tipo.id,
                  value: tipo.id,
                  label: `${tipo.nombre} (${tipo.sigla})`,
                }
              })}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!value.key) {
                    return 'Elegir un permiso.'
                  }
                },
              }}
              isOptionEqualToValue={(option, value) =>
                option.value == value.value
              }
              getOptionLabel={(option: optionType) => option.label}
              renderOption={(option: optionType) => <>{option.label}</>}
            />
          </Grid>

          <Grid item xs={12} sm={12}>
            {justificaciones.length > 0 && (
              <FormInputAutocomplete
                id="justificacion"
                control={control}
                name="justificacion"
                label="Justificacion"
                forcePopupIcon
                freeSolo
                newValues
                disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
                options={justificaciones.map((tipo) => {
                  return {
                    key: tipo?.id,
                    value: tipo?.id,
                    label: `${tipo?.nombre}`,
                  }
                })}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!value.key) {
                      return 'Debe elegir una justificación.'
                    }
                  },
                }}
                isOptionEqualToValue={(option, value) =>
                  option.value == value.value
                }
                getOptionLabel={(option: optionType) => option.label}
                renderOption={(option: optionType) => <>{option.label}</>}
              />
            )}
          </Grid>

          {!isPermisoEspecial && (
            <>
              {flujoAprobacion?.para && flujoAprobacion?.para?.length > 0 && (
                <Grid item xs={12} sm={12} md={12}>
                  <FormInputDropdown
                    id={'idUsuarioPara'}
                    name="idAsignacionPuestoPara"
                    control={control}
                    label="Para"
                    disabled={loadingModal}
                    options={armarOpcionesPara()}
                    rules={{ required: 'Este campo es requerido' }}
                  />
                </Grid>
              )}
            </>
          )}

          {isPermisoEspecial && (
            <Grid item xs={12} sm={12} md={12}>
              <FormInputDropdown
                id={'idUsuarioPara'}
                name="idAsignacionPuestoPara"
                control={control}
                label="Para"
                disabled={loadingModal}
                options={
                  permisoEspecialData?.personas?.map((participante) => ({
                    key: `${participante.idUsuario}`,
                    label:
                      `${participante.nombres} ${participante.primerApellido} ${participante.segundoApellido}`.toUpperCase(),
                    value: `${participante.idUsuario}`,
                  })) ?? []
                }
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          )}

          {!isPermisoEspecial && (
            <>
              {!esModificacion &&
                !permiso?.idSolicitudReferencia &&
                flujoAprobacion?.via &&
                flujoAprobacion?.via?.length > 0 && (
                  <Grid item xs={12} sm={12} md={12}>
                    <FormInputDropdown
                      id={'idUsuarioVia'}
                      name="idAsignacionPuestoVia"
                      control={control}
                      label="Vía"
                      disabled={loadingModal}
                      options={flujoAprobacion?.via?.map((via) => ({
                        key: via.id,
                        label: `${via.usuarioRol.usuario.persona.nombres} ${via.usuarioRol.usuario.persona.primerApellido} ${via.usuarioRol.usuario.persona.segundoApellido}`,
                        data: `${via.puesto.nombre}`.toUpperCase(),
                        value: via.id,
                      }))}
                      rules={{ required: 'Este campo es requerido' }}
                    />
                  </Grid>
                )}
            </>
          )}

          {flujoAprobacion?.de?.puesto ? (
            <Grid item xs={12} sm={12} md={12}>
              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  noWrap
                  sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                >
                  De
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ padding: 1.5 }}>
                  <Typography variant="subtitle2">
                    {LibreriaCadena.concatenarElementos(
                      [
                        flujoAprobacion?.de?.usuario?.persona?.nombres,
                        flujoAprobacion?.de?.usuario?.persona?.primerApellido,
                        flujoAprobacion?.de?.usuario?.persona?.segundoApellido,
                      ],
                      true
                    )}
                  </Typography>
                  <Typography variant="caption">
                    {(flujoAprobacion?.de?.puesto?.nombre + '').toUpperCase()}
                  </Typography>
                </Card>
              </Grid>
            </Grid>
          ) : (
            <>
              <Grid item xs={12} sm={12} md={12}>
                <Alert severity="warning">
                  <AlertTitle>Flujo de aprobación incompleto.</AlertTitle>
                  {mensajeFlujo}
                </Alert>
              </Grid>
            </>
          )}
        </Grid>
      </>
    )
  }

  const BotonesActions = ({ funcionSiguiente }: PasosType) => {
    return (
      <>
        <CustomDialogActions>
          <Grid item justifyContent={'center'}>
            {
              <Button
                variant={'outlined'}
                disabled={loadingModal}
                onClick={() => {
                  CancelarSolicitud()
                }}
              >
                Cancelar
              </Button>
            }
          </Grid>

          <Grid
            item
            display={'flex'}
            justifyContent={'flex-end'}
            gap={{ xs: 1 }}
          >
            {pasoActivo > 0 && (
              <Button onClick={handleBack} variant={'outlined'}>
                Atras
              </Button>
            )}
            {pasoActivo < pasos.length && (
              <Button
                onClick={() => {
                  handleNext()
                  funcionSiguiente()
                }}
                variant={'contained'}
                disabled={limiteSolicitud()}
              >
                Siguiente
              </Button>
            )}
            {pasoActivo === pasos.length && (
              <>
                <Button
                  color="secondary"
                  variant={'contained'}
                  disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
                  onClick={guardarSolicitudSalida}
                >
                  Guardar
                </Button>
                <Button
                  color="primary"
                  variant={'contained'}
                  disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
                  onClick={enviarSolicitudSalida}
                >
                  Enviar
                </Button>
              </>
            )}
          </Grid>
        </CustomDialogActions>
      </>
    )
  }

  const obtenerMinimaFechaHabil = (fecha: string) => {
    if (tipoPermisoSeleccionado?.tiempoRegularizacion) {
      const tiempoRegularizacion = tipoPermisoSeleccionado?.tiempoRegularizacion
      const fechasFeriados = feriados.map((feriado) =>
        LibreriaFechas.armarFechaMesDia(
          feriado.diaFeriado,
          feriado.mes,
          feriado.anio
        )
      )
      const fechaMinima = LibreriaFechas.obtenerFechaMinimaHabil(
        fecha,
        tiempoRegularizacion,
        fechasFeriados
      )
      return fechaMinima
    }
    return LibreriaFechas.obtenerFechaActual()
  }

  const obtenerFechaDias = (fecha: string) => {
    if (tipoPermisoSeleccionado?.tiempoRegularizacion) {
      const tiempoRegularizacion = tipoPermisoSeleccionado?.tiempoRegularizacion
      const fechaMinima = LibreriaFechas.obtenerFechaMinima(
        fecha,
        tiempoRegularizacion
      )
      return fechaMinima
    }
    return LibreriaFechas.obtenerFechaActual()
  }

  const obtenerFechaMinima = () => {
    const fecha = LibreriaFechas.obtenerFechaActualYYYYMMDD()
    if (
      tipoPermisoSeleccionado?.unidadMedidaTiempoRegularizacion ===
      TipoUnidadRegularizacion.DIAS
    ) {
      return obtenerFechaDias(fecha)
    }
    if (
      tipoPermisoSeleccionado?.unidadMedidaTiempoRegularizacion ===
      TipoUnidadRegularizacion.DIAS_HABILES
    ) {
      return obtenerMinimaFechaHabil(fecha)
    }
    return LibreriaFechas.obtenerFechaActual()
  }

  const validarFechaMinima = (fecha: string) => {
    const esFechaValida = LibreriaFechas.validarFecha(fecha)
    if (esFechaValida) {
      const fechaMinima = LibreriaFechas.formatearYYYYMMDD(obtenerFechaMinima())
      const esAntesFechaMinima = LibreriaFechas.esAntesDe(fecha, fechaMinima)
      if (esAntesFechaMinima) {
        return 'La fecha no debe superar el tiempo de regularización'
      }
    }
    if (!esFechaValida) return 'Ingrese una fecha válida'
    return
  }

  const obtenerFechaInicioMaximaVacacion = () => {
    if (tipoPermisoSeleccionado?.nombre === TiposPermiso.VACACIONES) {
      const fechasFeriados = feriados.map((feriado) =>
        LibreriaFechas.armarFechaMesDia(
          feriado.diaFeriado,
          feriado.mes,
          feriado.anio
        )
      )
      const fechaMaximaInicioSolicitud = LibreriaFechas.obtenerFechaMaximaHabil(
        String(LibreriaFechas.obtenerFechaActual()),
        5,
        fechasFeriados
      )
      return fechaMaximaInicioSolicitud
    }
    return undefined
  }

  const obtenerFechaMaximaFinVacacion = () => {
    if (tipoPermisoSeleccionado?.nombre === TiposPermiso.VACACIONES) {
      return LibreriaFechas.obtenerUltimaFechaDelAnio(
        LibreriaFechas.obtenerGestionActual()
      )
    }
    return undefined
  }

  const obtenerFechaFinVacacion = () => {
    if (tipoPermisoSeleccionado?.nombre === TiposPermiso.VACACIONES) {
      return LibreriaFechas.obtenerUltimaFechaDelAnio(
        LibreriaFechas.obtenerGestionActual()
      )
    }
    return undefined
  }
  const IncrustarFecha = ({ nombre, value }: IncrustarValue) => {
    setValue(nombre, value)
    return <></>
  }

  const obtenerFechaActual = () => {
    return LibreriaFechas.obtenerFechaActual()
  }
  const TiempoRestantePermiso = () => {
    return (
      <Typography sx={{ mt: 1 }} variant="inherit">
        El tiempo restante del permiso es de
        {horasRestantes.total > 0 ? (
          <>
            {` ${
              horasRestantes.horas > 0 ? `${horasRestantes.horas} horas` : ''
            }
      ${horasRestantes.minutos > 0 ? `${horasRestantes.minutos} minutos` : ''}`}
          </>
        ) : (
          <> 0 </>
        )}
      </Typography>
    )
  }

  const Horarios = () => {
    return (
      <>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <Grid item xs={12}>
              {horasRestantes.total <= 0 &&
              tipoPermisoSeleccionado?.limiteTiempo ? (
                <Alert sx={{ my: '10px' }} severity="warning">
                  <AlertTitle>Advertencia del permiso</AlertTitle>
                  {
                    'Has superado la cantidad permitida de permisos para esta solicitud de salida.'
                  }
                  {tipoPermisoSeleccionado?.limiteTiempo &&
                    horasRestantes.total !== 0 && <TiempoRestantePermiso />}
                </Alert>
              ) : (
                <Alert sx={{ my: '10px' }} severity="info">
                  <AlertTitle>
                    Información para realizar la solicitud de salida
                  </AlertTitle>
                  <Typography variant="inherit">
                    {`La regularización del permiso
                  ${tipoPermisoSeleccionado?.nombre.toUpperCase()} es hasta 
                  ${tipoPermisoSeleccionado?.tiempoRegularizacion} días antes a
                  la fecha actual.`}
                  </Typography>
                  {horarioUsuario && (
                    <Grid
                      display={'flex'}
                      flexDirection={'row'}
                      alignItems={'flex-start'}
                      marginTop={'10px'}
                      gap={1}
                    >
                      <Typography variant="inherit">
                        Su asignación de horario es {horarioUsuario.nombre}
                      </Typography>
                      <Grid
                        display={'flex'}
                        flexDirection={'row'}
                        alignItems={'flex-start'}
                      >
                        {horarioUsuario.periodos.map((periodo, indice) => (
                          <>
                            <Typography
                              variant="inherit"
                              key={indice}
                              sx={{ mr: 1 }}
                            >
                              {`${periodo.horaEntrada} - ${periodo.horaSalida}`}
                            </Typography>
                          </>
                        ))}
                      </Grid>
                    </Grid>
                  )}
                  {tipoPermisoSeleccionado?.limiteTiempo && (
                    <TiempoRestantePermiso />
                  )}
                </Alert>
              )}
            </Grid>
            {tipoPermisoSeleccionado?.compensable && (
              <Grid item>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                  Fecha de salida
                </Typography>
              </Grid>
            )}
            <Grid item container xs={12}>
              <Grid
                item
                container
                xs={
                  tipoPermisoSeleccionado && tipoPermisoSeleccionado.compensable
                    ? xs
                      ? 12
                      : 10
                    : 12
                }
                direction="row"
                spacing={1}
              >
                {tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS && (
                  <Grid item container xs={12}>
                    <FormInputCheckbox
                      id="horasDinamicasRadio"
                      name="horasDinamicas"
                      control={control}
                      label="Configurar horas por día"
                      onChange={() => {
                        generarFechaHoraFinComponente()
                      }}
                      disabled={
                        getValues('fechaInicio') && getValues('fechaFin')
                          ? false
                          : true
                      }
                    />
                  </Grid>
                )}

                <Grid
                  item
                  xs={12}
                  md={
                    tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
                      ? getValues('horasDinamicas')
                        ? 6
                        : 3
                      : 4
                  }
                >
                  <FormInputDate
                    id={'fechaInicio'}
                    control={control}
                    name="fechaInicio"
                    minDate={obtenerFechaMinima()}
                    maxDate={obtenerFechaInicioMaximaVacacion()}
                    label={
                      tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
                        ? 'Desde'
                        : 'Fecha'
                    }
                    disabledWeekend={true}
                    disabled={loadingModal || horarioPermiso}
                    rules={{
                      required: 'Este campo es requerido',
                      onChange: (value) => {
                        if (
                          tipoPermisoSeleccionado?.periodo === TipoPeriodo.HORAS
                        ) {
                          setValue('fechaFin', value.target.value)
                        }
                        if (
                          value.target.value &&
                          LibreriaFechas.validarFecha(value.target.value)
                        ) {
                          generarFechaHoraFinComponente()
                        }
                      },
                      validate: (value: string) => {
                        if (
                          tipoPermisoSeleccionado?.nombre ===
                          TiposPermiso.VACACIONES
                        ) {
                          if (
                            LibreriaFechas.esMayorA(
                              value,
                              String(obtenerFechaInicioMaximaVacacion())
                            )
                          ) {
                            return 'No se permite gestiones futuras'
                          }
                        }
                        return validarFechaMinima(value)
                      },
                    }}
                  />
                </Grid>
                {tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS && (
                  <Grid item xs={12} md={getValues('horasDinamicas') ? 6 : 3}>
                    <FormInputDate
                      id={'fechaFin'}
                      control={control}
                      name="fechaFin"
                      label="Hasta"
                      minDate={obtenerFechaMinima()}
                      maxDate={obtenerFechaMaximaFinVacacion()}
                      disabledWeekend={true}
                      disabled={loadingModal || horarioPermiso}
                      rules={{
                        required: 'Este campo es requerido',
                        onChange: (val) => {
                          if (
                            val.target.value &&
                            LibreriaFechas.validarFecha(val.target.value)
                          ) {
                            generarFechaHoraFinComponente()
                          }
                        },
                        validate: (value: string) => {
                          if (
                            tipoPermisoSeleccionado?.nombre ===
                            TiposPermiso.VACACIONES
                          ) {
                            if (
                              LibreriaFechas.esMayorA(
                                value,
                                String(obtenerFechaFinVacacion())
                              )
                            ) {
                              return 'No se permite gestiones futuras'
                            }
                          }
                          return validacionFechaFin(
                            ...getValues(['fechaInicio', 'fechaFin'])
                          )
                        },
                      }}
                    />
                  </Grid>
                )}
                {getValues('horasDinamicas') === true &&
                tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS ? (
                  <Grid item container xs={12}>
                    <Grid item container xs={12}>
                      {fechaHoraFinInicio.map((data, index) => (
                        <Grid
                          item
                          container
                          xs={12}
                          key={`${data.fecha}-${index}`}
                          spacing={2}
                        >
                          <Grid
                            item
                            xs={4}
                            container
                            alignItems={'center'}
                            justifyContent={'center'}
                          >
                            <ListItemText
                              primary={
                                <Typography
                                  variant="subtitle2"
                                  color={'text.secondary'}
                                >
                                  Fecha
                                </Typography>
                              }
                              secondary={
                                <Typography variant="subtitle2">
                                  {LibreriaFechas.formatearDDMMYYYY(
                                    String(data.fecha)
                                  )}
                                </Typography>
                              }
                            />
                            <IncrustarFecha
                              nombre={`dataHorasDinamicas.${index}.fecha`}
                              value={String(data.fecha)}
                            />
                          </Grid>
                          <Grid item xs={4}>
                            <FormInputText
                              id={`horaInicioDinamico-${index}`}
                              disabled={
                                flujoAprobacion?.de?.puesto?.nombre
                                  ? loadingModal || horarioPermiso
                                  : true
                              }
                              placeholder={'HH:mm'}
                              control={control}
                              name={`dataHorasDinamicas.${index}.horaInicio`}
                              label={'Desde'}
                              rules={{
                                required: 'Este campo es requerido',
                                onChange: (value) => {
                                  setValue(
                                    `dataHorasDinamicas.${index}.horaInicio`,
                                    mascaraHora(value.target.value.toString())
                                  )
                                },
                                validate: (value) => {
                                  if (!validarFormatoHora(value.toString())) {
                                    return 'Llene en formato de horas validas (24 hrs).'
                                  }
                                  if (
                                    !validacionHoraLaboral(
                                      ...getValues([
                                        `dataHorasDinamicas.${index}.horaInicio`,
                                      ])
                                    )
                                  ) {
                                    return 'La peticion esta fuera del horario laboral'
                                  }

                                  if (
                                    !validarTiempoSolicitudPermisoConHorasDinamicas()
                                  ) {
                                    return ''
                                  }
                                },
                              }}
                            />
                          </Grid>
                          <Grid item xs={4}>
                            <FormInputText
                              id={`horaFinDinamico-${index}`}
                              disabled={
                                flujoAprobacion?.de?.puesto?.nombre
                                  ? loadingModal || horarioPermiso
                                  : true
                              }
                              control={control}
                              name={`dataHorasDinamicas.${index}.horaFin`}
                              placeholder={'HH:mm'}
                              label={'Hasta'}
                              rules={{
                                required: 'Este campo es requerido',
                                onChange: (value) => {
                                  setValue(
                                    `dataHorasDinamicas.${index}.horaFin`,
                                    mascaraHora(value.target.value.toString())
                                  )
                                },
                                validate: (value) => {
                                  if (!validarFormatoHora(value.toString())) {
                                    return 'Llene en formato de horas validas (24 hrs).'
                                  }
                                  if (
                                    !validacionHoraLaboral(
                                      ...getValues([
                                        `dataHorasDinamicas.${index}.horaFin`,
                                      ])
                                    )
                                  )
                                    return 'La peticion esta fuera del horario laboral'
                                  return validacionHoraFin(
                                    ...getValues([
                                      'fechaInicio',
                                      'fechaFin',
                                      `dataHorasDinamicas.${index}.horaInicio`,
                                      `dataHorasDinamicas.${index}.horaFin`,
                                    ])
                                  )
                                },
                              }}
                            />
                          </Grid>
                        </Grid>
                      ))}
                    </Grid>
                    <Grid item xs={12} sx={{ ml: xs ? 2 : 35, mt: 2 }}>
                      <Divider />
                      <Box
                        display={'flex'}
                        justifyContent={'right'}
                        sx={{ mt: 1 }}
                      >
                        <Typography
                          variant="subtitle2"
                          color={'text.secondary'}
                          sx={{ mr: 1 }}
                        >
                          Total de horas:
                        </Typography>
                        <Typography variant="subtitle2">
                          {`${totalHorasPermiso}`}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                ) : (
                  <>
                    <Grid
                      item
                      xs={12}
                      md={
                        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
                          ? 3
                          : 4
                      }
                    >
                      <FormInputText
                        id={'horaInicio'}
                        disabled={
                          flujoAprobacion?.de?.puesto?.nombre
                            ? loadingModal || horarioPermiso
                            : true
                        }
                        placeholder={'HH:mm'}
                        control={control}
                        name="horaInicio"
                        label={'Desde'}
                        rules={{
                          required: 'Este campo es requerido',
                          onChange: (value) => {
                            setValue(
                              'horaInicio',
                              mascaraHora(value.target.value.toString())
                            )
                          },
                          validate: (value) => {
                            if (!validarFormatoHora(value.toString())) {
                              return 'Llene en formato de horas validas (24 hrs).'
                            }
                            if (
                              !validacionHoraLaboral(
                                ...getValues(['horaInicio'])
                              )
                            )
                              return 'La peticion esta fuera del horario laboral'
                            if (
                              !validarTiempoSolicitudPermiso(
                                ...getValues([
                                  'fechaInicio',
                                  'fechaFin',
                                  'horaInicio',
                                  'horaFin',
                                ])
                              )
                            ) {
                              Alerta({
                                mensaje:
                                  'EL tiempo de la petición es mayor al tiempo restante.',
                                variant: 'error',
                              })
                              return ''
                            }
                          },
                        }}
                      />
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      md={
                        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
                          ? 3
                          : 4
                      }
                    >
                      <FormInputText
                        id={'horaFin'}
                        disabled={
                          flujoAprobacion?.de?.puesto?.nombre
                            ? loadingModal || horarioPermiso
                            : true
                        }
                        control={control}
                        name="horaFin"
                        placeholder={'HH:mm'}
                        label={'Hasta'}
                        rules={{
                          required: 'Este campo es requerido',
                          onChange: (value) => {
                            setValue(
                              'horaFin',
                              mascaraHora(value.target.value.toString())
                            )
                          },
                          validate: (value) => {
                            if (!validarFormatoHora(value.toString())) {
                              return 'Llene en formato de horas validas (24 hrs).'
                            }
                            if (
                              !validacionHoraLaboral(...getValues(['horaFin']))
                            )
                              return 'La peticion esta fuera del horario laboral'
                            return validacionHoraFin(
                              ...getValues([
                                'fechaInicio',
                                'fechaFin',
                                'horaInicio',
                                'horaFin',
                              ])
                            )
                          },
                        }}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
              <Grid
                item
                xs={xs ? 12 : 2}
                container
                direction="row"
                justifyContent={'center'}
                alignItems={'flex-end'}
              >
                {tipoPermisoSeleccionado?.compensable && (
                  <Grid item sx={{ pb: 1 }}>
                    <IconoTooltip
                      id={'guardarHorario'}
                      titulo={'Guardar'}
                      desactivado={horarioPermiso}
                      accion={() => {
                        calculoTiempoCompensar()
                      }}
                      icono={'save'}
                      name={'Guardar horario'}
                    />
                    <IconoTooltip
                      id={'editarHorario'}
                      titulo={'Editar'}
                      desactivado={!horarioPermiso}
                      accion={() => {
                        editarHorarioPermiso()
                      }}
                      icono={'edit'}
                      name={'Editar horario'}
                    />
                  </Grid>
                )}
              </Grid>
            </Grid>

            {tipoPermisoSeleccionado && tipoPermisoSeleccionado.compensable && (
              <>
                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Divider />
                </Grid>
                <Grid item xs={12} md={12}>
                  <Grid container direction="row" sx={{ my: 2 }}>
                    <Grid item xs={6} container justifyContent={'center'}>
                      <Grid item>
                        <ListItemText
                          sx={{ mr: 5 }}
                          primary={
                            <Typography variant="subtitle2">
                              Tiempo a compensar:
                            </Typography>
                          }
                          secondary={
                            <Typography
                              variant="subtitle2"
                              color={'text.secondary'}
                            >
                              {`${tiempoACompensar.horas} hora${
                                tiempoACompensar.horas != 1 ? 's' : ''
                              } y ${tiempoACompensar.minutos} minuto${
                                tiempoACompensar.minutos != 1 ? 's' : ''
                              }`}
                            </Typography>
                          }
                        />
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      xs={6}
                      container
                      direction="row"
                      justifyContent={'center'}
                    >
                      <Grid item>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2">
                              Porcentaje compensable:
                            </Typography>
                          }
                          secondary={
                            <Typography
                              variant="subtitle2"
                              color={'text.secondary'}
                            >
                              {tipoPermisoSeleccionado.porcentajeCompensable}%
                            </Typography>
                          }
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item container xs={12} spacing={1}>
                    <Grid container item spacing={1} xs={xs ? 12 : 10}>
                      <Grid item xs={12} md={3}>
                        <FormInputDate
                          id={'fechaInicioCompensacion'}
                          control={control}
                          name="fechaInicioCompensacion"
                          label="Desde"
                          minDate={obtenerFechaActual()}
                          disabled={
                            loadingModal ||
                            !horarioPermiso ||
                            !(
                              tiempoACompensar.total >
                              totalTiempoCompensacion.total
                            )
                          }
                          disabledWeekend={true}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <FormInputDate
                          id={'fechaFinCompensacion'}
                          control={control}
                          name="fechaFinCompensacion"
                          label="Hasta"
                          minDate={obtenerFechaActual()}
                          disabled={
                            loadingModal ||
                            !horarioPermiso ||
                            !(
                              tiempoACompensar.total >
                              totalTiempoCompensacion.total
                            )
                          }
                          disabledWeekend={true}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <FormInputText
                          id={'horaInicioCompensacion'}
                          disabled={
                            flujoAprobacion?.de?.puesto?.nombre
                              ? loadingModal ||
                                !horarioPermiso ||
                                !(
                                  tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                                )
                              : true
                          }
                          control={control}
                          name="horaInicioCompensacion"
                          placeholder={'HH:mm'}
                          label={'Hora inicio:'}
                          rules={{
                            onChange: (value) => {
                              setValue(
                                'horaInicioCompensacion',
                                mascaraHora(value.target.value.toString())
                              )
                            },
                            validate: (value) => {
                              if (
                                !validarFormatoHora(value.toString()) &&
                                tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                              ) {
                                return 'Llene en formato de horas validas (24 hrs).'
                              }
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <FormInputText
                          id={'horaFinCompensacion'}
                          disabled={
                            flujoAprobacion?.de?.puesto?.nombre
                              ? loadingModal ||
                                !horarioPermiso ||
                                !(
                                  tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                                )
                              : true
                          }
                          control={control}
                          name="horaFinCompensacion"
                          placeholder={'HH:mm'}
                          label={'Hora fin:'}
                          rules={{
                            onChange: (value) => {
                              setValue(
                                'horaFinCompensacion',
                                mascaraHora(value.target.value.toString())
                              )
                            },
                            validate: (value) => {
                              if (
                                !validarFormatoHora(value.toString()) &&
                                tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                              ) {
                                return 'Llene en formato de horas validas (24 hrs).'
                              }
                            },
                          }}
                        />
                      </Grid>
                    </Grid>
                    <Grid
                      item
                      container
                      xs={xs ? 12 : 2}
                      direction="row"
                      justifyContent={'center'}
                      alignItems={'flex-end'}
                    >
                      <Box sx={{ pb: 1 }}>
                        <IconoTooltip
                          id={'adicionarHorario'}
                          titulo={'Adicionar'}
                          desactivado={!horarioPermiso}
                          accion={() => {
                            adicionarHorarioPermiso()
                          }}
                          icono={'add_circle_outline'}
                          name={'Adicionar horario'}
                        />
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} sx={{ pt: 1 }}>
                  <Divider />
                </Grid>
              </>
            )}
          </Grid>
          {tipoPermisoSeleccionado?.compensable && (
            <Grid item md={12}>
              {tiempoACompensar.total > totalTiempoCompensacion.total && (
                <Alert sx={{ my: '10px' }} severity="warning">
                  <AlertTitle>Advertencia de la solicitud de salida</AlertTitle>
                  {'Complete la cantidad de horas de la compensación.'}
                </Alert>
              )}
              <Grid
                container
                alignItems={'center'}
                justifyContent={'space-between'}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                  Horarios de compensacion
                </Typography>
                <Typography variant="subtitle2">
                  Total:
                  {totalTiempoCompensacion.total > 0 ? (
                    <>
                      {` ${
                        totalTiempoCompensacion.horas > 0
                          ? `${totalTiempoCompensacion.horas} hora(s)`
                          : ''
                      }
                ${
                  totalTiempoCompensacion.minutos > 0
                    ? `${totalTiempoCompensacion.minutos} minuto(s)`
                    : ''
                }`}
                    </>
                  ) : (
                    <> 0 </>
                  )}
                </Typography>
              </Grid>
              <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                <ListItem>
                  <Grid container spacing={2}>
                    <Grid item md={2.5}>
                      <Typography variant="subtitle2">Desde</Typography>
                    </Grid>
                    <Grid item md={2.5}>
                      <Typography variant="subtitle2">Hasta</Typography>
                    </Grid>
                    <Grid item md={2.5}>
                      <Typography variant="subtitle2">Hora inicio</Typography>
                    </Grid>
                    <Grid item md={2.5}>
                      <Typography variant="subtitle2">Hora fin</Typography>
                    </Grid>
                    <Grid item md={2}>
                      <Typography variant="subtitle2">Acciones</Typography>
                    </Grid>
                  </Grid>
                </ListItem>
                {fechasCompensacion.map((fecha, index) => {
                  return (
                    <ListItem key={index}>
                      <Grid container spacing={2} alignItems={'center'}>
                        <Grid item md={2.5}>
                          {`${LibreriaFechas.formatearDDMMYYYY(
                            fecha.fechaInicio
                          )}`}
                        </Grid>
                        <Grid item md={2.5}>
                          {`${LibreriaFechas.formatearDDMMYYYY(
                            fecha.fechaFin
                          )}`}
                        </Grid>
                        <Grid item md={2.5}>
                          {fecha.horaInicio}
                        </Grid>
                        <Grid item md={2.5}>
                          {fecha.horaFin}
                        </Grid>
                        <Grid item md={2}>
                          <IconoTooltip
                            id={'eliminarHorario'}
                            color={'error'}
                            titulo={'Borrar'}
                            accion={() => {
                              eliminarHorarioCompensacion(index)
                              calculoTiempoCompensar()
                            }}
                            icono={'delete'}
                            name={'Eliminar horario'}
                          />
                        </Grid>
                      </Grid>
                    </ListItem>
                  )
                })}
              </List>
            </Grid>
          )}
        </Grid>
      </>
    )
  }

  const armarHorario = () => {
    const respaldoSolicitudSalida = tipoPermisoSeleccionado?.nombre
    const esRespaldoSalida =
      respaldoSolicitudSalida === TiposPermisoRRHH.RESPALDO_SALIDA ||
      respaldoSolicitudSalida === TiposPermisoRRHH.RESPALDO_DE_SALIDA
        ? true
        : false
    if (esRespaldoSalida) return null
    return <Horarios />
  }

  const DatosAdicionales = () => {
    return (
      <>
        <Grid item xs={12} sm={12} md={12}>
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            {tipoPermisoSeleccionado?.adjunto && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputFile
                  id="adjuntos"
                  name="adjuntos"
                  control={control}
                  label=""
                  multiple={true}
                  tiposPermitidos={['pdf']}
                  limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                  tamano={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                />
                {mostrarObservacionAdjuntos && (
                  <FormHelperText error={true}>
                    {rulesAdjunto.required}
                  </FormHelperText>
                )}
              </Grid>
            )}
            {tipoPermisoSeleccionado?.motivo && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputText
                  id={'motivo'}
                  control={control}
                  name="motivo"
                  label="Motivo"
                  disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
                  rules={Object.assign({}, rulesMotivo, {
                    minLength: {
                      value: 20,
                      message: 'El motivo debe tener al menos 20 caracteres.',
                    },
                    maxLength: {
                      value: 200,
                      message:
                        'El motivo no puede tener más de 200 caracteres.',
                    },
                  })}
                />
              </Grid>
            )}
            {tipoPermisoSeleccionado?.lugar && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputText
                  id={'lugar'}
                  control={control}
                  name="lugar"
                  label="Lugar"
                  disabled={flujoAprobacion?.de?.puesto ? loadingModal : true}
                  rules={Object.assign({}, rulesLugar, {
                    minLength: {
                      value: 5,
                      message: 'El lugar debe tener al menos 5 caracteres.',
                    },
                    maxLength: {
                      value: 100,
                      message: 'El lugar no puede tener más de 100 caracteres.',
                    },
                  })}
                />
              </Grid>
            )}
            {(permiso?.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION ||
              esModificacion) && (
              <Grid item xs={12} sm={12} md={12}>
                <Typography variant={'subtitle1'}>
                  <strong>Datos para la modificación</strong>
                </Typography>
                <Typography variant={'subtitle2'} color={'GrayText'}>
                  Justificación
                </Typography>
                <FormInputText
                  id={`justificacionAnulacion`}
                  placeholder={'Justificación para modificación'}
                  control={control}
                  name={`justificacionAnulacion`}
                  label=""
                  multiline={true}
                  rows={3}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            )}
          </Grid>
        </Grid>
      </>
    )
  }

  const contenidoPasos = (step: number) => {
    switch (step) {
      case 0:
        return <PrimerPaso />
      case 1:
        return armarHorario()
      default:
        return <DatosAdicionales />
    }
  }

  const botonesPasos = (step: number) => {
    switch (step) {
      case 0:
        return (
          <BotonesActions funcionSiguiente={obtenerHorasSolicitadasPermiso} />
        )
      case 1:
        return (
          <BotonesActions funcionSiguiente={obtenerCantidadTamanioArchivo} />
        )
      default:
        return <BotonesActions funcionSiguiente={() => {}} />
    }
  }
  //EFECTOS
  useEffect(() => {
    esRequeridoYNoHayAdjunto()
  }, [watch('adjuntos')])

  useEffect(() => {
    obtenerAsignacionHorario()
    obtenerPermisoEspecialUsuarioPeticion()
  }, [])

  useEffect(() => {
    setRulesMotivo(obtenerPropiedadCampo('motivo'))
    setRulesLugar(obtenerPropiedadCampo('lugar'))
    setRulesAdjunto(obtenerPropiedadCampo('adjunto'))
  }, [tipoPermisoSeleccionado])

  useEffect(() => {
    setPasos(
      tipoPermisoSeleccionado?.nombre === 'OMISION' ? pasos.slice(0, 2) : pasos
    )
  }, [tipoPermisoSeleccionado])

  useEffect(() => {
    if (estaAutenticado)
      obtenerDocumentosPermisos()
        .then(() => {})
        .catch(() => {})
        .finally(() => {})
    obtenerFeriados()
  }, [estaAutenticado])

  useEffect(() => {
    const total = fechasCompensacion.reduce(
      (acc, item) => acc + item.totalCompensado,
      0
    )
    setTotalTiempoCompensacion({
      total,
      horas: Math.trunc(total),
      minutos: +((total % 1) * 60).toFixed(2),
    })
  }, [fechasCompensacion])

  useEffect(() => {
    if (permiso?.id) {
      const hasPermisoEspIdInArray =
        permisosEspecialUsuario.length > 0
          ? permisosEspecialUsuario.find((permisoEsp) => {
              return permisoEsp.tipoPermisos.includes(permiso.permiso.id)
                ? true
                : false
            })
          : undefined

      const permisoSeleccionado = tipoPermisos.find(
        (d) => d.id === permiso.permiso.id
      )
      setIsPermisoEspecial(false)

      if (hasPermisoEspIdInArray && permisosEspecialUsuario.length > 0) {
        setPermisoEspecialData(hasPermisoEspIdInArray)
        setValue('idAsignacionPuestoVia', undefined)
        setIsPermisoEspecial(true)
      }

      setTipoPermisoSeleccionado(permisoSeleccionado)
      setJustificaciones(permisoSeleccionado?.permisoJustificacion ?? [])
    }
    obtenerUltimoCicloFlujo(permiso?.id)
  }, [permiso?.id, permisosEspecialUsuario])

  return (
    <>
      <AlertDialog
        isOpen={verMensajeCancelacion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de cancelar la creación de la solicitud de salida?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            sx={{ boxShadow: 2 }}
            variant="text"
            onClick={CancelarMensaje}
          >
            No
          </Button>
          <Button
            sx={{ boxShadow: 2 }}
            variant="contained"
            onClick={confirmaCancelacion}
          >
            Sí, cancelar
          </Button>
        </Grid>
      </AlertDialog>
      <form>
        <DialogContent>
          <Stepper activeStep={pasoActivo} sx={{ py: 1 }} alternativeLabel>
            {pasos.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          {contenidoPasos(pasoActivo)}
        </DialogContent>
        <Box height={'10px'} />
        <ProgresoLineal mostrar={loadingModal} />
        <Box height={'5px'} />
        {botonesPasos(pasoActivo)}
      </form>
    </>
  )
}
