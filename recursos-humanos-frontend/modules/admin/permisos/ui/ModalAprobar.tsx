import {
  Alert,
  AlertTitle,
  Box,
  Breakpoint,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Divider,
  Grid,
  Stack,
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
  AsignacionPuesto,
  DetallesPermiso,
  DocumentoType,
  EstadosAsignacionPuesto,
  PermisoCRUDType,
} from '../types/permisosCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { ReactNode, SyntheticEvent, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../../common/hooks'
import { Constantes, EstadoPermisos } from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useAuth } from '../../../../context/auth'
import {
  AlertDialog,
  CustomDialog,
  Icono,
} from '../../../../common/components/ui'
import { InterpreteMensajes, titleUperCase } from '../../../../common/utils'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputText } from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { AsignacionDePuestoEventualCRUDType } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { AlertaHorarioDeUnUsuario } from './AlertHorariosUsuario'
import { RadioPeriodoOmisionLectura } from './RadioPeriodoOmisionLectura'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ListAltIcon from '@mui/icons-material/ListAlt'

export interface DetallePermisoType {
  isOpen: boolean
  title: string
  maxWidth?: Breakpoint | undefined
  permiso: PermisoCRUDType
  fullScreen?: boolean
  scroll?: 'body' | 'paper'
  accionCorrecta: () => void
  accionCancelar: () => void
}
interface TabPanelProps {
  children?: ReactNode
  dir?: string
  index: number
  value: number
}

export const ModalAprobarPermiso = ({
  isOpen,
  title,
  permiso,
  maxWidth,
  fullScreen = false,
  scroll = 'body',
  accionCorrecta,
  accionCancelar,
}: DetallePermisoType) => {
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [detallePermiso, setDetallePermiso] = useState<DetallesPermiso>()
  const [value, setValue] = useState<number>(0)
  const [nombreArchivo, setNombreArchivo] = useState<string>('')
  const [verAlertConfirmacion, setVerAlertConfirmacion] = useState(false)
  const [verAlertComentarioObservacion, setVerAlertComentarioObservacion] =
    useState(false)
  const [aprobarOmison, setAprobarOmison] = useState(false)
  const [verMarcado, setVerMarcado] = useState<boolean>(isOpen)
  const [adjuntosUrl] = useState<string[]>([])
  const [adjuntoUrl, setAdjuntoUrl] = useState<string | null>(null)
  const verPuestoActivo = (puestoItem?: AsignacionPuesto[]) => {
    if (!puestoItem) {
      return undefined
    }
    if (puestoItem.length === 0) {
      return undefined
    }
    const puestoActivo = puestoItem.find(
      (puesto) => puesto.estado === EstadosAsignacionPuesto.ACTIVO
    )
    return puestoActivo
  }
  const verPuestoEventualActivo = (
    puestoEventual?: AsignacionDePuestoEventualCRUDType[]
  ) => {
    if (!puestoEventual) {
      return undefined
    }
    if (puestoEventual.length === 0) {
      return undefined
    }
    const puestoEventualActivo = puestoEventual.find(
      (puestoEventual) =>
        puestoEventual.estado === EstadosAsignacionPuesto.ACTIVO
    )
    return puestoEventualActivo
  }
  const pustoIntem = verPuestoActivo(
    permiso?.usuarioSolicitudSalida[0].usuario.asignacionPuesto
  )

  const puestoEventual = verPuestoEventualActivo(
    permiso?.usuarioSolicitudSalida[0].usuario.asignacionPuestoEventual
  )
  const { control, getValues, handleSubmit } = useForm<{
    observacionDescripcion: string | undefined
  }>({
    defaultValues: {
      observacionDescripcion: undefined,
    },
  })
  //

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue)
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

  const obtenerURLDocumento = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const nombre = documento.nombre.split('.')
      const type = nombre[nombre.length - 1]
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: `image/${type}` })
      )
      return url
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentosUrl = async () => {
    if (permiso && permiso.documentos) {
      for await (const documento of permiso.documentos) {
        const adjunto = await obtenerURLDocumento(documento)
        if (adjunto) adjuntosUrl.push(adjunto)
      }
    }
    setAdjuntoUrl(adjuntosUrl[0])
    return adjuntosUrl
  }

  const ContenidoCardFilePreview = ({
    nombre,
    icono,
  }: {
    nombre: string
    icono: string
  }) => (
    <Card
      variant={'outlined'}
      sx={{
        borderRadius: 3,
        p: 1,
      }}
    >
      <Stack
        direction="row"
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Stack direction={'row'} spacing={1} alignItems={'center'}>
          <Icono fontSize="medium">{icono}</Icono>
          <Stack direction={'column'} sx={{ display: 'grid' }}>
            <Typography
              sx={{
                width: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              variant="caption"
            >
              {nombre}
            </Typography>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  )

  const ArchivosAdjuntos = () => {
    return (
      <>
        <Grid container spacing={1} direction={'row'}>
          {permiso?.documentos.map((documento, index) => (
            <Grid key={index} item xs={3}>
              <CardActionArea
                key={`${documento.nombre} ${index}`}
                sx={{ my: 1 }}
                onClick={async () => {
                  const url = await obtenerURLDocumento(documento)
                  if (url) setAdjuntoUrl(url)
                }}
              >
                {ContenidoCardFilePreview({
                  nombre: documento.nombrePublico,
                  icono: 'perm_media',
                })}
              </CardActionArea>
            </Grid>
          ))}
          {adjuntoUrl && (
            <Grid
              item
              container
              direction="row"
              justifyContent="center"
              alignItems="center"
              xs={12}
            >
              <iframe
                style={{ border: 'none' }}
                title={'adjunto'}
                src={adjuntoUrl}
                width="100%"
                height="450px"
              />
            </Grid>
          )}
        </Grid>
      </>
    )
  }
  const estadoAprobado = permiso.estado === EstadoPermisos.APROBADO

  const DetallePermiso = () => {
    return (
      <>
        {!permiso.permiso.esOmision && (
          <Table sx={{ width: '100%' }}>
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Hora inicio</TableCell>
                <TableCell>Hora fin</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!estadoAprobado && (
                <TableRow>
                  <TableCell>
                    {`${
                      LibreriaFechas.formatearDDMMYYYY(permiso?.fechaInicio) ??
                      '-'
                    } - ${
                      LibreriaFechas.formatearDDMMYYYY(permiso?.fechaFin) ?? '-'
                    }`}
                  </TableCell>
                  <TableCell>
                    {permiso?.horaInicio?.toString() ?? '-'}
                  </TableCell>
                  <TableCell>{permiso?.horaFin?.toString() ?? '-'}</TableCell>
                </TableRow>
              )}
              {estadoAprobado &&
                detallePermiso?.detallesSolicitudSalida?.map((f, index) => {
                  return (
                    <TableRow key={index}>
                      <TableCell>
                        {`${LibreriaFechas.formatearDDMMYYYY(
                          f.fechaSolicitudSalida
                        )}`}
                      </TableCell>
                      <TableCell>{f.horaInicio}</TableCell>
                      <TableCell>{f.horaFin}</TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        )}

        {permiso.permiso.esOmision && (
          <Grid item xs={12} container spacing={1}>
            <Grid item xs={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Descripción
              </Typography>
              <Typography variant={'subtitle2'}>
                {permiso?.descripcion ?? '-'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <RadioPeriodoOmisionLectura
                periodoOmision={permiso?.periodoOmision}
                label="Periodo de Omisión"
              />
            </Grid>
            <Grid item xs={12} container>
              <Grid item xs={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Fecha Omisión
                </Typography>
                <Typography variant={'subtitle2'}>
                  {`${
                    permiso?.fechaInicio
                      ? LibreriaFechas.formatearDDMMYYYY(permiso.fechaInicio)
                      : '-'
                  }`}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Hora Aproximada
                </Typography>
                <Box display={'flex'}>
                  <Typography
                    variant={'subtitle2'}
                    color={'text.secondary'}
                    sx={{ pr: 2 }}
                  >
                    De:
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    {permiso?.horaInicio?.toString() ?? '-'}
                  </Typography>
                  <Typography
                    variant={'subtitle2'}
                    color={'text.secondary'}
                    sx={{ pl: 2, pr: 2 }}
                  >
                    Hasta
                  </Typography>
                  <Typography variant={'subtitle2'}>
                    {permiso?.horaFin?.toString() ?? '-'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            {permiso?.motivo && (
              <Grid item xs={12}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Motivo
                </Typography>
                <Typography variant={'subtitle2'}>{permiso.motivo}</Typography>
              </Grid>
            )}
            <Grid item xs={12}>
              <Divider />
              <Typography variant="subtitle2" color={'GrayText'} sx={{ mt: 1 }}>
                Revisión
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Hora de marcación
              </Typography>
              <Typography variant={'subtitle2'}>
                {permiso?.horaMarcadoOmision?.toString().trim() === ''
                  ? 'PENDIENTE'
                  : permiso?.horaMarcadoOmision?.toString()}
              </Typography>
            </Grid>
            {permiso?.observacion && (
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'GrayText'}>
                  Observación
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso.observacion}
                </Typography>
              </Grid>
            )}
          </Grid>
        )}
      </>
    )
  }

  const obtenerDetallePermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle/${permiso.id}`,
      })
      setDetallePermiso(respuesta.datos)
      if (respuesta.datos.documentos.length > 0) {
        setNombreArchivo(respuesta.datos.documentos[0].nombre)
      }
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  useEffect(() => {
    if (nombreArchivo) {
      obtenerDocumentosUrl()
        .catch(() => {})
        .finally(() => {})
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreArchivo])

  useEffect(() => {
    obtenerDetallePermiso()
      .catch(() => {})
      .finally(() => {})
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const { Alerta } = useAlerts()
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
      setVerAlertConfirmacion(false)
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setVerAlertConfirmacion(false)
      setVerMarcado(true)
    }
  }
  const observarSolicitudSalida = async () => {
    if (!permiso.id) {
      return
    }
    const observacionDescripcion = getValues('observacionDescripcion')
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/observar/${permiso?.id}`,
        tipo: 'PATCH',
        body: {
          observacion: observacionDescripcion
            ? observacionDescripcion
            : 'Sin Observación',
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      setVerAlertConfirmacion(false)
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setVerAlertConfirmacion(false)
      setVerMarcado(true)
    }
  }
  const aprobOmison = () => {
    setVerMarcado(false)
    setVerAlertConfirmacion(true)
    setAprobarOmison(true)
  }
  const observarOmison = () => {
    setVerMarcado(false)
    setVerAlertConfirmacion(true)
    setAprobarOmison(false)
  }
  const verAlerComentarioObservacion = () => {
    setVerAlertConfirmacion(false)
    setVerAlertComentarioObservacion(true)
  }
  const CerrarAlerts = () => {
    setVerAlertConfirmacion(false)
    setVerAlertComentarioObservacion(false)
    setVerMarcado(true)
  }
  const AlertaConfirmacion = () => {
    return (
      <AlertDialog
        isOpen={verAlertConfirmacion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          aprobarOmison
            ? 'Está seguro de consolidar la solicitud de salida como Cumple?'
            : 'Está seguro de consolidar la solicitud como No Cumple?'
        }`}
      >
        <Grid item container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => {
              setVerAlertConfirmacion(false)
              setVerMarcado(true)
            }}
          >
            NO
          </Button>
          <>
            {aprobarOmison ? (
              <Button
                variant={'contained'}
                type={'button'}
                onClick={aprobarSolicitudSalida}
              >
                Sí, Cumple
              </Button>
            ) : (
              <Button
                variant={'contained'}
                type={'button'}
                onClick={verAlerComentarioObservacion}
              >
                Sí, No Cumple
              </Button>
            )}
          </>
        </Grid>
      </AlertDialog>
    )
  }
  return (
    <Grid item xs={12} container>
      <AlertDialog
        isOpen={verAlertComentarioObservacion}
        titulo={'Guardar Observacion No Cumple'}
        texto={`Ingrese La observación de la Solicitud`}
        contenido={
          <Grid item xs={12}>
            <FormInputText
              id="observacionDescripcion"
              name="observacionDescripcion"
              control={control}
              label="Observacion"
              multiline
              rows={3}
              rules={{
                required: 'este campo es requerido',
                validate: (value) => {
                  if (value.length < 10) {
                    return 'La observación debe ser mayor a 20 caracteres'
                  }
                },
              }}
            />
          </Grid>
        }
      >
        <Grid item container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={CerrarAlerts}>
            Cancelar
          </Button>
          <>
            {!aprobarOmison && (
              <Button
                variant={'contained'}
                type={'button'}
                onClick={handleSubmit(observarSolicitudSalida)}
              >
                Guardar
              </Button>
            )}
          </>
        </Grid>
      </AlertDialog>
      <AlertaConfirmacion />
      <CustomDialog
        isOpen={verMarcado}
        handleClose={accionCancelar}
        maxWidth={maxWidth}
        title={title}
        scroll={scroll}
        fullScreen={fullScreen}
      >
        <DialogContent>
          <Grid
            container
            direction={'column'}
            justifyContent={'space-evenly'}
            alignItems={'baseline'}
          >
            <Grid container spacing={2} direction="row">
              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Solicitante
                </Typography>
                <Typography variant={'subtitle2'}>
                  {LibreriaCadena.concatenarElementos(
                    [
                      permiso?.usuarioSolicitudSalida[0].usuario.persona
                        .nombres,
                      permiso?.usuarioSolicitudSalida[0].usuario.persona
                        .primerApellido,
                      permiso?.usuarioSolicitudSalida[0].usuario.persona
                        .segundoApellido,
                    ],
                    true
                  )}
                </Typography>
              </Grid>
              {pustoIntem ? (
                <>
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Puesto
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {titleUperCase(`${pustoIntem.puesto.nombre}`)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Unidad Organizacional
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {titleUperCase(
                        `${pustoIntem.puesto.unidadOrganizacional.nombre}`
                      )}
                    </Typography>
                  </Grid>
                </>
              ) : puestoEventual ? (
                <>
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Puesto
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {titleUperCase(`${puestoEventual.puestoEventual.nombre}`)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Unidad Organizacional
                    </Typography>
                    <Typography variant={'subtitle2'}>
                      {titleUperCase(
                        `${puestoEventual.puestoEventual.unidadOrganizacional.nombre}`
                      )}
                    </Typography>
                  </Grid>
                </>
              ) : (
                <Alert severity="warning">
                  <AlertTitle>Puesto no asignado.</AlertTitle>
                  No tiene un puesto activo. Contáctese con Recursos Humanos.
                </Alert>
              )}

              <Grid item xs={12} sm={12} md={6}>
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Fecha de solicitud
                </Typography>
                <Typography variant={'subtitle2'}>
                  {permiso
                    ? LibreriaFechas.formatearDDMMYYYY(permiso.fechaCreacion)
                    : '-'}
                </Typography>
              </Grid>
            </Grid>

            {permiso?.usuarioSolicitudSalida[0].usuario.id &&
              permiso.estado != EstadoPermisos.CUMPLE && (
                <Grid item xs={12} sx={{ mt: 1 }}>
                  <AlertaHorarioDeUnUsuario
                    idUsuario={permiso?.usuarioSolicitudSalida[0].usuario.id}
                    mensaje="El horario del solicitante es "
                  />
                </Grid>
              )}
            <Box sx={{ width: '100%' }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={value} onChange={handleChange} variant="fullWidth">
                  <Tab
                    label={'Detalle de omisión'}
                    icon={<ListAltIcon />}
                    iconPosition="start"
                    sx={{
                      backgroundColor: 'background.paper',
                      transition: 'background-color 0.5s ease',
                      ':hover': { backgroundColor: 'divider' },
                    }}
                  />
                  {permiso?.documentos && permiso.documentos.length > 0 && (
                    <Tab
                      label={'Archivos adjuntos'}
                      icon={<AttachFileIcon />}
                      iconPosition="start"
                      sx={{
                        backgroundColor: 'background.paper',
                        transition: 'background-color 0.5s ease',
                        ':hover': { backgroundColor: 'divider' },
                      }}
                    />
                  )}
                </Tabs>
              </Box>
              <TabPanel value={value} index={0}>
                <Grid>
                  <DetallePermiso />
                </Grid>
              </TabPanel>
              <TabPanel
                value={value}
                index={permiso?.permiso?.compensable ? 2 : 1}
              >
                <ArchivosAdjuntos />
              </TabPanel>
            </Box>
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Grid item justifyContent={'center'}>
            {
              <Button
                variant={'outlined'}
                disabled={false}
                onClick={accionCancelar}
              >
                Cerrar
              </Button>
            }
          </Grid>
          <Grid
            item
            display={'flex'}
            justifyContent={'flex-end'}
            gap={{ xs: 1 }}
          >
            {permiso.estado === EstadoPermisos.APROBADO && (
              <>
                <Button
                  variant={'contained'}
                  color="secondary"
                  onClick={observarOmison}
                >
                  No Cumple
                </Button>
                <Button variant={'contained'} onClick={aprobOmison}>
                  Cumple
                </Button>
              </>
            )}
          </Grid>
        </CustomDialogActions>
      </CustomDialog>
    </Grid>
  )
}
