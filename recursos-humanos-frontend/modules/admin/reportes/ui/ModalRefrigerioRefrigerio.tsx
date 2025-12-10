import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes, nombreCompleto } from '../../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosReportes,
  GruposParametricas,
  TODOS,
  TODOS_OPTION_TYPE,
  TipoCorte,
} from '../../../../config'
import {
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  FormHelperText,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import {
  ArchivoType,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'

import {
  CrearEditarReporteCRUDType,
  DocumentoReporteType,
  PeriodoType,
  FechaCorteType,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { AlertDialog, Icono } from '../../../../common/components/ui'
import { OpcionesType } from '../../permisos/types/tipoPermisoCRUDType'
import { UsuariosConPuestoType } from '../../usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import BotonDescargarReporte from './BotonDescargarReporte'
import { ParametroArchivoType } from '../../parametros/types/parametrosCRUDTypes'
import FormInputFileVerificacion from '@/common/components/ui/form/FormInputFileVerificacion'
export interface ModalReporteType {
  fechaCorte: FechaCorteType
  reporte: DocumentoReporteType
  idFechaCorte?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
  registrarReporte?: boolean
}

export const VistaModalRefrigerioReporte = ({
  fechaCorte,
  reporte,
  accionCorrecta,
  accionCancelar,
  registrarReporte,
}: ModalReporteType) => {
  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const {
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<CrearEditarReporteCRUDType>({
    defaultValues: {
      id: reporte?.id,
      gestion: fechaCorte?.gestion,
      mes: fechaCorte?.mes,
      fechaInicial: fechaCorte?.fechaInicial,
      fechaFinal: fechaCorte?.fechaFinal,
      idsFuncionarios: [],
    },
  })
  const [tipoDescarga, setTipoDescarga] = useState<string>()
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [filtroRangoInicio, setFiltroRangoInicio] = useState<string>(
    fechaCorte?.fechaInicial
  )
  const [filtroRangoFin, setFiltroRangoFin] = useState<string>(
    fechaCorte?.fechaFinal
  )
  const [periodos, setPeriodos] = useState<PeriodoType[]>([])
  const [idPeriodo, setIdPeriodo] = useState<string>(fechaCorte?.mes)
  const [archivoRecuperado, setArchivoRecuperado] = useState<ArchivoType>()

  const [errorDataUsuarios, setErrorDataUsuarios] = useState<any>()
  const [dataUsuarios, setDataUsuarios] = useState<UsuariosConPuestoType[]>([])
  const [usuariosAprobaron, setUsuariosAprobaron] = useState<Array<any>>([])
  const [opcionesGrupo, setOpcionesGrupo] = useState<Array<OpcionesType>>([])

  const [modalAlerta, setModalAlerta] = useState<boolean>(false)

  const [modalGuardar, setModalGuardar] = useState<boolean>(false)

  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [rangoPeriodo, setRangoPeriodo] = useState<boolean>(true)
  const [existeDocumento, setExisteDocumento] = useState<boolean>(true)
  const [verAlertConfirmarGuardar, setVerAlertConfirmarGuardar] =
    useState<boolean>(false)

  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const [accionFormulario, setAccionFormulario] = useState<
    'previsualizar' | 'guardar' | 'ciudadania' | null
  >(null)

  const onSubmit = () => {
    if (accionFormulario === 'previsualizar') {
      previsualizarReporte()
    }

    if (accionFormulario === 'guardar') {
      setModalGuardar(true)
    }

    if (accionFormulario === 'ciudadania') {
      setModalAlerta(true)
    }
  }

  const obtenerCantidadTamanoArchivo = async () => {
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
  const cancelar = () => {
    accionCancelar()
  }
  useEffect(() => {
    obtenerCantidadTamanoArchivo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const verificacionPeticion = async (files: FileList) => {
    if (!files) {
      return {
        firma: false,
        firmadores: [],
      }
    }
    try {
      const formVerificacion = new FormData()
      formVerificacion.append('adjunto', files[0])
      const response = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar-firma`,
        tipo: 'POST',
        body: formVerificacion,
      })
      if (response.datos.firma) {
        Alerta({
          mensaje: 'El documento se adjunto exitosamente.',
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje:
            'El documento adjunto no está firmado digitalmente por usted.',
          variant: 'error',
        })
      }
      return {
        firma: response.datos.firma,
        firmadores: response.datos.firmadores,
      }
    } catch (error: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      error.mensaje =
        traducirMensajes[error.mensaje as keyof typeof traducirMensajes] ||
        error.mensaje
      imprimir(`Error al verificar firma de documento`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      return {
        firma: false,
        firmadores: [],
      }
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
          <Icono fontSize="large">{icono}</Icono>
          <Stack direction={'column'} sx={{ display: 'grid' }}>
            <Typography
              sx={{
                width: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              variant="subtitle2"
            >
              {nombre}
            </Typography>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  )

  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `${pdfBase}`,
  }

  const verificarAprobacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar/${reporte?.nombre}`,
      })
      setUsuariosAprobaron(respuesta.datos.registros)
    } catch (error) {
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  }

  const obtenerDocumentoPorNombre = async (nombreArchivo: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/reporte/${nombreArchivo}`,
        responseType: 'blob',
      })
      setExisteDocumento(true)
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      )
      setArchivoRecuperado({
        nombre: 'reporte-recuperado',
        tipo: 'BASE64',
        espacio: 10,
        imgUrlLocal: url,
      })
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
      Alerta({
        mensaje: `Ocurrio un error al obtener el documento`,
        variant: 'error',
      })
      setExisteDocumento(false)
    }
  }

  const obtenerPeriodos = async () => {
    try {
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/sin-reporte?tipo=${TipoCorte.REFRIGERIO}`,
      })
      setPeriodos(resultado.datos)
    } catch (error) {
      imprimir('Error al obtener los periodos pdf', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  }
  const guardarReporteGenerado = async () => {
    if (!filtroRangoFin) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
    } else {
      try {
        setLoadingModal(true)
        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/consolidado-refrigerio`,
          tipo: 'post',
          body: {
            idFechaCorte: idPeriodo,
            filtro: {
              tipoFuncionario: [getValues('tipoFuncionario')],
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
              tipoArchivo: 'pdf',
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

  const obtenerDatosDeFormularioParaRegistro = () => {
    const data = getValues()
    const form = new FormData()

    if (data.adjunto && data.adjunto.length > 0) {
      form.append('idFechaCorte', `${data.mes}`)
      form.append('fechaDesde', `${filtroRangoInicio}`)
      form.append('fechaHasta', `${filtroRangoFin}`)
      form.append('tipoFuncionario', `${data.tipoFuncionario}`)
      form.append('archivo', data.adjunto[0])
      form.append('tipoReporte', TipoCorte.ASISTENCIA)
    }
    return form
  }

  const guardarYAprobarReporteRegistrado = async () => {
    try {
      const form = obtenerDatosDeFormularioParaRegistro()
      const reporteGuardado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/guardar-consolidado`,
        tipo: 'POST',
        body: form,
      })

      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/aprobarCD/${reporteGuardado?.datos.nombre}`,
        tipo: 'POST',
      })

      imprimir('Solicitando aprobacion', resultado)
      const a = document.createElement('a')
      a.href = resultado.datos.link
      a.click()
    } catch (error) {
      imprimir(`Error al guardar y aprobar datos de reporte`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  const guardarReporteRegistrado = async () => {
    const form = obtenerDatosDeFormularioParaRegistro()
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/guardar-consolidado`,
        tipo: 'POST',
        body: form,
      })
      Alerta({
        mensaje: `Registro guardado exitosamente`,
        variant: 'success',
      })
      accionCorrecta()
    } catch (error) {
      imprimir(`Error al guardar datos de reporte`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
      setModalGuardar(false)
      accionCancelar()
    }
  }

  const cerrarReporte = async (
    fechaCorte: FechaCorteType,
    reporte: DocumentoReporteType
  ) => {
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/cerrar`,
        tipo: 'patch',
        body: {
          idDocumento: reporte.id,
          idFechaCorte: fechaCorte.id,
          fechaInicial: fechaCorte.fechaInicial,
          fechaFinal: fechaCorte.fechaFinal,
          documento: {
            estado: reporte.estado,
            nombre: reporte.nombre,
            tipoReporte: reporte.tipoReporte,
          },
          tipoCorte: TipoCorte.REFRIGERIO,
        },
      })
      if (respuesta.datos?.link) {
        imprimir('Solicitando aprobacion')
        const a = document.createElement('a')
        a.href = respuesta.datos.link
        a.click()
      } else {
        imprimir('Exito al cerrar el reporte')
        Alerta({
          mensaje: `El reporte se cerró exitosamente`,
          variant: 'success',
        })
        accionCorrecta()
        setLoadingModal(false)
      }
    } catch (error) {
      imprimir('Error al cerrar el reporte', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const obtenerUsuariosPeticion = async (
    idParametricaTipoFuncionario: String,
    periodoId?: string | null,
    fechaInicio?: String | null,
    fechaFin?: string | null,
    idUnidadOrganizacional?: string[]
  ) => {
    try {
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
      setDataUsuarios(respuesta.datos)
      setErrorDataUsuarios(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, errorDataUsuarios, e)
      setErrorDataUsuarios(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerTipoEmpleado = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado/tipo-empleado`,
      })
      setOpcionesGrupo(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const previsualizarReporte = async () => {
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

  const obtenerResultadoReporte = async () => {
    if (tipoDescarga === 'pdf') {
      return `${pdfBase}`
    } else {
      return await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/refrigerio-pdf`,
        params: {
          ...(getValues('idsFuncionarios')?.length === 0
            ? {}
            : { usuarios: getValues('idsFuncionarios') }),
          tipoFuncionario: [getValues('tipoFuncionario')],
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
          tipoArchivo: 'pdf',
        },
      })
    }
  }

  useEffect(() => {
    obtenerTipoEmpleado()
    if (estadoSolicitado || estadoAprobado) {
      setRangoPeriodo(false)
    }
    if (reporte) {
      if (estadosCerradoAprobado) {
        obtenerDocumentoPorNombre(reporte.nombre)
      }
      if (estadoAprobado) {
        verificarAprobacion()
          .catch(() => {})
          .finally(() => {})
      }
    }
    obtenerPeriodos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const periodo = watch('mes')
    const tipoFuncionario = watch('tipoFuncionario')
    if (!tipoFuncionario) {
      return
    }
    obtenerUsuariosPeticion(tipoFuncionario, periodo).finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('mes')])

  const usuariosSeleccionables = useMemo(() => {
    let usuariosFiltrados: UsuariosConPuestoType[] = []
    const tipoFuncionario = watch('tipoFuncionario')

    if (tipoFuncionario) {
      const opcionElegida = opcionesGrupo.find(
        (opcion) => opcion.id === tipoFuncionario
      )

      if (opcionElegida?.nombre === TODOS) {
        usuariosFiltrados = dataUsuarios
      } else {
        usuariosFiltrados = dataUsuarios.filter(
          (usuario) => usuario.tipoAsignacion === opcionElegida?.nombre
        )
      }
    }

    const opciones = [
      TODOS_OPTION_TYPE,
      ...usuariosFiltrados.map((usuario) => ({
        label: nombreCompleto(usuario),
        key: usuario.id,
        value: usuario.id,
      })),
    ]
    return opciones
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('tipoFuncionario')])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }, [
    usuariosSeleccionables,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoFuncionario'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('idsFuncionarios'),
  ])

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

  const cerrarReportes = async () => {
    await cerrarReporte(fechaCorte, reporte)
    setModalAlerta(false)
  }
  const confimarGuardar = async () => {
    setVerAlertConfirmarGuardar(false)
    await guardarReporteGenerado()
  }
  const estadoCerrado = reporte?.estado === EstadosReportes.CERRADO
  const estadoCreado = reporte?.estado === EstadosReportes.CREADO
  const estadoSolicitado = reporte?.estado === EstadosReportes.SOLICITADO
  const estadoAprobado = reporte?.estado === EstadosReportes.APROBADO_CD
  const estadosCerradoAprobado =
    estadoCerrado || estadoAprobado || estadoSolicitado || estadoCreado

  const exportarArchivo = async () => {
    if (filtroRangoInicio.length === 0 || filtroRangoFin.length === 0) {
      Alerta({
        mensaje: `Seleccionar mes de cierre`,
        variant: 'error',
      })
      return
    }
    try {
      setLoadingModal(true)
      if (tipoDescarga === 'pdf') {
        const contenido = `${pdfBase}`
        descargarReporte(tipoDescarga, contenido)
      } else {
        const resultado = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/refrigerio-pdf`,
          params: {
            ...(getValues('idsFuncionarios')?.length === 0
              ? {}
              : { usuarios: getValues('idsFuncionarios') }),
            tipoFuncionario: [getValues('tipoFuncionario')],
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
            ...(tipoDescarga ? { tipoArchivo: tipoDescarga } : {}),
          },
        })
        descargarReporte(tipoDescarga, resultado)
      }
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
    } finally {
      setLoadingModal(false)
    }
  }
  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-refrigerio.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }
  useEffect(() => {
    if (tipoDescarga) {
      exportarArchivo().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])
  return (
    <>
      <AlertDialog
        isOpen={modalAlerta}
        titulo={`Confirmar acción`}
        texto={`¿Está seguro de cerrar el reporte${
          !registrarReporte
            ? ` ${
                fechaCorte?.gestion
              }/${LibreriaCadena.formatearTextoMayusculas(
                LibreriaFechas.obtenerNombreMesPorNumero(
                  Number(fechaCorte?.mes)
                )
              )}`
            : ``
        }? ${
          ConfiguracionAplicacion.CIUDADANIA ===
          Constantes.configuracionAplicacion
            ? 'Este también se aprobará con Ciudadania Digital'
            : ''
        }`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'text'}
            onClick={() => setModalAlerta(false)}
          >
            No
          </Button>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'contained'}
            onClick={() =>
              registrarReporte
                ? guardarYAprobarReporteRegistrado()
                : estadoCreado
                ? cerrarReportes()
                : setModalAlerta(false)
            }
          >
            Si, cerrar
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={verAlertConfirmarGuardar}
        titulo={'Confirmar acción'}
        texto={`¿Está 
        seguro de guardar el reporte emitido, considerando que luego de guardar deberá realizar la aprobación con Ciudadanía Digital?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => setVerAlertConfirmarGuardar(false)}
          >
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={confimarGuardar}>
            Confirmar
          </Button>
        </Grid>
      </AlertDialog>

      <AlertDialog
        isOpen={modalGuardar}
        titulo={`Confirmar acción`}
        texto={`¿Está seguro de guardar el reporte emitido, considerando que luego de  
guardar deberá realizar la aprobación con Ciudadanía Digital?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'text'}
            onClick={() => setModalGuardar(false)}
          >
            No
          </Button>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'contained'}
            onClick={() =>
              registrarReporte
                ? guardarReporteRegistrado()
                : guardarReporteGenerado()
            }
          >
            Sí, guardar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            {!estadosCerradoAprobado && (
              <>
                <Box height={'10px'} />
                <Grid
                  container
                  direction="row"
                  spacing={{ xs: 2, sm: 1, md: 2 }}
                >
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputDropdown
                      control={control}
                      name="tipoFuncionario"
                      label="Tipo funcionario"
                      // TODO: hacer que "TODOS" este seleccionado por defecto
                      id="tipoFuncionario"
                      options={opcionesGrupo.map((opcionGrupo) => ({
                        label: opcionGrupo.nombre,
                        key: opcionGrupo.id,
                        value: opcionGrupo.id,
                      }))}
                      rules={{
                        required: 'Este campo es requerido',
                      }}
                    />
                  </Grid>
                  {!reporte && rangoPeriodo && (
                    <Grid item xs={12} sm={12} md={6}>
                      <FormInputDropdown
                        id={'mesdecierre'}
                        control={control}
                        name="mes"
                        label="Mes de cierre"
                        disabled={loadingModal}
                        onChange={modificarFechas}
                        options={periodos.map((m) => ({
                          key: m.id,
                          value: m.id,
                          label: `${
                            m.gestion
                          }/${LibreriaCadena.formatearTextoMayusculas(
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
                  )}
                </Grid>
                <Box height={'10px'} />
                {registrarReporte && (
                  <Grid item xs={12} sm={12} md={6} pt={{ xs: 2, md: 0 }}>
                    <FormInputFileVerificacion
                      id="documento"
                      control={control}
                      label=""
                      name="adjunto"
                      tiposPermitidos={['pdf']}
                      funcVerificacion={verificacionPeticion}
                      tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                      limite={configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS}
                      verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
                      rules={{ required: 'Debe adjuntar un archivo' }}
                    />
                    {errors.adjunto && (
                      <FormHelperText error>
                        {errors.adjunto.message}
                      </FormHelperText>
                    )}
                  </Grid>
                )}
              </>
            )}
            <Box height={'10px'} />
            <Grid container spacing={{ xs: 2, sm: 1, md: 2 }}>
              {!estadosCerradoAprobado && (
                <>
                  {estadoAprobado && (
                    <Grid item xs={2} sm={2} md={2}>
                      <Typography
                        sx={{ fontWeight: 'medium' }}
                        align={'center'}
                        variant={'subtitle2'}
                      >
                        Usuarios aprobadores
                      </Typography>
                      {usuariosAprobaron.map((d, index) => (
                        <CardActionArea
                          key={`${d.nombre} ${index}`}
                          sx={{ my: 1 }}
                        >
                          {ContenidoCardFilePreview({
                            nombre: `${d.nombres} ${d.primer_apellido} ${d.segundo_apellido}`,
                            icono: 'face',
                          })}
                        </CardActionArea>
                      ))}
                    </Grid>
                  )}
                  <Grid
                    item
                    xs={estadoAprobado ? 10 : 12}
                    sm={estadoAprobado ? 10 : 12}
                    md={estadoAprobado ? 10 : 12}
                  >
                    {pdfBase && <PdfPreview archivo={archivo} />}
                  </Grid>
                </>
              )}
              {estadosCerradoAprobado && (
                <>
                  {usuariosAprobaron.length > 0 && (
                    <Grid item xs={2} sm={2} md={2}>
                      <Typography
                        sx={{ fontWeight: 'medium' }}
                        align={'center'}
                        variant={'subtitle2'}
                      >
                        Usuarios aprobadores
                      </Typography>
                      {usuariosAprobaron.map((d, index) => (
                        <CardActionArea
                          key={`${d.nombre} ${index}`}
                          sx={{ my: 1 }}
                        >
                          {ContenidoCardFilePreview({
                            nombre: `${d.nombres} ${d.primer_apellido} ${d.segundo_apellido}`,
                            icono: 'face',
                          })}
                        </CardActionArea>
                      ))}
                    </Grid>
                  )}
                  <Grid
                    item
                    xs={estadoAprobado ? 10 : 12}
                    sm={estadoAprobado ? 10 : 12}
                    md={estadoAprobado ? 10 : 12}
                  >
                    <PdfPreview archivo={archivoRecuperado} />
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            onClick={cancelar}
          >
            {reporte?.estado === EstadosReportes.CERRADO
              ? 'Cerrar'
              : 'Cancelar'}
          </Button>
          <>
            {estadoCreado && (
              <Button
                variant={'contained'}
                sx={{ boxShadow: 2 }}
                disabled={loadingModal}
                onClick={() => setModalAlerta(true)}
              >
                Cerrar reporte
              </Button>
            )}
            {!reporte && (
              <>
                {botonPrevisualizar && !registrarReporte && (
                  <Button
                    variant="contained"
                    sx={{ boxShadow: 2 }}
                    disabled={loadingModal}
                    type={'submit'}
                    onClick={() => setAccionFormulario('previsualizar')}
                  >
                    Previsualizar
                  </Button>
                )}
                {(botonGuardar || registrarReporte) && (
                  <Stack direction="row" spacing={1}>
                    {!registrarReporte && (
                      <BotonDescargarReporte
                        obtenerTipoArchivo={setTipoDescarga}
                        disabled={loadingModal}
                      />
                    )}
                    <Button
                      variant={
                        registrarReporte
                          ? ConfiguracionAplicacion.CIUDADANIA ===
                            Constantes.configuracionAplicacion
                            ? 'text'
                            : 'contained'
                          : 'contained'
                      }
                      sx={{ boxShadow: 2 }}
                      disabled={loadingModal}
                      onClick={() => setAccionFormulario('guardar')}
                      type={'submit'}
                    >
                      Guardar
                    </Button>
                    {((estadoCerrado && existeDocumento) || registrarReporte) &&
                      Constantes.configuracionAplicacion ===
                        ConfiguracionAplicacion.CIUDADANIA && (
                        <Button
                          variant={'contained'}
                          sx={{ boxShadow: 2 }}
                          disabled={loadingModal}
                          onClick={() => setAccionFormulario('ciudadania')}
                          type="submit"
                        >
                          Aprobar con ciudadanía
                        </Button>
                      )}
                  </Stack>
                )}
              </>
            )}
          </>
        </CustomDialogActions>
      </form>
    </>
  )
}
