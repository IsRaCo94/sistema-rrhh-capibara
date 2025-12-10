import {
  Box,
  Button,
  Card,
  CardActionArea,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { DetallesPermiso, PermisoCRUDType } from '../types/permisosCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  SyntheticEvent,
  useEffect,
  useState,
} from 'react'
import { useAlerts, useSession } from '../../../../common/hooks'
import {
  Constantes,
  EstadoPermisos,
  Roles,
  TipoAccionSolicitudSalida,
} from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useAuth } from '../../../../context/auth'
import {
  AlertDialog,
  CustomDialog,
  Icono,
} from '../../../../common/components/ui'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { InterpreteMensajes } from '../../../../common/utils'
import { useForm } from 'react-hook-form'
import CloseIcon from '@mui/icons-material/Close'
import { TransitionZoom } from '../../../../common/components/ui/Animations'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { VerSiFechaInicioYFinSonIguales } from './FechasIguales'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import EventNoteIcon from '@mui/icons-material/EventNote'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ListAltIcon from '@mui/icons-material/ListAlt'
import {
  obtenerNombreTurnoHorario,
  verificarCamposParaMostrar,
} from '../utils/utilidades'

export interface DetallePermisoType {
  isOpen: boolean
  title: string
  permiso: PermisoCRUDType
  accionCorrecta: () => Promise<void>
  accionCancelar: () => void
  permisosData: PermisoCRUDType[]
  next: Dispatch<SetStateAction<number | null>>
  indice: number
}
interface TabPanelProps {
  children?: ReactNode
  dir?: string
  index: number
  value: number
}

export const ModalAprobarSolicitud = ({
  isOpen,
  title,
  permiso,
  accionCorrecta,
  accionCancelar,
  permisosData,
  next,
  indice,
}: DetallePermisoType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const { sesionPeticion } = useSession()
  const [detallePermiso, setDetallePermiso] = useState<DetallesPermiso>()
  const [value, setValue] = useState<number>(0)
  const [archivoEdicion, setArchivoEdicion] = useState<string>()
  const [nombreArchivo, setNombreArchivo] = useState<string>('')
  const [tieneLaAccion, setTieneLaAccion] = useState<boolean>(false)
  const [mensajeBoton, setMensajeBoton] = useState<string>('Aprobar')
  const [mensaje, setMensaje] = useState<string>('aprobar')
  const tiposSolicitudes = [
    TipoAccionSolicitudSalida.MODIFICACION,
    TipoAccionSolicitudSalida.ANULACION,
  ]
  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }
  const { Alerta } = useAlerts()
  const tipoAccion = permiso
    ? permiso.tipoAccion === TipoAccionSolicitudSalida.ANULACION
      ? 'anulación'
      : permiso.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION
      ? 'modificación'
      : ''
    : ''

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm()

  const [detalle, setDetalle] = useState(isOpen)
  useEffect(() => {
    if (!permisosData[indice]) {
      if (permisosData.length > 0) {
        next(permisosData.length - 1)
      } else {
        next(null)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisosData.length])

  const [observacion, setObservacion] = useState(false)

  const abrirObservacion = () => {
    setObservacion(true)
    setDetalle(false)
  }

  const cerrarObservacion = async () => {
    setObservacion(false)
    setDetalle(true)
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

  const estadoAprobado = permiso?.estado === EstadoPermisos.CUMPLE

  const DetallePermiso = () => {
    return (
      <Table sx={{ maxWidth: '100%', justifyContent: 'space-between' }}>
        <TableHead>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2" color={'text.secondary'}>
                Fecha
              </Typography>
            </TableCell>
            {!verificarCamposParaMostrar(permiso) ? (
              <>
                <TableCell>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Hora inicio
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Hora fin
                  </Typography>
                </TableCell>
              </>
            ) : (
              <TableCell>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Horario
                </Typography>
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {(!estadoAprobado ||
            (estadoAprobado &&
              permiso.tipoAccion === TipoAccionSolicitudSalida.ANULACION)) &&
            !permiso.horasDinamicas && (
              <TableRow>
                <TableCell>
                  <Grid item xs={12} sm={12} md={6}>
                    <VerSiFechaInicioYFinSonIguales
                      fechaFin={permiso.fechaFin}
                      fechaInicio={permiso.fechaInicio}
                    />
                  </Grid>
                </TableCell>
                {!verificarCamposParaMostrar(permiso) ? (
                  <>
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
                  </>
                ) : (
                  <TableCell>
                    <Typography variant="subtitle2">
                      {obtenerNombreTurnoHorario(permiso.turnoPeriodo)}
                    </Typography>
                  </TableCell>
                )}
              </TableRow>
            )}
          {(!estadoAprobado ||
            (estadoAprobado &&
              permiso.tipoAccion === TipoAccionSolicitudSalida.ANULACION)) &&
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
                          {obtenerNombreTurnoHorario(
                            horaDinamica?.turnoPeriodo
                          )}
                        </Typography>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </>
            )}
          {estadoAprobado &&
            permiso.tipoAccion !== TipoAccionSolicitudSalida.ANULACION &&
            detallePermiso?.detallesSolicitudSalida?.map(
              (detallePermiso, index) => {
                return (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {`${LibreriaFechas.formatearDDMMYYYY(
                          detallePermiso.fechaSolicitudSalida
                        )}`}
                      </Typography>
                    </TableCell>
                    {!verificarCamposParaMostrar(permiso) ? (
                      <>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {detallePermiso.horaInicio}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {detallePermiso.horaFin}
                          </Typography>
                        </TableCell>
                      </>
                    ) : (
                      <TableCell>
                        <Typography variant="subtitle2">
                          {obtenerNombreTurnoHorario(
                            detallePermiso.turnoPeriodo
                          )}
                        </Typography>
                      </TableCell>
                    )}
                  </TableRow>
                )
              }
            )}
        </TableBody>
      </Table>
    )
  }

  const DetalleCompensacion = () => {
    return (
      <Table sx={{ maxWidth: '100%' }}>
        <TableHead>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2" color={'text.secondary'}>
                Desde
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" color={'text.secondary'}>
                Hasta
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" color={'text.secondary'}>
                Horas a compensar
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" color={'text.secondary'}>
                Intervalo
              </Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {detallePermiso &&
            (detallePermiso.estado !== EstadoPermisos.CUMPLE ||
              (detallePermiso.estado == EstadoPermisos.CUMPLE &&
                detallePermiso.tipoAccion ===
                  TipoAccionSolicitudSalida.ANULACION)) &&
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
            permiso.tipoAccion !== TipoAccionSolicitudSalida.ANULACION &&
            detallePermiso.detallesCompensacion &&
            detallePermiso.detallesCompensacion.map((detalle, index) => (
              <TableRow key={`${index}-compensable`}>
                <TableCell>
                  <Typography variant="subtitle2">
                    {LibreriaFechas.formatearDDMMYYYY(
                      detalle.fechaCompensacion
                    )}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {LibreriaFechas.formatearDDMMYYYY(
                      detalle.fechaCompensacion
                    )}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {detalle.horasACompensar}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">
                    {`${detalle.horaInicio} - ${detalle.horaFin}`}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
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

  const observarSolicitudSalida = handleSubmit(async (data) => {
    try {
      const permisoId = permiso.id
      permiso.observacion = data.observacion
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/observar/${permisoId}/solicitud-salida`,
        tipo: 'patch',
        body: permiso,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      reset()
      cerrarObservacion()
      await accionCorrectaWrap()
    } catch (error) {
      imprimir(`Error al observar la solicitud de salida.`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  })

  const ObservarPermiso = () => {
    return (
      <>
        <Dialog
          open={observacion}
          onClose={cerrarObservacion}
          fullWidth
          maxWidth="sm"
          TransitionComponent={TransitionZoom}
        >
          <DialogTitle>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Observar solicitud de salida
              </Typography>
              <IconButton
                onClick={cerrarObservacion}
                style={{ float: 'right' }}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Grid style={{ display: 'grid', gap: '1' }}>
              <TextField
                id="observacion"
                label=""
                placeholder="Descripción de la observación."
                multiline
                rows={3}
                autoFocus
                style={{ outline: 'none' }}
                {...register('observacion', {
                  required: true,
                  pattern: /^(?!\s*$).+/,
                })}
              />
              {errors.observacion && (
                <Typography variant="caption" sx={{ color: 'red' }}>
                  La observación es requerida.
                </Typography>
              )}
            </Grid>
          </DialogContent>
          <CustomDialogActions>
            <Button variant={'outlined'} onClick={cerrarObservacion}>
              Cancelar
            </Button>
            <Button variant={'contained'} onClick={observarSolicitudSalida}>
              Observar
            </Button>
          </CustomDialogActions>
        </Dialog>
      </>
    )
  }

  const DetallePermisos = () => {
    return (
      <Grid container>
        <Grid container spacing={2}>
          {permiso?.idSolicitudReferencia && (
            <>
              <Grid item xs={12}>
                <Typography variant={'subtitle2'} fontWeight={600}>
                  Datos de la {tipoAccion}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Solicitud con CITE
                </Typography>
                <Typography variant="subtitle2">
                  {permiso?.solicitudReferencia[0]?.cite}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Justificación
                </Typography>
                <Typography variant="subtitle2">
                  {permiso?.justificacionAnulacion}
                </Typography>
              </Grid>
            </>
          )}
          <Grid item container spacing={1}>
            <Grid item xs={12} sm={6} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Funcionario
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaCadena.concatenarElementos(
                  [
                    permiso?.usuarioSolicitudSalida[0]?.usuario?.persona
                      ?.nombres,
                    permiso?.usuarioSolicitudSalida[0]?.usuario?.persona
                      ?.primerApellido,
                    permiso?.usuarioSolicitudSalida[0]?.usuario?.persona
                      ?.segundoApellido,
                  ],
                  true
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Número de documento
              </Typography>
              <Typography variant={'subtitle2'}>
                {
                  permiso?.usuarioSolicitudSalida[0]?.usuario?.persona
                    ?.nroDocumento
                }
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Puesto
              </Typography>
              <Typography variant={'subtitle2'}>
                {permiso?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto &&
                permiso?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto
                  .length > 0
                  ? permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuesto[0].puesto.nombre
                  : permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual &&
                    permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual.length > 0
                  ? permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual[0].puestoEventual.nombre
                  : '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Unidad organizacional
              </Typography>
              <Typography variant={'subtitle2'}>
                {permiso?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto &&
                permiso?.usuarioSolicitudSalida[0]?.usuario.asignacionPuesto
                  .length > 0
                  ? permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuesto[0].puesto.unidadOrganizacional.nombre
                  : permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual &&
                    permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual.length > 0
                  ? permiso?.usuarioSolicitudSalida[0]?.usuario
                      .asignacionPuestoEventual[0].puestoEventual
                      .unidadOrganizacional.nombre
                  : '-'}
              </Typography>
            </Grid>
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <Typography variant={'subtitle2'} fontWeight={600}>
              Solicitud de salida
            </Typography>
          </Grid>
          <Grid item container spacing={1}>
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
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Fecha de creación
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaFechas.formatearDDMMYYYY(permiso.fechaCreacion)}
              </Typography>
            </Grid>
            {permiso?.permiso?.compensable && (
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Compensable
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso?.permiso?.porcentajeCompensable}%
                </Typography>
              </Grid>
            )}
          </Grid>
        </Grid>
        <Box
          sx={{
            width: '100%',
            mt: 2,
          }}
        >
          <Tabs value={value} onChange={handleChange} variant="fullWidth">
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
            {permiso?.permiso?.compensable && !permiso?.permiso?.esOmision && (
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
          <TabPanel value={value} index={0}>
            <DetallePermiso />
          </TabPanel>
          {permiso?.permiso?.compensable && !permiso?.permiso?.esOmision && (
            <TabPanel value={value} index={1}>
              <DetalleCompensacion />
            </TabPanel>
          )}
          <TabPanel
            value={value}
            index={
              permiso?.permiso?.compensable && !permiso?.permiso?.esOmision
                ? 2
                : 1
            }
          >
            <ArchivosAdjuntos />
          </TabPanel>
        </Box>
      </Grid>
    )
  }

  const obtenerDetallePermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle/${permiso.id}`,
      })
      setDetallePermiso(respuesta.datos)
      setNombreArchivo(respuesta.datos?.documentos[0]?.nombre)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const verSiElFlujoEstaEnElUsuario = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${permiso.id}/flujo/flujo-esta-en-usuario`,
      })
      setTieneLaAccion(respuesta)
    } catch (error) {
      imprimir(`Error al ver si el flujo esta en el usuario actual`, error)
    }
  }

  const [alertaAprobar, setAlertaAprobar] = useState<boolean>(false)

  const abrirAlerta = () => {
    setAlertaAprobar(true)
    setDetalle(false)
  }

  const cerrarAlerta = () => {
    setAlertaAprobar(false)
    setDetalle(true)
  }

  const aprobarSolicitudSalida = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/aprobar/${permiso?.id}`,
        tipo: 'POST',
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await accionCorrectaWrap()
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setAlertaAprobar(false)
    }
  }

  const [alertaRechazar, setAlertaRechazar] = useState<boolean>(false)

  const abrirAlertaRechazar = () => {
    setAlertaRechazar(true)
    setDetalle(false)
  }

  const cerrarAlertaRechazar = () => {
    setAlertaRechazar(false)
    setDetalle(true)
  }

  const rechazarSolicitudSalida = async () => {
    try {
      const urlPeticion = `${Constantes.baseUrl}/permisos/rechazar/${permiso?.id}`
      const respuesta = await sesionPeticion({
        url: urlPeticion,
        tipo: 'PATCH',
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await accionCorrectaWrap()
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setAlertaRechazar(false)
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
  const siguientePermiso = () => {
    if (indice < permisosData.length - 1) {
      next(indice + 1)
    }
  }

  const anteriorPermiso = () => {
    if (indice > 0) {
      next(indice - 1)
    }
  }

  const accionCancelarWrap = () => {
    accionCancelar()
    next(null)
  }

  const accionCorrectaWrap = async () => {
    await accionCorrecta()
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
    if (permiso) {
      if (
        rolUsuario?.idRol === Roles.INMEDIATO_SUPERIOR &&
        !tiposSolicitudes.includes(
          permiso.tipoAccion as TipoAccionSolicitudSalida
        )
      ) {
        setMensajeBoton('Aceptar')
        setMensaje('aceptar')
      }
      obtenerDetallePermiso()
        .catch(() => {})
        .finally(() => {})
      verSiElFlujoEstaEnElUsuario()
        .catch(() => {})
        .finally(() => {})
      setValue(0)
      setDetalle(true)
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, permiso])

  return (
    <>
      <ObservarPermiso />
      <AlertDialog
        isOpen={alertaAprobar}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${mensaje} la solicitud de salida?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant="outlined" onClick={cerrarAlerta}>
            No
          </Button>
          <Button variant="contained" onClick={aprobarSolicitudSalida}>
            Sí, {mensaje}
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={alertaRechazar}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de rechazar la solicitud de salida?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant="outlined" onClick={cerrarAlertaRechazar}>
            No
          </Button>
          <Button
            variant="contained"
            color={'error'}
            onClick={rechazarSolicitudSalida}
          >
            Sí, rechazar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={detalle}
        title={title}
        handleClose={accionCancelarWrap}
        maxWidth="md"
      >
        {permiso && (
          <>
            <DialogContent>
              <Grid container item xs={12} direction="row">
                <Grid
                  xs={6}
                  md={6}
                  xl={6}
                  direction="row"
                  justifyContent="flex-end"
                  alignItems="start"
                >
                  <Typography variant="subtitle2" fontWeight={600}>
                    Solicitante
                  </Typography>
                </Grid>
                <Grid
                  item
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'end',
                  }}
                  xs={12}
                  md={6}
                  xl={6}
                  container
                  direction="row"
                >
                  <IconoBoton
                    accion={anteriorPermiso}
                    id="Anterior"
                    texto="Anterior"
                    descripcion="Anterior solicitud"
                    icono="chevron_left"
                    variante="icono"
                    disabled={indice === 0}
                  />
                  <Typography variant="subtitle2">
                    {`${indice + 1} de ${permisosData.length} `}
                  </Typography>
                  <IconoBoton
                    accion={siguientePermiso}
                    id="siguiente"
                    texto="siguente"
                    descripcion="Seguiente solicitud"
                    icono="chevron_right"
                    variante="icono"
                    disabled={indice === permisosData.length - 1}
                  />
                </Grid>
              </Grid>
              <DetallePermisos />
            </DialogContent>
            <CustomDialogActions>
              <Button
                variant="outlined"
                disabled={false}
                onClick={accionCancelarWrap}
              >
                Cerrar
              </Button>
              {/* {permiso?.estado} */}
              {tieneLaAccion && (
                <>
                  <Grid display={'flex'} gap={1}>
                    <Button
                      variant={'outlined'}
                      disabled={permiso?.estado === EstadoPermisos.CUMPLE}
                      onClick={abrirAlertaRechazar}
                    >
                      Rechazar
                    </Button>
                    <Button
                      color="secondary"
                      variant={'contained'}
                      disabled={permiso?.estado === EstadoPermisos.CUMPLE}
                      onClick={abrirObservacion}
                    >
                      Observar
                    </Button>
                    <Button
                      variant={'contained'}
                      disabled={permiso?.estado === EstadoPermisos.CUMPLE}
                      onClick={abrirAlerta}
                    >
                      {mensajeBoton}
                    </Button>
                  </Grid>
                </>
              )}
            </CustomDialogActions>
          </>
        )}
      </CustomDialog>
    </>
  )
}
