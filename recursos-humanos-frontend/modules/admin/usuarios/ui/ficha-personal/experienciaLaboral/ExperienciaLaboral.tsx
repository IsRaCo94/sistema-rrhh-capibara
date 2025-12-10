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
import { ReactNode, useEffect, useState } from 'react'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../../../common/components/ui'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { delay, InterpreteMensajes } from '../../../../../../common/utils'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { Constantes, Estados, Roles } from '../../../../../../config'
import { Paginacion } from '../../../../../../common/components/ui/Paginacion'
import { IconoBoton } from '../../../../../../common/components/ui/botones/IconoBoton'
import { ColumnaType } from '../../../../../../common/types'
import { FormExperienciaLaboral } from './formExperienciaLaboral'
import { CrearEditarExperienciaLaboral } from '../../../types/ficha-personal/fichaPersonalType'
import { DocumentoType } from '../../../../permisos/types/permisosCRUDTypes'
import { ArchivoType } from '../../../../../../common/components/ui/form'
import PdfPreview from '../../../../../../common/components/ui/preview/PdfPreview'
import { useAuth } from '../../../../../../context/auth'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'

interface ExperienciaLaboralType {
  idFichaPersonal?: string
}

export const ExperienciaLaboral = ({
  idFichaPersonal,
}: ExperienciaLaboralType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [actualizar, setActualizar] = useState(false)
  const [total, setTotal] = useState<number>(0)
  const [verForm, setVerForm] = useState<boolean>(false)
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [experienciaLaboral, setExperienciaLaboral] =
    useState<CrearEditarExperienciaLaboral | null>(null)
  const [verPdf, setVerPdf] = useState<boolean>(false)
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [experienciasLaboral, setExperienciasLaboral] = useState<
    Array<CrearEditarExperienciaLaboral>
  >([])

  const [
    mostrarAlertaEstadoExperienaLaboral,
    setMostrarAlertaEstadoExperienciaLaboral,
  ] = useState(false)

  const cambiarEstadoExperienciaLaboralModal = async (
    experiencia: CrearEditarExperienciaLaboral
  ) => {
    setExperienciaLaboral(experiencia)
    setMostrarAlertaEstadoExperienciaLaboral(true)
  }

  const cancelarAlertaEstadoExperienciaLaboral = async () => {
    setMostrarAlertaEstadoExperienciaLaboral(false)
    await delay(500)
    setExperienciaLaboral(null)
  }

  const aceptarAlertaEstadoExperienciaLaboral = async () => {
    setMostrarAlertaEstadoExperienciaLaboral(false)
    if (experienciaLaboral) {
      await cambiarEstadoExperienciaLaboralPeticion(experienciaLaboral)
    }
    setExperienciaLaboral(null)
  }

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarExperienciaLaboral'}
      titulo={'Actualizar'}
      key={`actualizarExperienciaLaboral`}
      accion={async () => {
        await obtenerExperienciaLaboral()
      }}
      icono={'refresh'}
      name={'Actualizar Experiencia laboral'}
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

  const columnas: Array<ColumnaType> = [
    { campo: 'entidad', nombre: 'Nombre Entidad o Empresa' },
    { campo: 'Cargo', nombre: 'Cargo' },
    { campo: 'Pais', nombre: 'Pais' },
    {
      campo: 'Fecha inicio',
      nombre: 'Fecha Inicio',
    },
    {
      campo: 'Fecha fin',
      nombre: 'Fecha Fin',
    },
    {
      campo: 'tipoEntidad',
      nombre: 'Tipo Entidad',
    },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = experienciasLaboral.map(
    (experiencia, indexExperiencia) => {
      const fila = [
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-entidad`}
          variant={'subtitle2'}
        >
          {experiencia.entidad}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-cargo`}
          variant={'subtitle2'}
        >
          {experiencia.cargo}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-pais`}
          variant={'subtitle2'}
        >
          {typeof experiencia.pais === 'string' ? experiencia.pais : '-'}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-fechaInicio`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(experiencia.fechaInicio)}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-fechaFin`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(experiencia.fechaFin)}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-fechaFin`}
          variant={'subtitle2'}
        >
          {experiencia.tipoEntidad}
        </Typography>,
        <Typography
          key={`${experiencia.id}-${indexExperiencia}-estado`}
          variant={'subtitle2'}
        >
          {experiencia.estado}
        </Typography>,
        <Grid key={`${experiencia.id}-${indexExperiencia}-acciones`}>
          <IconoTooltip
            id={'verPdf'}
            color={'primary'}
            titulo={'Ver PDF'}
            accion={() => {
              verPdfFunction(experiencia)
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
                  editarExperienciaLaboral(experiencia)
                }}
                icono={'edit'}
                name={'editar'}
              />
              <IconoTooltip
                id={'estado'}
                titulo={
                  experiencia.estado == Estados.ACTIVO ? 'Inactivar' : 'Activar'
                }
                color={
                  experiencia.estado == Estados.ACTIVO ? 'success' : 'error'
                }
                accion={async () => {
                  await cambiarEstadoExperienciaLaboralModal(experiencia)
                }}
                icono={
                  experiencia.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'
                }
                name={
                  experiencia.estado == 'ACTIVO'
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

  const cancelForm = () => {
    setExperienciaLaboral(null)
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

  const verPdfFunction = async (experienca: CrearEditarExperienciaLaboral) => {
    if (experienca.documento && experienca.documento[0]) {
      const file = await obtenerDocumentoPorNombre(experienca.documento[0])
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
  const accionCorrecta = async () => {
    cancelForm()
    await obtenerExperienciaLaboral()
  }

  const editarExperienciaLaboral = (
    experienca: CrearEditarExperienciaLaboral
  ) => {
    setExperienciaLaboral(experienca)
    setVerForm(true)
  }

  const cambiarEstadoExperienciaLaboralPeticion = async (
    experienca: CrearEditarExperienciaLaboral
  ) => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/experiencia-labroral/activarDesactivar/${experienca.id}`,
        tipo: 'PATCH',
      })
      Alerta({
        mensaje: `Se ${
          experienca.estado === 'ACTIVO' ? 'inactivó' : 'activó'
        } la experiencia laboral seleccionado correctamente`,
        variant: 'success',
      })
    } catch (error) {
      imprimir(`Error al cambiar el estado del registro`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      await obtenerExperienciaLaboral()
    }
  }

  const obtenerExperienciaLaboral = async () => {
    setLoading(true)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/experiencia-labroral/ficha-personal/${idFichaPersonal}`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setExperienciasLaboral(respuesta.datos.filas)
      setTotal(respuesta.datos.total)
    } catch (error) {
      imprimir(`Error al obtener registrosd`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    if (actualizar) obtenerExperienciaLaboral()
  }, [limite, pagina])

  useEffect(() => {
    obtenerExperienciaLaboral()
    setActualizar(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoExperienaLaboral}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          experienciaLaboral?.estado == 'ACTIVO' ? 'inactivar' : 'activar'
        } la experiencia laboral seleccionada?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={cancelarAlertaEstadoExperienciaLaboral}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEstadoExperienciaLaboral}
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
                <FormExperienciaLaboral
                  idFichaPersonal={idFichaPersonal}
                  accionGuardar={accionCorrecta}
                  accionCancelar={cancelForm}
                  experienciaLaboral={
                    experienciaLaboral ? experienciaLaboral : undefined
                  }
                  titulo={`${
                    experienciaLaboral ? 'Edición' : 'Registro'
                  } de Experiencia Laboral`}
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
