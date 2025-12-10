import type { NextPage } from 'next'
import {
  Button,
  Chip,
  DialogContent,
  Grid,
  Stack,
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
import { Constantes, EstadosReportes } from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import {
  DocumentoReporteType,
  ReporteSaldovacacionesType,
} from '../../../modules/admin/reportes/types/reportesCRUDTypes'
import CustomDialogActions from '../../../common/components/ui/CustomDialogActions'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { VistaModalSaldoDeVacaciones } from '@/modules/admin/reportes/ui/ModalSaldoDeVacaciones'

const Reportes: NextPage = () => {
  const [listaReporteSaldoVacaciones, setListaReportesSaldoVacaciones] =
    useState<ReporteSaldovacacionesType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [archivo, setArchivo] = useState<string>('')

  const { Alerta } = useAlerts()
  const [errorReportesDatos, setErrorReportesDatos] = useState<any>()

  const [modaReporte, setModalReporte] = useState(false)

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
    { campo: 'gestion', nombre: 'Gestiónes' },
    { campo: 'unidades', nombre: 'Unidades Organizacionales' },
    { campo: 'areas', nombre: 'Areas' },
    { campo: 'fecha generacion', nombre: 'Fecha de Generación' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const armarBandejaRefrigerio = () => {
    const content: Array<Array<ReactNode>> = []
    let index = 1
    for (const documento of listaReporteSaldoVacaciones) {
      const estadoDocumento =
        documento.estado === EstadosReportes.APROBADO_CD ||
        documento.estado === EstadosReportes.CERRADO ||
        documento.estado === EstadosReportes.SOLICITADO
      content.push([
        <Typography
          key={`${documento.id}-no`}
          variant={'subtitle2'}
        >{`${index}`}</Typography>,

        <Typography key={`${documento.id}-Gestion`} variant="subtitle2">
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {documento.metadatos?.gestiones?.includes('-1') ? (
              <Tooltip key={'todos'} title={'Todas las gestiones'} arrow>
                <Chip
                  key={`${documento.id}-gestion-todos`}
                  label="TODOS"
                  color="secondary"
                  size="medium"
                  variant="outlined"
                  sx={{
                    fontSize: '0.75rem',
                    height: 22,
                    borderRadius: '6px',
                    px: 1,
                    width: 'fit-content',
                  }}
                />
              </Tooltip>
            ) : (
              documento.metadatos?.gestiones?.map(
                (gestion: string, index: number) => (
                  <Tooltip key={'todos'} title={gestion} arrow>
                    <Chip
                      key={`${documento.id}-gestion-${index}`}
                      label={gestion}
                      variant="outlined"
                      color="primary"
                      size="medium"
                      sx={{
                        fontSize: '0.75rem',
                        height: 22,
                        borderRadius: '6px',
                        px: 1,
                        width: 'fit-content',
                      }}
                    />
                  </Tooltip>
                )
              )
            )}
          </Stack>
        </Typography>,
        <Typography key={`${documento.id}-Unidades`} variant="subtitle2">
          <Stack direction="column" spacing={0.5}>
            {documento.metadatos?.unidades?.some((u: any) => u.id === '-1') ? (
              <Tooltip key={'todos'} title={'Todas las unidades'} arrow>
                <Chip
                  key={`${documento.id}-unidades-todas`}
                  label="TODAS"
                  color="secondary"
                  size="small"
                  sx={{
                    fontSize: '0.75rem',
                    height: 22,
                    borderRadius: '6px',
                    px: 1,
                    width: 'fit-content',
                  }}
                />
              </Tooltip>
            ) : (
              documento.metadatos?.unidades?.map(
                (
                  unidad: { id: string; sigla: string; nombre: string },
                  index: number
                ) => (
                  <Tooltip
                    key={`${unidad.id}-${unidad.sigla}`}
                    title={unidad.sigla}
                    arrow
                  >
                    <Chip
                      key={`${documento.id}-unidades-${unidad.id}-${index}`}
                      label={unidad.nombre}
                      variant="outlined"
                      color="default"
                      size="small"
                      sx={{
                        fontSize: '0.75rem',
                        height: 22,
                        borderRadius: '6px',
                        px: 1,
                        width: 'fit-content',
                      }}
                    />
                  </Tooltip>
                )
              )
            )}
          </Stack>
        </Typography>,
        <Typography key={`${documento.id}-Unidades`} variant="subtitle2">
          <Stack direction="column" spacing={0.5}>
            {documento.metadatos?.unidades?.some((u: any) => u.id === '-1') ? (
              <Tooltip key={'todos'} title={'Todas las unidades'} arrow>
                <Chip
                  key={`${documento.id}-unidades-todas`}
                  label="TODAS"
                  color="secondary"
                  size="small"
                  sx={{
                    fontSize: '0.75rem',
                    height: 22,
                    borderRadius: '6px',
                    px: 1,
                    width: 'fit-content',
                  }}
                />
              </Tooltip>
            ) : (
              documento.metadatos?.areas?.map(
                (
                  unidad: { id: string; sigla: string; nombre: string },
                  index: number
                ) => (
                  <Tooltip
                    key={`${unidad.id}-${unidad.sigla}`}
                    title={unidad.sigla}
                    arrow
                  >
                    <Chip
                      key={`${documento.id}-unidades-${unidad.id}-${index}`}
                      label={unidad.nombre}
                      variant="outlined"
                      color="default"
                      size="small"
                      sx={{
                        fontSize: '0.75rem',
                        height: 22,
                        borderRadius: '6px',
                        px: 1,
                        width: 'fit-content',
                      }}
                    />
                  </Tooltip>
                )
              )
            )}
          </Stack>
        </Typography>,

        <Typography
          key={`${documento.gestion.id}-${documento.id}- fecha creación`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(documento.fechaCreacion)}
        </Typography>,
        <Grid key={`${documento.gestion.id}-${documento.id}-acciones`}>
          {permisos.read && (
            <IconoTooltip
              id={'previsualizarPDF'}
              name={'Ver reporte'}
              titulo={
                documento.archivoExiste ? 'Ver Reporte' : 'Reporte Inexistente'
              }
              color={'primary'}
              accion={() => {
                obtenerDocumentoPorNombre(documento.nombre)
                verPrevisualizacionPDF()
                imprimir(`Descargamos`)
              }}
              icono={'picture_as_pdf'}
              desactivado={!documento.archivoExiste ? true : false}
            />
          )}
          {permisos.delete && !estadoDocumento && (
            <IconoTooltip
              id={'eliminarReporte'}
              titulo={'Eliminar Reporte'}
              color={'error'}
              accion={() => {
                eliminarReporteModal(documento)
                imprimir(
                  `Eliminaremos el reporte ${documento.gestion.periodo}-${documento.gestion.version}
                  }`
                )
              }}
              icono={'delete'}
              name={'Eliminar reporte'}
            />
          )}
        </Grid>,
      ])
      index++
    }
    return content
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
        variant={'contained'}
        accion={() => {
          agregarReporteModal()
        }}
        texto={'Generar Reporte'}
        descripcion={'Generar Reporte'}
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
        url: `${Constantes.baseUrl}/reporte/saldo-vacaciones`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setListaReportesSaldoVacaciones(respuesta?.datos.filas)
      setTotal(respuesta?.datos.total)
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite])

  const eliminarReporteModal = (
    // gestion: reportesEstructuraOrganizacional,
    reporte: DocumentoReporteType
  ) => {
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
            variant={'contained'}
            onClick={aceptarAlertaEliminarReporte}
            color="error"
          >
            Si, eliminar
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
        <VistaModalSaldoDeVacaciones
          accionCorrecta={() => {
            cerrarModalReporte().finally()
            obtenerReportePeticion().finally()
          }}
          accionCancelar={cerrarModalReporte}
        />
      </CustomDialog>
      <LayoutUser title={`Consolidado de Asistencia - ${siteName()}`}>
        <CustomDataTable
          titulo={'Saldo de Vacaciones'}
          error={!!errorReportesDatos}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
        />
      </LayoutUser>
    </>
  )
}

export default Reportes
