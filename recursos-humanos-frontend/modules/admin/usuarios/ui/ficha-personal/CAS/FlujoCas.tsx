import { Box, Button, DialogContent, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import Timeline from '@mui/lab/Timeline'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import DoneAllOutlinedIcon from '@mui/icons-material/DoneAllOutlined'
import SendIcon from '@mui/icons-material/Send'
import VisibilityIcon from '@mui/icons-material/Visibility'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import {
  Constantes,
  EstadoPermisos,
  PARTICIPANTES,
  TipoPersonal,
} from '../../../../../../config'
import { useSession } from '../../../../../../common/hooks'
import { imprimir } from '../../../../../../common/utils/imprimir'
import CustomDialogActions from '../../../../../../common/components/ui/CustomDialogActions'
import { flujoCas } from '../../../types/ficha-personal/fichaPersonalType'
import { EstadoDocumentoBandeja } from '@/modules/admin/permisos/types/permisosCRUDTypes'
import { nombreCompleto } from '@/common/utils'
export interface DetalleflujoSeguimientoType {
  idCas?: string
  accionCorrecta: () => void
  accionCancelar: () => void
}
function ModalFlujoCas({ idCas, accionCancelar }: DetalleflujoSeguimientoType) {
  const getIcons = (flujo: flujoCas) => {
    if (flujo.tipoParticipacion === PARTICIPANTES.DE) return <SendIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.APROBADO)
      return <DoneAllOutlinedIcon />
    if (flujo.eventoFlujo[0].estado == EstadoPermisos.REGISTRADO)
      return <VisibilityIcon />
    else {
      return <WarningAmberOutlinedIcon />
    }
  }
  const getColor = (flujo: flujoCas) => {
    if (flujo.tipoParticipacion === PARTICIPANTES.DE) {
      return 'dodgerblue'
    }
    if (flujo.estadoBandeja === EstadoDocumentoBandeja.PENDIENTE) {
      return 'gray'
    }
    if (flujo.eventoFlujo[0].estado === EstadoPermisos.APROBADO) {
      return 'green'
    } else {
      return 'orange'
    }
  }
  const { sesionPeticion } = useSession()
  const [flujoCas, setFlujoCas] = useState<flujoCas[]>([])
  const obtenerFlujoParticipantes = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/flujo/${idCas}`,
      })
      setFlujoCas(respuesta)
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
  // if (detalleFlujo?.length === 0) return (<p>NO SE ENCONTRO EL FLUJO DE SOLICITUDES</p>)
  return (
    <>
      {flujoCas?.length === 0 ? (
        <Box component="section" sx={{ marginX: 3 }}>
          El CAS aún no ha sido enviado para su aprobación.
        </Box>
      ) : (
        <DialogContent>
          <Timeline position="alternate">
            {flujoCas?.length % 2 === 1 ? (
              <TimelineItem key={-1} sx={{ minHeight: 0 }}></TimelineItem>
            ) : null}
            {flujoCas?.map((flujo, index) => {
              return (
                <TimelineItem key={index}>
                  <TimelineSeparator>
                    <TimelineConnector />
                    <TimelineDot
                      sx={{
                        boxShadow: 2,
                        p: 1,
                        background: getColor(flujo),
                      }}
                    >
                      {getIcons(flujo)}
                    </TimelineDot>
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent sx={{ py: 1, px: 2 }}>
                    <Typography variant="subtitle2">
                      <Box
                        sx={{
                          display: 'grid',
                          textAlign: 'left',
                          boxShadow: 2,
                          padding: 2,
                          borderRadius: 4,
                        }}
                      >
                        <Typography variant="subtitle2">
                          {flujo.tipoParticipacion === PARTICIPANTES.RRHH &&
                          flujo.estadoBandeja ===
                            EstadoDocumentoBandeja.PENDIENTE
                            ? `FUNCIONARIO RRHH`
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
                        {[PARTICIPANTES.RRHH].includes(
                          flujo.tipoParticipacion
                        ) && (
                          <Typography
                            key={'participante'}
                            variant="subtitle2"
                            color={'text.secondary'}
                          >
                            {TipoPersonal.RRHH}
                          </Typography>
                        )}
                        {flujo.eventoFlujo[0].estado !==
                          EstadoPermisos.REGISTRADO && (
                          <Typography
                            variant="subtitle2"
                            color={'text.secondary'}
                          >
                            {flujo.asignacionPuesto
                              ? flujo.asignacionPuesto.puesto.nombre
                              : flujo.asignacionPuestoEventual &&
                                flujo.asignacionPuestoEventual.puestoEventual
                                  .nombre}
                          </Typography>
                        )}
                        <Typography variant="subtitle2">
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
                                ? 'ENVIADO'
                                : flujo.eventoFlujo[0].estado}
                            </span>
                          )}
                          <span color={'text.secondary'}>
                            {flujo.tipoParticipacion === PARTICIPANTES.DE
                              ? ` EL ${LibreriaFechas.formatearDDMMYYYYHHmm(
                                  flujo.fechaCreacion
                                )}`
                              : ` EL ${LibreriaFechas.formatearDDMMYYYYHHmm(
                                  flujo.fechaModificacion
                                )}`}
                          </span>
                        </Typography>
                        {flujo.eventoFlujo[0].estado !==
                          EstadoPermisos.REGISTRADO && (
                          <Typography variant="subtitle2">TIPO: CAS</Typography>
                        )}
                        {flujo.eventoFlujo[0].observacion &&
                          flujo.eventoFlujo[0].estado !==
                            EstadoPermisos.APROBADO && (
                            <Typography
                              variant="subtitle2"
                              color={'text.secondary'}
                            >
                              {' '}
                              <span style={{ color: 'red' }}>
                                OBSERVACION
                              </span>{' '}
                              : {flujo.eventoFlujo[0].observacion}
                            </Typography>
                          )}
                      </Box>
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              )
            })}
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

export default ModalFlujoCas
