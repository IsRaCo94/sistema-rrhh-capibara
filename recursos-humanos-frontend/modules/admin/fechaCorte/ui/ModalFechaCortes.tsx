import { useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { InterpreteMensajes } from '../../../../common/utils'
import {
  Constantes,
  TipoCorte,
  TipoPeriodoCierreAsistencia,
} from '../../../../config'

import {
  Box,
  Button,
  DialogContent,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  FechaCorteCRUDType,
  FechaCorteEstado,
  AccionType,
} from '../types/fechaCortesCRUDTypes'
import { useAuth } from '../../../../context/auth'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { TablaFechaCortes } from './TablaFechaCortes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { LoadingButton } from '@mui/lab'
import { AlertDialog, Icono } from '../../../../common/components/ui'
import dayjs from 'dayjs'

export interface ModalFechaCorteType {
  gestion: number
  tipoAccion: AccionType
  nroGestionesPasadas: Number
  accionCorrecta: () => void
  accionCancelar: () => void
  tipoPeriodoCierreAsistencia: TipoPeriodoCierreAsistencia
}
interface gestionPeriodosFormType {
  periodos: FechaCorteCRUDType[]
  mesInicial: string
}

const NRO_DE_MESES = 12

export const VistaModalFechaCorte = ({
  gestion,
  tipoAccion,
  nroGestionesPasadas,
  accionCorrecta,
  accionCancelar,
  tipoPeriodoCierreAsistencia,
}: ModalFechaCorteType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [, setErrorFechaCortesData] = useState<unknown>()

  const LIMITE_NRO_MESES = 12

  const { estaAutenticado } = useAuth()

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const periodosIniciales = useRef<FechaCorteCRUDType[]>()

  const { handleSubmit, control, getValues, watch } =
    useForm<gestionPeriodosFormType>({
      defaultValues: {
        mesInicial:
          gestion === LibreriaFechas.obtenerGestionActual() &&
          !nroGestionesPasadas
            ? LibreriaFechas.obtenerMesActual().toString()
            : '0',
      },
    })

  const { fields: periodos, replace } = useFieldArray({
    control,
    name: 'periodos',
  })

  const [verAlertConfirmacion, SetVerAlertConfimacion] =
    useState<boolean>(false)
  const [datos, setDatos] = useState<gestionPeriodosFormType | null>(null)
  const cancelarConfirmacion = () => {
    setDatos(null)
    SetVerAlertConfimacion(false)
  }
  const ConfirmarGuardado = async () => {
    if (datos) {
      await guardarActualizarFechaCortesPeticion(datos)
    }
  }
  const guardarActualizarFechaCorte = async (data: gestionPeriodosFormType) => {
    setDatos(data)
    SetVerAlertConfimacion(true)
  }

  const guardarActualizarFechaCortesPeticion = async (
    gestionPeriodos: gestionPeriodosFormType
  ) => {
    try {
      setLoadingModal(true)
      const reqFechaCorte = gestionPeriodos.periodos.map((periodo, index) => {
        const idCorrectoDePeriodo =
          periodosIniciales?.current && periodosIniciales.current[index]?.id
            ? periodosIniciales.current[index].id
            : '-1'

        const creaActualizaPeriodo = {
          id: idCorrectoDePeriodo,
          fechaInicial: periodo.fechaInicial,
          fechaFinal: periodo.fechaFinal,
          gestion: gestion,
          mes: periodo.mes + 1,
          estado: periodo.estado,
          tipoAsignacion: tipoPeriodoCierreAsistencia,
        }
        return creaActualizaPeriodo
      })

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/gestiones${
          tipoAccion === AccionType.EDIT ? `/${gestion}` : ''
        }`,
        tipo: tipoAccion === AccionType.EDIT ? 'patch' : 'post',
        body: {
          periodos: reqFechaCorte,
          tipo: TipoCorte.ASISTENCIA,
          tipoAsignacion: tipoPeriodoCierreAsistencia,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar parámetro`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const obtenerFechaCortesPeticion = async () => {
    try {
      setLoadingModal(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes`,
        params: {
          limite: LIMITE_NRO_MESES,
          ...(!gestion ? {} : { filtro: gestion }),
          tipoAsignacion: tipoPeriodoCierreAsistencia,
        },
      })

      const datosPeriodos: FechaCorteCRUDType[] = respuesta.datos.map(
        (periodo: FechaCorteCRUDType) => {
          return {
            ...periodo,
            mes: periodo.mes - 1,
          }
        }
      )
      periodosIniciales.current = datosPeriodos
      replace(datosPeriodos)
      setErrorFechaCortesData(null)
    } catch (e) {
      imprimir(`Error al obtener fechaCortes`, e)
      setErrorFechaCortesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const inicializarCamposPeriodos = () => {
    const periodosVacios = instanciaArray(
      NRO_DE_MESES - Number(watch('mesInicial'))
    ).map((nroMes) => {
      const mes = {
        mes: Number(watch('mesInicial')) + nroMes,
        fechaInicial: '',
        fechaFinal: '',
        gestion: Number(gestion),
        estado: FechaCorteEstado.PENDING,
      }
      return mes
    })
    replace(periodosVacios)
  }

  /**
   * Genera una instancia de un array con n elemntos con el valor de su indice.
   * @param {number} nroElementos - La fecha inicial del periodo
   * @returns {Array<number>} La lista de periodos generada
   */
  const instanciaArray = (nroElementos: number) => {
    return Array.from(Array(nroElementos).keys())
  }

  const listaDeMesesDeAnio = instanciaArray(NRO_DE_MESES).map((mes) => ({
    key: `${mes}-${LibreriaFechas.obtenerNombreMesPorNumero(mes + 1)}`,
    label: LibreriaCadena.formatearTexto(
      LibreriaFechas.obtenerNombreMesPorNumero(mes + 1)
    ),
    value: `${mes}`,
  }))

  /**
   * Genera una lista de periodos (enero a diciembre).
   * @param {string} fechaInicialSemilla - La fecha inicial del periodo
   * @returns {FechaCorteCRUDType[]} La lista de periodos generada
   */
  const armarPeriodosGestion = (fechaInicialSemilla: string) => {
    let auxFechaInicial = LibreriaFechas.convertirADayJs(fechaInicialSemilla)
    const esFinDeMes = auxFechaInicial.isSame(
      auxFechaInicial.clone().endOf('month'),
      'day'
    )

    const fechas: FechaCorteCRUDType[] = instanciaArray(
      NRO_DE_MESES - Number(watch('mesInicial'))
    ).map((nroMes) => {
      const fechaInicial = auxFechaInicial.toString()
      let auxFechaFinal
      if (esFinDeMes) {
        auxFechaFinal = auxFechaInicial.clone().endOf('month')
      } else {
        auxFechaFinal = auxFechaInicial
          .clone()
          .add(1, 'month')
          .subtract(1, 'day')
      }

      const fechaFinal =
        auxFechaFinal.year() > gestion
          ? LibreriaFechas.obtenerUltimaFechaDelAnio(gestion).toString()
          : auxFechaFinal.toString()

      const mes: FechaCorteCRUDType = {
        mes: Number(watch('mesInicial')) + nroMes,
        fechaInicial,
        fechaFinal,
        gestion,
        estado: calculaEstado(fechaInicial, fechaFinal),
      }
      auxFechaInicial = auxFechaInicial.add(1, 'month')
      return mes
    })

    return fechas
  }

  /**
   * Actualiza una lista de periodos cuyo estado sea 'PENDIENTE' O 'EN_CURSO'.
   * @param {string} fechaInicial - La fecha inicial
   * @param {string} fechaFinal - La fecha inicial
   * @param {number} nroMes - En numero del mes desde que se actualizará
   * @param {FechaCorteCRUDType[]} periodos - Los periodos
   * @returns {FechaCorteCRUDType[]} La lista de periodos actualizada
   */
  const actualizarPeriodosGestion = ({
    fechaInicialSemilla,
    fechaFinalSemilla,
    nroMes,
    periodosGestion,
  }: {
    fechaInicialSemilla: string
    fechaFinalSemilla: string
    nroMes: number
    periodosGestion: FechaCorteCRUDType[]
  }) => {
    let auxFechaInicial = LibreriaFechas.convertirADayJs(fechaInicialSemilla)
    let auxFechaFinal = LibreriaFechas.convertirADayJs(fechaFinalSemilla)
    if (fechaInicialSemilla === '') {
      auxFechaInicial = auxFechaFinal.subtract(1, 'month').add(1, 'day')
    }
    const fechasActualizado: FechaCorteCRUDType[] = periodosGestion.map(
      (periodo) => {
        let periodoActualizado = {
          ...periodo,
        }
        if (periodo.mes < nroMes) return periodoActualizado
        if (esPeriodoEditable(periodo.estado)) {
          const fechaInicial = auxFechaInicial.toString()
          const fechaFinal =
            auxFechaFinal.year() > gestion
              ? LibreriaFechas.obtenerUltimaFechaDelAnio(gestion).toString()
              : auxFechaFinal.toString()

          periodoActualizado = {
            ...periodoActualizado,
            fechaInicial,
            fechaFinal,
            estado: calculaEstado(fechaInicial, fechaFinal),
          }
          auxFechaInicial = auxFechaFinal.add(1, 'day')
          auxFechaFinal = auxFechaInicial.add(1, 'month').subtract(1, 'day')
        }
        return periodoActualizado
      }
    )
    return fechasActualizado
  }

  const verificarPeriodoCierre = async (gestion: number) => {
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/actualizar-estado/${gestion}`,
        tipo: 'patch',
        params: {
          filtro: TipoCorte.ASISTENCIA,
          tipoAsignacion: tipoPeriodoCierreAsistencia,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      obtenerFechaCortesPeticion().finally()
    } catch (e) {
      imprimir(`Error al verificar periodo de cierre`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const esPeriodoEditable = (estado: FechaCorteEstado) => {
    return (
      estado !== FechaCorteEstado.CLOSED || tipoAccion === AccionType.CREATE
    )
  }
  const calculaEstado = (fechaInicial: string, fechaFinal: string) => {
    const fechaActual = LibreriaFechas.obtenerFechaActual()
    if (fechaActual.isBetween(fechaInicial, fechaFinal))
      return FechaCorteEstado.IN_PROGRESS
    if (fechaActual.isAfter(fechaFinal)) return FechaCorteEstado.FINISHED
    if (fechaActual.isBefore(fechaInicial)) return FechaCorteEstado.PENDING
    return FechaCorteEstado.PENDING
  }

  useEffect(() => {
    if (tipoAccion === AccionType.EDIT || tipoAccion === AccionType.READ) {
      if (estaAutenticado) obtenerFechaCortesPeticion().finally(() => {})
    } else if (tipoAccion === AccionType.CREATE) {
      inicializarCamposPeriodos()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const periodoInicial = instanciaArray(
      NRO_DE_MESES - Number(watch('mesInicial'))
    ).map((nroMes) => {
      const mes = {
        mes: Number(watch('mesInicial')) + nroMes,
        fechaInicial: '',
        fechaFinal: '',
        gestion: Number(gestion),
        estado: FechaCorteEstado.PENDING,
      }
      return mes
    })
    replace(periodoInicial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('mesInicial')])

  return (
    <>
      <AlertDialog
        isOpen={verAlertConfirmacion}
        titulo={'Confirmar acción'}
        texto={
          '¿Esta segúro de guardar las fechas del periodo de cierre de asistencia para la gestión seleccionada?'
        }
      >
        <Grid width={'100%'} display={'flex'} justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarConfirmacion}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={ConfirmarGuardado}
          >
            Si, guardar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(guardarActualizarFechaCorte)}>
        <DialogContent>
          <Stack>
            <Stack direction={'row'} justifyContent={'space-between'}>
              <Stack direction={'row'} gap={1} alignItems={'center'}>
                <Typography variant="subtitle2" fontWeight={'600'}>
                  GESTIÓN
                </Typography>
                <Typography variant="subtitle2" fontWeight={'600'}>
                  {gestion}
                </Typography>
              </Stack>
              {tipoAccion === AccionType.CREATE && (
                <Stack direction={'row'} gap={1} alignItems={'center'}>
                  <Typography variant="subtitle2">MES INICIAL:</Typography>
                  <Box sx={{ mt: -1 }}>
                    <FormInputDropdown
                      control={control}
                      id="mes-inicial"
                      label=""
                      name="mesInicial"
                      options={listaDeMesesDeAnio}
                    />
                  </Box>
                </Stack>
              )}
              {tipoAccion === AccionType.READ && (
                <LoadingButton
                  variant={'text'}
                  loading={loadingModal}
                  color={'info'}
                  size="small"
                  startIcon={<Icono color={'info'}>cached</Icono>}
                  onClick={async () => {
                    await verificarPeriodoCierre(gestion)
                  }}
                  loadingPosition="start"
                  sx={{ textTransform: 'none', boxShadow: 2 }}
                >
                  Actualizar estados
                </LoadingButton>
              )}
            </Stack>
            {(tipoAccion === AccionType.EDIT ||
              tipoAccion === AccionType.CREATE) && (
              <Stack justifyContent={'center'} mt={2}>
                <Grid container direction="row" columns={16} spacing={1.5}>
                  <>
                    <Grid item xs={3}>
                      <Typography variant="subtitle2">Mes</Typography>
                    </Grid>
                    <Grid item xs={5}>
                      <Typography variant="subtitle2" ml={1.5}>
                        Fecha Inicio
                      </Typography>
                    </Grid>
                    <Grid item xs={5}>
                      <Typography variant="subtitle2" ml={2}>
                        Fecha fin
                      </Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="subtitle2">Estado</Typography>
                    </Grid>
                  </>
                </Grid>
                <Divider sx={{ my: 1 }} />
                {periodos.map((periodo, index) => {
                  return (
                    <Grid
                      container
                      direction="row"
                      columns={16}
                      spacing={1.5}
                      alignItems={'center'}
                      key={periodo.id}
                    >
                      <>
                        <Grid item xs={3}>
                          <Typography
                            variant="subtitle2"
                            color={
                              periodo.estado === FechaCorteEstado.IN_PROGRESS ||
                              periodo.estado === FechaCorteEstado.PENDING
                                ? 'text.primary'
                                : 'text.secondary'
                            }
                          >
                            {LibreriaCadena.formatearTexto(
                              LibreriaFechas.obtenerNombreMesPorNumero(
                                periodo.mes + 1
                              )
                            )}
                          </Typography>
                        </Grid>
                        <Grid item xs={5}>
                          {esPeriodoEditable(periodo.estado) ? (
                            <FormInputDate
                              id={periodo.id + '.fechaInicial'}
                              control={control}
                              name={`periodos.${index}.fechaInicial`}
                              label=""
                              defaultMes={dayjs(
                                new Date(gestion, periodo.mes, 1)
                              )}
                              disabled={
                                periodo.estado === FechaCorteEstado.FINISHED
                              }
                              minDate={LibreriaFechas.obtenerFechaUnMesAnterior(
                                periodo.mes + 1,
                                gestion
                              )}
                              maxDate={LibreriaFechas.obtenerUltimaFechaDelMes(
                                periodo.mes + 1,
                                gestion
                              )}
                              rules={{
                                required:
                                  (tipoAccion === AccionType.CREATE &&
                                    index === 0) ||
                                  tipoAccion === AccionType.EDIT
                                    ? 'Este campo es requerido'
                                    : false,
                                validate: () => {
                                  if (
                                    (index !== 0 &&
                                      LibreriaFechas.esAntesDe(
                                        getValues(
                                          `periodos.${index}.fechaInicial`
                                        ),
                                        getValues(
                                          `periodos.${index - 1}.fechaFinal`
                                        )
                                      )) ||
                                    LibreriaFechas.formatearYYYYMMDD(
                                      getValues(
                                        `periodos.${index}.fechaInicial`
                                      )
                                    ) ===
                                      LibreriaFechas.formatearYYYYMMDD(
                                        getValues(
                                          `periodos.${index - 1}.fechaFinal`
                                        )
                                      )
                                  ) {
                                    return 'La fecha inical debe ser después de la fecha final del mes anterior'
                                  }
                                  if (
                                    LibreriaFechas.esAntesDe(
                                      getValues(`periodos.${index}.fechaFinal`),
                                      getValues(
                                        `periodos.${index}.fechaInicial`
                                      )
                                    )
                                  ) {
                                    return 'La fecha inicial no puede ser después de la final '
                                  }
                                },
                                onChange: (value) => {
                                  if (
                                    !LibreriaFechas.convertirADayJs(
                                      value.target.value
                                    ).isValid()
                                  )
                                    return
                                  if (
                                    tipoAccion === AccionType.CREATE &&
                                    !LibreriaFechas.convertirADayJs(
                                      value
                                    ).isValid() &&
                                    index === 0
                                  ) {
                                    const fechas = armarPeriodosGestion(
                                      value.target.value
                                    )
                                    replace(fechas)
                                  }
                                },
                              }}
                            />
                          ) : (
                            <Typography variant="subtitle2" my={1.4} ml={1.5}>
                              {LibreriaFechas.formatearDDMMYYYY(
                                periodo.fechaInicial
                              )}
                            </Typography>
                          )}
                        </Grid>
                        <Grid item xs={5}>
                          {esPeriodoEditable(periodo.estado) ? (
                            <FormInputDate
                              id={periodo.id + '.fechaFinal'}
                              control={control}
                              name={`periodos.${index}.fechaFinal`}
                              label=""
                              defaultMes={dayjs(
                                new Date(gestion, periodo.mes, 1)
                              )}
                              onChange={(value) => {
                                if (
                                  !LibreriaFechas.convertirADayJs(
                                    value as unknown as Date
                                  ).isValid()
                                )
                                  return
                                const fechas = actualizarPeriodosGestion({
                                  fechaInicialSemilla: getValues(
                                    `periodos.${index}.fechaInicial`
                                  ),
                                  fechaFinalSemilla:
                                    LibreriaFechas.convertirADayJs(
                                      value as unknown as Date
                                    ).toString(),
                                  nroMes: periodo.mes,
                                  periodosGestion: periodos,
                                })
                                replace(fechas)
                              }}
                              minDate={LibreriaFechas.convertirADayJs(
                                watch(`periodos.${index}.fechaInicial`)
                              )}
                              maxDate={LibreriaFechas.obtenerUltimaFechaDelMes(
                                periodo.mes + 1,
                                gestion
                              )}
                              disabled={
                                periodo.estado === FechaCorteEstado.FINISHED
                              }
                              rules={{
                                required:
                                  (tipoAccion === AccionType.CREATE &&
                                    index === 0) ||
                                  tipoAccion === AccionType.EDIT
                                    ? 'Este campo es requerido'
                                    : false,
                              }}
                            />
                          ) : (
                            <Typography variant="subtitle2" my={1.4} ml={2}>
                              {LibreriaFechas.formatearDDMMYYYY(
                                periodo.fechaFinal
                              )}
                            </Typography>
                          )}
                        </Grid>
                        <Grid item xs={3}>
                          {periodo.fechaInicial && periodo.fechaFinal ? (
                            <Button
                              variant="text"
                              size="small"
                              color="inherit"
                              disabled
                              startIcon={
                                <Icono color="inherit">
                                  {periodo.estado ==
                                  FechaCorteEstado.IN_PROGRESS
                                    ? 'offline_pin'
                                    : periodo.estado == FechaCorteEstado.PENDING
                                    ? 'hourglass_empty'
                                    : periodo.estado ==
                                      FechaCorteEstado.FINISHED
                                    ? 'done_all'
                                    : 'info'}
                                </Icono>
                              }
                              sx={{
                                '&:disabled': {
                                  color: 'inherit',
                                },
                              }}
                            >
                              {LibreriaCadena.formatearTextoMayusculas(
                                periodo.estado,
                                '_'
                              )}
                            </Button>
                          ) : (
                            <></>
                          )}
                        </Grid>
                      </>
                    </Grid>
                  )
                })}
              </Stack>
            )}
            {tipoAccion === AccionType.READ && (
              <TablaFechaCortes fechaCortesData={periodos} />
            )}
          </Stack>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'5px'} />
        </DialogContent>
        <CustomDialogActions>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            {tipoAccion === AccionType.EDIT || tipoAccion === AccionType.CREATE
              ? 'Cancelar'
              : 'Cerrar'}
          </Button>
          {tipoAccion !== AccionType.READ && (
            <Button
              variant={'contained'}
              sx={{ boxShadow: 2 }}
              disabled={loadingModal}
              type={'submit'}
            >
              Guardar
            </Button>
          )}
        </CustomDialogActions>
      </form>
    </>
  )
}
