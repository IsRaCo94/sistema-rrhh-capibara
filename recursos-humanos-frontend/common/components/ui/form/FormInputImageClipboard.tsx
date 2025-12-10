import {
  Box,
  Card,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import { useEffect, useState, ClipboardEvent } from 'react'
import { Control, FieldValues, Path, useController } from 'react-hook-form'
import { filesToArray, mergeFilesList } from '../../../utils'
import { ArchivoType } from './FormInputFile'
import ImagenPreview from '../preview/ImagePreview'
import { IconoTooltip } from '../IconoTooltip'

export interface FormInputImageProps<T extends FieldValues> {
  id: string
  index?: number
  name: Path<T>
  control: Control<T, object>
  tiposPermitidos?: Array<string>
  limite?: number
  multiple?: boolean
  label: string
  labelVariant?: Variant
}

const FormInputImageClipboard = <T extends FieldValues>({
  id,
  name,
  control,
  limite = 1000,
  multiple = false,
  label,
  tiposPermitidos = ['png', 'jpg', 'jpeg'],
}: FormInputImageProps<T>) => {
  const [archivosCargados, setArchivosCargados] = useState<ArchivoType[]>([])
  const { field } = useController({ name, control })
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  // para adicionar nuevo archivo a cargar
  const agregarArchivos = (files: FileList) => {
    const auxFiles = cantidadLimite(mergeFilesList(field.value, files))
    field.onChange(auxFiles)
    setArchivosCargados(filesToArray(auxFiles))
  }

  const cantidadLimite = (files: FileList) => {
    const cantidadLimite = multiple ? limite : 1
    const dt = new DataTransfer()
    for (const file of Array.from(files ?? []).slice(0, cantidadLimite)) {
      dt.items.add(file)
    }
    return dt.files
  }

  const quitarArchivo = (index: number) => {
    const dt = new DataTransfer()
    const auxLista = archivosCargados.filter((arr, i) => {
      if (i == index) {
        return false
      }
      dt.items.add(field.value[i])
      return true
    })
    field.onChange(dt.files)
    setArchivosCargados(auxLista)
  }

  const [imagen, setImagen] = useState<File | null>(null)
  const manejarPegar = (evento: ClipboardEvent<HTMLInputElement>) => {
    const items = evento.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.indexOf('image') !== -1) {
        const archivo = item.getAsFile()
        if (archivo) {
          setImagen(archivo)
        }
        break
      }
    }
    insertarImagePortaPapeles()
  }

  const insertarImagePortaPapeles = () => {
    //validar tipos permitidos
    if (tiposPermitidos) {
      //
    }
    if (imagen) {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(imagen)
      const fileList = dataTransfer.files
      agregarArchivos(fileList)
    }
  }

  useEffect(() => {
    if (field.value) {
      // para cargar archivos existentes
      setArchivosCargados(filesToArray(field.value))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Box id={id}>
      <input
        type="text"
        placeholder={label}
        onPaste={manejarPegar}
        style={{
          width: '100%',
          padding: '10px',
          marginTop: '10px',
          marginBottom: '10px',
          //background: 'background.paper',
          //border: '1px dashed #ABAFB3',
        }}
      />
      {!multiple && archivosCargados.length == 1 && (
        <Box
          sx={{
            mt: 1,
            mb: 1,
            border: '1px dashed #ABAFB3',
            padding: 2,
            borderRadius: 3,
            bgcolor: 'background.paper',
          }}
          alignItems="center"
          justifyContent="center"
        >
          <Card
            variant={'outlined'}
            sx={{
              borderRadius: 3,
              p: 2,
            }}
          >
            <Stack
              direction="row"
              alignItems={'center'}
              justifyContent={'space-between'}
            >
              <Stack direction={'row'} spacing={2} alignItems={'flex-start'}>
                <Box width={80} height={80}>
                  <ImagenPreview
                    width={'100'}
                    height={'100'}
                    alt={`${archivosCargados[0].nombre}`}
                    src={`${archivosCargados[0].imgUrlLocal}`}
                    sizes="100vw"
                    style={{
                      width: '100%',
                      height: 'auto',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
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
                  >
                    {archivosCargados[0].nombre}
                  </Typography>
                  <Typography variant="caption" color={'text.secondary'}>
                    {(archivosCargados[0].espacio / 1000 / 1000).toFixed(2)} Mb
                  </Typography>
                </Stack>
              </Stack>
              <IconoTooltip
                id={`id-quitar-archivo-${0}`}
                color="primary"
                titulo={'Quitar archivo'}
                key={`accionQuitarArchivo`}
                accion={() => {
                  quitarArchivo(0)
                }}
                icono={'cancel'}
                name={'Quitar Archivo'}
              />
            </Stack>
          </Card>
        </Box>
      )}

      {multiple && (
        <ImageList cols={xs ? 2 : 3}>
          {archivosCargados.map((item, index) => (
            <ImageListItem key={item.imgUrlLocal}>
              <ImagenPreview
                width={'200'}
                height={'200'}
                alt={`${item.nombre}`}
                src={`${item.imgUrlLocal}`}
                sizes="100vw"
                style={{
                  width: '100%',
                  height: 'auto',
                  objectFit: 'cover',
                }}
              />
              <ImageListItemBar
                sx={{
                  background:
                    'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, ' +
                    'rgba(0,0,0,0.3) 70%, rgba(0,0,0,0) 100%)',
                }}
                position="top"
                title={item.nombre}
                subtitle={`${(item.espacio / 1000000).toFixed(2)} Mb`}
                actionPosition="right"
                actionIcon={
                  <Box component="span" sx={{ p: 1 }}>
                    <IconoTooltip
                      id={`id-quitar-archivo-${index}`}
                      color="error"
                      titulo={'Quitar archivo'}
                      key={`accionQuitarArchivo`}
                      accion={() => {
                        quitarArchivo(index)
                      }}
                      icono={'remove_circle'}
                      name={'Quitar Archivo'}
                    />
                  </Box>
                }
              />
            </ImageListItem>
          ))}
        </ImageList>
      )}
    </Box>
  )
}
export default FormInputImageClipboard
