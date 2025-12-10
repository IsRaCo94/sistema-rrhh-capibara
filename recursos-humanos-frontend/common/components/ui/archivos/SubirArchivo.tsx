import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { ChangeEvent, ClipboardEvent, useRef, useState } from 'react'
import { useThemeContext } from '../../../../context/ui/ThemeContext'
import { Icono } from '../Icono'
import { imprimir } from '../../../utils/imprimir'
import { useAlerts } from '@/common/hooks'

type SubirArchivoProps = {
  name?: string
  multiple?: boolean
  tiposPermitidos?: Array<string>
  tamano?: number //en megabytes
  message?: string
  handleChange: (event: FileList) => void
}

export const SubirArchivo = ({
  name,
  multiple,
  tiposPermitidos = [],
  tamano,
  message,
  handleChange,
}: SubirArchivoProps) => {
  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const inputFileRef = useRef<HTMLInputElement | null>(null)
  const [arrastrar, setArrastrar] = useState<boolean>(false)
  const [seleccionar, setSeleccionar] = useState<boolean>(false)
  const uploadFile = () => {
    setSeleccionar(false)
    if (inputFileRef && inputFileRef.current) {
      inputFileRef.current.click()
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault()
    event.stopPropagation()
  }

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    imprimir(event.dataTransfer.files)

    setArrastrar(false)
    // Filtrar archivos por extención en nombre
    const dataTransfer = new DataTransfer()

    const permitidos = Array.from(event.dataTransfer.files ?? []).filter(
      (file) =>
        tiposPermitidos?.length > 0
          ? tiposPermitidos.includes(file.name.split('.')?.pop() ?? '')
          : true
    )

    imprimir(`permitidos: `, permitidos)

    for (const file of permitidos) {
      if (tamano) {
        if (file.size <= tamano * 1024 * 1024) {
          dataTransfer.items.add(file)
        }
      } else {
        dataTransfer.items.add(file)
      }
      if (!multiple) {
        break
      }
    }

    event.preventDefault()
    event.stopPropagation()
    handleChange(dataTransfer.files)
  }
  const { Alerta } = useAlerts()
  const handleDrop1 = (event: ChangeEvent<HTMLInputElement>) => {
    imprimir(event.target.files)

    setArrastrar(false)
    // Filtrar archivos por extención en nombre
    const dt = new DataTransfer()

    const permitidos = Array.from(event.target.files ?? []).filter((file) =>
      tiposPermitidos?.length > 0
        ? tiposPermitidos.includes(file.name.split('.')?.pop() ?? '')
        : true
    )

    imprimir(`permitidos: `, permitidos)

    for (const file of permitidos) {
      //convertimos a bytes y coparamos los tamaños
      if (tamano) {
        if (file.size <= tamano * 1024 * 1024) {
          dt.items.add(file)
        } else {
          Alerta({
            mensaje: `El tamaño máximo permitido para el archivo adjunto es de ${tamano} MB.`,
            variant: 'warning',
          })
        }
      } else {
        //sin validacion por tamano
        dt.items.add(file)
      }
      if (!multiple) {
        break
      }
    }

    event.preventDefault()
    event.stopPropagation()
    handleChange(dt.files)
  }

  const manejarPegar = (evento: ClipboardEvent<HTMLInputElement>) => {
    const dataTransfer = new DataTransfer()
    const items = evento.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.indexOf('image') !== -1) {
        const archivo = item.getAsFile()
        if (archivo) {
          dataTransfer.items.add(archivo)
        }
        break
      }
    }
    handleChange(dataTransfer.files)
  }

  const uploadFileCliboard = () => {
    setSeleccionar(!seleccionar)
  }

  return (
    <Box mt={1} mb={1}>
      <Box
        onDragEnter={() => {
          setArrastrar(true)
        }}
        onDragLeave={() => {
          setArrastrar(false)
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={uploadFileCliboard}
        onPaste={manejarPegar}
      >
        {arrastrar ? (
          <Box
            sx={{
              border: '1px dashed',
              borderColor: 'primary.main',
              padding: 4,
              background: themeMode === 'light' ? '#EEEEEE' : '#2D2C2B',
              borderRadius: 3,
              cursor: 'move',
            }}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
          >
            <Icono>cloud_upload</Icono>

            <Typography
              variant={'subtitle2'}
              component={'span'}
              sx={{ paddingRight: 0.5, color: 'secondary.main' }}
            >
              {'Suelta aquí'}
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              border: seleccionar
                ? themeMode === 'light'
                  ? '2px dashed  #3b7955 '
                  : '2px dashed  #00c853'
                : '1px dashed #ABAFB3',
              padding: xs ? 4 : 2,
              borderRadius: 2,
              bgcolor: 'background.paper',
            }}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
          >
            <Icono color="inherit">cloud_upload</Icono>
            <Box
              sx={{
                cursor: 'pointer',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {message && (
                  <Typography
                    variant="subtitle2"
                    sx={{ pr: 0.5, color: 'primary.main' }}
                  >
                    {message}
                  </Typography>
                )}

                <Box
                  onClick={uploadFile}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    component={'span'}
                    sx={{ pr: 0.5, color: 'primary.main' }}
                  >
                    {multiple ? 'Subir varios archivos' : 'Sube un archivo'}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    component={'span'}
                    color={'text.secondary'}
                  >
                    o arrastre y suelte aquí
                  </Typography>
                </Box>
                {tamano && (
                  <Typography
                    variant={'subtitle2'}
                    component={'span'}
                    fontSize={13}
                    color={'text.secondary'}
                  >
                    Tamaño máximo del archivo: {tamano} MB.
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        )}

        <input
          ref={inputFileRef}
          type={'file'}
          hidden
          accept={
            tiposPermitidos?.length > 0
              ? tiposPermitidos?.map((value) => `.${value}`).join(',')
              : undefined
          }
          name={name}
          multiple={!!multiple}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            if (event.target.files) {
              handleDrop1(event)
            }
          }}
        />
      </Box>
    </Box>
  )
}
