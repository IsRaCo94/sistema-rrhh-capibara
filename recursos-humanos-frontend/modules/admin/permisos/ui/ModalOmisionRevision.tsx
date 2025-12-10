/* eslint-disable react-hooks/exhaustive-deps */
import { ReactNode, SyntheticEvent, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  delay,
  InterpreteMensajes,
  titleUperCase,
} from '../../../../common/utils'
import { Constantes, EstadoPermisos } from '../../../../config'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Divider,
  Grid,
  ListItemText,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import {
  FormInputRadio,
  FormInputText,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  PermisoCRUDType,
  DocumentoType,
  OmisionesUpdateType,
  AsignacionPuesto,
  EstadosAsignacionPuesto,
} from '../types/permisosCRUDTypes'
import { useAuth } from '../../../../context/auth'
import FormInputFile from '../../../../common/components/ui/form/FormInputFile'
import { RoleType } from '../../../login/types/loginTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import {
  AlertDialog,
  CustomDialog,
  Icono,
} from '../../../../common/components/ui'
import {
  AsignacionDePuestoEventualCRUDType,
  Horarios,
} from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { ParametroArchivoType } from '../../parametros/types/parametrosCRUDTypes'
import { RadioPeriodoOmisionLectura } from './RadioPeriodoOmisionLectura'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ListAltIcon from '@mui/icons-material/ListAlt'
export interface ModalPermisoType {
  isOpen: boolean
  title: string
  readonly?: boolean
  permiso?: PermisoCRUDType
  rolUsuario: RoleType | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

interface TabPanelProps {
  children?: ReactNode
  dir?: string
  index: number
  value: number
}

export interface PasosType {
  funcionSiguiente: () => void
}

export const ModalOmisionRevision = ({
  isOpen,
  title,
  readonly,
  permiso,
  accionCorrecta,
  accionCancelar,
}: ModalPermisoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [verAlertConfirmacion, setVerAlertConfirmacion] = useState(false)
  const [verOmision, setVerOmision] = useState(isOpen)
  useEffect(() => {
    setVerOmision(isOpen)
  }, [isOpen])
  const adjuntosPrueba: Array<any> = []
  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()
  const [archivoUrl, setArchivoUrl] = useState<string | null>(null)
  const [archivosUrl, setArchivosUrl] = useState<string[]>([])
  const estadosEdicion = [EstadoPermisos.ENVIADO]

  const [valueTab, setValueTab] = useState<number>(0)
  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValueTab(newValue)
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

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const nombre = documento.nombre.split('.')
      const type = nombre[nombre.length - 1]
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: `image/${type}`,
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentosPermisos = async () => {
    if (permiso && permiso.documentos) {
      for await (const documento of permiso.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        adjuntosPrueba.push(adjunto)
        const url = await obtenerURLDocumento(documento)
        if (url) archivosUrl.push(url)
      }
    }
    setArchivoUrl(archivosUrl[0])
    setValue('adjuntos', adjuntosPrueba)
    return adjuntosPrueba
  }

  const { handleSubmit, control, setValue, watch, reset, clearErrors } =
    useForm<OmisionesUpdateType>({
      defaultValues: {
        id: permiso?.id,
        idUsuario: permiso?.usuarioSolicitudSalida[0]?.idUsuario,
        observacion: permiso?.observacion ?? '',
        horaMarcadoOmision: permiso?.horaMarcadoOmision ?? '',
        adjuntos: adjuntosPrueba,
        cumple: permiso?.esJustificada ? true : false,
      },
    })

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

  const guardarActualizarPermiso = handleSubmit(
    async (data: OmisionesUpdateType) => {
      const formData = new FormData()
      data.id = permiso?.id
      if (data.id) {
        formData.append('id', data.id)
      }
      for (let i = 0; i < data.adjuntos.length; i++) {
        formData.append('adjuntos', data.adjuntos[i])
      }
      formData.append('horaMarcadoOmision', data.horaMarcadoOmision)
      formData.append('enviarRRHH', 'true')
      formData.append('cumple', data.cumple.toString())
      formData.append('observacion', data.observacion ?? 'No hay observaciones')
      await guardarActualizarOmisionesPeticion(formData)
    }
  )

  const guardarActualizarOmisionesPeticion = async (omisionForm: FormData) => {
    try {
      setLoadingModal(true)
      await delay(500)
      const permisoId = omisionForm.get('id')
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/omision-revisor/${permisoId}`,
        tipo: 'patch',
        body: omisionForm,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
      setVerAlertConfirmacion(false)
    } catch (e: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      e.mensaje =
        traducirMensajes[e.mensaje as keyof typeof traducirMensajes] ||
        e.mensaje
      imprimir(`Error al crear o actualizar permiso`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setVerAlertConfirmacion(false)
      setVerOmision(true)
    } finally {
      reset()
      setLoadingModal(false)
    }
  }

  const [horarioUsuario, setHorarioUsuario] = useState<null | Horarios>(null)
  const obtenerHorarioUsuarioPeticion = async (idUsuario: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/obtener-horarios/usuario/${idUsuario}`,
      })
      setHorarioUsuario(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener horario por usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  useEffect(() => {
    if (permiso && permiso?.usuarioSolicitudSalida[0].usuario.id) {
      obtenerHorarioUsuarioPeticion(
        permiso?.usuarioSolicitudSalida[0].usuario.id
      ).finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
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

  useEffect(() => {
    setArchivoUrl(null)
    if (estaAutenticado) {
      obtenerCantidadTamanioArchivo()
      obtenerDocumentosPermisos()
        .then(() => {})
        .catch(() => {})
        .finally(() => {})
    }
  }, [estaAutenticado])
  useEffect(() => {
    setArchivosUrl([])
    reset({
      id: permiso?.id,
      idUsuario: permiso?.usuarioSolicitudSalida[0]?.idUsuario,
      observacion: permiso?.observacion ?? '',
      horaMarcadoOmision: permiso?.horaMarcadoOmision ?? '',
      adjuntos: adjuntosPrueba,
      cumple: permiso?.estado === EstadoPermisos.APROBADO ? true : false,
    })
    obtenerDocumentosPermisos()
    setValueTab(0)
  }, [permiso])
  useEffect(() => {
    clearErrors('horaMarcadoOmision')
    clearErrors('observacion')
    setValue('horaMarcadoOmision', '')
    setValue('observacion', '')
  }, [watch('cumple')])

  const DetalleOmision = () => {
    return (
      <Grid item xs={12} container spacing={1}>
        <Grid item xs={12}>
          <Typography variant={'subtitle2'} color={'text.secondary'}>
            Descripción
          </Typography>
          <Typography variant={'subtitle2'}>
            {permiso?.descripcion ?? '-'}
          </Typography>
        </Grid>
        {permiso?.periodoOmision && (
          <Grid item xs={12}>
            <RadioPeriodoOmisionLectura
              periodoOmision={permiso?.periodoOmision}
              label="Periodo de Omisión"
            />
          </Grid>
        )}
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
      </Grid>
    )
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
  const verAlertFunc = (data: OmisionesUpdateType) => {
    if (data) {
      setVerAlertConfirmacion(true)
      setVerOmision(false)
    }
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
                  if (url) setArchivoUrl(url)
                }}
              >
                {ContenidoCardFilePreview({
                  nombre: documento.nombrePublico,
                  icono: 'perm_media',
                })}
              </CardActionArea>
            </Grid>
          ))}
          {archivoUrl && (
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
                src={archivoUrl}
                width="100%"
                height="450px"
              />
            </Grid>
          )}
        </Grid>
      </>
    )
  }

  const DatosRevisor = () => {
    return (
      <Grid container justifyContent={'center'}>
        <Grid container spacing={1} direction="row">
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              Solicitante
            </Typography>
            <Typography variant={'subtitle2'}>
              {titleUperCase(
                `${permiso?.usuarioSolicitudSalida[0].usuario.persona.nombres} 
                ${permiso?.usuarioSolicitudSalida[0].usuario.persona.primerApellido} 
                ${permiso?.usuarioSolicitudSalida[0].usuario.persona.segundoApellido}`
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
                <Typography variant={'subtitle2'} color={'GrayText'}>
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
            <Grid item xs={12} sm={12} md={12}>
              <Alert severity="warning">
                <AlertTitle>Puesto no asignado.</AlertTitle>
                No tiene un puesto activo. Contáctese con Recursos Humanos.
              </Alert>
            </Grid>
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
          <Grid item xs={12}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={Number(valueTab)}
                onChange={handleChange}
                variant="fullWidth"
              >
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
            <TabPanel value={valueTab} index={0}>
              <DetalleOmision />
            </TabPanel>
            <TabPanel value={valueTab} index={1}>
              <ArchivosAdjuntos />
            </TabPanel>
          </Grid>
          <Grid item xs={12}>
            <Divider />
          </Grid>
        </Grid>
      </Grid>
    )
  }
  const DatosLLenadosPorRevisor = () => {
    return (
      <Grid container direction="row">
        <Grid item xs={12}>
          <Typography variant={'subtitle2'} sx={{ mt: 1, mb: 1 }}>
            DATOS LLENADOS POR EL REVISOR
          </Typography>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          {readonly ? (
            <ListItemText
              primary={
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  La solicitud es justificada
                </Typography>
              }
              secondary={
                <Typography variant={'subtitle2'}>
                  {permiso?.esJustificada
                    ? 'SI es Justificada'
                    : 'NO es Justificada'}
                </Typography>
              }
            />
          ) : (
            <FormInputRadio
              id="cumple"
              name="cumple"
              row={true}
              control={control}
              label="Revisión"
              options={[
                { key: '1', value: true, label: 'Satisfactoria' },
                { key: '2', value: false, label: 'No Satisfactoria' },
              ]}
              disabled={readonly}
            />
          )}
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          {readonly ? (
            <ListItemText
              primary={
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Hora de Omisión
                </Typography>
              }
              secondary={
                <Typography variant={'subtitle2'}>
                  {permiso?.horaMarcadoOmision ?? ''}
                </Typography>
              }
            />
          ) : (
            <FormInputText
              id={'horaMarcacion'}
              placeholder={'HH:mm'}
              control={control}
              name="horaMarcadoOmision"
              label="Hora de Omisión"
              disabled={loadingModal || readonly}
              rules={{
                required:
                  watch('cumple').toString() === 'true'
                    ? 'Se requiere hora de marcación'
                    : undefined,
                onChange: (value) => {
                  setValue(
                    'horaMarcadoOmision',
                    mascaraHora(value.target.value.toString())
                  )
                },
                validate: (value) => {
                  if (
                    watch('cumple').toString() === 'true' ||
                    value !== undefined
                  ) {
                    return
                  }
                  if (!validarFormatoHora(value.toString())) {
                    return 'Llene en formato de horas validas (24 hrs).'
                  }
                },
              }}
            />
          )}
        </Grid>
        {permiso?.estado && estadosEdicion.includes(permiso?.estado) && (
          <Grid item xs={12} sx={{ mb: 1 }}>
            <FormInputFile
              id="adjuntos"
              name="adjuntos"
              control={control}
              label="Documentos adjuntos"
              multiple={true}
              tiposPermitidos={['jpeg', 'png']}
              limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
              tamano={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
              message={
                'Haga click aquí para pegar una imagen desde el portapapeles.'
              }
            />
          </Grid>
        )}
        {horarioUsuario && (
          <Grid item xs={12} sm={12} md={6}>
            <ListItemText
              primary={
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Asignación de {horarioUsuario.nombre.toLocaleLowerCase()}
                </Typography>
              }
            />
            {horarioUsuario.periodos.map((periodo, index) => (
              <Typography key={index} variant="subtitle2">
                {periodo.horaEntrada} - {periodo.horaSalida}
              </Typography>
            ))}
          </Grid>
        )}
        <Grid item xs={12} sm={12} md={6}>
          {readonly ? (
            <ListItemText
              primary={
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Observación
                </Typography>
              }
              secondary={
                <Typography variant={'subtitle2'} className="text_wrap">
                  {permiso?.observacion ?? ''}
                </Typography>
              }
            />
          ) : (
            <FormInputText
              id={'observacion'}
              control={control}
              name="observacion"
              label="Observación"
              disabled={loadingModal || readonly}
              rules={{
                required:
                  watch('cumple').toString() !== 'true'
                    ? 'Se requiere observación'
                    : undefined,
                validate: (value) => {
                  if (value && value.length < 20) {
                    return 'la observacion debe se mayor a 20'
                  }
                },
              }}
              multiline
              rows={3}
            />
          )}
        </Grid>
      </Grid>
    )
  }
  const AlertaConfirmacion = () => {
    return (
      <AlertDialog
        isOpen={verAlertConfirmacion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          watch('cumple').toString() === 'true'
            ? 'aprobar la solicitud de regularización de marcado? Se enviará a Recursos Humanos para su consolidación.'
            : 'observar la solictud de regularización de marcado?'
        }`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => {
              setVerAlertConfirmacion(false)
              setVerOmision(true)
            }}
          >
            No
          </Button>
          <Button
            variant={'contained'}
            disabled={loadingModal}
            type={'button'}
            onClick={guardarActualizarPermiso}
          >
            Sí, confirmar
          </Button>
        </Grid>
      </AlertDialog>
    )
  }
  const accionCancelarWrap = () => {
    setVerOmision(false)
    reset()
    accionCancelar()
  }
  return (
    <Grid>
      <CustomDialog
        isOpen={verOmision}
        handleClose={accionCancelarWrap}
        maxWidth="md"
        title={title}
      >
        <form>
          <DialogContent>
            <DatosRevisor />
            <DatosLLenadosPorRevisor />
          </DialogContent>
          <ProgresoLineal mostrar={loadingModal} />
          <CustomDialogActions>
            <Grid item justifyContent={'center'}>
              <Button
                variant="outlined"
                disabled={loadingModal}
                onClick={accionCancelarWrap}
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
              <>
                {permiso?.estado === EstadoPermisos.ENVIADO && (
                  <Button
                    variant={'contained'}
                    disabled={loadingModal}
                    type={'submit'}
                    onClick={handleSubmit(verAlertFunc)}
                  >
                    {watch('cumple').toString() === 'true'
                      ? 'Aprobar'
                      : 'Observar'}
                  </Button>
                )}
              </>
            </Grid>
          </CustomDialogActions>
        </form>
      </CustomDialog>
      <AlertaConfirmacion />
    </Grid>
  )
}
