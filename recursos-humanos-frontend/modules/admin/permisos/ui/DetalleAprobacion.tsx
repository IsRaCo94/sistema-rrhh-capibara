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
import { useSession } from '../../../../common/hooks'
import {
  Constantes,
  EstadoPermisos,
  TipoAccionSolicitudSalida,
} from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useAuth } from '../../../../context/auth'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { CustomDialog, Icono } from '../../../../common/components/ui'
import AprobarCumple from './ModalAprobarCumple'
import { VerSiFechaInicioYFinSonIguales } from './FechasIguales'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { FullScreenLoading } from '@/common/components/ui/FullScreenLoading'
import EventNoteIcon from '@mui/icons-material/EventNote'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ListAltIcon from '@mui/icons-material/ListAlt'
import {
  obtenerNombreTurnoHorario,
  verificarCamposParaMostrar,
} from '../utils/utilidades'
export interface DetallePermisoType {
  isOpen: boolean
  title?: string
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

export const ModalDetalleAprobacion = ({
  isOpen,
  title,
  permiso,
  accionCorrecta,
  accionCancelar,
  permisosData,
  next,
  indice,
}: DetallePermisoType) => {
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [detallePermiso, setDetallePermiso] = useState<DetallesPermiso>()
  const [value, setValue] = useState<number>(0)
  const [archivoEdicion, setArchivoEdicion] = useState<string>()
  const [nombreArchivo, setNombreArchivo] = useState<string>('')

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }
  const tipoAccion = permiso
    ? permiso.tipoAccion === TipoAccionSolicitudSalida.ANULACION
      ? 'anulación'
      : permiso.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION
      ? 'modificación'
      : ''
    : ''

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
      <>
        <Table sx={{ maxWidth: '100%', justifyContent: 'space-between' }}>
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              {!verificarCamposParaMostrar(permiso) ? (
                <>
                  <TableCell>Hora inicio</TableCell>
                  <TableCell>Hora fin</TableCell>
                </>
              ) : (
                <TableCell>Horario</TableCell>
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
                        {obtenerNombreTurnoHorario(permiso?.turnoPeriodo)}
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
      <Table sx={{ maxWidth: '100%' }}>
        <TableHead>
          <TableRow>
            <TableCell>
              <Typography
                variant="subtitle2"
                color={'text.secondary'}
                fontWeight={600}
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
            <TableCell>
              <Typography
                variant="subtitle2"
                color={'text.secondary'}
                fontWeight={600}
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
            <TableCell>
              <Typography
                variant="subtitle2"
                color={'text.secondary'}
                fontWeight={600}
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
                fontWeight={600}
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

  const obtenerDetallePermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle/${permiso.id}`,
      })
      setDetallePermiso(respuesta.datos)
      setNombreArchivo(respuesta?.datos?.documentos[0]?.nombre)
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

  useEffect(() => {
    if (nombreArchivo) {
      obtenerDocumentoPorNombre()
        .catch(() => {})
        .finally(() => {})
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreArchivo])

  useEffect(() => {
    obtenerDetallePermiso()
      .catch(() => {})
      .finally(() => {})
    setValue(0)
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, permiso])
  const [confirmacion, setConfirmacion] = useState(false)
  const [cumple, setCumple] = useState(false)
  const abrirCumple = () => {
    abrirConfirmacion()
    setCumple(true)
  }
  const abrirNoCumple = () => {
    abrirConfirmacion()
    setCumple(false)
  }
  const abrirConfirmacion = () => {
    setConfirmacion(true)
  }
  const cerrarConfirmacion = () => {
    setConfirmacion(false)
  }
  const DetalleAprobacionDialog = () => {
    return (
      <Grid container direction={'column'}>
        <Grid container spacing={2}>
          {permiso?.idSolicitudReferencia && (
            <>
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
                  Justificación de {tipoAccion}
                </Typography>
                <Typography variant="subtitle2">
                  {permiso.justificacionAnulacion}
                </Typography>
              </Grid>
            </>
          )}
          <Grid item container spacing={1}>
            <Grid item xs={12} sm={6} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Nombres y apellidos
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
          <Grid item xs={12}>
            <Typography variant={'subtitle2'} fontWeight={600}>
              Solicitud de salida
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
              {permiso?.justificacion?.nombre ?? '-'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              Fecha y Cite de aprobación
            </Typography>
            <Typography variant={'subtitle2'}>
              {permiso.fechaAprobacion
                ? LibreriaFechas.formatearDDMMYYYY(permiso.fechaAprobacion)
                : '-'}{' '}
              - {permiso.cite ? permiso.cite : '-'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Box display={'flex'}>
              {permiso.fechaInicio === permiso.fechaFin ? (
                <Box>
                  <Typography variant={'subtitle2'} color={'text.secondary'}>
                    Fecha
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    {LibreriaFechas.formatearDDMMYYYY(permiso.fechaInicio)}
                  </Typography>
                </Box>
              ) : (
                <>
                  <Box>
                    <Typography
                      variant={'subtitle2'}
                      mr={1}
                      color={'text.secondary'}
                    >
                      Fecha inicio
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {LibreriaFechas.formatearDDMMYYYY(permiso.fechaInicio)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Fecha fin
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {LibreriaFechas.formatearDDMMYYYY(permiso.fechaFin)}
                    </Typography>
                  </Box>
                </>
              )}
            </Box>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              Motivo
            </Typography>
            <Typography variant={'subtitle2'}>
              {permiso.motivo ?? '-'}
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
        <Box sx={{ mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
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
          </Box>
          <TabPanel value={value} index={0}>
            <Grid>
              <DetallePermiso />
            </Grid>
          </TabPanel>
          {permiso?.permiso?.compensable && !permiso?.permiso?.esOmision && (
            <TabPanel value={value} index={1}>
              <DetalleCompensacion />
            </TabPanel>
          )}
          <TabPanel value={value} index={permiso?.permiso?.compensable ? 2 : 1}>
            <ArchivosAdjuntos />
          </TabPanel>
        </Box>
      </Grid>
    )
  }
  //navegabilidad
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
  return (
    <>
      {confirmacion ? (
        <AprobarCumple
          isOpen={confirmacion}
          iscumple={cumple}
          permiso={permiso}
          cerrarConfirmacion={cerrarConfirmacion}
          accionCorrecta={accionCorrecta}
        />
      ) : (
        <CustomDialog
          isOpen={isOpen}
          handleClose={accionCancelar}
          title={title}
          maxWidth="md"
          scroll="paper"
        >
          {permiso ? (
            <>
              <DialogContent>
                <Grid
                  container
                  item
                  xs={12}
                  direction="row"
                  justifyContent="flex-end"
                  alignItems="center"
                >
                  <Grid xs={6} md={6} xl={6}>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Solicitante
                    </Typography>
                  </Grid>
                  <Grid
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'end',
                    }}
                    xs={6}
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
                <DetalleAprobacionDialog />
              </DialogContent>
              <CustomDialogActions>
                <Button
                  variant={'text'}
                  sx={{ boxShadow: 2 }}
                  onClick={accionCancelar}
                >
                  Cancelar
                </Button>
                {
                  <>
                    <Grid display={'flex'} gap={2}></Grid>
                    <Button
                      variant={'contained'}
                      color={'secondary'}
                      sx={{ marginRight: 1, boxShadow: 2 }}
                      onClick={abrirNoCumple}
                      disabled={permiso?.estado === EstadoPermisos.CUMPLE}
                    >
                      No cumple
                    </Button>
                    <Button
                      sx={{ boxShadow: 2 }}
                      variant={'contained'}
                      onClick={abrirCumple}
                      disabled={permiso?.estado === EstadoPermisos.CUMPLE}
                    >
                      Cumple
                    </Button>
                  </>
                }
              </CustomDialogActions>
            </>
          ) : (
            <Grid item xs={12}>
              <FullScreenLoading />
            </Grid>
          )}
        </CustomDialog>
      )}
    </>
  )
}
