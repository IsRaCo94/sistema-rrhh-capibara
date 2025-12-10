import React, { ReactNode, useEffect, useState } from 'react'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  DialogContent,
  Grid,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { CustomDataTable } from '../../../../common/components/ui'
import { ColumnaType } from '../../../../common/types'
import {
  Compensaciones,
  HorasPermisos,
  MarcacionCRUDType,
  MisAsistenciasCRUDType,
  TipoTablaObservaciones,
} from '../types/mis-asistenciasCRUDTypes'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { useAlerts, useSession } from '../../../../common/hooks'
import { Constantes } from '../../../../config'
import { imprimir } from '../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../common/utils'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'

export interface ModalRegistrosType {
  registro: MarcacionCRUDType[]
  asistencia: MisAsistenciasCRUDType | null
  fecha: string
  accionCorrecta: () => void
  accionCancelar: () => void
}

function MiTabla({ asistencia }: TipoTablaObservaciones) {
  useEffect(() => {
    asistencia?.observacionEntradaPrimerPeriodo === Constantes.permiso ||
    asistencia?.observacionEntradaSegundoPeriodo === Constantes.permiso
      ? obtenerDatosPermisos(
          asistencia?.usuario.id,
          asistencia?.fecha,
          asistencia?.horario?.id
        )
      : ''

    asistencia?.entradaPrimerPeriodo === Constantes.compensacion ||
    asistencia?.salidaSegundoPeriodo === Constantes.compensacion
      ? obtenerDatosCompensaciones(asistencia?.usuario.id, asistencia?.fecha)
      : ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [datosPermisos, setDatosPermisos] = useState<HorasPermisos[]>([])
  const [errorDatosPermisos, setErrorDatosPermisos] = useState<any>()

  const [datosCompensaciones, setDatosCompensaciones] =
    useState<Compensaciones>()
  const [errorDatosCompensaciones, setErrorDatosCompensaciones] =
    useState<any>()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const obtenerDatosPermisos = async (
    usuario: string,
    fecha: string,
    idHorario: string
  ) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/ordenados/${usuario}/${fecha}/${idHorario}`,
      })
      setDatosPermisos(respuesta)
      setErrorDatosPermisos(null)
    } catch (e) {
      imprimir(`Error al obtener parametros`, e)
      setErrorDatosPermisos(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)} ${errorDatosPermisos}`,
        variant: 'error',
      })
    }
  }

  const obtenerDatosCompensaciones = async (usuario: string, fecha: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/detalle-compensacion/${usuario}/${fecha}`,
      })
      setDatosCompensaciones(respuesta.datos)
      setErrorDatosCompensaciones(null)
    } catch (e) {
      imprimir(`Error al obtener parametros`, e)
      setErrorDatosCompensaciones(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)} ${errorDatosCompensaciones}`,
        variant: 'error',
      })
    }
  }
  const tablaCompensacionesPermisosPrimerPeriodo = (
    entradaPeriodo: string,
    observacionPeriodo: string,
    datosCompensaciones: Compensaciones | undefined,
    datosPermisos: HorasPermisos[],
    minutosDeAtrasoPeriodo: number
  ) => {
    const esCompensacion =
      entradaPeriodo && entradaPeriodo === Constantes.compensacion
    const esAtraso =
      observacionPeriodo && observacionPeriodo === Constantes.atraso
    const esPermiso =
      observacionPeriodo && observacionPeriodo === Constantes.permiso
    if (esCompensacion && datosCompensaciones) {
      return (
        <>
          <Typography variant="subtitle2">
            <strong>Compensación: </strong>
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Inicio</TableCell>
                  <TableCell>Marcado</TableCell>
                  <TableCell>Fin</TableCell>
                  <TableCell>Marcado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {datosCompensaciones.compensaciones ? (
                  <>
                    <TableRow>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaInicio
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {LibreriaCadena.validarMarcado(
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaInicioMarcado
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaFin
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">{'-'}</Typography>
                      </TableCell>
                    </TableRow>
                    <Box sx={{ height: '10px' }} />
                    {parseInt(
                      datosCompensaciones.compensaciones[0]
                        .detallesCompensaciones[0].minutosDeAtraso
                    ) > 0 && (
                      <TableRow>
                        <Typography variant="subtitle2">
                          Atraso:{' '}
                          <strong>
                            {
                              datosCompensaciones.compensaciones[0]
                                .detallesCompensaciones[0].minutosDeAtraso
                            }
                            {' mins'}
                          </strong>
                        </Typography>
                      </TableRow>
                    )}
                  </>
                ) : (
                  ''
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )
    }
    if (esAtraso) {
      return observacionPeriodo + ': ' + minutosDeAtrasoPeriodo + ' mins.'
    }
    if (esPermiso && datosPermisos) {
      return (
        <>
          <Typography variant="subtitle2">
            <strong>Permiso:</strong>
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Entrada</TableCell>
                  <TableCell>Marcado</TableCell>
                  <TableCell>Salida</TableCell>
                  <TableCell>Marcado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {datosPermisos
                  ? datosPermisos
                      .filter((a) => a.primerPeriodo === true)
                      .map((a, index) => (
                        <>
                          {
                            <TableRow key={index}>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {a.horaEntrada}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {LibreriaCadena.ordenObservaciones(
                                    a.todoPrimerPeriodo,
                                    a.horaEntradaMarcada
                                  )}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {a.horaSalida}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {LibreriaCadena.ordenObservaciones(
                                    a.todoPrimerPeriodo,
                                    a.horaSalidaMarcada
                                  )}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          }
                          {a.minutosDeAtraso > 0 && a.primerPeriodo && (
                            <TableRow>
                              <Typography variant="subtitle2">
                                Atraso:{' '}
                                <strong>{a.minutosDeAtraso} mins</strong>
                              </Typography>
                            </TableRow>
                          )}
                        </>
                      ))
                  : ''}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )
    }
    if (observacionPeriodo) {
      return (
        <>
          {observacionPeriodo.split(',').map((obs, indexObs) => (
            <Typography variant="subtitle2" key={`${indexObs}-obs`}>
              {obs}
            </Typography>
          ))}
        </>
      )
    } else {
      return 'SIN OBSERVACION'
    }
  }
  const tablaCompensacionesPermisosSegundoPeriodo = (
    entradaPeriodo: string,
    observacionPeriodo: string,
    datosCompensaciones: Compensaciones | undefined,
    datosPermisos: HorasPermisos[],
    minutosDeAtrasoPeriodo: number
  ) => {
    const esCompensacion =
      entradaPeriodo && entradaPeriodo === Constantes.compensacion
    const esAtraso =
      observacionPeriodo && observacionPeriodo === Constantes.atraso
    const esPermiso =
      observacionPeriodo && observacionPeriodo === Constantes.permiso
    if (esCompensacion && datosCompensaciones) {
      return (
        <>
          <Typography variant="subtitle2">
            <strong>Compensación: </strong>
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Inicio</TableCell>
                  <TableCell>Marcado</TableCell>
                  <TableCell>Fin</TableCell>
                  <TableCell>Marcado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {datosCompensaciones.compensaciones ? (
                  <>
                    <TableRow>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaInicio
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {LibreriaCadena.validarMarcado(
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaInicioMarcado
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {
                            datosCompensaciones.compensaciones[0]
                              .detallesCompensaciones[0].horaFin
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">{'-'}</Typography>
                      </TableCell>
                    </TableRow>
                    <Box sx={{ height: '10px' }} />
                    {parseInt(
                      datosCompensaciones.compensaciones[0]
                        .detallesCompensaciones[0].minutosDeAtraso
                    ) > 0 && (
                      <TableRow>
                        <Typography variant="subtitle2">
                          Atraso:{' '}
                          <strong>
                            {
                              datosCompensaciones.compensaciones[0]
                                .detallesCompensaciones[0].minutosDeAtraso
                            }
                            {' mins'}
                          </strong>
                        </Typography>
                      </TableRow>
                    )}
                  </>
                ) : (
                  ''
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )
    }
    if (esAtraso) {
      return observacionPeriodo + ': ' + (minutosDeAtrasoPeriodo + ' mins.')
    }
    if (esPermiso && datosPermisos) {
      return (
        <>
          <Typography variant="subtitle2">
            <strong>Permiso:</strong>
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Entrada</TableCell>
                  <TableCell>Marcado</TableCell>
                  <TableCell>Salida</TableCell>
                  <TableCell>Marcado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {datosPermisos
                  ? datosPermisos
                      .filter((a) => a.segundoPeriodo === true)
                      .map((a, index) => (
                        <>
                          {
                            <TableRow key={index}>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {a.horaEntrada}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {LibreriaCadena.ordenObservaciones(
                                    a.todoSegundoPeriodo,
                                    a.horaEntradaMarcada
                                  )}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {a.horaSalida}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="subtitle2">
                                  {LibreriaCadena.ordenObservaciones(
                                    a.todoSegundoPeriodo,
                                    a.horaSalidaMarcada
                                  )}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          }
                          {a.minutosDeAtraso > 0 && a.segundoPeriodo && (
                            <TableRow>
                              <Typography variant="subtitle2">
                                Atraso:{' '}
                                <strong>{a.minutosDeAtraso} mins</strong>
                              </Typography>
                            </TableRow>
                          )}
                        </>
                      ))
                  : ''}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )
    }
    if (observacionPeriodo) {
      return (
        <>
          {observacionPeriodo.split(',').map((obs, indexObs) => (
            <Typography variant="subtitle2" key={`${indexObs}-obs`}>
              {obs}
            </Typography>
          ))}
        </>
      )
    } else {
      return 'SIN OBSERVACIÓN'
    }
  }

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">
                Entrada Primer Periodo:
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia?.entradaPrimerPeriodo
                  .split(',')
                  .map((entradaPP, indexEntrada) => (
                    <Typography
                      variant="subtitle2"
                      key={`${indexEntrada}-entrada`}
                    >
                      {entradaPP}
                    </Typography>
                  ))}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia
                  ? tablaCompensacionesPermisosPrimerPeriodo(
                      asistencia.entradaPrimerPeriodo,
                      asistencia.observacionEntradaPrimerPeriodo,
                      datosCompensaciones,
                      datosPermisos,
                      asistencia.minutosDeAtrasoPrimerPeriodo
                    )
                  : 'Sin Observación'}
              </Typography>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">
                Salida Primer Periodo:
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia?.salidaPrimerPeriodo
                  .split(',')
                  .map((salidaPP, indexSalida) => (
                    <Typography
                      variant="subtitle2"
                      key={`${indexSalida}-entrada`}
                    >
                      {salidaPP}
                    </Typography>
                  ))}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia
                  ? tablaCompensacionesPermisosPrimerPeriodo(
                      asistencia.salidaPrimerPeriodo,
                      asistencia.observacionSalidaPrimerPeriodo,
                      datosCompensaciones,
                      datosPermisos,
                      asistencia.minutosDeAtrasoPrimerPeriodo
                    )
                  : 'Sin Observación'}
              </Typography>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">
                Entrada Segundo Periodo:
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia?.entradaSegundoPeriodo
                  ?.split(',')
                  .map((entradaSP, indexentradSP) => (
                    <Typography
                      variant="subtitle2"
                      key={`${indexentradSP}-entrada`}
                    >
                      {entradaSP}
                    </Typography>
                  ))}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia
                  ? tablaCompensacionesPermisosSegundoPeriodo(
                      asistencia.entradaSegundoPeriodo,
                      asistencia.observacionEntradaSegundoPeriodo,
                      datosCompensaciones,
                      datosPermisos,
                      asistencia.minutosDeAtrasoSegundoPeriodo
                    )
                  : 'Sin Observación'}
              </Typography>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <Typography variant="subtitle2">
                Salida Segundo Periodo:
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia?.salidaSegundoPeriodo
                  ?.split(',')
                  .map((salidaSP, indexSalidaSP) => (
                    <Typography
                      variant="subtitle2"
                      key={`${indexSalidaSP}-entrada`}
                    >
                      {salidaSP}
                    </Typography>
                  ))}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2">
                {asistencia
                  ? tablaCompensacionesPermisosSegundoPeriodo(
                      asistencia.salidaSegundoPeriodo,
                      asistencia.observacionSalidaSegundoPeriodo,
                      datosCompensaciones,
                      datosPermisos,
                      asistencia.minutosDeAtrasoSegundoPeriodo
                    )
                  : 'Sin Observación'}
              </Typography>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  )
}
export const VistaModalRegistro = ({
  asistencia,
  registro: registro,
  fecha: fecha,
  accionCancelar,
}: ModalRegistrosType) => {
  const [value, setValue] = React.useState('1')
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }

  const columnas: Array<ColumnaType> = [
    { campo: 'index', nombre: 'Nro' },
    { campo: 'hora', nombre: 'Hora' },
    { campo: 'dispositivo', nombre: 'Dispositivo' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = registro
    ? registro.flat().map((h, index) => [
        <Typography variant="subtitle2" key={index}>
          {index + 1}
        </Typography>,
        <Typography variant="subtitle2" key={index}>
          {h.hora}
        </Typography>,
        <Typography variant="subtitle2" key={index}>
          {h.biometrico}
        </Typography>,
      ])
    : [[<Typography key={1}>No hay marcaciones</Typography>]]
  const mostrarDatosDeAtraso = (asistencia: MisAsistenciasCRUDType | null) => {
    if (!asistencia) {
      return null
    }
    const {
      minutosDeAtrasoPrimerPeriodo,
      minutosDeAtrasoSegundoPeriodo,
      observacionEntradaPrimerPeriodo,
      observacionEntradaSegundoPeriodo,
    } = asistencia
    const esPermisoEntradaPrimerPeriodo =
      observacionEntradaPrimerPeriodo === Constantes.permiso
    const esPermisoEntradaSegundoPeriodo =
      observacionEntradaSegundoPeriodo === Constantes.permiso
    const hayAtrasoPrimerPeriodo =
      minutosDeAtrasoPrimerPeriodo !== null &&
      minutosDeAtrasoPrimerPeriodo !== 0
    const hayAtrasoSegundoPeriodo =
      minutosDeAtrasoSegundoPeriodo !== null &&
      minutosDeAtrasoSegundoPeriodo !== 0
    if (
      !esPermisoEntradaPrimerPeriodo &&
      !esPermisoEntradaSegundoPeriodo &&
      (hayAtrasoPrimerPeriodo || hayAtrasoSegundoPeriodo)
    ) {
      return (
        <Grid>
          <Alert severity="warning">
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 'medium', pl: 1 }}
            >
              Atraso:{' '}
              <strong>
                {minutosDeAtrasoPrimerPeriodo + minutosDeAtrasoSegundoPeriodo}{' '}
                mins
              </strong>
            </Typography>
          </Alert>
        </Grid>
      )
    }
    return null
  }
  const mostrarObservacionSanciones = (
    asistencia: MisAsistenciasCRUDType | null
  ) => {
    if (!asistencia) {
      return null
    }
    if (asistencia.observacionSanciones) {
      return (
        <Grid>
          <Alert severity="warning">
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 'medium', pl: 1 }}
            >
              <strong>{asistencia.observacionSanciones}</strong>
            </Typography>
          </Alert>
        </Grid>
      )
    }
    return null
  }
  return (
    <>
      <DialogContent>
        <Alert severity="info">
          <AlertTitle>
            <strong>Información de Asistencia</strong>
          </AlertTitle>
          <Typography sx={{ fontWeight: 'medium' }} variant={'subtitle2'}>
            <strong>Usuario: </strong>
            {`${asistencia?.usuario.persona.nombres} ${asistencia?.usuario.persona.primerApellido} ${asistencia?.usuario.persona.segundoApellido}`}
          </Typography>
          <Box height={'5px'} />
          <Typography sx={{ fontWeight: 'medium' }} variant={'subtitle2'}>
            <strong>Cargo: </strong>
            {`${
              asistencia?.usuario.asignacionPuesto[0]
                ? asistencia?.usuario.asignacionPuesto[0]?.puesto.escalaSalarial
                    ?.cargo
                : '-'
            }`}
          </Typography>
          <Box height={'5px'} />
          <Typography sx={{ fontWeight: 'medium' }} variant={'subtitle2'}>
            <strong>Unidad Organizacional: </strong>
            {`${
              asistencia?.usuario.asignacionPuesto[0]
                ? asistencia?.usuario.asignacionPuesto[0]?.puesto
                    .unidadOrganizacional?.nombre
                : '-'
            }`}
          </Typography>
          <Box height={'5px'} />
          <Typography sx={{ fontWeight: 'medium' }} variant={'subtitle2'}>
            <strong>Fecha: </strong>
            {`${LibreriaCadena.formatearTextoMayusculas(
              LibreriaFechas.obtenerDia(fecha ? fecha : '0')
            )} - ${LibreriaFechas.formatearDDMMYYYY(fecha)}`}
          </Typography>
        </Alert>
        <Box height={'15px'} />
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <TabList
              onChange={handleChange}
              variant="fullWidth"
              aria-label="lab API tabs example"
            >
              <Tab label="Marcaciones" value="1" />
              <Tab label="Observaciones" value="2" />
            </TabList>
          </Box>
          {/* MARCACIONES */}
          <TabPanel value="1">
            <Grid
              sx={{
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <CustomDataTable
                titulo={``}
                columnas={columnas}
                contenidoTabla={contenidoTabla}
              />
            </Grid>
          </TabPanel>
          {/* OBSERVACIONES */}
          <TabPanel value="2">
            <Grid>
              <Grid
                sx={{
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '0px',
                }}
              >
                <MiTabla asistencia={asistencia} />
              </Grid>
              <Box height={'10px'} />
              {mostrarDatosDeAtraso(asistencia)}
              {mostrarObservacionSanciones(asistencia)}
            </Grid>
          </TabPanel>
        </TabContext>
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} disabled={false} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
