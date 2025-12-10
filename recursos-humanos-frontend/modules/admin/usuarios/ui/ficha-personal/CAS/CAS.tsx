import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ReactNode, useContext, useEffect, useState } from 'react'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../../../common/components/ui'
import { Paginacion } from '../../../../../../common/components/ui/Paginacion'
import { IconoBoton } from '../../../../../../common/components/ui/botones/IconoBoton'
import { ColumnaType } from '../../../../../../common/types'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { Constantes, EstadosCas, Roles } from '../../../../../../config'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { FormCas } from './formCas'
import {
  CrearEditarCAS,
  eventoFlujo,
} from '../../../types/ficha-personal/fichaPersonalType'
import PdfPreview from '../../../../../../common/components/ui/preview/PdfPreview'
import { DocumentoType } from '../../../../permisos/types/permisosCRUDTypes'
import { ArchivoType } from '../../../../../../common/components/ui/form'
import { useAuth } from '../../../../../../context/auth'
import { VerCas } from './VerCas'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import ModalFlujoCas from './FlujoCas'
import { DataContext } from '@/context/ui/NotificacionProvider'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'

interface CasType {
  idFichaPersonal?: string
}

export const Cas = ({ idFichaPersonal }: CasType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const { sesionPeticion } = useSession()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [errorData, setErrorData] = useState<any>()
  const [verPdf, setVerPdf] = useState<boolean>(false)
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [verForm, setVerForm] = useState<boolean>(false)
  const [cas, setCas] = useState<CrearEditarCAS | null>(null)
  const [verFlujoCas, setVerFlujoCas] = useState<boolean>(false)
  const [verDetalleCas, setVerDetalleCas] = useState<CrearEditarCAS | null>(
    null
  )

  const { Alerta } = useAlerts()
  const { actualizarCas } = useContext(DataContext)
  const [casData, setCasData] = useState<CrearEditarCAS[]>([])
  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarDatosCas'}
      titulo={'Actualizar'}
      key={`actualizarDatosCas`}
      accion={async () => {
        await obtenerCasUser()
      }}
      icono={'refresh'}
      name={'Actualizar lista de Cas'}
    />,
    estaAutenticado && rolUsuario?.idRol === Roles.USUARIO && (
      <IconoBoton
        key={`agregarDatosCas`}
        id={'agregarDatosCas'}
        texto={'Agregar'}
        descripcion={'Agregar Dato Cas'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          setVerForm(true)
        }}
      />
    ),
  ]

  const columnas: Array<ColumnaType> = [
    { campo: 'numeroCAS', nombre: 'Número de CAS' },
    { campo: 'anios', nombre: 'Años' },
    { campo: 'meses', nombre: 'Meses' },
    { campo: 'sias', nombre: 'Días' },
    { campo: 'fechaEmision', nombre: 'Fecha emisión' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = casData.map(
    (dotosCASData, indexDatoCas) => [
      <Typography
        key={`${dotosCASData.id}-${indexDatoCas}-numero`}
        variant={'subtitle2'}
      >
        {`${dotosCASData.numero_cas}`}
      </Typography>,
      <Typography
        key={`${dotosCASData.id}-${indexDatoCas}-anios`}
        variant={'subtitle2'}
      >
        {`${dotosCASData.anios}`}
      </Typography>,
      <Typography
        key={`${dotosCASData.id}-${indexDatoCas}-meses`}
        variant={'subtitle2'}
      >
        {dotosCASData.meses}
      </Typography>,
      <Typography
        key={`${dotosCASData.id}-${indexDatoCas}-Dias`}
        variant={'subtitle2'}
      >
        {`${dotosCASData.dias}`}
      </Typography>,
      <Typography
        key={`${dotosCASData.id}-${indexDatoCas}-Dias`}
        variant={'subtitle2'}
      >
        {LibreriaFechas.formatearDDMMYYYY(dotosCASData.fechaEmision)}
      </Typography>,
      <Typography
        variant={'subtitle2'}
        key={`${dotosCASData.id}-${indexDatoCas}-estado`}
      >
        {dotosCASData.estado}
      </Typography>,
      <Grid key={`${dotosCASData.id}-${indexDatoCas}-acciones`}>
        <IconoTooltip
          id={'verPDF'}
          titulo={'Ver PDF'}
          color={'primary'}
          accion={() => {
            verPdfFunction(dotosCASData)
          }}
          icono={'picture_as_pdf'}
          name={'ver PdfCas'}
        />
        {rolUsuario?.idRol === Roles.RRHH &&
          estaAutenticado &&
          dotosCASData.estado === EstadosCas.ENVIADO && (
            <IconoTooltip
              id={'verDetalleCas'}
              titulo={'Ver Detalle'}
              color={'primary'}
              accion={() => {
                setVerDetalleCas(dotosCASData)
              }}
              icono={'visibility'}
              name={'verDetalleCas'}
            />
          )}
        {estaAutenticado && dotosCASData.estado != EstadosCas.REGISTRADO && (
          <IconoTooltip
            id={'seguimiento'}
            titulo={'Ver seguimiento'}
            color={'primary'}
            accion={() => {
              imprimir(`haremos seguimiento`, dotosCASData)
              verFlujoCasModal(dotosCASData)
            }}
            icono={'timeline'}
            name={'Seqguimiento Cas'}
          />
        )}
        {estaAutenticado &&
          rolUsuario?.idRol === Roles.USUARIO &&
          (dotosCASData.estado === EstadosCas.REGISTRADO ||
            dotosCASData.estado === EstadosCas.OBSERVADO) && (
            <>
              <IconoTooltip
                id={'editarCas'}
                titulo={'Editar'}
                color={'primary'}
                accion={() => {
                  editarCas(dotosCASData)
                }}
                icono={'edit'}
                name={'Editar Cas'}
              />
              {dotosCASData.estado === EstadosCas.REGISTRADO && (
                <IconoTooltip
                  id={'eliminar'}
                  titulo={'Borrar'}
                  color={'error'}
                  accion={async () => {
                    await procesaEstadoFlujo(EstadosCas.ELIMINADO, dotosCASData)
                    actualizarCas()
                  }}
                  icono={'delete'}
                  name={'eliminar Cas'}
                />
              )}
            </>
          )}
      </Grid>,
    ]
  )

  const verFlujoCasModal = (cas: CrearEditarCAS) => {
    setCas(cas)
    setVerFlujoCas(true)
  }

  const cerrarModalFlujoCas = () => {
    setCas(null)
    setVerFlujoCas(false)
  }

  const cerrarVerCas = () => {
    setVerDetalleCas(null)
  }

  const procesaEstadoFlujo = async (
    estado: EstadosCas,
    cas: CrearEditarCAS
  ) => {
    if (!cas.id) {
      return
    }

    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/flujo/${cas.id}`,
        tipo: 'PATCH',
        body: { estado: estado },
      })

      Alerta({ mensaje: 'El CAS ha sido aprobado.', variant: 'success' })
      await obtenerCasUser()
    } catch (error) {
      imprimir(`Error al procesar flujo cas`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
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
      imprimir('catch error', error)
      Alerta({ mensaje: 'No se pudo obtener el documento.', variant: 'error' })
      imprimir(`Error obteniendo documento`, error)
    }
  }

  const verPdfFunction = async (cas: CrearEditarCAS) => {
    setCas(cas)
    if (cas.documento && cas.documento[0]) {
      const file = await obtenerDocumentoPorNombre(cas.documento[0])
      if (file) {
        setPdf(file)
        setVerPdf(true)
      }
    }
  }

  function obtenerObjetoConIdMasAlto(
    arr: {
      id: string
      eventoFlujo: eventoFlujo[]
    }[]
  ) {
    let idMasAlto = -Infinity
    let objetoConIdMasAlto = null

    for (let i = 0; i < arr.length; i++) {
      const idNumerico = parseInt(arr[i].id, 10)
      if (idNumerico > idMasAlto) {
        idMasAlto = idNumerico
        objetoConIdMasAlto = arr[i]
      }
    }

    return objetoConIdMasAlto
  }

  const cancelVerPDF = () => {
    setPdf(null)
    setCas(null)
    setVerPdf(false)
  }

  const cerrarForm = () => {
    setCas(null)
    setVerForm(false)
  }

  const accionCorrecta = async () => {
    cerrarForm()
    await obtenerCasUser()
  }

  const editarCas = (cas: CrearEditarCAS) => {
    setCas(cas)
    setVerForm(true)
  }

  const obtenerCasUser = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/ficha-personal/${idFichaPersonal}`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setCasData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
      actualizarCas()
    }
  }

  useEffect(() => {
    obtenerCasUser()
      .then(() => {})
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagina])

  return (
    <Grid container item xs={12} direction="row">
      <VerCas
        Cas={verDetalleCas}
        accionCerrar={cerrarVerCas}
        accionCorrecta={obtenerCasUser}
      />
      <CustomDialog
        isOpen={verFlujoCas}
        handleClose={cerrarModalFlujoCas}
        maxWidth="md"
        title={'Seguimiento del CAS'}
        scroll="paper"
      >
        {cas && (
          <ModalFlujoCas
            idCas={cas.id}
            accionCorrecta={async () => {}}
            accionCancelar={cerrarModalFlujoCas}
          />
        )}
      </CustomDialog>
      <CustomDialog
        title="Documento adjunto"
        isOpen={verPdf}
        handleClose={cancelVerPDF}
        maxWidth="md"
      >
        <Grid container>
          {cas && (
            <Grid item xs={12}>
              <Alert
                severity={
                  cas.estado === EstadosCas.APROBADO
                    ? 'success'
                    : cas.estado === EstadosCas.OBSERVADO
                    ? 'warning'
                    : 'info'
                }
              >
                <Box display={'flex'}>
                  <Typography sx={{ mr: 2, fontWeight: 600 }}>
                    {cas ? `${cas.estado}` : 'sin datos'}
                  </Typography>
                  {cas.estado === EstadosCas.OBSERVADO && (
                    <Typography>
                      {obtenerObjetoConIdMasAlto(cas?.flujo)?.eventoFlujo[0]
                        .observacion
                        ? obtenerObjetoConIdMasAlto(cas?.flujo)?.eventoFlujo[0]
                            .observacion
                        : '-'}
                    </Typography>
                  )}
                </Box>
              </Alert>
            </Grid>
          )}
          <Grid item xs={12}>
            <PdfPreview archivo={pdf} />
          </Grid>
        </Grid>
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
                <FormCas
                  idFichaPersonal={idFichaPersonal}
                  accionCancelar={cerrarForm}
                  accionGuardar={accionCorrecta}
                  cas={cas ? cas : undefined}
                  titulo={`${
                    cas ? 'Edición' : 'Registro'
                  } de Calificación de Años de Servicio - CAS`}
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
              error={!!errorData}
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
    </Grid>
  )
}
