import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import {
  Alert,
  AlertTitle,
  Backdrop,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  FormControlLabel,
  FormHelperText,
  Grid,
  List,
  ListItem,
  ListItemText,
  Radio,
  RadioGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import {
  AsigancionPuestoFlujo,
  DocumentoType,
  fechaHoraInicioHoraFin,
  FechasCompensacionType,
  Flujo,
  FlujoAprobacionType,
  PermisoCreateType,
  PermisoCRUDType,
  PermisoEspecialUsuarioType,
  Required,
} from '../../types/permisosCRUDTypes'
import {
  FeriadosType,
  OpcionesType,
  TipoPermisoCRUDType,
} from '../../types/tipoPermisoCRUDType'
import { useEffect, useState } from 'react'
import { Horarios } from '@/modules/admin/asignacion-horarios/types/designacionHorariosCRUDTypes'
import {
  abreviacionTurnoDeHorario,
  AplicabilidadTipoPermiso,
  Constantes,
  NombreRoles,
  PARTICIPANTES,
  siglasTiposPermiso,
  TipoAccionSolicitudSalida,
  TipoPeriodo,
  TipoUnidadMedida,
  TipoUnidadRegularizacion,
} from '@/config'
import { FormInputCheckbox } from '@/common/components/ui/form/FormInputCheckbox'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { AlertDialog, IconoTooltip } from '@/common/components/ui'
import { LibreriaHoras } from '@/common/lib/libreria-horas'
import { useAlerts, useSession } from '@/common/hooks'
import { ParametroArchivoType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'
import dayjs from 'dayjs'
import { delay, InterpreteMensajes } from '@/common/utils'
import { Method } from 'axios'
import { imprimir } from '@/common/utils/imprimir'
import { useRouter } from 'next/router'
import { LoadingButton } from '@mui/lab'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import FormInputFileVerificacion, {
  ArchivoFirmadoType,
} from '@/common/components/ui/form/FormInputFileVerificacion'
import { darFormatoDiasDeHorario } from '../../utils/utilidades'

export interface VistaCrearSolicitudSalidaProps {
  titulo: string
  permiso?: PermisoCRUDType
  flujoAprobacion: FlujoAprobacionType | undefined
  mensajeFlujo: string
  tipoPermisos: Array<TipoPermisoCRUDType>
  horarioUsuario: Horarios | undefined
  feriados: Array<FeriadosType>
  esModificacion: boolean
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

const VistaCrearSolicitudSalida = ({
  titulo,
  permiso,
  flujoAprobacion,
  mensajeFlujo,
  tipoPermisos,
  horarioUsuario,
  feriados,
  esModificacion,
}: VistaCrearSolicitudSalidaProps) => {
  const [totalHorasDinamicas, setTotalHorasDinamicas] = useState<number>(0)
  const router = useRouter()
  const [mensajeAlertHorasDinamicas, setMensajeAlertHorasDinamica] = useState<
    string | null
  >(null)
  const [permisosEspecialUsuario, setPermisosEspecialUsuario] = useState<
    Array<PermisoEspecialUsuarioType>
  >([])
  const [permisoEspecialData, setPermisoEspecialData] =
    useState<PermisoEspecialUsuarioType>()
  const [isPermisoEspecial, setIsPermisoEspecial] = useState<boolean>(false)

  const [mensajeGuardarEnviarSolicitud, setMensajeGuardarEnviarSolicitud] =
    useState<string>('')
  const [loadingGuardarEnviarSolicitud, setLoadingGuardarEnviarSolicitud] =
    useState<boolean>(false)

  const [tipoPermisoSeleccionado, setTipoPermisoSeleccionado] = useState<
    TipoPermisoCRUDType | undefined
  >(
    permiso
      ? tipoPermisos.find(
          (tipoPermiso) => tipoPermiso.id === permiso.permiso.id
        )
      : undefined
  )

  const [turnosHorario, setTurnosHorario] = useState({
    turnoManana: { horaEntrada: '', horaSalida: '' },
    turnoTarde: { horaEntrada: '', horaSalida: '' },
    turnoCompleto: { horaEntrada: '', horaSalida: '' },
  })

  const [valuePeriodo, setValuePeriodo] = useState<string>(
    permiso?.turnoPeriodo ?? ''
  )
  const [tiempoMinimoSolicitud, setTiempoMinimoSolicitud] = useState<number>(0)

  const [tieneHorarioAsignado, setTieneHorarioAsignado] = useState(true)

  useEffect(() => {
    if (tipoPermisoSeleccionado) {
      let tiempoHoras = Number(tipoPermisoSeleccionado.tiempoMinimo)
      if (TipoUnidadMedida.MINUTOS === tipoPermisoSeleccionado.unidadMedida) {
        tiempoHoras = tiempoHoras / 60
      }

      setTiempoMinimoSolicitud(tiempoHoras)
    }
  }, [tipoPermisoSeleccionado])

  const [justificaciones, setJustificaciones] = useState<Array<OpcionesType>>(
    []
  )

  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const [mostrarObservacionAdjuntos, setMostrarObservacionAdjuntos] =
    useState<boolean>(false)

  const [tiempoRestante, setTiempoRestante] = useState({
    total: 0,
    horas: 0,
    minutos: 0,
  })

  const [deshabililitarCampos, setDeshabilitarCampos] = useState(false)

  const [fechaHoraFinInicio, setFechaHoraFinInicio] = useState<
    fechaHoraInicioHoraFin[]
  >(
    permiso?.horasDinamicas &&
      permiso.arrayHorasDinamicas &&
      permiso.arrayHorasDinamicas?.length > 0
      ? permiso.arrayHorasDinamicas
      : []
  )
  const [horarioDesignado, setHoraDesignada] = useState<string[]>([])
  const horario = horarioUsuario?.periodos ?? []
  const [totalHorasPermiso, setTotalHorasPermiso] = useState<string>('')
  const [horarioPermiso, setHorarioPermiso] = useState<boolean>(
    permiso?.metadata.detallesCompensacion &&
      permiso.metadata.detallesCompensacion.length > 0
      ? true
      : false
  )

  const [fechasCompensacion, setFechasCompensacion] = useState<
    Array<FechasCompensacionType>
  >(
    permiso?.metadata.detallesCompensacion &&
      permiso.metadata.detallesCompensacion.length > 0
      ? permiso.metadata.detallesCompensacion
      : []
  )

  const [totalTiempoCompensacion, setTotalTiempoCompensacion] = useState({
    total: 0,
    horas: 0,
    minutos: 0,
  })
  const adjuntosPrueba: Array<any> = []

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const handleChangePeriodo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const valorSeleccionado = (event.target as HTMLInputElement).value
    setValuePeriodo(valorSeleccionado)

    let turnoSeleccionado: any = {}

    if (valorSeleccionado === abreviacionTurnoDeHorario.TURNO_MANANA)
      turnoSeleccionado = turnosHorario.turnoManana
    if (valorSeleccionado === abreviacionTurnoDeHorario.TURNO_TARDE)
      turnoSeleccionado = turnosHorario.turnoTarde

    if (valorSeleccionado === abreviacionTurnoDeHorario.DIA_COMPLETO)
      turnoSeleccionado = turnosHorario.turnoCompleto

    setValue('horaInicio', turnoSeleccionado.horaEntrada)

    setValue('horaFin', turnoSeleccionado.horaSalida)

    const data = getValues('dataHorasDinamicas') || []
    if (data.length > 0) {
      data[0].turnoPeriodo = valorSeleccionado
      data[0].horaInicio = turnoSeleccionado.horaEntrada
      data[0].horaFin = turnoSeleccionado.horaSalida
      setValue('dataHorasDinamicas', data)
    }

    validarTiempoSolicitudPermiso(
      watch('horaInicio'),
      watch('horaFin'),
      turnoSeleccionado.horaEntrada,
      turnoSeleccionado.horaSalida
    )
  }

  const [periodosSeleccionados, setPeriodosSeleccionados] = useState<
    (string | undefined)[]
  >(permiso?.arrayHorasDinamicas?.map((item) => item.turnoPeriodo) || [])

  const handleChangePeriodosSeleccionados = (index: number, value: string) => {
    const nuevosPeriodos = [...periodosSeleccionados]
    nuevosPeriodos[index] = value
    setPeriodosSeleccionados(nuevosPeriodos)

    const dataDinamicas: fechaHoraInicioHoraFin[] =
      getValues('dataHorasDinamicas') || []
    const nuevosData: any = [...dataDinamicas]

    let turnoSeleccionado: any = {}

    if (value === abreviacionTurnoDeHorario.TURNO_MANANA)
      turnoSeleccionado = turnosHorario.turnoManana
    if (value === abreviacionTurnoDeHorario.TURNO_TARDE)
      turnoSeleccionado = turnosHorario.turnoTarde

    if (value === abreviacionTurnoDeHorario.DIA_COMPLETO)
      turnoSeleccionado = turnosHorario.turnoCompleto

    nuevosData[index] = {
      ...nuevosData[index],
      turnoPeriodo: value,
      horaInicio: turnoSeleccionado.horaEntrada,
      horaFin: turnoSeleccionado.horaSalida,
    }

    setValue('dataHorasDinamicas', nuevosData)
    validarTiempoSolicitudPermisoConHorasDinamicas()
  }

  const obtenerHorasSolicitadasPermiso = async (mes?: number) => {
    try {
      if (tipoPermisoSeleccionado && tipoPermisoSeleccionado.limiteTiempo) {
        const mesSolicitud =
          tipoPermisoSeleccionado.aplicabilidad ===
            AplicabilidadTipoPermiso.MENSUAL && mes
            ? mes
            : LibreriaFechas.obtenerMesActual() + 1

        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/permisos/horas-solicitadas/${
            tipoPermisoSeleccionado.id
          }${
            permiso
              ? `?menosEstosIds=${permiso.id}${
                  permiso.idSolicitudReferencia
                    ? `,${permiso.idSolicitudReferencia}`
                    : ''
                }`
              : ''
          }`,
          params: {
            mesSolicitud,
          },
        })
        if (respuesta === 0) {
          setDeshabilitarCampos(true)
        }
        const horasTotal = respuesta < 0 ? 0 : respuesta

        const { horas, minutos } =
          LibreriaHoras.convertirHoraDecimalAHora(horasTotal)
        setTiempoRestante({
          total: horasTotal,
          horas: horas,
          minutos: minutos,
        })
      }
      if (
        tipoPermisoSeleccionado &&
        !tipoPermisoSeleccionado.limiteTiempo &&
        tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES
      ) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/permisos/obtener-saldo-vacacion/${
            tipoPermisoSeleccionado.id
          }${permiso ? `?menosEsteId=${permiso.id}` : ''}`,
        })
        if (respuesta.datos.horasTotal === 0) {
          setDeshabilitarCampos(true)
        }
        const horasTotal =
          respuesta.datos.totalhoras < 0 ? 0 : respuesta.datos.totalhoras

        const { horas, minutos } =
          LibreriaHoras.convertirHoraDecimalAHora(horasTotal)
        setTiempoRestante({
          total: horasTotal,
          horas: horas,
          minutos: minutos,
        })
        setTurnosHorario({
          turnoManana: respuesta.datos.turnoManana,
          turnoTarde: respuesta.datos.turnoTarde,
          turnoCompleto: respuesta.datos.turnoCompleto,
        })
      }
    } catch (error) {
      imprimir(
        `Error al obtener horas restantes del permiso seleccionado`,
        error
      )
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }
  const [documentosFirmados, setDocumentosFirmados] = useState<
    ArchivoFirmadoType[]
  >([])
  const obtenerDocumentosPermisos = async () => {
    if (permiso && permiso.documentos) {
      const firmantes = []
      for await (const documento of permiso.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        if (adjunto) {
          adjuntosPrueba.push(adjunto)
          try {
            const dataTransfer = new DataTransfer()
            dataTransfer.items.add(adjunto)
            const documentoFirmado = await verificarFirmaDocumento(
              dataTransfer.files
            )
            firmantes.push({
              nombreArchivo: adjunto.name,
              pesoArchivo: adjunto.size,
              firmas: documentoFirmado.firmadores,
            })
          } catch (error) {
            Alerta({
              mensaje: 'Ocurio un error al obtener la firma del archivo.',
              variant: 'error',
            })
          }
        }
      }
      setDocumentosFirmados(firmantes)
    }
    setValue('adjuntos', adjuntosPrueba)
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

  const [esDirectorAi, setEsDirectorAi] = useState(false)
  const obtenerPerfil = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/perfil`,
      })
      const roles =
        respuesta?.datos?.usuarioRol?.map((ur: any) => ur.rol?.rol) || []

      const esDirector = roles.includes(NombreRoles.DIRECTOR)
      const esRRHH = roles.includes(NombreRoles.RECURSOS_HUMANOS)

      setEsDirectorAi(esDirector && esRRHH)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }
  useEffect(() => {
    obtenerPerfil()
  }, [])

  const obtenerCantidadTamanoArchivo = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
      })
      setConfiguracionArchivo(respuesta)
      if (respuesta.MENSAJE) {
        Alerta({ mensaje: `${respuesta.MENSAJE}`, variant: 'error' })
      }
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const armarOpciones = (participanteFlujo: Array<AsigancionPuestoFlujo>) => {
    return participanteFlujo.map((asignacionPuesto) => {
      const { id, usuarioRol, puesto } = asignacionPuesto
      const { usuario } = usuarioRol
      const { persona } = usuario
      const { nombres, primerApellido, segundoApellido } = persona
      const { nombre } = puesto
      return {
        key: id,
        label: `${nombres} ${primerApellido} ${segundoApellido}`.toUpperCase(),
        data: `${nombre}`.toUpperCase(),
        value: id,
      }
    })
  }

  const armarOpcionesPara = () => {
    if (flujoAprobacion) {
      if (esModificacion || permiso?.idSolicitudReferencia) {
        const opcionesVia = armarOpciones(flujoAprobacion.via)
        if (opcionesVia.length > 0) return opcionesVia
        return armarOpciones(flujoAprobacion.para)
      }
      return armarOpciones(flujoAprobacion.para)
    }
    return []
  }

  const armarOpcionesVia = () => {
    if (flujoAprobacion) {
      const { via } = flujoAprobacion
      if (via.length > 0) {
        const armVia = armarOpciones(flujoAprobacion.via)
        return armVia
      }
      return []
    }
    return []
  }

  const obtenerNombreCompletoYPuestoDE = () => {
    if (flujoAprobacion && flujoAprobacion.de) {
      const { usuario, puesto } = flujoAprobacion.de
      const { persona } = usuario
      const { nombres, primerApellido, segundoApellido } = persona
      const { nombre, unidadOrganizacional } = puesto
      const { nombre: nombreUnidad } = unidadOrganizacional
      const nombrePuesto = nombre.toUpperCase()
      const nombreCompleto = LibreriaCadena.concatenarElementos(
        [nombres, primerApellido, segundoApellido],
        true
      )
      return {
        nombreCompleto,
        puesto: nombrePuesto,
        unidadOrganizacional: nombreUnidad,
      }
    }
    return {
      nombreCompleto: '',
      puesto: '',
      unidadOrganizacional: '',
    }
  }

  const justificacion = permiso?.justificacion

  const buscarPara = (flujo: Flujo[] | undefined) => {
    let vias: any | undefined = ''
    if (esModificacion) {
      vias = buscarIdASignacionPuesto(flujo, PARTICIPANTES.VIA)
      if (!vias) {
        vias = buscarIdASignacionPuesto(flujo, PARTICIPANTES.PARA)
      }
      return vias
    }
    return buscarIdASignacionPuesto(flujo, PARTICIPANTES.PARA)
  }

  const buscarIdASignacionPuesto = (
    flujo: Flujo[] | undefined,
    tipoParticipacion: string
  ) => {
    if (!flujo) {
      return undefined
    }
    const flujoPara = flujo
      .filter((flujo) => flujo.tipoParticipacion === tipoParticipacion)
      .sort((a, b) => b.ciclo - a.ciclo)

    if (tipoParticipacion === PARTICIPANTES.PARA) {
      return buscarIdAsignacionEnOpcionesPara(flujoPara[0]?.idAsignacionPuesto)
    } else {
      return buscarIdAsignacionEnOpcionesVia(flujoPara[0]?.idAsignacionPuesto)
    }
  }

  const buscarIdAsignacionEnOpcionesPara = (
    idAsignacion: string | undefined
  ) => {
    if (!idAsignacion) {
      return flujoAprobacion?.para[0]?.id
    }
    const existeAsignacionPuestoEnElFlujo = flujoAprobacion?.para.find(
      (asignacion) => asignacion.id === idAsignacion
    )

    return existeAsignacionPuestoEnElFlujo?.id
      ? existeAsignacionPuestoEnElFlujo.id
      : flujoAprobacion?.para[0]?.id
  }

  const buscarIdAsignacionEnOpcionesVia = (
    idAsignacion: string | undefined
  ) => {
    if (!idAsignacion) {
      return flujoAprobacion?.via[0]?.id
    }
    const existeAsignacionPuestoEnElFlujo = flujoAprobacion?.via.find(
      (asignacion) => asignacion.id === idAsignacion
    )

    return existeAsignacionPuestoEnElFlujo?.id
      ? existeAsignacionPuestoEnElFlujo.id
      : flujoAprobacion?.via[0]?.id
  }
  const { control, handleSubmit, getValues, setValue, watch } =
    useForm<PermisoCreateType>({
      defaultValues: {
        id: permiso?.id,
        idSolicitudReferencia: permiso?.idSolicitudReferencia,
        idAsignacionPuestoPara: buscarPara(permiso?.flujo),
        idAsignacionPuestoVia: buscarIdASignacionPuesto(
          permiso?.flujo,
          PARTICIPANTES.VIA
        ),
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
          key: justificacion ? justificacion?.id : '',
          value: justificacion ? justificacion?.id : '',
          label: justificacion ? `${justificacion?.nombre}` : '',
        },
        dataHorasDinamicas: fechaHoraFinInicio,
        horasDinamicas: permiso?.horasDinamicas,
        metadata: fechasCompensacion,
        tipoAccion: permiso?.tipoAccion,
        justificacionAnulacion: permiso?.justificacionAnulacion ?? '',
      },
      mode: 'onChange',
    })

  const guardarHorarioPermiso = () => {
    setHorarioPermiso(true)
  }

  const editarHorarioPermiso = () => {
    setHorarioPermiso(false)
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

  const validacionHoraLaboral = (horaIngresada: Date | string) => {
    return LibreriaHoras.validacionHorarioLaboral(
      horaIngresada,
      horarioDesignado
    )
  }

  const validarTiempoSolicitudPermisoConHorasDinamicas = () => {
    let cantidadMinutos = 0
    let totalHorasDinamicas = 0
    let cantidadDias = 0
    if (
      fechaHoraFinInicio.length > 0 &&
      tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
    ) {
      fechaHoraFinInicio.map((_, index) => {
        if (tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES) {
          cantidadDias +=
            periodosSeleccionados[index] ===
              abreviacionTurnoDeHorario.TURNO_MANANA ||
            periodosSeleccionados[index] ===
              abreviacionTurnoDeHorario.TURNO_TARDE
              ? 0.5
              : 0
          cantidadDias +=
            periodosSeleccionados[index] ===
            abreviacionTurnoDeHorario.DIA_COMPLETO
              ? 1
              : 0

          const nroHorasTurnoManana = LibreriaHoras.horasTotales(
            turnosHorario.turnoManana.horaEntrada,
            turnosHorario.turnoManana.horaSalida
          )
          const nroHorasTurnoTarde = LibreriaHoras.horasTotales(
            turnosHorario.turnoTarde.horaEntrada,
            turnosHorario.turnoTarde.horaSalida
          )
          const horasPorDia =
            (nroHorasTurnoManana + nroHorasTurnoTarde) / (1000 * 60 * 60)
          const totalHoras = cantidadDias * horasPorDia
          cantidadMinutos = totalHoras * 60
        } else {
          if (
            getValues(`dataHorasDinamicas.${index}.horaInicio`).trim() !== '' &&
            getValues(`dataHorasDinamicas.${index}.horaFin`).trim() !== '' &&
            horarioUsuario
          ) {
            const horaDinamicaIncio = getValues(
              `dataHorasDinamicas.${index}.horaInicio`
            )
            const horaDinamicaFin = getValues(
              `dataHorasDinamicas.${index}.horaFin`
            )
            horarioUsuario.periodos.map((periodo) => {
              if (
                LibreriaHoras.HoraEstaEntreRango(
                  periodo.horaEntrada,
                  periodo.horaSalida,
                  horaDinamicaIncio
                ) &&
                LibreriaHoras.HoraEstaEntreRango(
                  periodo.horaEntrada,
                  periodo.horaSalida,
                  horaDinamicaFin
                )
              ) {
                cantidadMinutos =
                  cantidadMinutos +
                  LibreriaHoras.diferenciaEntreHorasHHMMRetornaMinutos(
                    horaDinamicaIncio,
                    horaDinamicaFin
                  )
              } else {
                if (
                  LibreriaHoras.HoraEsMayorIgual(
                    horaDinamicaFin,
                    periodo.horaSalida
                  ) &&
                  LibreriaHoras.HoraEstaEntreRango(
                    periodo.horaEntrada,
                    periodo.horaSalida,
                    horaDinamicaIncio
                  )
                ) {
                  cantidadMinutos =
                    cantidadMinutos +
                    LibreriaHoras.diferenciaEntreHorasHHMMRetornaMinutos(
                      horaDinamicaIncio,
                      periodo.horaSalida
                    )
                }

                if (
                  LibreriaHoras.HoraEsMenor(
                    horaDinamicaIncio,
                    periodo.horaEntrada
                  ) &&
                  LibreriaHoras.HoraEstaEntreRango(
                    periodo.horaEntrada,
                    periodo.horaSalida,
                    horaDinamicaFin
                  )
                ) {
                  cantidadMinutos =
                    cantidadMinutos +
                    LibreriaHoras.diferenciaEntreHorasHHMMRetornaMinutos(
                      periodo.horaEntrada,
                      horaDinamicaFin
                    )
                }
              }
            })
          }
        }
      })
    }
    totalHorasDinamicas =
      cantidadMinutos > 0 ? Number((cantidadMinutos / 60).toFixed(2)) : 0
    setTotalHorasDinamicas(totalHorasDinamicas)
    const tiempoSolicitudPermiso =
      LibreriaHoras.obtenerTiempoDePermisoEnHoras(totalHorasDinamicas)

    if (tipoPermisoSeleccionado?.sigla === siglasTiposPermiso.VACACIONES) {
      setTotalHorasPermiso(`${darFormatoDiasDeHorario(cantidadDias)}`)
    } else {
      setTotalHorasPermiso(tiempoSolicitudPermiso)
    }

    const minutosRestantes = LibreriaHoras.horasDecimalTotalEnMinutos(
      tiempoRestante.total
    )

    if (cantidadMinutos > minutosRestantes) {
      setMensajeAlertHorasDinamica(
        'Tiempo solicitado supera al tiempo restante'
      )
      return false
    }
    setMensajeAlertHorasDinamica(null)
    return true
  }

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
      HorasACompesar.total = HorasACompesar.total + tiempo
      HorasACompesar.horas = HorasACompesar.horas + Math.trunc(tiempo)
      HorasACompesar.minutos = HorasACompesar.minutos + (tiempo % 1) * 60
    }
    return HorasACompesar
  }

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
        const required: Required = { required: 'El campo es requerido' }
        return required
      }
    }
    return required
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

  const [rulesMotivo, setRulesMotivo] = useState<Required>(
    obtenerPropiedadCampo('motivo')
  )
  const [rulesLugar, setRulesLugar] = useState<Required>(
    obtenerPropiedadCampo('lugar')
  )
  const [rulesAdjunto, setRulesAdjunto] = useState<Required>(
    obtenerPropiedadCampo('adjunto')
  )

  const [verMensajeCancelacion, setVerMensajeCancelacion] =
    useState<boolean>(false)

  const CancelarMensaje = () => {
    setVerMensajeCancelacion(false)
  }

  const CancelarSolicitud = () => {
    setVerMensajeCancelacion(true)
  }

  const confirmaCancelacion = () => {
    setVerMensajeCancelacion(false)
    router.push('/admin/permisos')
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
    const fechaInicioPermiso = getValues('fechaInicio')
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
    if (
      LibreriaFechas.fechaAntesDe(
        LibreriaFechas.formatearYYYYMMDD(fechaInicioCompensacion),
        LibreriaFechas.formatearYYYYMMDD(fechaInicioPermiso)
      ) ||
      LibreriaFechas.fechaAntesDe(
        LibreriaFechas.formatearYYYYMMDD(fechaFinCompensacion),
        LibreriaFechas.formatearYYYYMMDD(fechaInicioPermiso)
      )
    ) {
      Alerta({
        mensaje:
          'La fecha de compensación no debe ser anterior a la fecha actual.',
        variant: 'error',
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
    let fechaRepetida = false
    fechasCompensacion.forEach((fecha) => {
      if (
        LibreriaFechas.fechasIguales(
          fecha.fechaInicio,
          fechaInicioCompensacion
        ) &&
        LibreriaFechas.fechasIguales(fecha.fechaFin, fechaFinCompensacion) &&
        (LibreriaHoras.rangoEntreHoras(
          fecha.horaInicio,
          fecha.horaFin,
          horaInicioCompensacion
        ) ||
          LibreriaHoras.rangoEntreHoras(
            fecha.horaInicio,
            fecha.horaFin,
            horaFinCompensacion
          ))
      ) {
        fechaRepetida = true
        return
      }
    })
    if (fechaRepetida) {
      Alerta({
        mensaje: 'El horario ingresado ya fue asignado al permiso.',
        variant: 'error',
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
    setValue('horaInicioCompensacion', '')
    setValue('horaFinCompensacion', '')
  }

  const obtenerAsignacionHorario = () => {
    let asignacionHorario: string[] = []
    for (let index = 0; index < horario.length; index++) {
      asignacionHorario.push(horario[index].horaEntrada)
      asignacionHorario.push(horario[index].horaSalida)
    }
    setHoraDesignada(asignacionHorario)
  }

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

  const obtenerFechasPorRangoComponente = async () => {
    try {
      const fechaInicio = getValues('fechaInicio')
      const fechaFin = getValues('fechaFin')
      const fechaHoraInicioFinData: fechaHoraInicioHoraFin[] = []
      const fechaTurnoPeriodoData: fechaHoraInicioHoraFin[] = []
      if (
        getValues('fechaInicio') &&
        getValues('fechaFin') &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
      ) {
        const fechaInicioFormateada =
          LibreriaFechas.formatearYYYYMMDD(fechaInicio)
        const fechaFinFormateada = LibreriaFechas.formatearYYYYMMDD(fechaFin)

        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/feriados/${fechaInicioFormateada}/${fechaFinFormateada}/omitir-feriados`,
        })
        const fechasValidas = respuesta.datos

        const horaInicio = getValues('horaInicio')
        const horaFin = getValues('horaFin')

        fechasValidas.forEach((fechaData: string, index: number) => {
          if (tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES) {
            fechaTurnoPeriodoData.push({
              fecha: fechaData,
              turnoPeriodo: periodosSeleccionados[index] || '',
              horaInicio: '',
              horaFin: '',
            })
          } else {
            fechaHoraInicioFinData.push({
              fecha: fechaData,
              horaInicio: horaInicio,
              horaFin: horaFin,
            })
          }
        })
        tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES
          ? setFechaHoraFinInicio(fechaTurnoPeriodoData)
          : setFechaHoraFinInicio(fechaHoraInicioFinData)
      }
      tipoPermisoSeleccionado &&
      tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES
        ? setValue('dataHorasDinamicas', fechaTurnoPeriodoData)
        : setValue('dataHorasDinamicas', fechaHoraInicioFinData)
    } catch (e) {
      imprimir(`Error al obtener los fechas por rango`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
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
    const horasDinamicas = getValues('horasDinamicas')
    if (!horasDinamicas) {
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
        if (horasTotal > tiempoRestante.total) {
          Alerta({
            mensaje: 'El tiempo de permiso es mayor al tiempo restante',
            variant: 'warning',
          })
          return
        }
        tiempo =
          (horasTotal * tipoPermisoSeleccionado?.porcentajeCompensable) / 100
      } else {
        tiempo = cantidadHoras
      }
      const { horas, minutos } = LibreriaHoras.convertirHoraDecimalAHora(tiempo)
      setTiempoACompensar({
        total: tiempo,
        horas: horas,
        minutos: minutos,
      })
    } else {
      if (tipoPermisoSeleccionado?.limiteTiempo) {
        if (totalHorasDinamicas > tiempoRestante.total) {
          Alerta({
            mensaje: 'El tiempo de permiso es mayor al tiempo restante',
            variant: 'warning',
          })
          return
        }
        tiempo =
          (totalHorasDinamicas *
            tipoPermisoSeleccionado?.porcentajeCompensable) /
          100
      } else {
        tiempo = totalHorasDinamicas
      }
      const { horas, minutos } = LibreriaHoras.convertirHoraDecimalAHora(tiempo)
      setTiempoACompensar({
        total: tiempo,
        horas: horas,
        minutos: minutos,
      })
    }
    guardarHorarioPermiso()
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

  const IncrustarFecha = ({ nombre, value }: IncrustarValue) => {
    setValue(nombre, value)
    return <></>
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

  const eliminarHorarioCompensacion = (indice: number) => {
    const fechas = fechasCompensacion.slice()
    fechas.splice(indice, 1)
    setFechasCompensacion(fechas)
  }

  const validarTiempoSolicitudPermiso = (
    fechaInicio: string,
    fechaFin: string,
    horaInicio: string,
    horaFin: string
  ) => {
    const { minutosTotales } = LibreriaHoras.obtenerMinutosTotales(
      fechaInicio,
      fechaFin,
      horaInicio,
      horaFin,
      horario
    )
    if (tipoPermisoSeleccionado?.limiteTiempo) {
      const minutosRestantes = LibreriaHoras.horasDecimalTotalEnMinutos(
        tiempoRestante.total
      )
      if (minutosTotales > minutosRestantes && !watch('horasDinamicas'))
        return false
    }
    return true
  }

  const verificarFirmaDocumento = async (files: FileList) => {
    if (!files) {
      return {
        firma: false,
        firmadores: [],
      }
    }
    try {
      const formVericacion = new FormData()
      formVericacion.append('adjunto', files[0])
      const response = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar-firma`,
        tipo: 'POST',
        body: formVericacion,
      })
      if (response.datos.firma) {
        Alerta({
          mensaje: 'El documento se adjunto exitosamente.',
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje:
            'El documento adjunto no está firmado digitalmente por usted.',
          variant: 'error',
        })
      }
      return {
        firma: response.datos.firma,
        firmadores: response.datos.firmadores,
      }
    } catch (error: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      error.mensaje =
        traducirMensajes[error.mensaje as keyof typeof traducirMensajes] ||
        error.mensaje
      imprimir(`Error al verificar firma de documento`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      return {
        firma: false,
        firmadores: [],
      }
    }
  }

  const AlertasTipoPermiso = () => {
    if (tipoPermisoSeleccionado) {
      const { nombre, tiempoRegularizacion } = tipoPermisoSeleccionado
      if (
        tipoPermisoSeleccionado.limiteTiempo &&
        tiempoRestante.total &&
        tiempoRestante.total <= 0
      ) {
        return (
          <Grid item xs={12} sm={12}>
            <Alert severity="error">
              <Typography variant="subtitle2">
                Ha superado el límite de horas permitidas para este tipo de
                permiso.
              </Typography>
              <Typography variant="subtitle2">
                El tiempo se restablecerá el próximo mes.
              </Typography>
            </Alert>
          </Grid>
        )
      }
      return (
        <Grid item xs={12} sm={12}>
          <Alert severity="warning">
            <Box
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                gap: 0.5,
              }}
            >
              <Typography variant="subtitle2">
                {`${
                  titulo.includes('Modificar') ? 'La modificación de una' : 'La'
                } solicitud de salida y aprobación para el tipo de permiso`}
                <Typography
                  sx={{ display: 'inline' }}
                  variant="subtitle2"
                  fontWeight={600}
                >
                  {` ${nombre.toUpperCase()} `}
                </Typography>
                <Typography sx={{ display: 'inline' }} variant="subtitle2">
                  {`debe ser realizada hasta `}
                </Typography>
                {tiempoRegularizacion.toString() === '0' ? (
                  <Typography
                    sx={{ display: 'inline' }}
                    variant="subtitle2"
                    fontWeight={600}
                  >
                    {`el mismo día de inicio del permiso (Fecha desde)`}
                  </Typography>
                ) : (
                  <>
                    <Typography
                      sx={{ display: 'inline' }}
                      variant="subtitle2"
                      fontWeight={600}
                    >
                      {' '}
                      {tiempoRegularizacion}
                      {tiempoRegularizacion === 1
                        ? ` día posterior `
                        : ` días posteriores `}
                    </Typography>
                    <Typography sx={{ display: 'inline' }} variant="subtitle2">
                      {`a la fecha de inicio del permiso (Fecha desde)`}
                    </Typography>
                  </>
                )}
              </Typography>
            </Box>
          </Alert>
        </Grid>
      )
    }
    return null
  }

  const AlertaHorarioUsuario = () => {
    if (horarioUsuario) {
      return (
        <Grid item xs={12}>
          <Alert severity="info">
            <Box
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                gap: 0.5,
              }}
            >
              <Typography variant="subtitle2">
                Su asignación de horario es
              </Typography>
              <Typography variant="subtitle2" fontWeight={600}>
                {horarioUsuario.nombre}
              </Typography>
              {horarioUsuario.periodos.map((periodo, indice) => (
                <Typography variant="subtitle2" key={indice} fontWeight={600}>
                  {`${periodo.horaEntrada} - ${periodo.horaSalida}`}
                </Typography>
              ))}
            </Box>
          </Alert>
        </Grid>
      )
    } else {
      setTieneHorarioAsignado(false)
    }
    return (
      <Grid item xs={12}>
        <Alert severity="error">
          <Typography variant="subtitle2">
            No tiene asignado un horario de trabajo. Por favor, comuníquese con
            recursos humanos.
          </Typography>
        </Alert>
      </Grid>
    )
  }

  const AlertaSinTiempoRestante = () => {
    const { total } = tiempoRestante
    if (
      tipoPermisoSeleccionado &&
      total <= 0 &&
      (tipoPermisoSeleccionado.limiteTiempo ||
        tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES)
    ) {
      return (
        <Grid item xs={12}>
          <Alert severity="error">
            <Box
              display="flex"
              flexDirection="row"
              alignItems="center"
              gap={0.5}
            >
              <Typography variant="subtitle2">
                Se supero la cantidad permitida de permisos para la solicitud de
                salida.
              </Typography>
            </Box>
          </Alert>
        </Grid>
      )
    }
    return null
  }

  const AlertaTiempoRestante = () => {
    const { total, horas, minutos } = tiempoRestante
    if (
      tipoPermisoSeleccionado &&
      total &&
      total > 0 &&
      (tipoPermisoSeleccionado.limiteTiempo ||
        tipoPermisoSeleccionado.sigla === siglasTiposPermiso.VACACIONES)
    ) {
      const dia = 8
      const cantidadDias = Math.trunc(horas / dia)
      const cantidadHoras = horas % dia
      return (
        <Grid item xs={12}>
          <Alert severity="warning">
            <Box
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                gap: 0.5,
              }}
            >
              <Typography variant="subtitle2">
                El tiempo restante para solicitar este tipo de permiso es de
              </Typography>
              {cantidadDias > 0 ? (
                <Typography variant="subtitle2" fontWeight={600}>
                  {cantidadDias ? `${cantidadDias} día(s)` : ''}{' '}
                  {cantidadHoras ? `${cantidadHoras} hora(s)` : ''}{' '}
                  {minutos ? `${minutos} minuto(s)` : ''}
                </Typography>
              ) : (
                <Typography variant="subtitle2" fontWeight={600}>
                  {horas ? `${horas} hora(s)` : ''}{' '}
                  {minutos ? `${minutos} minuto(s)` : ''}
                </Typography>
              )}
            </Box>
          </Alert>
        </Grid>
      )
    }
    return null
  }

  const DatosAdicionales = () => {
    return (
      <>
        <Grid item xs={12} sm={12} md={12}>
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            {tipoPermisoSeleccionado?.adjunto && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputFileVerificacion
                  id="adjuntos"
                  control={control}
                  label=""
                  name="adjuntos"
                  tiposPermitidos={['pdf']}
                  multiple={true}
                  funcVerificacion={verificarFirmaDocumento}
                  limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                  tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                  verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
                  archivosFirmados={documentosFirmados}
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
                  disabled={flujoAprobacion?.de?.puesto ? false : true}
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
                  disabled={flujoAprobacion?.de?.puesto ? false : true}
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
                <Typography variant={'subtitle2'} color={'text.secondary'}>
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

  const obtenerUrl = () => {
    let url = `${Constantes.baseUrl}/permisos`
    let tipoUrl: Method | null = null
    if (esModificacion) {
      if (permiso?.idSolicitudReferencia) {
        tipoUrl = 'patch'
        url = `${url}${permiso?.id ? `/${permiso?.id}` : ''}`
      } else {
        url = `${url}?esModificacion=${esModificacion}`
        tipoUrl = 'post'
      }
    } else {
      tipoUrl = !permiso?.id ? 'post' : 'patch'
      url = `${url}${permiso?.id ? `/${permiso?.id}` : ''}`
      url = `${url}?esModificacion=${esModificacion}`
    }
    return { url, tipoUrl }
  }

  const armarParticipantesFlujo = (permiso: PermisoCreateType) => {
    if (esModificacion && permiso.idAsignacionPuestoPara) {
      if (permiso.id && permiso.idAsignacionPuestoVia) {
        return JSON.stringify({
          idAsignacionPuestoPara: permiso.idAsignacionPuestoVia,
        })
      }
      return JSON.stringify({
        idAsignacionPuestoPara: permiso.idAsignacionPuestoPara,
      })
    }
    if (isPermisoEspecial) {
      return JSON.stringify({
        idAsignacionPuestoPara: permiso.idAsignacionPuestoPara,
      })
    }
    return JSON.stringify({
      idAsignacionPuestoVia: permiso.idAsignacionPuestoVia,
      idAsignacionPuestoPara: esDirectorAi
        ? flujoAprobacion?.para[0].id
        : permiso.idAsignacionPuestoPara,
    })
  }

  const guardarActualizarSolicitudSalidaPeticion = async (
    solicitudSalida: FormData
  ) => {
    try {
      setLoadingGuardarEnviarSolicitud(true)
      await delay(1000)
      const { url, tipoUrl } = obtenerUrl()
      const respuesta = await sesionPeticion({
        url: url,
        tipo: tipoUrl,
        body: solicitudSalida,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await router.push('/admin/permisos')
      await delay(1000)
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
      setLoadingGuardarEnviarSolicitud(false)
      setMensajeGuardarEnviarSolicitud('')
    }
  }

  const getPermisoEspecial = (idTipopermiso: string) => {
    if (permisosEspecialUsuario.length === 0) {
      return undefined
    }

    const permisoEspecial = permisosEspecialUsuario.find((permisoEsp) =>
      permisoEsp.tipoPermisos.includes(idTipopermiso)
    )
    return permisoEspecial
  }

  const guardarActualizarSolicitudSalida = async (
    permiso: PermisoCreateType,
    esEnvio: boolean
  ) => {
    let horasPermisoTotal: number = 0

    if (permiso.dataHorasDinamicas.length > 0) {
      permiso.dataHorasDinamicas.forEach((data) => {
        if (data.turnoPeriodo) {
          horasPermisoTotal +=
            data.turnoPeriodo === abreviacionTurnoDeHorario.TURNO_MANANA ||
            data.turnoPeriodo === abreviacionTurnoDeHorario.TURNO_TARDE
              ? 4
              : 8
        }
      })
    } else {
      const { horasTotal } = LibreriaHoras.calcularHorasPorDias(
        permiso.fechaInicio,
        permiso.fechaFin,
        permiso.horaInicio,
        permiso.horaFin,
        horario
      )
      horasPermisoTotal = horasTotal
    }

    if (horasPermisoTotal < tiempoMinimoSolicitud) {
      Alerta({
        mensaje: `El tiempo mínimo requerido para realizar esta solicitud es de ${
          tipoPermisoSeleccionado?.sigla === siglasTiposPermiso.VACACIONES
            ? 'media jornada laboral'
            : `${tipoPermisoSeleccionado?.tiempoMinimo} ${
                tipoPermisoSeleccionado?.unidadMedida ===
                TipoUnidadMedida.MINUTOS
                  ? 'Minutos'
                  : 'Horas'
              }`
        } .`,
        variant: 'error',
      })
      return
    }

    if (esEnvio) {
      setMensajeGuardarEnviarSolicitud('Enviando solicitud...')
    } else {
      setMensajeGuardarEnviarSolicitud('Guardando solicitud...')
    }
    const minutostiempoACompensar = LibreriaHoras.horasDecimalTotalEnMinutos(
      tiempoACompensar.total
    )
    const minutostotalTiempoCompensacion =
      LibreriaHoras.horasDecimalTotalEnMinutos(totalTiempoCompensacion.total)
    if (minutostiempoACompensar > minutostotalTiempoCompensacion) {
      Alerta({
        mensaje:
          'El tiempo a compensar deber coincidir con las horas de compensacion .',
        variant: 'error',
      })
      return
    }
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
      if (esModificacion && !permiso.idSolicitudReferencia)
        formData.append('idSolicitudReferencia', permiso.id)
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
          mensaje: 'El lugar debe ser mayor o igual a 5 caracteres.',
          variant: 'error',
        })
        return
      }
      formData.append('lugar', permiso.lugar)
    }
    if (tipoPermisoSeleccionado?.motivo) {
      if (permiso.motivo.trim().length < 20) {
        Alerta({
          mensaje: 'El motivo debe ser mayor o igual a 20 caracteres.',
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
    formData.append(
      'horasDinamicas',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? String(permiso.horasDinamicas)
        : String(false)
    )
    if (
      tipoPermisoSeleccionado?.sigla === siglasTiposPermiso.VACACIONES &&
      valuePeriodo !== ''
    ) {
      formData.append('turnoPeriodo', valuePeriodo)
    }
    formData.append(
      'arrayHorasDinamicas',
      permiso.horasDinamicas &&
        tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
        ? JSON.stringify(permiso.dataHorasDinamicas)
        : JSON.stringify([])
    )
    await guardarActualizarSolicitudSalidaPeticion(formData)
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
      const datosFiltrados =
        respuesta.datos?.filter(
          (valor: PermisoEspecialUsuarioType) => valor.personas !== null
        ) ?? []
      setPermisosEspecialUsuario(datosFiltrados)
    } catch (error) {
      imprimir(`Error al obtener usuarios`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  useEffect(() => {
    obtenerDocumentosPermisos()
    obtenerCantidadTamanoArchivo()
    obtenerAsignacionHorario()
    obtenerPermisoEspecialUsuarioPeticion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setTiempoRestante({
      total: 0,
      horas: 0,
      minutos: 0,
    })
    setDeshabilitarCampos(false)
    obtenerHorasSolicitadasPermiso()
    setRulesMotivo(obtenerPropiedadCampo('motivo'))
    setRulesLugar(obtenerPropiedadCampo('lugar'))
    setRulesAdjunto(obtenerPropiedadCampo('adjunto'))
    verSiElPermisoSeleccionadoEsPermisoEspecial()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoPermisoSeleccionado, permisosEspecialUsuario])

  useEffect(() => {
    const total = fechasCompensacion.reduce(
      (acc, item) => acc + item.totalCompensado,
      0
    )
    const { horas, minutos } = LibreriaHoras.convertirHoraDecimalAHora(total)
    setTotalTiempoCompensacion({
      total,
      horas: horas,
      minutos: minutos,
    })
  }, [fechasCompensacion])

  useEffect(() => {
    validarTiempoSolicitudPermisoConHorasDinamicas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('horasDinamicas'), periodosSeleccionados])

  const verSiElPermisoSeleccionadoEsPermisoEspecial = () => {
    if (tipoPermisoSeleccionado) {
      const esPermisoEspecial = getPermisoEspecial(tipoPermisoSeleccionado.id)
      if (esPermisoEspecial) {
        setIsPermisoEspecial(true)
        setValue(
          'idAsignacionPuestoPara',
          esPermisoEspecial.personas[0].idAsignacionPuesto
        )
        setValue('idAsignacionPuestoVia', undefined)
        setPermisoEspecialData(esPermisoEspecial)
      } else {
        setValue(
          'idAsignacionPuestoPara',
          buscarIdASignacionPuesto(permiso?.flujo, PARTICIPANTES.PARA)
        )
        setValue(
          'idAsignacionPuestoVia',
          buscarIdASignacionPuesto(permiso?.flujo, PARTICIPANTES.VIA)
        )
        setIsPermisoEspecial(false)
      }
    }
  }

  useEffect(() => {
    const fechaSeleccionada = watch('fechaInicio')
    if (
      fechaSeleccionada &&
      tipoPermisoSeleccionado &&
      tipoPermisoSeleccionado.aplicabilidad === AplicabilidadTipoPermiso.MENSUAL
    ) {
      const mes = LibreriaFechas.obtenerMes(watch('fechaInicio'))

      obtenerHorasSolicitadasPermiso(mes + 1)
    }
  }, [watch('fechaInicio')])

  useEffect(() => {
    if (!permiso) {
      setPeriodosSeleccionados([])
      setValuePeriodo('')
    }
  }, [watch('fechaInicio'), watch('fechaFin')])

  const condicionSiEsVacacionesDeshabilitar =
    tipoPermisoSeleccionado?.sigla === siglasTiposPermiso.VACACIONES &&
    tiempoRestante.total === 0

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={1}
      sx={{
        mb: 2,
        pb: 2,
      }}
    >
      <AlertDialog
        isOpen={verMensajeCancelacion}
        titulo={'Confirmar acción'}
        texto={
          permiso
            ? '¿Está seguro de cancelar la edición de la solicitud de salida?'
            : esModificacion
            ? '¿Está seguro de cancelar la modificación de la solicitud de salida?'
            : '¿Está seguro de cancelar la creación de la solicitud de salida?'
        }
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
      <Typography variant="h6" fontWeight={600}>
        {titulo}
      </Typography>
      <Card
        sx={{
          paddingTop: 1,
          paddingBottom: 2,
          paddingLeft: 3,
          paddingRight: 3,
          borderRadius: 2,
          boxShadow: 2,
        }}
      >
        <Grid container spacing={2}>
          <Grid item sx={{ mt: 2 }} xs={12} sm={12} md={12}>
            <Typography variant="subtitle2" fontWeight={600}>
              Datos iniciales
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12}>
            <FormInputAutocomplete
              id="permiso"
              control={control}
              name="permiso"
              label="Tipo de permiso"
              placeholder="Seleccionar..."
              forcePopupIcon
              freeSolo
              newValues
              onChange={(event: any) => {
                setValue('justificacion', { key: '', value: '', label: '' })

                const permisoSeleccionado = tipoPermisos.find(
                  (tipoPermiso) => tipoPermiso.id === event.value
                )

                setTipoPermisoSeleccionado(permisoSeleccionado)
                if (
                  permisoSeleccionado &&
                  permisoSeleccionado.permisoJustificacion
                ) {
                  setJustificaciones(permisoSeleccionado.permisoJustificacion)
                } else {
                  setJustificaciones([])
                }
              }}
              options={tipoPermisos.map((permiso) => {
                return {
                  key: permiso.id,
                  value: permiso.id,
                  label: `${permiso.nombre} (${permiso.sigla})`,
                }
              })}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!value.key) {
                    return 'Debe elegir un tipo de permiso.'
                  }
                },
              }}
              isOptionEqualToValue={(option, value) =>
                option.value == value.value
              }
              getOptionLabel={(option: optionType) => option.label}
              renderOption={(option: optionType) => (
                <Typography variant="subtitle2">{option.label}</Typography>
              )}
            />
          </Grid>

          {justificaciones.length > 0 && (
            <Grid item xs={12} sm={12}>
              <FormInputAutocomplete
                id="justificacion"
                control={control}
                name="justificacion"
                label="Justificación"
                placeholder="Seleccionar..."
                forcePopupIcon
                freeSolo
                newValues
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
            </Grid>
          )}
          <Grid item xs={12} sm={12} md={12}>
            <Typography variant="subtitle2" fontWeight={600}>
              Participantes
            </Typography>
          </Grid>
          <Grid sx={{ mb: 1 }} item container spacing={1}>
            {flujoAprobacion &&
              flujoAprobacion.para &&
              flujoAprobacion.para.length > 0 && (
                <Grid item xs={12} sm={12} md={12}>
                  {esDirectorAi ? (
                    <>
                      <Typography variant="subtitle2">Para</Typography>
                      <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
                        <Typography variant="subtitle2">
                          RECURSOS HUMANOS
                        </Typography>
                        <Typography variant="subtitle2" color={'secondary'}>
                          PERSONAL DE RECURSOS HUMANOS
                        </Typography>
                      </Card>
                    </>
                  ) : (
                    <>
                      {!isPermisoEspecial && (
                        <FormInputDropdown
                          id={'idUsuarioPara'}
                          name="idAsignacionPuestoPara"
                          control={control}
                          placeholder="Seleccionar..."
                          label="Para"
                          options={armarOpcionesPara()}
                          rules={{ required: 'Este campo es requerido' }}
                        />
                      )}
                    </>
                  )}

                  {isPermisoEspecial && (
                    <FormInputDropdown
                      id={'idUsuarioPara'}
                      name="idAsignacionPuestoPara"
                      control={control}
                      label="Para"
                      textoChip="Flujo especial"
                      options={
                        permisoEspecialData?.personas?.map((participante) => ({
                          key: `${participante.idAsignacionPuesto}`,
                          label: LibreriaCadena.concatenarElementos(
                            [
                              participante.nombres,
                              participante.primerApellido,
                              participante.segundoApellido,
                            ],
                            true
                          ),
                          data: `${participante.puesto}`.toUpperCase(),
                          value: `${participante.idAsignacionPuesto}`,
                        })) ?? []
                      }
                      rules={{ required: 'Este campo es requerido' }}
                    />
                  )}
                </Grid>
              )}
            {!isPermisoEspecial && (
              <>
                {!esModificacion &&
                  !permiso?.idSolicitudReferencia &&
                  flujoAprobacion &&
                  flujoAprobacion.via &&
                  flujoAprobacion.via.length > 0 && (
                    <Grid item xs={12} sm={12} md={12}>
                      <FormInputDropdown
                        id={'idUsuarioVia'}
                        name="idAsignacionPuestoVia"
                        control={control}
                        label="Via"
                        options={armarOpcionesVia()}
                        rules={{ required: 'Este campo es requerido' }}
                      />
                    </Grid>
                  )}
              </>
            )}

            {!flujoAprobacion ? (
              <Grid item xs={12} sm={12}>
                <Alert severity="error">
                  <Typography variant="subtitle2">{mensajeFlujo}</Typography>
                </Alert>
              </Grid>
            ) : (
              <>
                <Grid item xs={12} sm={12} md={12}>
                  <Grid
                    container
                    display={'flex'}
                    sx={{ flexDirection: 'row' }}
                    justifyContent={'space-between'}
                  >
                    <Typography
                      variant={'subtitle2'}
                      sx={{
                        pb: 1,
                        fontWeight: 'fontWeightMedium',
                        color: 'text.primary',
                        display: 'flex',
                        direction: 'row',
                      }}
                    >
                      {'De'}
                    </Typography>
                  </Grid>
                  <Card variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="subtitle2">
                      {obtenerNombreCompletoYPuestoDE().nombreCompleto}
                    </Typography>
                    <Typography variant="subtitle2" color={'text.secondary'}>
                      {obtenerNombreCompletoYPuestoDE().puesto}
                    </Typography>
                  </Card>
                </Grid>
              </>
            )}
          </Grid>
        </Grid>
      </Card>
      {tipoPermisoSeleccionado && (
        <Card
          sx={{
            paddingTop: 1,
            paddingBottom: 2,
            paddingLeft: 3,
            paddingRight: 3,
            borderRadius: 2,
            boxShadow: 2,
          }}
        >
          <Grid container spacing={2}>
            <Grid item sx={{ mt: 2 }} xs={12} sm={12} md={12}>
              <Typography variant="subtitle2" fontWeight={600}>
                Horarios
              </Typography>
            </Grid>
            <Grid item container spacing={1}>
              <AlertaHorarioUsuario />
              <AlertasTipoPermiso />
              <AlertaTiempoRestante />
              <AlertaSinTiempoRestante />
              {tipoPermisoSeleccionado?.compensable && (
                <Grid item>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                    Fecha de salida
                  </Typography>
                </Grid>
              )}
              <Grid item container xs={12}>
                <fieldset
                  disabled={
                    condicionSiEsVacacionesDeshabilitar ||
                    !tieneHorarioAsignado ||
                    (tiempoRestante.total === 0 && deshabililitarCampos)
                  }
                  style={{ border: 'none', padding: 0, margin: 0 }}
                >
                  <Grid
                    item
                    container
                    xs={
                      tipoPermisoSeleccionado &&
                      tipoPermisoSeleccionado.compensable
                        ? xs
                          ? 12
                          : 10
                        : 12
                    }
                    direction="row"
                    spacing={1}
                  >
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
                        label={
                          tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS
                            ? 'Fecha desde'
                            : 'Fecha de salida'
                        }
                        disabledWeekend={true}
                        disabled={horarioPermiso}
                        rules={{
                          required: 'Este campo es requerido',
                          onChange: (value) => {
                            if (
                              tipoPermisoSeleccionado?.periodo ===
                              TipoPeriodo.HORAS
                            ) {
                              setValue('fechaFin', value.target.value)
                            }
                            if (
                              value.target.value &&
                              LibreriaFechas.validarFecha(value.target.value)
                            ) {
                              obtenerFechasPorRangoComponente()
                            }
                          },
                          validate: (value: string) => {
                            return validarFechaMinima(value)
                          },
                        }}
                      />
                    </Grid>
                    {tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS && (
                      <Grid
                        item
                        xs={12}
                        md={getValues('horasDinamicas') ? 6 : 3}
                      >
                        <FormInputDate
                          id={'fechaFin'}
                          control={control}
                          name="fechaFin"
                          label="Fecha hasta"
                          minDate={
                            getValues('fechaInicio')
                              ? dayjs(getValues('fechaInicio'))
                              : obtenerFechaMinima()
                          }
                          disabledWeekend={true}
                          disabled={!watch('fechaInicio')}
                          rules={{
                            required: 'Este campo es requerido',
                            onChange: (val) => {
                              if (
                                val.target.value &&
                                LibreriaFechas.validarFecha(val.target.value)
                              ) {
                                obtenerFechasPorRangoComponente()
                              }
                            },
                            validate: () => {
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
                            >
                              <Grid
                                item
                                xs={2}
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
                              {tipoPermisoSeleccionado.sigla ===
                              siglasTiposPermiso.VACACIONES ? (
                                <Grid item sm={8} md={6}>
                                  <RadioGroup
                                    row
                                    value={periodosSeleccionados[index] || ''}
                                    onChange={(event, value) =>
                                      handleChangePeriodosSeleccionados(
                                        index,
                                        value
                                      )
                                    }
                                    sx={{
                                      pl: 2,
                                      justifyContent: 'space-between',
                                      '& .MuiFormControlLabel-label': {
                                        typography: 'subtitle2',
                                      },
                                    }}
                                  >
                                    <FormControlLabel
                                      value={
                                        abreviacionTurnoDeHorario.TURNO_MANANA
                                      }
                                      control={<Radio />}
                                      label="Mañana"
                                    />
                                    <FormControlLabel
                                      value={
                                        abreviacionTurnoDeHorario.TURNO_TARDE
                                      }
                                      control={<Radio />}
                                      label="Tarde"
                                    />
                                    <FormControlLabel
                                      value={
                                        abreviacionTurnoDeHorario.DIA_COMPLETO
                                      }
                                      control={<Radio />}
                                      label="Día completo"
                                    />
                                  </RadioGroup>
                                </Grid>
                              ) : (
                                <>
                                  <Grid item xs={4} mr={2}>
                                    <FormInputText
                                      id={`horaInicioDinamico-${index}`}
                                      disabled={
                                        flujoAprobacion?.de?.puesto?.nombre
                                          ? horarioPermiso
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
                                            mascaraHora(
                                              value.target.value.toString()
                                            )
                                          )
                                          tipoPermisoSeleccionado.sigla !==
                                            siglasTiposPermiso.VACACIONES &&
                                            validarTiempoSolicitudPermisoConHorasDinamicas()
                                        },
                                        validate: (value) => {
                                          if (
                                            !validarFormatoHora(
                                              value.toString()
                                            )
                                          ) {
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
                                            !validarTiempoSolicitudPermisoConHorasDinamicas() &&
                                            tipoPermisoSeleccionado.sigla !==
                                              siglasTiposPermiso.VACACIONES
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
                                          ? horarioPermiso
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
                                            mascaraHora(
                                              value.target.value.toString()
                                            )
                                          )
                                          validarTiempoSolicitudPermisoConHorasDinamicas()
                                        },
                                        validate: (value) => {
                                          if (
                                            !validarFormatoHora(
                                              value.toString()
                                            )
                                          ) {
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
                                </>
                              )}
                            </Grid>
                          ))}
                        </Grid>
                        <Grid item xs={12} sx={{ ml: xs ? 2 : 35, mt: 2 }}>
                          <Divider />
                          {mensajeAlertHorasDinamicas && (
                            <Box
                              display={'flex'}
                              justifyContent={'right'}
                              sx={{ mt: 1 }}
                            >
                              <Typography
                                variant="subtitle2"
                                color={'red'}
                                sx={{ mr: 1 }}
                              >
                                {mensajeAlertHorasDinamicas}
                              </Typography>
                            </Box>
                          )}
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
                              Tiempo solicitado:
                            </Typography>
                            <Typography variant="subtitle2">
                              {`${totalHorasPermiso}`}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    ) : tipoPermisoSeleccionado.sigla ===
                      siglasTiposPermiso.VACACIONES ? (
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2">Periodo</Typography>
                        <RadioGroup
                          row
                          value={valuePeriodo}
                          onChange={handleChangePeriodo}
                          sx={{
                            pl: 2,
                            justifyContent: 'space-evenly',
                            '& .MuiFormControlLabel-label': {
                              typography: 'subtitle2',
                            },
                          }}
                        >
                          <FormControlLabel
                            value={abreviacionTurnoDeHorario.TURNO_MANANA}
                            control={<Radio />}
                            label="Mañana"
                          />
                          <FormControlLabel
                            value={abreviacionTurnoDeHorario.TURNO_TARDE}
                            control={<Radio />}
                            label="Tarde"
                          />
                          <FormControlLabel
                            value={abreviacionTurnoDeHorario.DIA_COMPLETO}
                            control={<Radio />}
                            label="Día completo"
                          />
                        </RadioGroup>
                      </Grid>
                    ) : (
                      <>
                        <Grid
                          item
                          xs={12}
                          md={
                            tipoPermisoSeleccionado?.periodo ===
                            TipoPeriodo.DIAS
                              ? 3
                              : 4
                          }
                        >
                          <FormInputText
                            id={'horaInicio'}
                            disabled={
                              flujoAprobacion?.de?.puesto?.nombre
                                ? horarioPermiso
                                : true
                            }
                            placeholder={'HH:mm'}
                            control={control}
                            name="horaInicio"
                            label={'Hora desde'}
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
                            tipoPermisoSeleccionado?.periodo ===
                            TipoPeriodo.DIAS
                              ? 3
                              : 4
                          }
                        >
                          <FormInputText
                            id={'horaFin'}
                            disabled={
                              flujoAprobacion?.de?.puesto?.nombre
                                ? horarioPermiso
                                : true
                            }
                            control={control}
                            name="horaFin"
                            placeholder={'HH:mm'}
                            label={'Hora hasta'}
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
                                  !validacionHoraLaboral(
                                    ...getValues(['horaFin'])
                                  )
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
                    {tipoPermisoSeleccionado?.periodo === TipoPeriodo.DIAS &&
                      dayjs(getValues('fechaInicio')).isValid() &&
                      dayjs(getValues('fechaFin')).isValid() &&
                      !dayjs(getValues('fechaInicio')).isSame(
                        dayjs(getValues('fechaFin'))
                      ) && (
                        <Grid item container xs={12}>
                          <FormInputCheckbox
                            id="horasDinamicasRadio"
                            name="horasDinamicas"
                            control={control}
                            label="Establecer horas diferentes para cada día"
                            onChange={() => {
                              setValuePeriodo('')
                              obtenerFechasPorRangoComponente()
                            }}
                            textoToolTip="Seleccione esta opción si desea establecer horas diferentes para cada día, de lo contrario, se establecerá el mismo horario para todos los días."
                          />
                        </Grid>
                      )}
                  </Grid>
                </fieldset>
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
              {tipoPermisoSeleccionado &&
                tipoPermisoSeleccionado.compensable && (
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
                                  {
                                    tipoPermisoSeleccionado.porcentajeCompensable
                                  }
                                  %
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
                              minDate={LibreriaFechas.convertirFechaDJS(
                                getValues('fechaInicio')
                              )}
                              disabled={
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
                              minDate={LibreriaFechas.convertirFechaDJS(
                                getValues('fechaInicio')
                              )}
                              disabled={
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
                                !horarioPermiso ||
                                !(
                                  tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                                )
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
                                !horarioPermiso ||
                                !(
                                  tiempoACompensar.total >
                                  totalTiempoCompensacion.total
                                )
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
            {tipoPermisoSeleccionado?.compensable && tieneHorarioAsignado && (
              <Grid item md={12}>
                {tiempoACompensar.total > totalTiempoCompensacion.total && (
                  <Alert sx={{ my: '10px' }} severity="error">
                    <AlertTitle>
                      Advertencia de la solicitud de salida
                    </AlertTitle>
                    {
                      'Complete la cantidad de horas de la solicitud de compensación.'
                    }
                  </Alert>
                )}
                <Grid
                  container
                  alignItems={'center'}
                  justifyContent={'space-between'}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                    Horarios de compensación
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
                  {fechasCompensacion.map((f, index) => {
                    return (
                      <ListItem key={index}>
                        <Grid container spacing={2} alignItems={'center'}>
                          <Grid item md={2.5}>
                            {`${LibreriaFechas.formatearDDMMYYYY(
                              f.fechaInicio
                            )}`}
                          </Grid>
                          <Grid item md={2.5}>
                            {`${LibreriaFechas.formatearDDMMYYYY(f.fechaFin)}`}
                          </Grid>
                          <Grid item md={2.5}>
                            {f.horaInicio}
                          </Grid>
                          <Grid item md={2.5}>
                            {f.horaFin}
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
        </Card>
      )}
      {tipoPermisoSeleccionado?.adjunto ||
      tipoPermisoSeleccionado?.lugar ||
      tipoPermisoSeleccionado?.motivo ? (
        <Card
          sx={{
            paddingTop: 1,
            paddingBottom: 2,
            paddingLeft: 3,
            paddingRight: 3,
            borderRadius: 2,
            boxShadow: 2,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 2 }}>
                Datos adicionales
              </Typography>
            </Grid>
            <DatosAdicionales />
          </Grid>
        </Card>
      ) : null}

      <Card
        sx={{
          boxShadow: 2,
          py: 2,
          px: 3,
          borderRadius: 2,
        }}
      >
        <Grid
          container
          justifyContent={'space-between'}
          alignContent={'center'}
        >
          <Grid item>
            <Button
              variant={'text'}
              sx={{ boxShadow: 1 }}
              onClick={() => {
                CancelarSolicitud()
              }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid item display={'flex'} gap={1}>
            <LoadingButton
              color="secondary"
              variant={'contained'}
              sx={{ boxShadow: 2 }}
              onClick={guardarSolicitudSalida}
              loading={loadingGuardarEnviarSolicitud}
              disabled={
                !tieneHorarioAsignado ||
                condicionSiEsVacacionesDeshabilitar ||
                (tiempoRestante.total === 0 && deshabililitarCampos)
              }
            >
              Guardar
            </LoadingButton>
            <LoadingButton
              color="primary"
              variant={'contained'}
              sx={{ boxShadow: 2 }}
              onClick={enviarSolicitudSalida}
              loading={loadingGuardarEnviarSolicitud}
              disabled={
                !tieneHorarioAsignado ||
                condicionSiEsVacacionesDeshabilitar ||
                (tiempoRestante.total === 0 && deshabililitarCampos)
              }
            >
              Enviar
            </LoadingButton>
          </Grid>
        </Grid>
      </Card>
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loadingGuardarEnviarSolicitud}
      >
        <CircularProgress color="inherit" />
        <Box sx={{ ml: 2 }} />
        <Typography variant="h6" fontWeight={600}>
          {mensajeGuardarEnviarSolicitud}
        </Typography>
      </Backdrop>
    </Box>
  )
}

export default VistaCrearSolicitudSalida
