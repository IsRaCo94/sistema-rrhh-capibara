import type { NextPage } from 'next'
import {
  Button,
  DialogContent,
  Grid,
  Tooltip,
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
import { Constantes } from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { reporteBoletaSalidaReadType } from '../../../modules/admin/reportes/types/reportesCRUDTypes'
import { VistaModalBoletaDeSalida } from '../../../modules/admin/reportes/ui/ModalBoletaDeSalida'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const Reportes: NextPage = () => {
  const [listaReportesBoletaSalida, setListaPeriodos] = useState<
    reporteBoletaSalidaReadType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)
  const [archivo, setArchivo] = useState<string>('')

  const { Alerta } = useAlerts()
  const [errorReportesDatos, setErrorReportesDatos] = useState<any>()

  const [modaReporte, setModalReporte] = useState(false)

  const [reporteEdicion, setReporteEdicion] = useState<
    reporteBoletaSalidaReadType | undefined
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
    { campo: 'tipo funcionarios', nombre: 'Tipo Funcionarios' },
    { campo: 'unidad organizacional', nombre: 'Unidad Organizacional' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'fechaCreacion', nombre: 'Fecha de Creación' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<Array<ReactNode>> =
    listaReportesBoletaSalida?.map((reporteBoletaSalida, indexReporte) => {
      const entreFechas = `${reporteBoletaSalida.metadatos?.fechaInicial} - ${reporteBoletaSalida.metadatos?.fechaFinal}`
      const gestion = LibreriaFechas.convertirADayJs(
        reporteBoletaSalida.metadatos?.fechaFinal,
        'DD/MM/YYYY'
      ).year()

      return [
        <Typography
          key={`${reporteBoletaSalida.id}-${indexReporte}-no`}
          variant={'subtitle2'}
        >
          {`${indexReporte + 1}`}
        </Typography>,
        <Tooltip
          key={`${reporteBoletaSalida.id}-${indexReporte}-periodo`}
          title={entreFechas}
        >
          <Typography variant={'subtitle2'}>
            {reporteBoletaSalida.metadatos?.periodo
              ? `${gestion}/${reporteBoletaSalida.metadatos?.periodo}`
              : entreFechas}
          </Typography>
        </Tooltip>,
        <Typography
          key={`${reporteBoletaSalida.id}-${indexReporte}-tipoFuncionario`}
          variant={'subtitle2'}
        >
          {`${reporteBoletaSalida.metadatos?.tipoFuncionario}`}
        </Typography>,
        <Typography
          key={`${reporteBoletaSalida.id}-${indexReporte}-unidadOrganizacional`}
          variant={'subtitle2'}
        >
          {`${reporteBoletaSalida.metadatos?.unidadOrganizacional}`}
        </Typography>,
        <Typography
          key={`${reporteBoletaSalida.id}-${indexReporte}-estado`}
          variant={'subtitle2'}
        >
          {`${LibreriaCadena.reemplazarGuionBajoPorEspacio(
            reporteBoletaSalida.estado
          )}`}
        </Typography>,
        <Typography
          key={`${reporteBoletaSalida.id}-${indexReporte}-estado`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(reporteBoletaSalida.fechaCreacion)}
        </Typography>,
        <Grid key={`${reporteBoletaSalida.id}-${indexReporte}-acciones`}>
          {permisos.read && (
            <IconoTooltip
              id={'previsualizarPDF'}
              name={'Ver reporte'}
              titulo={
                reporteBoletaSalida.archivoExiste
                  ? 'Ver Reporte'
                  : 'Reporte Inexistente'
              }
              color={'primary'}
              accion={() => {
                obtenerDocumentoPorNombre(reporteBoletaSalida.nombre)
                verPrevisualizacionPDF()
                imprimir(`Descargamos`)
              }}
              icono={'picture_as_pdf'}
              desactivado={!reporteBoletaSalida.archivoExiste ? true : false}
            />
          )}
          {permisos.delete && (
            <IconoTooltip
              id={'eliminarReporte'}
              titulo={'Eliminar Reporte'}
              color={'error'}
              accion={() => {
                eliminarReporteModal(reporteBoletaSalida)
              }}
              icono={'delete'}
              name={'Eliminar reporte'}
            />
          )}
        </Grid>,
      ]
    })
  const acciones: Array<ReactNode> = [
    permisos.update && (
      <IconoTooltip
        id={'actualizarBandeja'}
        titulo={'Actualizar'}
        key={`accionActualizarBandeja`}
        accion={async () => {
          await obtenerReportePeticion()
        }}
        icono={'refresh'}
        name={'Actualizar lista de reportes'}
      />
    ),
    permisos.create && (
      <IconoBoton
        key={`accionGenerarReporteBoton`}
        id={'accionGenerarReporteBoton'}
        descripcion={'Generar Reporte'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          agregarReporteModal()
        }}
        texto="Nuevo Reporte"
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
        url: `${Constantes.baseUrl}/reporte/boletas-salida`,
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

  const eliminarReportePeticion = async (
    reporte: reporteBoletaSalidaReadType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/boletas-salida/${reporte.id}`,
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

  const agregarReporteModal = () => {
    setReporteEdicion(undefined)
    setModalReporte(true)
  }

  const cerrarModalReporte = async () => {
    setModalReporte(false)
    await delay(500)
    setReporteEdicion(undefined)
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

  const eliminarReporteModal = (reporte: reporteBoletaSalidaReadType) => {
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
        texto={`¿Está seguro de eliminar el reporte?`}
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
        title={'Generar Reporte'}
      >
        <VistaModalBoletaDeSalida
          reporte={reporteEdicion!}
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerReportePeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
        />
      </CustomDialog>
      <LayoutUser title={`Reporte de Boletas de Salida - ${siteName()}`}>
        <CustomDataTable
          titulo={'Reporte de Boletas de Salida'}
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
