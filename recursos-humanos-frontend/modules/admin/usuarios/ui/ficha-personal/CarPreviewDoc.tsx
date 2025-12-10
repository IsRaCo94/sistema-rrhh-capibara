import {
  Button,
  Card,
  DialogContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import {
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../../../common/components/ui'
import { DocumentoType } from '../../../permisos/types/permisosCRUDTypes'
import { useSession } from '../../../../../common/hooks'
import { Constantes } from '../../../../../config'
import { ArchivoType } from '../../../../../common/components/ui/form'
import { imprimir } from '../../../../../common/utils/imprimir'
import PdfPreview from '../../../../../common/components/ui/preview/PdfPreview'
import { useEffect, useState } from 'react'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { AdjuntoType } from '../../types/ficha-personal/fichaPersonalType'
import { ParametroArchivoType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'
interface CardPreviewDocProps {
  quitarArchivo?: (id: string) => void
  documento: AdjuntoType
  SoloVer?: boolean
}

export const CardPreviewDoc = ({
  quitarArchivo,
  documento,
  SoloVer = false,
}: CardPreviewDocProps) => {
  const { sesionPeticion } = useSession()
  const [verPdf, setVerPdf] = useState<boolean>(false)
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  const [verPersonasFirmantes, setVerPersonasFirmantes] =
    useState<boolean>(false)
  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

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

  const obtenerCantidadTamanoArchivo = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
      })
      setConfiguracionArchivo(respuesta)
    } catch (e) {
      imprimir(`Error al obtener los configuracion de documentos`, e)
    }
  }
  const verPdfFunction = async (documento: DocumentoType) => {
    if (documento) {
      const file = await obtenerDocumentoPorNombre(documento)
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

  useEffect(() => {
    obtenerCantidadTamanoArchivo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Card
      variant={'outlined'}
      sx={{
        p: 2,
        borderRadius: 2,
      }}
    >
      <CustomDialog
        isOpen={verPdf}
        handleClose={cancelVerPDF}
        maxWidth="lg"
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
      {documento && (
        <Stack
          direction="row"
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          <Grid container spacing={2}>
            <Grid
              item
              xs={12}
              md={7}
              lg={7}
              display="flex"
              sx={{
                ':hover': {
                  cursor: 'pointer',
                },
              }}
              onClick={() => {
                verPdfFunction(documento)
              }}
            >
              <Icono fontSize="medium">{'picture_as_pdf'}</Icono>
              <Stack
                direction={'column'}
                sx={{ display: 'grid', marginLeft: 1 }}
              >
                <Typography
                  sx={{
                    width: '100%',
                    display: '-webkit-box',
                    overflow: 'hidden',
                    WebkitBoxOrient: 'vertical',
                    textOverflow: 'ellipsis',
                    WebkitLineClamp: `${1}`,
                  }}
                  variant="subtitle2"
                >
                  {documento.nombrePublico}
                </Typography>
              </Stack>
            </Grid>
            {configuracionArchivo?.VERIFICAR_FIRMA && (
              <Grid item xs={12} md={5} lg={5}>
                <Grid container>
                  {!documento.firmadores ||
                  documento.firmadores.length === 0 ? (
                    <Typography
                      variant="caption"
                      color={'teal'}
                      fontWeight={500}
                    >
                      Sin firma digital.
                    </Typography>
                  ) : (
                    <>
                      <Typography
                        variant="caption"
                        color={'teal'}
                        fontWeight={500}
                        sx={{
                          cursor: 'pointer',
                          ':hover': { textDecoration: 'underline' },
                        }}
                        onClick={() => {
                          setVerPersonasFirmantes(!verPersonasFirmantes)
                        }}
                      >
                        {`${
                          documento?.firmadores.length === 1
                            ? `${documento?.firmadores.length} firma digital`
                            : `${documento?.firmadores.length} firmas digitales`
                        }`}
                      </Typography>
                      <Icono
                        fontSize={'small'}
                        sx={{
                          transform: verPersonasFirmantes
                            ? 'rotate(180deg)'
                            : 'rotate(0deg)',
                          transition: 'transform 0.5s ease',
                        }}
                        color="secondary"
                      >
                        keyboard_arrow_down
                      </Icono>
                    </>
                  )}
                  {verPersonasFirmantes &&
                    documento?.firmadores &&
                    documento?.firmadores.map((firmador, index) => (
                      <Grid
                        item
                        xs={12}
                        md={12}
                        lg={12}
                        key={index + 'firmas'}
                        sx={{ transition: 'transform 0.5s ease' }}
                      >
                        <Typography variant="caption" fontWeight={500}>
                          {firmador.nombresApellidos}
                        </Typography>
                        <Typography
                          sx={{ display: 'block' }}
                          variant="caption"
                          color={'text.secondary'}
                        >
                          {`CI: ${firmador.ci}, firmado el  ${firmador.fecha}`}
                        </Typography>
                      </Grid>
                    ))}
                </Grid>
              </Grid>
            )}
          </Grid>
          {!SoloVer && (
            <IconoTooltip
              id={`id-quitar-archivo-${0}`}
              color="primary"
              titulo={'Quitar archivo'}
              key={`accionQuitarArchivo`}
              accion={() => {
                if (quitarArchivo) {
                  quitarArchivo(documento.nombrePublico)
                }
              }}
              icono={'cancel'}
              name={'Quitar Archivo'}
            />
          )}
        </Stack>
      )}
    </Card>
  )
}
