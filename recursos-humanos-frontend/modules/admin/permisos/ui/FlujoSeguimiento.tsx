import * as React from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  DialogContent,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  DetallesFlujoParticipantes,
  EstadoDocumentoBandeja,
} from '../types/permisosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import {
  Constantes,
  EstadoPermisos,
  PARTICIPANTES,
  TipoPersonal,
} from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { useSession } from '../../../../common/hooks'
import { useEffect, useState } from 'react'
import Timeline from '@mui/lab/Timeline'
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import DoneAllOutlinedIcon from '@mui/icons-material/DoneAllOutlined'
import SendIcon from '@mui/icons-material/Send'
import VisibilityIcon from '@mui/icons-material/Visibility'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import NearMeIcon from '@mui/icons-material/NearMe'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import CloseIcon from '@mui/icons-material/Close'
import { nombreCompleto } from '@/common/utils'
export interface DetalleflujoSeguimientoType {
  idSolicitud: string | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
  esDirectorAi?: boolean
}
function ModalFlujoSeguimiento({
  idSolicitud,
  accionCancelar,
  esDirectorAi,
}: DetalleflujoSeguimientoType) {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const getIcons = (flujo: DetallesFlujoParticipantes) => {
    if (flujo.tipoParticipacion === PARTICIPANTES.DE) return <SendIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.APROBADO)
      return <DoneAllOutlinedIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.REGISTRADO)
      return <VisibilityIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.CUMPLE)
      return <DoneAllOutlinedIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.NO_CUMPLE)
      return <CloseIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.ENVIADO_RRHH)
      return <NearMeIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.RECHAZADO)
      return <CloseIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.ACEPTADO)
      return <NearMeIcon />
    else {
      return <WarningAmberOutlinedIcon />
    }
  }
  const getColor = (flujo: DetallesFlujoParticipantes) => {
    if (flujo.tipoParticipacion === PARTICIPANTES.DE) {
      return 'dodgerblue'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.CUMPLE) {
      return 'green'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.APROBADO) {
      return 'green'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.REGISTRADO) {
      return ' #d5dbdb '
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.NO_CUMPLE) {
      return '#ee7e85'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.RECHAZADO) {
      return '#ee7e85'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.ENVIADO_RRHH) {
      return 'dodgerblue'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.ACEPTADO) {
      return '#4caf50'
    } else {
      return 'orange'
    }
  }
  const { sesionPeticion } = useSession()
  const [detalleFlujo, setFlujoSeguimientoSolicutud] = useState<
    DetallesFlujoParticipantes[]
  >([])
  const obtenerFlujoParticipantes = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/flujo/${idSolicitud}`,
      })
      setFlujoSeguimientoSolicutud(respuesta)
    } catch (error) {
      imprimir(`Error al obtener flujo de participantes`, error)
    }
  }
  useEffect(() => {
    obtenerFlujoParticipantes()
      .catch(() => {})
      .finally(() => {})
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      {detalleFlujo?.length === 0 ? (
        <Box component="section" sx={{ marginX: 3 }}>
          La solicitud de salida no ha sido enviada para su aprobación.
        </Box>
      ) : (
        <DialogContent>
          <Timeline
            position={xs ? 'right' : 'alternate'}
            sx={
              xs
                ? {
                    [`& .${timelineItemClasses.root}:before`]: {
                      flex: 0,
                      padding: 0,
                    },
                  }
                : {}
            }
          >
            {detalleFlujo?.length % 2 === 1 ? (
              <TimelineItem key={-1} sx={{ minHeight: 0 }}></TimelineItem>
            ) : null}
            {detalleFlujo?.map((flujo, index) => (
              <TimelineItem key={`flujo-${index}-${flujo.id}`}>
                <TimelineSeparator>
                  <TimelineConnector />
                  <TimelineDot
                    sx={{
                      border: 4,
                      p: 2,
                      background: getColor(flujo),
                    }}
                  >
                    {getIcons(flujo)}
                  </TimelineDot>
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent sx={{ py: '12px', px: 2 }}>
                  <Typography variant={'subtitle1'} component="span">
                    <Card
                      sx={{
                        display: 'grid',
                        textAlign: 'left',
                        border: 1,
                        borderColor: 'lightgrey',
                        borderRadius: 1.5,
                      }}
                    >
                      <CardContent>
                        <Typography
                          variant="subtitle2"
                          fontWeight={600}
                          key={'usuario'}
                        >
                          {([
                            PARTICIPANTES.RRHH,
                            PARTICIPANTES.REVISOR,
                          ].includes(flujo.tipoParticipacion) ||
                            esDirectorAi) &&
                          flujo.estadoBandeja ===
                            EstadoDocumentoBandeja.PENDIENTE
                            ? `FUNCIONARIO ${
                                flujo.tipoParticipacion ===
                                  PARTICIPANTES.RRHH || esDirectorAi
                                  ? 'RRHH'
                                  : 'REVISOR'
                              }`
                            : nombreCompleto({
                                nombres:
                                  flujo.usuarioRol.usuario.persona.nombres,
                                primerApellido:
                                  flujo.usuarioRol.usuario.persona
                                    .primerApellido,
                                segundoApellido:
                                  flujo.usuarioRol.usuario.persona
                                    .segundoApellido,
                              })}
                        </Typography>

                        {([PARTICIPANTES.RRHH, PARTICIPANTES.REVISOR].includes(
                          flujo.tipoParticipacion
                        ) ||
                          esDirectorAi) && (
                          <Typography
                            key={'participante'}
                            variant="subtitle2"
                            sx={{ color: 'gray' }}
                          >
                            {`${
                              flujo.tipoParticipacion === PARTICIPANTES.RRHH ||
                              esDirectorAi
                                ? TipoPersonal.RRHH
                                : flujo.tipoParticipacion
                            }`}
                          </Typography>
                        )}
                        {!esDirectorAi &&
                        flujo.estadoBandeja !==
                          EstadoDocumentoBandeja.PENDIENTE ? (
                          <Typography
                            key={'puesto'}
                            variant="subtitle2"
                            sx={{ color: 'gray' }}
                          >
                            {flujo.asignacionPuesto
                              ? flujo.asignacionPuesto.puesto.nombre
                              : flujo.asignacionPuestoEventual &&
                                flujo.asignacionPuestoEventual.puestoEventual
                                  .nombre}
                          </Typography>
                        ) : (
                          <></>
                        )}
                        <Typography variant="subtitle2" key={'fecha'}>
                          {flujo.eventoFlujo[0].estado ===
                          EstadoPermisos.REGISTRADO ? (
                            'SIN RESPUESTA DESDE'
                          ) : (
                            <span
                              style={{
                                color: getColor(flujo),
                              }}
                            >
                              {flujo.tipoParticipacion === PARTICIPANTES.DE
                                ? EstadoPermisos.ENVIADO
                                : LibreriaCadena.reemplazarGuionBajoPorEspacio(
                                    flujo.eventoFlujo[0].estado
                                  )}
                            </span>
                          )}
                          <span>
                            {' EL ' +
                              LibreriaFechas.formatearDDMMYYYYHHmm(
                                flujo.fechaModificacion
                              )}
                          </span>
                        </Typography>
                        {flujo.eventoFlujo[0].observacion && (
                          <Typography
                            variant="subtitle2"
                            key={'observacion'}
                            sx={{ maxWidth: 300 }}
                          >
                            DESCRIPCIÓN: {flujo.eventoFlujo[0].observacion}
                          </Typography>
                        )}
                        {flujo.eventoFlujo[0].estado !==
                          EstadoPermisos.REGISTRADO && (
                          <Typography variant="subtitle2" key={'permiso'}>
                            {flujo.solicitudSalida.permiso.nombre}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Typography>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        </DialogContent>
      )}
      <CustomDialogActions>
        <Button
          variant="text"
          sx={{ boxShadow: 2 }}
          disabled={false}
          onClick={accionCancelar}
        >
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}

export default ModalFlujoSeguimiento
