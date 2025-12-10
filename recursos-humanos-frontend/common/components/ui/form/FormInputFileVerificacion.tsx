import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Grid,
  InputLabel,
  Stack,
  SxProps,
  Typography,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import { useEffect, useState } from 'react'
import { Control, FieldValues, Path, useController } from 'react-hook-form'
import { CustomDialog, Icono, IconoTooltip } from '..'
import { SubirArchivo } from '../archivos/SubirArchivo'
import { filesToArray, mergeFilesList } from '../../../utils'
import PdfPreview from '../preview/PdfPreview'
import ProgresoLineal from '../ProgresoLineal'
import { useAlerts } from '@/common/hooks'
import { DataArchivo } from '@/common/lib/libreria-archivos'
import CustomDialogActions from '../CustomDialogActions'

export interface ArchivoType {
  nombre: string
  tipo: string
  espacio: number
  imgUrlLocal: string
}

export interface ArchivoFirmadoType {
  nombreArchivo: string
  pesoArchivo: number
  firmas: PersonaFirmante[]
}
export interface PersonaFirmante {
  ci: string
  nombresApellidos: string
  fecha: string
}
export interface FormInputFileProps<T extends FieldValues> {
  id: string
  index?: number
  name: Path<T>
  control: Control<T, object>
  tiposPermitidos: Array<string>
  limite?: number
  multiple?: boolean
  label: string
  labelVariant?: Variant
  disabled?: boolean
  readonly?: boolean
  funcVerificacion: (files: FileList) => Promise<verificacionResp>
  tamanoArchivo?: number //megas
  verificarFirma?: boolean
  archivosFirmados?: ArchivoFirmadoType[]
  rules?: Parameters<typeof useController<T>>[0]['rules']
}

interface CardFileProps {
  archivo: ArchivoType
  quitarArchivo: () => void
  readonly?: boolean
}

export interface verificacionResp {
  firma: boolean
  firmadores: PersonaFirmante[]
}

interface personasQFirmaronCard {
  personasQFirmaronArray: PersonaFirmante[]
}

const FormInputFileVerificacion = <T extends FieldValues>({
  id,
  name,
  control,
  limite,
  multiple = false,
  tiposPermitidos,
  label,
  labelVariant = 'subtitle2',
  disabled = false,
  readonly = false,
  funcVerificacion,
  tamanoArchivo,
  verificarFirma = false,
  archivosFirmados,
  rules,
}: FormInputFileProps<T>) => {
  const [archivosCargados, setArchivosCargados] = useState<ArchivoType[]>([])
  const [documentoFirmados, setDocumentoFirmados] = useState<
    ArchivoFirmadoType[] | null
  >(archivosFirmados ?? [])
  const { field } = useController({ name, control, rules })
  const [loading, setLoading] = useState<boolean>(false)
  const [mostrarPDF, setMostrarPDF] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const [archivoEdicion, setArchivoEdicion] = useState<
    ArchivoType | undefined | null
  >()

  const estiloDesabilitado: SxProps = {
    position: 'relative',
    filter: 'grayscale(.8)',
    zIndex: 8,
    ':before': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: 'calc(100% - 1.2rem)',
      zIndex: 9,
    },
  }
  const cerrarModalPdf = () => {
    setMostrarPDF(false)
    setArchivoEdicion(null)
  }

  const validarFormato = async (files: FileList) => {
    for await (const file of files) {
      const esValido = await DataArchivo.validarFormatoArchivo(
        file,
        tiposPermitidos
      )
      const arrayBuffer = await file.arrayBuffer()
      const esMalicioso = await DataArchivo.validarPdfJavascript(
        Buffer.from(arrayBuffer)
      )

      if (!esValido) {
        Alerta({
          mensaje: `El documento está dañado o tiene un formato inválido.`,
          variant: 'error',
        })
        return false
      }

      if (esMalicioso) {
        Alerta({
          mensaje: `El documento adjunto '${file.name}' contiene código malicioso.`,
          variant: 'error',
        })
        return false
      }
    }
    return true
  }

  const agregarArchivos = async (
    files: FileList,
    firmadores?: PersonaFirmante[]
  ) => {
    const arrayArchivos = cantidadLimite(mergeFilesList(field.value, files))
    field.onChange(arrayArchivos)
    guardarArchivoFirma(files, firmadores)
    setArchivosCargados(filesToArray(arrayArchivos))
  }

  const guardarArchivoFirma = (
    files: FileList,
    firmadores?: PersonaFirmante[]
  ) => {
    const archivoFirmado: ArchivoFirmadoType[] = []
    archivoFirmado.push({
      nombreArchivo: files[0].name,
      pesoArchivo: files[0].size,
      firmas: firmadores ?? [],
    })
    if (documentoFirmados) {
      archivoFirmado.push(...documentoFirmados)
    }
    if (archivosFirmados) {
      archivoFirmado.push(...archivosFirmados)
    }
    setDocumentoFirmados(archivoFirmado)
  }

  const cantidadLimite = (files: FileList) => {
    const cantidadLimite = multiple ? limite : 1
    if (files.length > (cantidadLimite ?? 1)) {
      Alerta({
        mensaje: `Has superado el limite de ${cantidadLimite} archivo(s) por subir.`,
        variant: 'warning',
      })
    }
    const dt = new DataTransfer()

    for (const file of Array.from(files ?? []).slice(0, cantidadLimite)) {
      dt.items.add(file)
    }

    return dt.files
  }

  const quitarArchivo = (index: number) => {
    const dt = new DataTransfer()

    archivosCargados.splice(index, 1)

    for (const entrada of archivosCargados.entries()) {
      dt.items.add(field.value[entrada[0]])
    }

    field.onChange(dt.files)
    setArchivosCargados(archivosCargados)
  }

  const PersonasQFirmaronCard = ({
    personasQFirmaronArray,
  }: personasQFirmaronCard) => {
    const [verPersonasFirmantes, setVerPersonasFirmantes] =
      useState<boolean>(false)
    return (
      <Grid container>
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
              personasQFirmaronArray.length === 1
                ? `${personasQFirmaronArray.length} firma digital`
                : `${personasQFirmaronArray.length} firmas digitales`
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
            color="disabled"
          >
            keyboard_arrow_down
          </Icono>
        </>
        {verPersonasFirmantes &&
          personasQFirmaronArray.map((persona, index) => (
            <Grid
              item
              xs={12}
              md={12}
              lg={12}
              key={index + 'firmas'}
              sx={{ transition: 'transform 0.5s ease' }}
            >
              <Typography variant="caption" fontWeight={500}>
                {persona.nombresApellidos}
              </Typography>
              <Typography
                sx={{ display: 'block' }}
                variant="caption"
                color={'text.secondary'}
              >
                {`CI: ${persona.ci}, firmado el  ${persona.fecha}`}
              </Typography>
            </Grid>
          ))}
      </Grid>
    )
  }

  const ContenidoCardFilePreview = ({
    archivo,
    icono,
    quitarArchivo,
    personasQFirmaron,
  }: {
    archivo: ArchivoType
    icono: string
    quitarArchivo: () => void
    personasQFirmaron?: PersonaFirmante[]
  }) => (
    <Card
      variant={'outlined'}
      sx={{
        borderRadius: 3,
        height: 'auto',
        pl: 2,
        pr: 1,
        pt: 2,
        pb: 2,
      }}
    >
      <Stack
        direction="row"
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Grid direction={'row'} container spacing={1} alignItems={'center'}>
          <Grid item xs={2} sm={2} md={verificarFirma ? 1 : 2}>
            <Icono fontSize="medium">{icono}</Icono>
          </Grid>
          <Grid
            item
            xs={10}
            sm={7}
            md={verificarFirma ? 7 : 10}
            onClick={() => {
              setArchivoEdicion(archivo)
              setMostrarPDF(true)
            }}
          >
            <Stack direction={'column'} sx={{ display: 'grid' }}>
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
                className="text_wrap"
              >
                {archivo.nombre}
              </Typography>
              <Typography variant="subtitle2" color={'text.secondary'}>
                {(archivo.espacio / 1000 / 1000).toFixed(2)} Mb
              </Typography>
            </Stack>
          </Grid>
          {verificarFirma && (
            <Grid item xs={12} sm={4} md={4}>
              {personasQFirmaron && personasQFirmaron.length > 0 ? (
                <PersonasQFirmaronCard
                  personasQFirmaronArray={personasQFirmaron}
                />
              ) : (
                <Typography variant="caption" color={'teal'} fontWeight={500}>
                  Sin firma digital.
                </Typography>
              )}
            </Grid>
          )}
        </Grid>
        {!readonly && (
          <IconoTooltip
            id={`id-quitar-archivo-${0}`}
            color="primary"
            titulo={'Quitar archivo'}
            key={`accionQuitarArchivo`}
            accion={(event) => {
              event.preventDefault()
              event.stopPropagation()
              quitarArchivo()
            }}
            icono={'cancel'}
            name={'Quitar Archivo'}
          />
        )}
      </Stack>
    </Card>
  )

  const CardFilePreview = ({ archivo, quitarArchivo }: CardFileProps) => {
    return archivo.tipo == 'application/pdf' ? (
      <CardActionArea component="span">
        {ContenidoCardFilePreview({
          archivo: archivo,
          icono: 'picture_as_pdf',
          quitarArchivo: quitarArchivo,
          personasQFirmaron: obtenerFirmasDocumento(archivo),
        })}
      </CardActionArea>
    ) : (
      ContenidoCardFilePreview({
        archivo: archivo,
        icono: 'description',
        quitarArchivo: quitarArchivo,
      })
    )
  }

  const obtenerFirmasDocumento = (archivo: ArchivoType) => {
    if (documentoFirmados) {
      let personasFirmaron
      documentoFirmados.forEach((archivoFirmado) => {
        if (
          archivoFirmado.nombreArchivo === archivo.nombre &&
          archivoFirmado.pesoArchivo === archivo.espacio
        ) {
          personasFirmaron = archivoFirmado.firmas
        }
      })
      if (personasFirmaron) return personasFirmaron
    }
    return undefined
  }

  useEffect(() => {
    if (field.value) {
      setArchivosCargados(filesToArray(field.value))
    }
    // eslint-disable-nedatosxt-line react-hooks/exhaustive-deps
  }, [field.value])
  return (
    <Box>
      <CustomDialog
        isOpen={mostrarPDF}
        handleClose={cerrarModalPdf}
        maxWidth="lg"
        title={'Documento adjunto'}
      >
        <DialogContent>
          <Grid item xs={12}>
            <PdfPreview archivo={archivoEdicion} />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button variant={'outlined'} onClick={cerrarModalPdf}>
            Cerrar
          </Button>
        </CustomDialogActions>
      </CustomDialog>
      <Box id={id} sx={disabled ? { ...estiloDesabilitado } : {}}>
        {verificarFirma && (
          <Grid item xs={12} sm={12}>
            <Alert severity="warning">
              <Typography variant="subtitle2">
                Los documentos adjuntos deberán estar firmados digitalmente por
                usted.
              </Typography>
            </Alert>
          </Grid>
        )}
        <InputLabel htmlFor={id}>
          <Typography variant={labelVariant} sx={{ color: 'text.primary' }}>
            {label}
          </Typography>
        </InputLabel>
        {!multiple && archivosCargados.length == 1 ? (
          <Box
            sx={{
              mt: 1,
              mb: 1,
              border: '1px dashed #ABAFB3',
              padding: 2.3,
              borderRadius: 3,
              bgcolor: 'background.paper',
            }}
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
          >
            <CardFilePreview
              archivo={archivosCargados[0]}
              quitarArchivo={() => {
                quitarArchivo(0)
              }}
              readonly={readonly}
            />
          </Box>
        ) : (
          <>
            {!readonly && (
              <SubirArchivo
                tamano={tamanoArchivo}
                multiple={multiple}
                tiposPermitidos={tiposPermitidos}
                handleChange={async (files: FileList) => {
                  try {
                    const esValido = await validarFormato(files)
                    if (files.length > 0 && esValido) {
                      setLoading(true)
                      const f = await funcVerificacion(files)
                      if (f.firma) {
                        await agregarArchivos(files, f.firmadores)
                      }
                    }
                  } catch (error) {
                  } finally {
                    setLoading(false)
                  }
                }}
              />
            )}
          </>
        )}
        {loading && <ProgresoLineal />}
        {multiple && (
          <Box>
            <Grid container spacing={1}>
              {archivosCargados.map((archivo, index) => (
                <Grid key={`archivo-${index}`} item xs={12} sm={6} md={6}>
                  <CardFilePreview
                    archivo={archivo}
                    quitarArchivo={() => {
                      quitarArchivo(index)
                    }}
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default FormInputFileVerificacion
