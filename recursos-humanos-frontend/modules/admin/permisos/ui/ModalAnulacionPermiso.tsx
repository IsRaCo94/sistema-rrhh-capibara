import {
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Grid,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material'
import {
  AsigancionPuestoFlujo,
  DetallesPermiso,
  DocumentoType,
  Flujo,
  FlujoAprobacionType,
  PermisoAnulacionCreateType,
  PermisoCRUDType,
} from '../types/permisosCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { ReactNode, SyntheticEvent, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../../common/hooks'
import { Constantes, EstadoPermisos, PARTICIPANTES } from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useAuth } from '../../../../context/auth'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { Icono } from '../../../../common/components/ui'
import { FormInputDropdown, FormInputText } from '@/common/components/ui/form'
import { InterpreteMensajes, delay } from '@/common/utils'
import { useForm } from 'react-hook-form'
import { ParametroArchivoType } from '../../parametros/types/parametrosCRUDTypes'
import { LoadingButton } from '@mui/lab'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import FormInputFileVerificacion, {
  ArchivoFirmadoType,
} from '@/common/components/ui/form/FormInputFileVerificacion'
import EventNoteIcon from '@mui/icons-material/EventNote'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ListAltIcon from '@mui/icons-material/ListAlt'
import {
  obtenerNombreTurnoHorario,
  verificarCamposParaMostrar,
} from '../utils/utilidades'
export interface DetallePermisoType {
  permiso: PermisoCRUDType
  flujoAprobacion: FlujoAprobacionType
  accionCorrecta: () => void
  accionCancelar: () => void
  esDirectorAi: boolean
}
interface TabPanelProps {
  children?: ReactNode
  dir?: string
  index: number
  value: number
}

export const ModalAnulacionPermiso = ({
  permiso,
  flujoAprobacion,
  accionCorrecta,
  accionCancelar,
  esDirectorAi,
}: DetallePermisoType) => {
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [detallePermiso, setDetallePermiso] = useState<DetallesPermiso>()
  const [valueTab, setValueTab] = useState<number>(0)
  const [archivoEdicion, setArchivoEdicion] = useState<string>()
  const [nombreArchivo, setNombreArchivo] = useState<string>('')
  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValueTab(newValue)
  }
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()

  const buscarIdParticipante = (
    flujo: Flujo[] | undefined,
    tipoParticipacion: string
  ) => {
    if (!flujo) {
      return undefined
    }
    const flujoPara = flujo
      .filter((flujo) => flujo.tipoParticipacion === tipoParticipacion)
      .sort((a, b) => b.ciclo - a.ciclo)

    if (!flujoPara || flujoPara.length === 0) {
      return undefined
    }
    if (flujoPara[0].idAsignacionPuesto) {
      const opcionesFlujo = armarOpcionesPara()
      const existenEnElFlujoActual = opcionesFlujo.find(
        (option) => option.value === flujoPara[0].idAsignacionPuesto
      )

      return existenEnElFlujoActual ? existenEnElFlujoActual.value : undefined
    }
    return undefined
  }

  const obtenerParticipante = (flujo: Flujo[] | undefined) => {
    return (
      buscarIdParticipante(flujo, PARTICIPANTES.PARA) ??
      buscarIdParticipante(flujo, PARTICIPANTES.VIA)
    )
  }
  const armarOpciones = (participanteFlujo: Array<AsigancionPuestoFlujo>) => {
    return participanteFlujo.map((asignacion) => ({
      key: `${asignacion.id}`,
      label: LibreriaCadena.concatenarElementos(
        [
          asignacion.usuarioRol.usuario.persona.nombres,
          asignacion.usuarioRol.usuario.persona.primerApellido,
          asignacion.usuarioRol.usuario.persona.segundoApellido,
        ],
        true
      ),
      data: `${asignacion.puesto.nombre}`.toUpperCase(),
      value: `${asignacion.id}`,
    }))
  }

  const armarOpcionesPara = () => {
    if (flujoAprobacion) {
      const opcionesVia = armarOpciones(flujoAprobacion?.via)
      if (opcionesVia.length > 0) return opcionesVia
      return armarOpciones(flujoAprobacion.para)
    }
    return []
  }
  const adjuntosPrueba: Array<any> = []
  const { handleSubmit, control, reset, setValue } =
    useForm<PermisoAnulacionCreateType>({
      defaultValues: {
        id: permiso?.id,
        idAsignacionPuestoPara: obtenerParticipante(permiso?.flujo),
        adjuntos: adjuntosPrueba,
        justificacionAnulacion: permiso?.justificacionAnulacion ?? '',
        idSolicitudReferencia: permiso?.idSolicitudReferencia ?? undefined,
      },
    })

  const documentosFirmados: ArchivoFirmadoType[] = []
  const obtenerDocumentosPermisos = async () => {
    if (permiso && permiso.documentos) {
      for await (const documento of permiso.documentos) {
        const adjunto = await obtenerDocumentoFile(documento)
        adjuntosPrueba.push(adjunto)
        if (adjunto) {
          try {
            const dataTransfer = new DataTransfer()
            dataTransfer.items.add(adjunto)
            const documentoFirmado = await verificarFirmaDocumento(
              dataTransfer.files
            )
            documentosFirmados.push({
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
    }
    setValue('adjuntos', adjuntosPrueba)
  }

  const guardarSolicitudSalida = handleSubmit(async (solicitudSalida) => {
    guardarActualizarSolicitudSalida(solicitudSalida, false)
  })

  const enviarSolicitudSalida = handleSubmit(
    async (solicitudSalida: PermisoAnulacionCreateType) => {
      guardarActualizarSolicitudSalida(solicitudSalida, true)
    }
  )
  const armarParticipantesFlujo = (permiso: PermisoAnulacionCreateType) => {
    if (permiso.idAsignacionPuestoPara) {
      return JSON.stringify({
        idAsignacionPuestoPara: `${permiso.idAsignacionPuestoPara}`,
      })
    } else {
      if (esDirectorAi) {
        return JSON.stringify({
          idAsignacionPuestoPara: flujoAprobacion?.para[0].id,
        })
      }
    }
  }
  const guardarActualizarSolicitudSalida = async (
    permiso: PermisoAnulacionCreateType,
    esEnvio: boolean
  ) => {
    const formData = new FormData()

    const esCreacion = !permiso.idSolicitudReferencia ? true : false
    const participantesFlujoSolicitud = armarParticipantesFlujo(permiso)
    if (!participantesFlujoSolicitud) {
      Alerta({
        mensaje: `No se seleccionó destinatario para`,
        variant: 'error',
      })
      return
    }
    formData.append('participantesFlujo', participantesFlujoSolicitud)
    formData.append(
      'justificacionAnulacion',
      permiso.justificacionAnulacion ?? ''
    )
    formData.append('esEnvio', String(esEnvio))
    if (permiso.id) {
      formData.append('id', permiso.id)
      formData.append('idSolicitudReferencia', permiso.id)
    }

    for (let i = 0; i < permiso.adjuntos.length; i++) {
      formData.append('adjuntos', permiso.adjuntos[i])
    }
    await guardarActualizarSolicitudSalidaPeticion(formData, esCreacion)
  }

  const guardarActualizarSolicitudSalidaPeticion = async (
    solicitudSalida: FormData,
    esCreacion: boolean
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const idSolicitudSalida = solicitudSalida.get('id')
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/anulacion${
          esCreacion ? '' : `/${idSolicitudSalida}`
        }`,
        tipo: esCreacion ? 'post' : 'patch',
        body: solicitudSalida,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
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
      setLoadingModal(false)
      reset()
    }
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

  const TabPanel = (props: TabPanelProps) => {
    const { children, value, index, ...other } = props

    return (
      <Box
        role="tabpanel"
        hidden={value !== index}
        id={`full-width-tabpanel-${index}`}
        aria-labelledby={`full-width-tab-${index}`}
        {...other}
      >
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </Box>
    )
  }

  const ContenidoCardFilePreview = ({
    nombre,
    icono,
    personasFirmantes,
  }: {
    nombre: string
    icono: string
    personasFirmantes: any[]
  }) => {
    const [verPersonasFirmantes, setVerPersonasFirmantes] =
      useState<boolean>(false)
    return (
      <Card
        variant={'outlined'}
        sx={{
          p: 2,
          borderRadius: 2,
        }}
      >
        <Grid container spacing={2}>
          <Grid
            item
            xs={12}
            md={8}
            lg={8}
            display="flex"
            sx={{ overflow: 'clip' }}
          >
            <Icono fontSize="medium">{icono}</Icono>
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ marginLeft: 1 }}
            >
              {nombre}
            </Typography>
          </Grid>
          <Grid item xs={12} md={4} lg={4}>
            <Grid container>
              {personasFirmantes.length === 0 ? (
                <Typography variant="caption" color={'teal'} fontWeight={500}>
                  Sin firma digital.
                </Typography>
              ) : (
                <>
                  <Typography
                    variant="caption"
                    color={'teal'}
                    fontWeight={500}
                    sx={{
                      cursor: 'pointer',
                      ':hover': { textDecoration: 'underline' },
                    }}
                    onClick={() => {
                      setVerPersonasFirmantes(!verPersonasFirmantes)
                    }}
                  >
                    {`${
                      personasFirmantes.length === 1
                        ? `${personasFirmantes.length} firma digital`
                        : `${personasFirmantes.length} firmas digitales`
                    }`}
                  </Typography>
                  <Icono
                    fontSize={'small'}
                    sx={{
                      transform: verPersonasFirmantes
                        ? 'rotate(180deg)'
                        : 'rotate(0deg)',
                      transition: 'transform 0.5s ease',
                    }}
                    color="disabled"
                  >
                    keyboard_arrow_down
                  </Icono>
                </>
              )}
              {verPersonasFirmantes &&
                personasFirmantes.map((persona, index) => (
                  <Grid
                    item
                    xs={12}
                    md={12}
                    lg={12}
                    key={index + 'firmas'}
                    sx={{ transition: 'transform 0.5s ease' }}
                  >
                    <Typography variant="caption" fontWeight={500}>
                      {persona.nombresApellidos}
                    </Typography>
                    <Typography
                      variant="caption"
                      color={'text.secondary'}
                      display={'block'}
                    >
                      {`CI: ${persona.ci}, firmado el  ${persona.fecha}`}
                    </Typography>
                  </Grid>
                ))}
            </Grid>
          </Grid>
        </Grid>
      </Card>
    )
  }
  const estadoAprobado = permiso.estado === EstadoPermisos.CUMPLE

  const DetallePermiso = () => {
    return (
      <>
        <Table sx={{ maxWidth: '100%', justifyContent: 'space-between' }}>
          <TableHead>
            <TableRow>
              {estadoAprobado && (
                <TableCell>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    sx={{
                      fontSize: {
                        xs: '0.75rem',
                        sm: '0.75rem',
                        md: '0.75rem',
                        lg: '0.80rem',
                        xl: '0.80rem',
                      },
                      textTransform: 'none',
                    }}
                  >
                    Fecha
                  </Typography>
                </TableCell>
              )}
              {!estadoAprobado && permiso.horasDinamicas && (
                <TableCell>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    sx={{
                      fontSize: {
                        xs: '0.75rem',
                        sm: '0.75rem',
                        md: '0.75rem',
                        lg: '0.80rem',
                        xl: '0.80rem',
                      },
                      textTransform: 'none',
                    }}
                  >
                    Fecha
                  </Typography>
                </TableCell>
              )}
              {!verificarCamposParaMostrar(permiso) ? (
                <>
                  <TableCell>
                    <Typography
                      variant="subtitle2"
                      color={'text.secondary'}
                      sx={{
                        fontSize: {
                          xs: '0.75rem',
                          sm: '0.75rem',
                          md: '0.75rem',
                          lg: '0.80rem',
                          xl: '0.80rem',
                        },
                        textTransform: 'none',
                      }}
                    >
                      Hora inicio
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="subtitle2"
                      color={'text.secondary'}
                      sx={{
                        fontSize: {
                          xs: '0.75rem',
                          sm: '0.75rem',
                          md: '0.75rem',
                          lg: '0.80rem',
                          xl: '0.80rem',
                        },
                        textTransform: 'none',
                      }}
                    >
                      Hora fin
                    </Typography>
                  </TableCell>
                </>
              ) : (
                <TableCell>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    sx={{
                      fontSize: {
                        xs: '0.75rem',
                        sm: '0.75rem',
                        md: '0.75rem',
                        lg: '0.80rem',
                        xl: '0.80rem',
                      },
                      textTransform: 'none',
                    }}
                  >
                    Horario
                  </Typography>
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {!estadoAprobado && !permiso.horasDinamicas && (
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle2">
                    {permiso?.horaInicio?.toString() ?? '-'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {permiso?.horaFin?.toString() ?? '-'}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {!estadoAprobado &&
              permiso.horasDinamicas &&
              permiso.arrayHorasDinamicas &&
              permiso.arrayHorasDinamicas.length > 0 && (
                <>
                  {permiso.arrayHorasDinamicas.map((horaDinamica, index) => (
                    <TableRow key={`horaDinamica-${index}`}>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {LibreriaFechas.formatearDDMMYYYY(
                            horaDinamica.fecha?.toString()
                          ) ?? '-'}
                        </Typography>
                      </TableCell>
                      {!verificarCamposParaMostrar(permiso) ? (
                        <>
                          <TableCell>
                            <Typography variant="subtitle2">
                              {horaDinamica?.horaInicio?.toString() ?? '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="subtitle2">
                              {horaDinamica?.horaFin?.toString() ?? '-'}
                            </Typography>
                          </TableCell>
                        </>
                      ) : (
                        <TableCell>
                          <Typography variant="subtitle2">
                            {horaDinamica?.turnoPeriodo ?? '-'}
                          </Typography>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </>
              )}
            {estadoAprobado &&
              detallePermiso?.detallesSolicitudSalida?.map((f, index) => {
                return (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {`${LibreriaFechas.formatearDDMMYYYY(
                          f.fechaSolicitudSalida
                        )}`}
                      </Typography>
                    </TableCell>
                    {!verificarCamposParaMostrar(permiso) ? (
                      <>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {f.horaInicio}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {f.horaFin}
                          </Typography>
                        </TableCell>
                      </>
                    ) : (
                      <TableCell>
                        <Typography variant="subtitle2">
                          {obtenerNombreTurnoHorario(f.turnoPeriodo)}
                        </Typography>
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
          </TableBody>
        </Table>
      </>
    )
  }

  const DetalleCompensacion = () => {
    return (
      <>
        <Table sx={{ maxWidth: '100%' }}>
          <TableHead>
            <TableRow>
              <TableCell>
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                  sx={{
                    fontSize: {
                      xs: '0.75rem',
                      sm: '0.75rem',
                      md: '0.75rem',
                      lg: '0.80rem',
                      xl: '0.80rem',
                    },
                    textTransform: 'none',
                  }}
                >
                  Desde
                </Typography>
              </TableCell>
              {detallePermiso &&
                detallePermiso.estado !== EstadoPermisos.CUMPLE && (
                  <TableCell>
                    <Typography
                      variant="subtitle2"
                      color={'text.secondary'}
                      sx={{
                        fontSize: {
                          xs: '0.75rem',
                          sm: '0.75rem',
                          md: '0.75rem',
                          lg: '0.80rem',
                          xl: '0.80rem',
                        },
                        textTransform: 'none',
                      }}
                    >
                      Hasta
                    </Typography>
                  </TableCell>
                )}
              <TableCell>
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                  sx={{
                    fontSize: {
                      xs: '0.75rem',
                      sm: '0.75rem',
                      md: '0.75rem',
                      lg: '0.80rem',
                      xl: '0.80rem',
                    },
                    textTransform: 'none',
                  }}
                >
                  Horas a compensar
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                  sx={{
                    fontSize: {
                      xs: '0.75rem',
                      sm: '0.75rem',
                      md: '0.75rem',
                      lg: '0.80rem',
                      xl: '0.80rem',
                    },
                    textTransform: 'none',
                  }}
                >
                  Intervalo
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {detallePermiso &&
              detallePermiso.estado !== EstadoPermisos.CUMPLE &&
              detallePermiso.metadata.detallesCompensacion &&
              detallePermiso.metadata.detallesCompensacion.map(
                (detalle, index) => (
                  <TableRow key={`${index}-compensable`}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {LibreriaFechas.formatearDDMMYYYY(detalle.fechaInicio)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {LibreriaFechas.formatearDDMMYYYY(detalle.fechaFin)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {detalle.totalCompensado}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {`${detalle.horaInicio} - ${detalle.horaFin}`}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )
              )}
            {detallePermiso &&
              detallePermiso.estado === EstadoPermisos.CUMPLE &&
              detallePermiso.detallesCompensacion &&
              detallePermiso.detallesCompensacion.map(
                (detalleCompensacion, index) => (
                  <TableRow key={`${index}-compensable`}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {LibreriaFechas.formatearDDMMYYYY(
                          detalleCompensacion.fechaCompensacion
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {detalleCompensacion.horasACompensar}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {`${detalleCompensacion.horaInicio} - ${detalleCompensacion.horaFin}`}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )
              )}
          </TableBody>
        </Table>
        {detallePermiso && detallePermiso.metadata.fechaDocumento && (
          <Box display={'flex'}>
            <Typography
              variant="subtitle2"
              color={'text.secondary'}
              sx={{ ml: 2, mr: 2 }}
            >
              Fecha Documento
            </Typography>
            <Typography>
              {LibreriaFechas.formatearDDMMYYYY(permiso.fechaInicio)}
            </Typography>
          </Box>
        )}
      </>
    )
  }

  const ArchivosAdjuntos = () => {
    return (
      <>
        <Grid container spacing={1} direction={'row'}>
          {detallePermiso?.documentos.map((documento, index) => (
            <Grid key={index} item xs={12}>
              <CardActionArea
                key={`${documento.nombre} ${index}`}
                sx={{ my: 1 }}
                onClick={() => {
                  setNombreArchivo(documento.nombre)
                }}
              >
                {ContenidoCardFilePreview({
                  nombre: documento.nombrePublico,
                  icono: 'picture_as_pdf',
                  personasFirmantes: documento.firmantes,
                })}
              </CardActionArea>
            </Grid>
          ))}
          <Grid item xs={12}>
            <iframe
              title={'adjunto'}
              src={archivoEdicion}
              width="100%"
              height="450px"
            />
          </Grid>
        </Grid>
      </>
    )
  }

  const obtenerDetallePermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle/${permiso.id}`,
      })
      setDetallePermiso(respuesta.datos)
      setNombreArchivo(respuesta.datos.documentos[0].nombre)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentoPorNombre = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${nombreArchivo}`,
        responseType: 'blob',
      })
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      )
      setArchivoEdicion(url)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentoFile = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const archivo = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return archivo
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  useEffect(() => {
    if (nombreArchivo) {
      obtenerDocumentoPorNombre()
        .catch(() => {})
        .finally(() => {})
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreArchivo])

  useEffect(() => {
    obtenerCantidadTamanioArchivo()
    obtenerDetallePermiso()
      .catch(() => {})
      .finally(() => {})
    obtenerDocumentosPermisos()
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])
  return (
    <>
      <form>
        <DialogContent>
          <Grid container>
            <Grid container direction="row" spacing={2}>
              <Grid item xs={12} sm={12} md={12}>
                <Typography variant={'subtitle2'} fontWeight={600}>
                  Participantes
                </Typography>
              </Grid>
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
                  <FormInputDropdown
                    id={'idUsuarioPara'}
                    name="idAsignacionPuestoPara"
                    control={control}
                    label="Para"
                    disabled={loadingModal}
                    options={armarOpcionesPara()}
                    rules={{ required: 'Este campo es requerido' }}
                  />
                )}
              </Grid>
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
                          flujoAprobacion?.de?.usuario?.persona
                            ?.segundoApellido,
                        ],
                        true
                      )}
                    </Typography>
                    <Typography variant="subtitle2" color={'text.secondary'}>
                      {(flujoAprobacion?.de?.puesto?.nombre + '').toUpperCase()}
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
              <Grid item xs={12} sm={12} md={12}>
                <Typography variant={'subtitle2'} fontWeight={600}>
                  Datos de la solicitud de salida
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Permiso
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso?.permiso?.nombre}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Justificación
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso?.justificacion ? permiso?.justificacion.nombre : '-'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Fecha de solicitud
                </Typography>
                <Typography variant={'subtitle2'}>
                  {LibreriaFechas.formatearDDMMYYYY(permiso.fechaCreacion)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Fecha inicio
                </Typography>
                <Typography variant={'subtitle2'}>
                  {LibreriaFechas.formatearDDMMYYYY(permiso.fechaInicio)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Fecha fin
                </Typography>
                <Typography variant={'subtitle2'}>
                  {LibreriaFechas.formatearDDMMYYYY(permiso.fechaFin)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Motivo
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso.motivo ? permiso.motivo : '-'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Lugar
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso.lugar ? permiso.lugar : '-'}
                </Typography>
              </Grid>
              {!permiso?.permiso?.esOmision && (
                <Grid item xs={12} sm={12} md={6}>
                  <Typography variant={'subtitle2'} color={'text.secondary'}>
                    Compensable
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    {permiso?.permiso?.compensable ? 'Si' : 'No'}
                  </Typography>
                </Grid>
              )}
              {permiso?.permiso?.compensable &&
                !permiso?.permiso?.esOmision && (
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Porcentaje compensable:{' '}
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {permiso?.permiso?.porcentajeCompensable}%
                    </Typography>
                  </Grid>
                )}
            </Grid>
            <Box sx={{ width: '100%', mt: 3 }}>
              <Tabs
                value={valueTab}
                onChange={handleChange}
                variant="fullWidth"
              >
                <Tab
                  label={'Detalle permiso'}
                  icon={<ListAltIcon />}
                  iconPosition="start"
                  sx={{
                    backgroundColor: '',
                    ':hover': {
                      backgroundColor: 'divider',
                      transition: 'backgroundColor 0.5s ease',
                    },
                  }}
                />
                {permiso?.permiso?.compensable &&
                  !permiso?.permiso?.esOmision && (
                    <Tab
                      label={'Detalle compensación'}
                      icon={<EventNoteIcon />}
                      iconPosition="start"
                      sx={{ ':hover': { backgroundColor: 'divider' } }}
                    />
                  )}
                {detallePermiso?.documentos &&
                  detallePermiso.documentos.length > 0 && (
                    <Tab
                      label={'Documentos adjuntos'}
                      icon={<AttachFileIcon />}
                      iconPosition="start"
                      sx={{ ':hover': { backgroundColor: 'divider' } }}
                    />
                  )}
              </Tabs>
              <TabPanel value={valueTab} index={0}>
                <Grid>
                  <DetallePermiso />
                </Grid>
              </TabPanel>
              {permiso?.permiso?.compensable &&
                !permiso?.permiso?.esOmision && (
                  <TabPanel value={valueTab} index={1}>
                    <DetalleCompensacion />
                  </TabPanel>
                )}
              <TabPanel
                value={valueTab}
                index={permiso?.permiso?.compensable ? 2 : 1}
              >
                <ArchivosAdjuntos />
              </TabPanel>
            </Box>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Justificación
              </Typography>
              <FormInputText
                id={`justificacionAnulacion`}
                placeholder={
                  'Justificación para anulación de la solicitud de salida'
                }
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
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Documentos adjuntos
              </Typography>
              <FormInputFileVerificacion
                id="adjuntos"
                control={control}
                label=""
                name="adjuntos"
                tiposPermitidos={['pdf']}
                multiple={false}
                funcVerificacion={verificarFirmaDocumento}
                limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
                archivosFirmados={documentosFirmados}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Grid item justifyContent={'center'}>
            <Button
              variant={'text'}
              sx={{ boxShadow: 1 }}
              onClick={accionCancelar}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            display={'flex'}
            justifyContent={'flex-end'}
            gap={{ xs: 1 }}
          >
            <LoadingButton
              color="secondary"
              sx={{ boxShadow: 2 }}
              variant={'contained'}
              onClick={guardarSolicitudSalida}
              loading={loadingModal}
            >
              Guardar
            </LoadingButton>
            <LoadingButton
              color="primary"
              sx={{ boxShadow: 2 }}
              variant={'contained'}
              onClick={enviarSolicitudSalida}
              loading={loadingModal}
            >
              Enviar
            </LoadingButton>
          </Grid>
        </CustomDialogActions>
      </form>
    </>
  )
}
