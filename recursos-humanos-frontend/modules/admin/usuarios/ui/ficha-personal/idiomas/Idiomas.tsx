import {
  Box,
  Button,
  Card,
  CardContent,
  DialogContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../../../common/components/ui'
import { ReactNode, useEffect, useState } from 'react'
import { EstudiosAcademicosCRUDType } from '../../../types/ficha-personal/fichaPersonalType'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { delay, InterpreteMensajes } from '../../../../../../common/utils'
import { Constantes, Estados, Roles } from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { Paginacion } from '../../../../../../common/components/ui/Paginacion'
import { IconoBoton } from '../../../../../../common/components/ui/botones/IconoBoton'
import { ColumnaType } from '../../../../../../common/types'
import { FormIdiomas } from './formIdiomas'
import { ArchivoType } from '../../../../../../common/components/ui/form'
import { DocumentoType } from '../../../../permisos/types/permisosCRUDTypes'
import PdfPreview from '../../../../../../common/components/ui/preview/PdfPreview'
import { useAuth } from '../../../../../../context/auth'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'

interface IdiomasType {
  idFichaPersonal?: string
}

export const Idiomas = ({ idFichaPersonal }: IdiomasType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [verForm, setVerForm] = useState<boolean>(false)
  const [idioma, setIdioma] = useState<EstudiosAcademicosCRUDType | null>(null)
  const [verPdf, setVerPdf] = useState<boolean>(false)
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [idiomas, setIdiomas] = useState<Array<EstudiosAcademicosCRUDType>>([])

  const [
    mostrarAlertaEstadoEstudioIdioma,
    setMostrarAlertaEstadoEstudioIdioma,
  ] = useState(false)

  const cambiarEstadoIdiomaModal = async (
    estudioIdioma: EstudiosAcademicosCRUDType
  ) => {
    setIdioma(estudioIdioma)
    setMostrarAlertaEstadoEstudioIdioma(true)
  }

  const cancelarAlertaEstadoIdioma = async () => {
    setMostrarAlertaEstadoEstudioIdioma(false)
    await delay(500)
    setIdioma(null)
  }

  const aceptarAlertaEstadoIdioma = async () => {
    setMostrarAlertaEstadoEstudioIdioma(false)
    if (idioma) {
      await cambiarEstadoIdiomaPeticion(idioma)
    }
    setIdioma(null)
  }

  const [actualizar, setActualizar] = useState(false)

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarIdiomas'}
      titulo={'Actualizar'}
      key={`actualizarIdiomas`}
      accion={async () => {
        await obtenerIdiomas()
      }}
      icono={'refresh'}
      name={'Actualizar Idiomas'}
    />,
    estaAutenticado && rolUsuario?.idRol === Roles.USUARIO && (
      <IconoBoton
        key={`agregaEstudiaIdioma`}
        id={'agregarEstudioIdioma'}
        texto={'Agregar'}
        descripcion={'Agregar Estudio Idioma'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          setVerForm(true)
        }}
      />
    ),
  ]
  const columnas: Array<ColumnaType> = [
    { campo: 'Nombre_idioma', nombre: 'Nombre de Idioma' },
    { campo: 'Otro', nombre: 'Otro Idioma' },
    { campo: 'Establecimiento Estudio', nombre: 'Establecimiento Estudio' },
    {
      campo: 'Fecha Certificado',
      nombre: 'Fecha cetificado',
    },
    { campo: 'Nivel Dominio', nombre: 'Nivel Dominio' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = idiomas.map(
    (idioma, indexIdioma) => {
      const fila = [
        <Typography
          key={`${idioma.id}-${indexIdioma}-idioma`}
          variant={'subtitle2'}
        >
          {idioma.areaEstudio}
        </Typography>,
        <Typography
          key={`${idioma.id}-${indexIdioma}-idioma`}
          variant={'subtitle2'}
        >
          {idioma.otro ? idioma.otro : '-'}
        </Typography>,
        <Typography
          key={`${idioma.id}-${indexIdioma}-institucion`}
          variant={'subtitle2'}
        >
          {idioma.institucion}
        </Typography>,
        <Typography
          key={`${idioma.id}-${indexIdioma}-fechaEmision`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(idioma.fechaEmision)}
        </Typography>,
        <Typography
          key={`${idioma.id}-${indexIdioma}-documento`}
          variant={'subtitle2'}
        >
          {idioma.nivel}
        </Typography>,
        <Typography
          key={`${idioma.id}-${indexIdioma}-estado`}
          variant={'subtitle2'}
        >
          {idioma.estado}
        </Typography>,
        <Grid key={`${idioma.id}-${indexIdioma}-accion`}>
          <IconoTooltip
            id={'verPdf'}
            color={'primary'}
            titulo={'Ver PDF'}
            accion={() => {
              verPdfFunction(idioma)
            }}
            icono={'picture_as_pdf'}
            name={'verPdf'}
          />
          {estaAutenticado && rolUsuario?.idRol === Roles.USUARIO && (
            <>
              <IconoTooltip
                id={'editar'}
                color={'success'}
                titulo={'editar'}
                accion={() => {
                  editarIdioma(idioma)
                }}
                icono={'edit'}
                name={'editar'}
              />
              <IconoTooltip
                key={`estado-${indexIdioma}`}
                titulo={
                  idioma.estado == Estados.ACTIVO ? 'Inactivar' : 'Activar'
                }
                color={idioma.estado == Estados.ACTIVO ? 'success' : 'error'}
                accion={async () => cambiarEstadoIdiomaModal(idioma)}
                icono={idioma.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
                name={''}
                id={''}
              />
            </>
          )}
        </Grid>,
      ]
      return fila
    }
  )

  const cancelForm = () => {
    setIdioma(null)
    setVerForm(false)
  }

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      if (adjunto) {
        const newFile: ArchivoType = {
          nombre: adjunto.name,
          espacio: adjunto.size,
          tipo: adjunto.type,
          imgUrlLocal: URL.createObjectURL(adjunto),
        }
        return newFile
      }
      return null
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const verPdfFunction = async (estudio: EstudiosAcademicosCRUDType) => {
    if (estudio.documento[0]) {
      const file = await obtenerDocumentoPorNombre(estudio.documento[0])
      if (file) {
        setPdf(file)
        setVerPdf(true)
      }
    }
  }
  const cancelVerPDF = () => {
    setPdf(null)
    setVerPdf(false)
  }
  const editarIdioma = (idioma: EstudiosAcademicosCRUDType) => {
    setIdioma(idioma)
    setVerForm(true)
  }

  const accionCorrecta = async () => {
    cancelForm()
    await obtenerIdiomas()
  }

  const cambiarEstadoIdiomaPeticion = async (
    idioma: EstudiosAcademicosCRUDType
  ) => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos/activarDesactivar/${idioma.id}`,
        tipo: 'PATCH',
      })
      Alerta({
        mensaje: `Se ${
          idioma.estado === 'ACTIVO' ? 'inactivó' : 'activó'
        } el estudio en idioma seleccionado correctamente`,
        variant: 'success',
      })
    } catch (error) {
      imprimir(`Error al cambiar el estado del registro`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      await obtenerIdiomas()
    }
  }

  const obtenerIdiomas = async () => {
    setLoading(true)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos/ficha-personal/idioma/${idFichaPersonal}`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setIdiomas(respuesta.datos.filas)
      setTotal(respuesta.datos.total)
    } catch (error) {
      imprimir(
        `Error al guardar o actualizar datos de estudios academicos`,
        error
      )
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (actualizar) obtenerIdiomas()
  }, [limite, pagina])

  useEffect(() => {
    obtenerIdiomas()
    setActualizar(true)
  }, [])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoEstudioIdioma}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          idioma?.estado == 'ACTIVO' ? 'inactivar' : 'activar'
        } el estudio en idioma seleccionado?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={cancelarAlertaEstadoIdioma}>
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={aceptarAlertaEstadoIdioma}>
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={verPdf}
        handleClose={cancelVerPDF}
        maxWidth="md"
        title={'Documento adjunto'}
      >
        <DialogContent>
          <Grid item xs={12}>
            <PdfPreview archivo={pdf} />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button variant={'outlined'} onClick={cancelVerPDF}>
            Cerrar
          </Button>
        </CustomDialogActions>
      </CustomDialog>
      {verForm ? (
        <Grid
          container
          item
          xs={12}
          justifyContent="center"
          alignItems="center"
        >
          <Card sx={{ borderRadius: '5px' }}>
            {idFichaPersonal && (
              <CardContent sx={{ m: xs ? undefined : 3 }}>
                <FormIdiomas
                  idFichaPersonal={idFichaPersonal}
                  accionCancelar={cancelForm}
                  accionGuardar={accionCorrecta}
                  idioma={idioma ? idioma : undefined}
                  titulo={`${
                    idioma ? 'Edición' : 'Registro'
                  } de estudio en idioma`}
                />
              </CardContent>
            )}
          </Card>
        </Grid>
      ) : (
        <Grid item container direction="row">
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
            }}
          >
            <CustomDataTable
              cargando={loading}
              acciones={acciones}
              columnas={columnas}
              contenidoTabla={contenidoTabla}
              paginacion={
                <Paginacion
                  pagina={pagina}
                  limite={limite}
                  total={total}
                  cambioPagina={setPagina}
                  cambioLimite={setLimite}
                />
              }
            />
          </Box>
        </Grid>
      )}
    </>
  )
}
