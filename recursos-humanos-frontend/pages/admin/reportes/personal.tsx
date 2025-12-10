import type { NextPage } from 'next'
import {
  Button,
  DialogContent,
  Grid,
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
import { RegistroReportePersonal } from '../../../modules/admin/reportes/types/reportesCRUDTypes'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { VistaModalReportePersonal } from '@/modules/admin/reportes/ui/ModalReportePersonal'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const Reportes: NextPage = () => {
  const [listaReportesPersonal, setListaReportesPersonal] = useState<
    RegistroReportePersonal[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)
  const [archivo, setArchivo] = useState<string>('')

  const { Alerta } = useAlerts()
  const [errorReportesDatos, setErrorReportesDatos] = useState<any>()

  const [modaReporte, setModalReporte] = useState(false)

  const [reporteEdicion, setReporteEdicion] = useState<
    RegistroReportePersonal | undefined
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
    { campo: 'fechaGeneracion', nombre: 'Fecha de Generación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<Array<ReactNode>> = listaReportesPersonal?.map(
    (registro, indexReporte) => {
      return [
        <Typography
          key={`${registro.id}-${indexReporte}-no`}
          variant={'subtitle2'}
        >{`${indexReporte + 1}`}</Typography>,
        <Typography
          key={`${registro.id}-${indexReporte}-fechaCreacion`}
          variant={'subtitle2'}
        >
          {`${registro.fechaCreacion}`}
        </Typography>,
        <Typography
          key={`${registro.id}-${indexReporte}-estado`}
          variant={'subtitle2'}
        >
          {`${LibreriaCadena.reemplazarGuionBajoPorEspacio(registro.estado)}`}
        </Typography>,
        <Grid key={`${registro.id}-${indexReporte}-acciones`}>
          {permisos.read && (
            <IconoTooltip
              id={'previsualizarPDF'}
              name={'Ver reporte'}
              titulo={
                registro.archivoExiste ? 'Ver Reporte' : 'Reporte Inexistente'
              }
              color={'primary'}
              accion={() => {
                obtenerDocumentoPorNombre(registro.nombre)
                verPrevisualizacionPDF()
                imprimir(`Descargamos`)
              }}
              icono={'picture_as_pdf'}
              desactivado={!registro.archivoExiste ? true : false}
            />
          )}
          {permisos.delete && (
            <IconoTooltip
              id={'eliminarReporte'}
              titulo={'Eliminar Reporte'}
              color={'error'}
              accion={() => {
                eliminarReporteModal(registro)
              }}
              icono={'delete'}
              name={'Eliminar reporte'}
            />
          )}
        </Grid>,
      ]
    }
  )
  const acciones: Array<ReactNode> = [
    permisos.update && (
      <IconoTooltip
        id={'actualizarBandeja'}
        titulo={'Actualizar'}
        key={`accionActualizarBandeja`}
        accion={async () => {
          await obtenerListaReportesPeticion()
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

  const obtenerListaReportesPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/personal`,
        params: {
          limite: limite,
          pagina: pagina,
        },
      })
      setListaReportesPersonal(respuesta?.datos.filas)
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

  const eliminarReportePeticion = async (reporte: RegistroReportePersonal) => {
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
      await obtenerListaReportesPeticion()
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
      obtenerListaReportesPeticion()
      obtenerDepartamentosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroFeriado])

  useEffect(() => {
    if (!mostrarFiltroFeriados) {
      setFiltroFeriado('')
    }
  }, [mostrarFiltroFeriados])

  const eliminarReporteModal = (reporte: RegistroReportePersonal) => {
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
        <VistaModalReportePersonal
          reporte={reporteEdicion!}
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerListaReportesPeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
        />
      </CustomDialog>
      <LayoutUser title={`Reporte de Personal - ${siteName()}`}>
        <CustomDataTable
          titulo={'Reporte de Personal'}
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
