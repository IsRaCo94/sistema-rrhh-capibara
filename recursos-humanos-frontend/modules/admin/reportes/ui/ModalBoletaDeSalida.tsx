import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes, nombreCompleto } from '../../../../common/utils'
import {
  Constantes,
  GruposParametricas,
  TipoPeriodoCierreAsistencia,
  TODOS_OPTION_TYPE,
} from '../../../../config'
import {
  Box,
  Button,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'
import {
  ArchivoType,
  FormInputDate,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearEditarReporteCRUDType,
  PeriodoType,
  reporteBoletaSalidaReadType,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocompleteMultiCheck } from '../../../../common/components/ui/form/FormInputAutocompleteMultiCheck'
import { OpcionesType } from '../../permisos/types/tipoPermisoCRUDType'
import BotonDescargarReporte from './BotonDescargarReporte'
import { UsuarioCRUDType } from '../../permisos/types/usuarioCRUDType'

export interface ModalReporteType {
  reporte: reporteBoletaSalidaReadType
  idFechaCorte?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalBoletaDeSalida = ({
  reporte,
  accionCorrecta,
  accionCancelar,
}: ModalReporteType) => {
  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const {
    data: opcionesTipoFuncionario = [],
    error: errorOpcionesTipoFuncionario,
    isLoading: loadingOpcionesTipoFuncionario,
  } = useFetch<OpcionesType[]>({
    url: `/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado/tipo-empleado`,
  })

  const { handleSubmit, control, setValue, watch, getValues } =
    useForm<CrearEditarReporteCRUDType>({
      defaultValues: {
        id: reporte?.id,
        mes: reporte?.mes,
        fechaInicial: reporte?.fechaInicial,
        fechaFinal: reporte?.fechaFinal,
        idsFuncionarios: undefined,
        idsUnidadOrganizacional: [TODOS_OPTION_TYPE.value],
        tipoFuncionario: opcionesTipoFuncionario?.[0]?.id ?? undefined,
      },
    })

  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [filtroRangoInicio, setFiltroRangoInicio] = useState<string>(
    reporte?.fechaInicial
  )
  const [filtroRangoFin, setFiltroRangoFin] = useState<string>(
    reporte?.fechaFinal
  )
  const [idPeriodo, setIdPeriodo] = useState<string>(reporte?.mes ?? '')

  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [rangoPeriodo, setRangoPeriodo] = useState<boolean>(true)

  const [tipoDescarga, setTipoDescarga] = useState<string>()

  const tipoFuncionarioSeleccionado = watch('tipoFuncionario')

  const [
    nombreTipoFuncionarioSeleccionado,
    setNombreTipoFuncionarioSeleccionado,
  ] = useState<string | null>(TipoPeriodoCierreAsistencia.ITEM)

  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `${pdfBase}`,
  }

  const {
    data: dataGestiones = [],
    error: errorGestiones,
    isLoading: loadingGestiones,
  } = useFetch<
    {
      gestion: number
      cantidad_de_meses: string
    }[]
  >({
    url: `/fechas-cortes/gestiones?tipoAsignacion=${nombreTipoFuncionarioSeleccionado}`,
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateOnMount: true,
    },
  })

  const {
    data: periodos = [],
    error: errorPeriodos,
    isLoading: loadingPeriodos,
  } = useFetch<PeriodoType[]>({
    url: `/fechas-cortes`,
    params: {
      filtro: watch('gestion'),
      limite: 12,
      tipoAsignacion: nombreTipoFuncionarioSeleccionado,
    },
    shouldFetch: !!watch('gestion'),
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateOnMount: true,
    },
  })

  const {
    data: opcionesUnidadOrganizacional,
    error: errorOpcionesUnidadOrganizacional,
    isLoading: loadingOpcionesUnidadOrganizacional,
  } = useFetch<{
    total: number
    filas: {
      id: string
      nombre: string
    }[]
  }>({
    url: `/gestiones/unidades-organizacionales`,
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateOnMount: true,
    },
  })

  const guardarReporte = async () => {
    if (!filtroRangoFin) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
    } else {
      try {
        setLoadingModal(true)
        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/boletas-salida`,
          tipo: 'post',
          body: {
            idFechaCorte: idPeriodo,
            filtro: {
              ...(getValues('idsFuncionarios')?.length === 0
                ? {}
                : { usuarios: getValues('idsFuncionarios') }),
              ...(filtroRangoInicio.length === 0
                ? {}
                : {
                    fechaDesde: filtroRangoInicio,
                  }),
              ...(filtroRangoFin.length === 0
                ? {}
                : {
                    fechaHasta: filtroRangoFin,
                  }),
              ...(rangoPeriodo ? { periodo: idPeriodo } : {}),
              ...(getValues('idsUnidadOrganizacional')?.length === 0
                ? {}
                : {
                    unidadOrganizacional: getValues('idsUnidadOrganizacional'),
                  }),
              tipoFuncionario: [getValues('tipoFuncionario')],
              ...{ tipoArchivo: 'pdf' },
            },
          },
        })
        imprimir('Exito al guardar el archivo pdf')
        Alerta({
          mensaje: `${InterpreteMensajes(resultado)}`,
          variant: 'success',
        })
        accionCorrecta()
        setLoadingModal(false)
      } catch (error) {
        imprimir('Error al guardar el archivo pdf', error)
        Alerta({
          mensaje: `${InterpreteMensajes(error)}`,
          variant: 'error',
        })
        setLoadingModal(false)
      }
    }
  }

  const obtenerResultadoReporte = async () => {
    if (tipoDescarga === 'pdf') {
      return `${pdfBase}`
    } else {
      return await await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/boletas-salida-pdf`,
        params: {
          ...(getValues('idsFuncionarios')?.length === 0
            ? {}
            : { usuarios: getValues('idsFuncionarios') }),
          tipoFuncionario: [getValues('tipoFuncionario')],
          ...(rangoPeriodo ? { periodo: idPeriodo } : {}),
          ...(filtroRangoInicio.length === 0
            ? {}
            : {
                fechaDesde: filtroRangoInicio,
              }),
          ...(filtroRangoFin.length === 0
            ? {}
            : {
                fechaHasta: filtroRangoFin,
              }),
          ...(getValues('idsUnidadOrganizacional')?.length === 0
            ? {}
            : { unidadOrganizacional: getValues('idsUnidadOrganizacional') }),
          ...{ tipoArchivo: tipoDescarga ?? 'pdf' },
        },
      })
    }
  }

  const sonFiltrosValidos = () => {
    const fechaFinal = getValues('fechaFinal')
    const fechaInicial = getValues('fechaInicial')
    if (!fechaFinal || !fechaInicial) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
      return false
    }
    return true
  }

  const previsualizarReporte = async () => {
    if (!sonFiltrosValidos()) return
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
      setPdfBase(resultado)
      setBotonGuardar(true)
      setBotonPrevisualizar(false)
      setLoadingModal(false)
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const generarReporte = async () => {
    if (!sonFiltrosValidos()) return
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
      setBotonGuardar(true)
      setBotonPrevisualizar(false)
      descargarReporte(tipoDescarga, resultado)
      setLoadingModal(false)
    } catch (e) {
      imprimir('Error al descargar el reporte', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-boletas-salida.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }

  const [listaFuncionarios, setListaFuncinarios] = useState<UsuarioCRUDType[]>(
    []
  )
  const [loadingUsuarios, setLoadingUsuarios] = useState<boolean>(false)
  const ObtenerUsuarioOpciones = async (
    idParametricaTipoFuncionario: String,
    periodoId?: string | null,
    fechaInicio?: String | null,
    fechaFin?: string | null,
    idUnidadOrganizacional?: string[]
  ) => {
    try {
      setLoadingUsuarios(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar/con-puesto`,
        params: {
          idParametricaTipoFuncionario: idParametricaTipoFuncionario,
          ...(rangoPeriodo && periodoId ? { periodoId: periodoId } : {}),
          ...(!rangoPeriodo && fechaFin && fechaInicio
            ? { fechaInicio: fechaInicio, fechaFin: fechaFin }
            : {}),
          ...(idUnidadOrganizacional && idUnidadOrganizacional.length > 0
            ? { idsUnidadOrganizacional: idUnidadOrganizacional }
            : {}),
        },
      })
      setListaFuncinarios(respuesta.datos)
      if (respuesta.datos.length > 0) {
        setValue('idsFuncionarios', ['-1'])
      }
    } catch (error) {
      imprimir(`Error al detalles del usuario`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setLoadingUsuarios(false)
    }
  }

  useEffect(() => {
    if (tipoFuncionarioSeleccionado && opcionesTipoFuncionario?.length) {
      const seleccionado = opcionesTipoFuncionario.find(
        (op) => op.id === tipoFuncionarioSeleccionado
      )
      setNombreTipoFuncionarioSeleccionado(seleccionado?.codigo || null)
      setValue('mes', '')
      setValue('gestion', '')
      setFiltroRangoInicio('')
      setFiltroRangoFin('')
      setValue('fechaInicial', '')
      setValue('fechaFinal', '')
      setBotonPrevisualizar(false)
      setBotonGuardar(false)
    }
  }, [tipoFuncionarioSeleccionado, opcionesTipoFuncionario])

  useEffect(() => {
    if (watch('gestion')) {
      setValue('mes', '')
      setFiltroRangoInicio('')
      setFiltroRangoFin('')
      setIdPeriodo('')
      setBotonPrevisualizar(false)
      setBotonGuardar(false)
    }
  }, [watch('gestion')])

  // Lista los usuarios de acuerdo a los filtros
  useEffect(() => {
    const tipoFuncionario = watch('tipoFuncionario')
    const periodoId = watch('mes')
    const gestion = watch('gestion')
    const fechaInicial = watch('fechaInicial')
    const fechaFinal = watch('fechaFinal')
    const idUnidadOrganizacional = watch('idsUnidadOrganizacional')
    if (!tipoFuncionario) {
      return
    }

    if (periodoId !== '' && gestion !== '') {
      ObtenerUsuarioOpciones(
        tipoFuncionario,
        periodoId,
        fechaInicial,
        fechaFinal,
        idUnidadOrganizacional
      ).finally(() => {})
    }
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    opcionesTipoFuncionario,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('fechaFinal'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('fechaInicial'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoFuncionario'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('idsUnidadOrganizacional'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('mes'),
  ])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('idsFuncionarios'),
  ])

  useEffect(() => {
    if (tipoDescarga) {
      generarReporte().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])

  const modificarFechas = (event: any) => {
    const idPeriodo = event.target.value
    const fechasPeriodo = periodos.find((periodo) => periodo.id === idPeriodo)
    setIdPeriodo(idPeriodo)
    setFiltroRangoInicio(fechasPeriodo?.fechaInicial ?? '')
    setFiltroRangoFin(fechasPeriodo?.fechaFinal ?? '')
    setValue('fechaFinal', fechasPeriodo?.fechaFinal ?? '')
    setValue('fechaInicial', fechasPeriodo?.fechaInicial ?? '')
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }

  const modificarFechaInicial = (fechaInicial: string) => {
    setFiltroRangoInicio(fechaInicial)
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }
  const modificarFechaFinal = (fechaFin: string) => {
    setFiltroRangoFin(fechaFin)
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }

  const tipoRango = (valor: string) => {
    if (valor === 'periodo') {
      setRangoPeriodo(true)
    } else {
      setRangoPeriodo(false)
    }
    setValue('fechaFinal', '')
    setValue('fechaInicial', '')
    setBotonPrevisualizar(false)
    setBotonGuardar(false)
  }

  if (
    errorOpcionesTipoFuncionario ||
    errorGestiones ||
    errorPeriodos ||
    errorOpcionesUnidadOrganizacional
  ) {
    Alerta({
      mensaje: `${InterpreteMensajes(
        errorOpcionesTipoFuncionario ||
          errorGestiones ||
          errorPeriodos ||
          errorOpcionesUnidadOrganizacional
      )}`,
      variant: 'error',
    })
  }
  return (
    <>
      <form onSubmit={handleSubmit(previsualizarReporte)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            <FormControl>
              <FormLabel id="grupo-botones-rango">
                <Typography
                  variant={'subtitle2'}
                  sx={{
                    fontWeight: 'fontWeightMedium',
                    color: 'text.primary',
                  }}
                >
                  Rango
                </Typography>
              </FormLabel>
              <RadioGroup
                row
                defaultValue={'periodo'}
                onChange={(event) => {
                  tipoRango(event.target.value)
                  setValue('gestion', '')
                  setValue('mes', '')
                }}
                name="grupo"
              >
                <FormControlLabel
                  value="periodo"
                  control={<Radio />}
                  label="Por periodo"
                />
                <FormControlLabel
                  value="fechas"
                  control={<Radio />}
                  label="Por fechas"
                />
              </RadioGroup>
            </FormControl>
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={6}>
                <FormInputDropdown
                  control={control}
                  name="tipoFuncionario"
                  label="Tipo funcionario"
                  id="tipoFuncionario"
                  disabled={loadingOpcionesTipoFuncionario}
                  options={opcionesTipoFuncionario?.map((opcion) => ({
                    key: opcion.id,
                    value: opcion.id,
                    label: opcion.nombre,
                  }))}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
              {!rangoPeriodo && (
                <>
                  <Grid item xs={6} sm={3} md={3}>
                    <FormInputDate
                      id={'fechaInicial'}
                      name="fechaInicial"
                      control={control}
                      maxDate={LibreriaFechas.convertirADayJs(filtroRangoFin)}
                      onChange={(value) => {
                        modificarFechaInicial(
                          LibreriaFechas.convertirFecha(value?.toString())
                        )
                      }}
                      label="Fecha inicial"
                      rules={{
                        required: 'Este campo es requerido',
                        validate: (value) => {
                          if (
                            !LibreriaFechas.fechaAntesIgualDe(
                              value,
                              filtroRangoFin
                            )
                          ) {
                            return 'La fecha inicial debe ser menor o igual a la final'
                          }
                        },
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={3}>
                    <FormInputDate
                      id={'fechaFinal'}
                      name="fechaFinal"
                      control={control}
                      maxDate={LibreriaFechas.obtenerFechaActual()}
                      onChange={(value) => {
                        modificarFechaFinal(
                          LibreriaFechas.convertirFecha(value?.toString())
                        )
                      }}
                      label="Fecha final"
                      rules={{
                        required: 'Este campo es requerido',
                        validate: (value) => {
                          if (
                            LibreriaFechas.esMayorA(
                              value,
                              String(LibreriaFechas.obtenerFechaActual())
                            )
                          ) {
                            return 'No se permiten fechas futuras'
                          }
                        },
                      }}
                    />
                  </Grid>
                </>
              )}
              {!reporte && rangoPeriodo && (
                <>
                  <Grid item xs={12} sm={12} md={3}>
                    <FormInputDropdown
                      control={control}
                      id="gestion"
                      label="Gestión"
                      name="gestion"
                      options={dataGestiones?.map((gestion) => ({
                        key: gestion.gestion.toString(),
                        value: gestion.gestion.toString(),
                        label: gestion.gestion.toString(),
                      }))}
                      disabled={loadingGestiones || !watch('tipoFuncionario')}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={3}>
                    <FormInputDropdown
                      id={'mesdecierre'}
                      control={control}
                      name="mes"
                      label="Mes de cierre"
                      disabled={loadingPeriodos || !watch('gestion')}
                      onChange={modificarFechas}
                      options={periodos
                        .filter((m) => {
                          const gestionActual = new Date().getFullYear()
                          const mesActual = new Date().getMonth() + 1
                          if (Number(watch('gestion')) === gestionActual) {
                            return Number(m.mes) <= mesActual
                          }
                          return true
                        })
                        .map((m) => ({
                          key: m.id,
                          value: m.id,
                          label: `${LibreriaCadena.formatearTextoMayusculas(
                            LibreriaFechas.obtenerNombreMesPorNumero(
                              Number(m.mes)
                            )
                          )}`,
                        }))}
                      rules={{
                        required: 'Este campo es requerido',
                      }}
                    />
                  </Grid>
                </>
              )}
            </Grid>
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={6}>
                <FormInputAutocompleteMultiCheck
                  label="Funcionarios"
                  name="idsFuncionarios"
                  id="idsFuncionarios"
                  control={control}
                  loading={loadingUsuarios}
                  options={
                    listaFuncionarios.length > 0
                      ? [
                          TODOS_OPTION_TYPE,
                          ...listaFuncionarios.map((funcionarios) => {
                            return {
                              key: funcionarios.id,
                              label: nombreCompleto(funcionarios.persona),
                              value: funcionarios.id,
                              data: `Usuario: ${funcionarios.estado}`,
                            }
                          }),
                        ]
                      : []
                  }
                  disabled={loadingUsuarios}
                  rules={{ required: 'Este campo es requerido' }}
                  placeholder={
                    listaFuncionarios.length > 0
                      ? undefined
                      : 'No existen funcionarios'
                  }
                />
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormInputAutocompleteMultiCheck
                  label="Unidad organizacional"
                  name="idsUnidadOrganizacional"
                  id="idsUnidadOrganizacional"
                  control={control}
                  loading={loadingOpcionesUnidadOrganizacional}
                  options={[
                    TODOS_OPTION_TYPE,
                    ...(opcionesUnidadOrganizacional?.filas ?? []).map(
                      (unidad) => ({
                        key: unidad.id,
                        value: unidad.id,
                        label: unidad.nombre,
                      })
                    ),
                  ]}
                />
              </Grid>
            </Grid>
            <Box height={'10px'} />
            <Grid container spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12}>
                {pdfBase && <PdfPreview archivo={archivo} />}
              </Grid>
            </Grid>
            <Box height={'5px'} />
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>
          {!reporte && filtroRangoInicio && filtroRangoFin && (
            <>
              {!botonGuardar && (
                <Button
                  variant="contained"
                  sx={{ boxShadow: 2 }}
                  type={'submit'}
                  disabled={
                    loadingModal ||
                    !botonPrevisualizar ||
                    listaFuncionarios.length === 0
                  }
                >
                  Previsualizar
                </Button>
              )}
              {botonGuardar && (
                <Stack direction="row" spacing={1}>
                  <BotonDescargarReporte
                    obtenerTipoArchivo={setTipoDescarga}
                    disabled={loadingModal}
                  />
                  <Button
                    variant={'contained'}
                    sx={{ boxShadow: 2 }}
                    disabled={loadingModal}
                    onClick={guardarReporte}
                  >
                    Guardar
                  </Button>
                </Stack>
              )}
            </>
          )}
        </CustomDialogActions>
      </form>
    </>
  )
}
