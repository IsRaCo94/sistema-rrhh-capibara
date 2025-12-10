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
import { Constantes, Estados, Roles } from '../../../../../../config'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { delay, InterpreteMensajes } from '../../../../../../common/utils'
import { Paginacion } from '../../../../../../common/components/ui/Paginacion'
import { ColumnaType } from '../../../../../../common/types'
import { IconoBoton } from '../../../../../../common/components/ui/botones/IconoBoton'
import { FormEstudiosAcademicos } from './formEstudiosAcademicos'
import PdfPreview from '../../../../../../common/components/ui/preview/PdfPreview'
import { DocumentoType } from '../../../../permisos/types/permisosCRUDTypes'
import { ArchivoType } from '../../../../../../common/components/ui/form'
import { useAuth } from '../../../../../../context/auth'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'

interface EstudiosAcademicosType {
  idFichaPersonal?: string
}

export const EstudiosAcademicos = ({
  idFichaPersonal,
}: EstudiosAcademicosType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [verPdf, setVerPdf] = useState<boolean>(false)
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [estudioAcademico, setEstudioAcademico] =
    useState<EstudiosAcademicosCRUDType | null>(null)

  const [
    mostrarAlertaEstadoEstudioAcademico,
    setMostrarAlertaEstadoEstudioAcademico,
  ] = useState(false)

  const cambiarEstadoEstudioAcademicoModal = async (
    estudio: EstudiosAcademicosCRUDType
  ) => {
    setEstudioAcademico(estudio)
    setMostrarAlertaEstadoEstudioAcademico(true)
  }

  const cancelarAlertaEstadoEstudioAcademico = async () => {
    setMostrarAlertaEstadoEstudioAcademico(false)
    await delay(500)
    setEstudioAcademico(null)
  }

  const aceptarAlertaEstadoEstudioAcademico = async () => {
    setMostrarAlertaEstadoEstudioAcademico(false)
    if (estudioAcademico) {
      await cambiarEstadoEstudioAcademicoPeticion(estudioAcademico)
    }
    setEstudioAcademico(null)
  }

  const [actualizar, setActualizar] = useState(false)

  const [loading, setLoading] = useState<boolean>(false)
  const [verForm, setVerForm] = useState<boolean>(false)
  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarEstudiosAcademicos'}
      titulo={'Actualizar'}
      key={`actualizarEstudiosAcademicos`}
      accion={async () => {
        await obtenerEstudiosAcademicos()
      }}
      icono={'refresh'}
      name={'Actualizar Estudios Academicos'}
    />,
    estaAutenticado && rolUsuario?.idRol === Roles.USUARIO && (
      <IconoBoton
        key={`agregaEstudiaAcademico`}
        id={'agregarEstudioAcademico'}
        texto={'Agregar'}
        descripcion={'Agregar Estudio Academico'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          setVerForm(true)
        }}
      />
    ),
  ]

  const [estudiosAcademicos, setEstudiosAcademicos] = useState<
    Array<EstudiosAcademicosCRUDType>
  >([])
  const contenidoTabla: Array<Array<ReactNode>> = estudiosAcademicos.map(
    (estudio, indexEstudio) => {
      const fila = [
        <Typography
          key={`${estudio.id}-${indexEstudio}-tipo`}
          variant={'subtitle2'}
        >
          {estudio.nivel}
        </Typography>,
        <Typography
          key={`${estudio.id}-${indexEstudio}-otro`}
          variant={'subtitle2'}
        >
          {estudio.otro ? estudio.otro : '-'}
        </Typography>,
        <Typography
          key={`${estudio.id}-${indexEstudio}-nombre`}
          variant={'subtitle2'}
        >
          {estudio.areaEstudio}
        </Typography>,
        <Typography
          key={`${estudio.id}-${indexEstudio}-fechaEmision`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(estudio.fechaEmision)}
        </Typography>,
        <Typography
          key={`${estudio.id}-${indexEstudio}-institucion`}
          variant={'subtitle2'}
        >
          {estudio.institucion}
        </Typography>,
        <Typography
          key={`${estudio.id}-${indexEstudio}-estado`}
          variant={'subtitle2'}
        >
          {estudio.estado}
        </Typography>,
        <Grid key={`${estudio.id}-${indexEstudio}-acciones`}>
          <IconoTooltip
            id={'verPDF'}
            color={'primary'}
            titulo={'Ver PDF'}
            accion={() => {
              verPdfFunction(estudio)
            }}
            icono={'picture_as_pdf'}
            name={'verPDf'}
          />

          {estaAutenticado && rolUsuario?.idRol === Roles.USUARIO && (
            <>
              <IconoTooltip
                id={'Editar'}
                color={'success'}
                titulo={'Editar'}
                accion={() => {
                  editarEstudio(estudio)
                }}
                icono={'edit'}
                name={'Editar'}
              />
              <IconoTooltip
                id={'estado'}
                titulo={
                  estudio.estado == Estados.ACTIVO ? 'Inactivar' : 'Activar'
                }
                color={estudio.estado == Estados.ACTIVO ? 'success' : 'error'}
                accion={async () => {
                  await cambiarEstadoEstudioAcademicoModal(estudio)
                }}
                icono={estudio.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
                name={
                  estudio.estado == 'ACTIVO'
                    ? 'Inactivar Usuario'
                    : 'Activar Usuario'
                }
              />
            </>
          )}
        </Grid>,
      ]
      return fila
    }
  )

  const columnas: Array<ColumnaType> = [
    { campo: 'nive/tipo estudio', nombre: 'Nivel o tipo estudio' },
    { campo: 'otro', nombre: 'Otro estudio' },
    { campo: 'Area de estudio', nombre: 'Área de estudio' },
    { campo: 'Fecha de Certificado', nombre: 'Fecha certificado' },
    {
      campo: 'Establecimiento de Estudio',
      nombre: 'Establecimiento de Estudio',
    },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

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
  const editarEstudio = (estudio: EstudiosAcademicosCRUDType) => {
    setEstudioAcademico(estudio)
    setVerForm(true)
  }
  const cancelarForm = () => {
    setEstudioAcademico(null)
    setVerForm(false)
    setVerPdf(false)
  }
  const acciconCorrecta = async () => {
    setEstudioAcademico(null)
    setVerForm(false)
    await obtenerEstudiosAcademicos()
  }

  const cambiarEstadoEstudioAcademicoPeticion = async (
    estudio: EstudiosAcademicosCRUDType
  ) => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos/activarDesactivar/${estudio.id}`,
        tipo: 'PATCH',
      })
      Alerta({
        mensaje: `Se ${
          estudio.estado === 'ACTIVO' ? 'inactivó' : 'activó'
        } el estudio académico seleccionado correctamente`,
        variant: 'success',
      })
    } catch (error) {
      imprimir(`Error al cambiar el estado del registro`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      await obtenerEstudiosAcademicos()
    }
  }

  const obtenerEstudiosAcademicos = async () => {
    setLoading(true)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/estudios-academicos/ficha-personal/academico/${idFichaPersonal}`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setEstudiosAcademicos(respuesta.datos.filas)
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
    if (actualizar) obtenerEstudiosAcademicos()
  }, [limite, pagina])

  useEffect(() => {
    obtenerEstudiosAcademicos()
    setActualizar(true)
  }, [])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoEstudioAcademico}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          estudioAcademico?.estado == 'ACTIVO' ? 'inactivar' : 'activar'
        } el estudio académico seleccionado?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarAlertaEstadoEstudioAcademico}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEstadoEstudioAcademico}
          >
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
                <FormEstudiosAcademicos
                  idFichaPersonal={idFichaPersonal}
                  accionCancelar={cancelarForm}
                  accionGuardar={acciconCorrecta}
                  estudioAcademico={
                    estudioAcademico ? estudioAcademico : undefined
                  }
                  titulo={`${
                    estudioAcademico ? 'Edición' : 'Registro'
                  } de Estudio Académico`}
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
