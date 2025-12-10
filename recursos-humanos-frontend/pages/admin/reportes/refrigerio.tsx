import type { NextPage } from 'next'
import {
  Button,
  DialogContent,
  Grid,
  Link,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../../context/auth'
import { LayoutUser } from '../../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  EstadosReportes,
} from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import {
  DocumentoReporteType,
  FechaCorteType,
  RegistroReporteAsistencia,
} from '../../../modules/admin/reportes/types/reportesCRUDTypes'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { VistaModalRefrigerioReporte } from '../../../modules/admin/reportes/ui/ModalRefrigerioRefrigerio'

const Reportes: NextPage = () => {
  const [listaPeriodos, setListaPeriodos] = useState<
    RegistroReporteAsistencia[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)
  const [archivo, setArchivo] = useState<string>('')

  const { Alerta } = useAlerts()
  const [errorReportesDatos, setErrorReportesDatos] = useState<any>()

  const [registrarReporte, setRegistrarReporte] = useState(false)

  const [modaReporte, setModalReporte] = useState(false)

  const [fechaCorteEdicion, setFechaCorteEdicion] = useState<
    FechaCorteType | undefined
  >()

  const [reporteEdicion, setReporteEdicion] = useState<
    DocumentoReporteType | undefined
  >()

  const [mostrarAlertaEliminarReporte, setMostrarAlertaEliminarReporte] =
    useState(false)
  const [mostrarPrevisualizacionPDF, setMostrarPrevisualizacionPDF] =
    useState(false)
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroFeriado, setFiltroFeriado] = useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroFeriados, setMostrarFiltroFeriados] = useState(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'no', nombre: 'Nro.' },
    { campo: 'periodo', nombre: 'Periodo de Reporte' },
    { campo: 'tipoReporte', nombre: 'Tipo de Funcionario' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'fechaCreacion', nombre: 'Fecha de Creación' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const armarBandejaRefrigerio = () => {
    const resultado: Array<Array<ReactNode>> = []
    let index = 1

    for (const documento of listaPeriodos) {
      const estadoDocumento =
        documento?.estado === EstadosReportes.APROBADO_CD ||
        documento?.estado === EstadosReportes.CERRADO ||
        documento?.estado === EstadosReportes.SOLICITADO

      const fila: Array<ReactNode> = [
        <Typography key={`${documento.id}-no`} variant="subtitle2">
          {index}
        </Typography>,

        <Typography key={`${documento.id}-periodo`} variant="subtitle2">
          {`${
            documento.fechaCorte.gestion
          }/${LibreriaCadena.formatearTextoMayusculas(
            LibreriaFechas.obtenerNombreMesPorNumero(
              Number(documento.fechaCorte.mes)
            )
          )}`}
        </Typography>,

        <Typography key={`${documento.id}-tipo`} variant="subtitle2">
          {documento.tipoReporte}
        </Typography>,

        <Typography key={`${documento.id}-estado`} variant="subtitle2">
          {LibreriaCadena.reemplazarGuionBajoPorEspacio(documento.estado)}
        </Typography>,

        <Typography key={`${documento.id}-fechaCreacion`} variant="subtitle2">
          {LibreriaFechas.formatearDDMMYYYY(documento.fechaCreacion)}
        </Typography>,
        <Grid key={`${documento.id}-acciones`}>
          {permisos.read &&
            documento.estado === EstadosReportes.CERRADO &&
            ConfiguracionAplicacion.CIUDADANIA ===
              Constantes.configuracionAplicacion &&
            documento.transactionCode !== null && (
              <Link
                href={`${documento.urlVerificacionAprobacion}`}
                target="_blank"
                rel="noreferrer"
              >
                <IconoTooltip
                  id="flujoReportes"
                  name="Flujo"
                  titulo={
                    !documento.existeAdjunto
                      ? 'No se puede verificar'
                      : 'Verificar aprobación'
                  }
                  color="primary"
                  accion={() => {}}
                  icono={'policy'}
                  desactivado={!documento.existeAdjunto}
                />
              </Link>
            )}

          {permisos.update && (
            <IconoTooltip
              id="flujoReportes"
              name="Flujo"
              titulo={
                !documento.existeAdjunto
                  ? 'Reporte Inexistente'
                  : documento.estado === EstadosReportes.CREADO
                  ? 'Cerrar Reporte'
                  : 'Ver Detalle Reporte'
              }
              color="primary"
              accion={() => {
                setReporteEdicion(documento)
                setFechaCorteEdicion(documento.fechaCorte)
                setModalReporte(true)
              }}
              icono={
                documento.estado === EstadosReportes.CREADO
                  ? 'lock'
                  : 'picture_as_pdf'
              }
              desactivado={!documento.existeAdjunto}
            />
          )}

          {permisos.read && documento.estado !== EstadosReportes.CERRADO && (
            <IconoTooltip
              id="previsualizarPDF"
              name="Ver reporte"
              titulo={
                documento.existeAdjunto ? 'Ver Reporte' : 'Reporte Inexistente'
              }
              color="primary"
              accion={() => {
                obtenerDocumentoPorNombre(documento.nombre)
                verPrevisualizacionPDF()
              }}
              icono="picture_as_pdf"
              desactivado={!documento.existeAdjunto}
            />
          )}

          {permisos.delete && !estadoDocumento && (
            <IconoTooltip
              id="eliminarReporte"
              titulo="Eliminar Reporte"
              color="error"
              accion={() =>
                eliminarReporteModal(documento.fechaCorte, documento)
              }
              icono="delete"
              name="Eliminar reporte"
            />
          )}
        </Grid>,
      ]
      resultado.push(fila)
      index++
    }

    return resultado
  }

  const contenidoTabla: Array<Array<ReactNode>> = armarBandejaRefrigerio()

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarBandeja'}
      titulo={'Actualizar'}
      key={`accionActualizarBandeja`}
      accion={async () => {
        await obtenerReportePeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de reportes'}
    />,
    permisos.create && (
      <IconoBoton
        id={'accionGenerarReporteBoton'}
        key={`accionGenerarReporteBoton`}
        variant={'text'}
        accion={() => {
          agregarReporteModal(false)
        }}
        texto={'Generar Reporte'}
        descripcion={'Generar Reporte'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
    permisos.create && (
      <IconoBoton
        id={'accionRegistrarReporteBoton'}
        key={`accionRegistrarReporteBoton`}
        variant={'contained'}
        accion={() => {
          agregarReporteModal(true)
        }}
        texto={'Registrar Reporte'}
        descripcion={'Registrar Reporte'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const obtenerDocumentoPorNombre = async (nombreArchivo: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/reporte/${nombreArchivo}`,
        responseType: 'blob',
      })
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      )
      setArchivo(url)
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerReportePeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/consolidado-refrigerio`,
        params: {
          limite,
          pagina,
        },
      })
      setListaPeriodos(respuesta?.datos.filas)
      setTotal(respuesta.datos.total)
      setErrorReportesDatos(null)
    } catch (e) {
      imprimir(`Error al obtener reportes`, e)
      setErrorReportesDatos(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const eliminarReportePeticion = async (reporte: DocumentoReporteType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/${reporte.id}`,
        tipo: 'delete',
        body: {
          idDocumento: reporte.id,
          documento: {
            estado: reporte.estado,
            nombre: reporte.nombre,
          },
        },
      })
      imprimir(`respuesta eliminar reporte: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerReportePeticion()
    } catch (e) {
      imprimir(`Error al eliminar reporte`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerDepartamentosPeticion = async () => {
    try {
    } catch (e) {
      imprimir(`Error al obtener`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const agregarReporteModal = (registrar: boolean) => {
    setRegistrarReporte(registrar)
    setReporteEdicion(undefined)
    setModalReporte(true)
  }

  const cerrarModalReporte = async () => {
    setModalReporte(false)
    await delay(500)
    setReporteEdicion(undefined)
    setFechaCorteEdicion(undefined)
    setRegistrarReporte(false)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerReportePeticion()
      obtenerDepartamentosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroFeriado])

  useEffect(() => {
    if (!mostrarFiltroFeriados) {
      setFiltroFeriado('')
    }
  }, [mostrarFiltroFeriados])

  const eliminarReporteModal = (
    periodo: FechaCorteType,
    reporte: DocumentoReporteType
  ) => {
    setFechaCorteEdicion(periodo)
    setReporteEdicion(reporte)
    setMostrarAlertaEliminarReporte(true)
  }

  const aceptarAlertaEliminarReporte = async () => {
    setMostrarAlertaEliminarReporte(false)
    if (reporteEdicion) {
      await eliminarReportePeticion(reporteEdicion)
    }
  }

  const cancelarAlertaEliminarReporte = () => {
    setMostrarAlertaEliminarReporte(false)
    setReporteEdicion(undefined)
  }

  const verPrevisualizacionPDF = () => {
    setMostrarPrevisualizacionPDF(true)
  }

  const cerrarPrevisualizacionPDF = () => {
    setMostrarPrevisualizacionPDF(false)
    setArchivo('')
  }

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEliminarReporte}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de eliminar el reporte de ${
          reporteEdicion?.tipoReporte
        } de ${
          fechaCorteEdicion?.gestion
        }/${LibreriaCadena.formatearTextoMayusculas(
          LibreriaFechas.obtenerNombreMesPorNumero(
            Number(fechaCorteEdicion?.mes)
          )
        )}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'text'}
            onClick={cancelarAlertaEliminarReporte}
          >
            No
          </Button>
          <Button
            sx={{ boxShadow: 2 }}
            variant={'contained'}
            onClick={aceptarAlertaEliminarReporte}
            color="error"
          >
            Sí, eliminar
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={mostrarPrevisualizacionPDF}
        handleClose={cerrarPrevisualizacionPDF}
        title={'Reporte'}
        maxWidth="lg"
      >
        <DialogContent>
          <Grid item xs={8}>
            <iframe
              title={'Reporte'}
              src={archivo}
              width="100%"
              height="450px"
            />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button variant={'outlined'} onClick={cerrarPrevisualizacionPDF}>
            Cerrar
          </Button>
        </CustomDialogActions>
      </CustomDialog>
      <CustomDialog
        maxWidth="lg"
        isOpen={modaReporte}
        handleClose={cerrarModalReporte}
        disableBackdropClick={true}
        title={
          reporteEdicion?.estado
            ? reporteEdicion?.estado === EstadosReportes.CREADO
              ? 'Cerrar Reporte'
              : reporteEdicion?.estado === EstadosReportes.CERRADO
              ? 'Reporte Cerrado'
              : ''
            : registrarReporte
            ? 'Registrar reporte de refrigerios'
            : 'Generar reporte de refrigerios'
        }
      >
        <VistaModalRefrigerioReporte
          fechaCorte={fechaCorteEdicion!}
          reporte={reporteEdicion!}
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerReportePeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
          registrarReporte={registrarReporte}
        />
      </CustomDialog>
      <LayoutUser title={`Consolidado de Asistencia - ${siteName()}`}>
        <CustomDataTable
          titulo={'Refrigerios'}
          error={!!errorReportesDatos}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
        ></CustomDataTable>
      </LayoutUser>
    </>
  )
}

export default Reportes
