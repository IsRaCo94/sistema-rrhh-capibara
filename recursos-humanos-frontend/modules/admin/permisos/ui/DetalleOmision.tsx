import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Grid,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import {
  DetallesPermiso,
  DocumentoType,
  FlujoAprobacionOmisionesType,
  PermisoCRUDType,
} from '../types/permisosCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { SyntheticEvent, useEffect, useState } from 'react'
import { useSession } from '../../../../common/hooks'
import { Constantes } from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useAuth } from '../../../../context/auth'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { titleUperCase } from '../../../../common/utils'
import { Icono } from '@/common/components/ui'
import { TabPanel } from '@/modules/login/ui/TabPanel'
import { RadioPeriodoOmisionLectura } from './RadioPeriodoOmisionLectura'

export interface DetalleOmisionType {
  flujoAprobacion: FlujoAprobacionOmisionesType | undefined
  permiso: PermisoCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalDetalleOmision = ({
  flujoAprobacion,
  permiso,
  accionCancelar,
}: DetalleOmisionType) => {
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [detallePermiso, setDetallePermiso] = useState<DetallesPermiso>()

  const [adjuntosUrl] = useState<string[]>([])
  const [adjuntoUrl, setAdjuntoUrl] = useState<string | null>(null)

  const [value, setValue] = useState<number>(0)
  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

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
        <Grid item xs={12} sm={12} md={12}>
          <RadioPeriodoOmisionLectura
            periodoOmision={permiso.periodoOmision}
            label={'Periodo Omision'}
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
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Motivo
            </Typography>
            <Typography variant={'subtitle2'}>{permiso?.motivo}</Typography>
          </Grid>
        )}
        <Grid item xs={12}>
          <Typography variant={'subtitle2'} sx={{ mt: 1 }} fontWeight={600}>
            Datos registrados por el revisor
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
            <Typography variant={'subtitle2'}>{permiso.observacion}</Typography>
          </Grid>
        )}
      </Grid>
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

  const obtenerDetallePermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle/${permiso.id}`,
      })
      setDetallePermiso(respuesta.datos)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  useEffect(() => {
    obtenerDocumentosUrl()
    obtenerDetallePermiso()
      .catch(() => {})
      .finally(() => {})
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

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
          <Icono fontSize="large">{icono}</Icono>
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
          {permiso?.documentos.map((d, index) => (
            <Grid key={index} item xs={3}>
              <CardActionArea
                key={`${d.nombre} ${index}`}
                sx={{ my: 1 }}
                onClick={async () => {
                  const url = await obtenerURLDocumento(d)
                  if (url) setAdjuntoUrl(url)
                }}
              >
                {ContenidoCardFilePreview({
                  nombre: d.nombrePublico,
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

  return (
    <>
      <DialogContent>
        <Grid container spacing={2} direction="row">
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Permiso
            </Typography>
            <Typography variant={'subtitle2'}>
              {permiso?.permiso?.nombre}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Solicitante
            </Typography>
            <Typography variant={'subtitle2'}>
              {titleUperCase(
                flujoAprobacion?.de?.usuario?.persona?.nombres +
                  ' ' +
                  flujoAprobacion?.de?.usuario?.persona?.primerApellido +
                  ' ' +
                  flujoAprobacion?.de?.usuario?.persona?.segundoApellido
              )}
            </Typography>
          </Grid>
          {flujoAprobacion?.de?.puesto?.nombre ? (
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Puesto
              </Typography>
              <Typography variant={'subtitle2'}>
                {titleUperCase(flujoAprobacion?.de?.puesto?.nombre)}
              </Typography>
            </Grid>
          ) : (
            <Alert severity="warning">
              <AlertTitle>Puesto no asignado.</AlertTitle>
              No tiene un puesto asignado. Contáctese con Recursos Humanos.
            </Alert>
          )}

          <Grid item xs={12} sm={12} md={6}>
            <Typography variant={'subtitle2'} color={'GrayText'}>
              Fecha de solicitud
            </Typography>
            <Typography variant={'subtitle2'}>
              {LibreriaFechas.formatearDDMMYYYY(permiso.fechaCreacion)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <Tabs value={value} onChange={handleChange} variant="fullWidth">
              <Tab label={'Detalle omisión'} />
              {detallePermiso?.documentos &&
                detallePermiso.documentos.length > 0 && (
                  <Tab label={'Archivos adjuntos'} />
                )}
            </Tabs>
            <TabPanel value={value} index={0}>
              <DetalleOmision />
            </TabPanel>
            <TabPanel value={value} index={1}>
              <ArchivosAdjuntos />
            </TabPanel>
          </Grid>
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} disabled={false} onClick={accionCancelar}>
          CERRAR
        </Button>
      </CustomDialogActions>
    </>
  )
}
