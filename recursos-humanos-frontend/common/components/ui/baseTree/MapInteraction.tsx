import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { MapInteractionCSS } from 'react-map-interaction'
import { delay } from '@/common/utils'
import { useThemeContext } from '@/context/ui/ThemeContext'
import domtoimage from 'dom-to-image-more'
import { jsPDF } from 'jspdf'
import { useAlerts } from '@/common/hooks'
import { IconoTooltip } from '../IconoTooltip'

export type RegionalItem = {
  color: string
  nombre: string
}

interface MapInteractionProps {
  children: ReactNode
  maxZoomScale: number
  mimZoomScale: number
  preload: boolean
  siglaOrganigrama: string
  maximizarPantalla: () => void
  pantallaCompleta: boolean
  opcionesToolbar?: boolean
  noDesplazarOrganigrama?: boolean
  gridRef?: React.RefObject<HTMLDivElement>
  focusInRef?: boolean
  actualizarVista?: () => void
  regionales?: Array<RegionalItem>
}

interface MapWithGridState {
  value: {
    scale: number
    translation: { x: number; y: number }
  }
}

function MapInteractionComponent({
  children,
  maxZoomScale,
  mimZoomScale,
  preload,
  siglaOrganigrama,
  maximizarPantalla,
  pantallaCompleta,
  opcionesToolbar = true,
  noDesplazarOrganigrama = false,
  gridRef,
  focusInRef,
  actualizarVista,
  regionales,
}: MapInteractionProps) {
  const [value, setValue] = useState<MapWithGridState['value']>({
    scale: 1,
    translation: { x: 0, y: 0 },
  })
  const { scale } = value
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const lg = useMediaQuery(theme.breakpoints.only('lg'))

  const { themeMode } = useThemeContext()

  const [preloadState, setPreload] = useState<boolean>(preload)

  const zoomIn = () => {
    if (scale >= maxZoomScale) return
    setValue({
      ...value,
      scale: scale + 0.1,
    })
  }

  const zoomOut = () => {
    if (scale <= mimZoomScale) return
    setValue({
      ...value,
      scale: scale - 0.1,
    })
  }

  const resetTransform = () => {
    setValue({
      translation: { x: 0, y: 0 },
      scale: 1,
    })
  }

  const handleDownloadImage = async () => {
    try {
      const valueActual = value
      resetTransform()
      await delay(500)
      const gridElement = containerRef.current
      setPreload(true)
      if (gridElement) {
        const width = gridElement.offsetWidth
        const height = gridElement.offsetHeight
        const blob = await domtoimage.toBlob(gridElement, {
          bgcolor: themeMode == 'light' ? '#EFEFEF' : '#37414C',
          cacheBust: true,
          width,
          height,
        })

        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${siglaOrganigrama}-organigrama.png`
        link.click()
      }
      setValue(valueActual)
      await delay(1000)
      setPreload(false)
    } catch (error) {
      Alerta({
        mensaje: 'Ocurrio un error al generar la imagen',
        variant: 'error',
      })
    }
  }

  const handleDownloadPDF = async () => {
    try {
      const valueActual = value
      resetTransform()
      await delay(500)
      const gridElement = containerRef.current
      setPreload(true)
      if (gridElement) {
        const width = gridElement.offsetWidth
        const height = gridElement.offsetHeight
        const blob = await domtoimage.toBlob(gridElement, {
          bgcolor: themeMode == 'light' ? '#EFEFEF' : '#37414C',
          cacheBust: true,
          width,
          height,
        })

        const imgData = URL.createObjectURL(blob)

        const img = new Image()
        img.src = imgData
        await new Promise((resolve) => (img.onload = resolve))

        const widthInMm = img.width * 0.264583
        const heightInMm = img.height * 0.264583

        const pdf = new jsPDF('landscape', 'mm', [widthInMm, heightInMm])
        pdf.addImage(imgData, 'PNG', 0, 0, widthInMm, heightInMm)
        pdf.save(`${siglaOrganigrama}-organigrama.pdf`)

        URL.revokeObjectURL(imgData)
      }
      setValue(valueActual)
      await delay(1000)
      setPreload(false)
    } catch (error) {
      Alerta({ mensaje: 'Nose pudo geherar el pdf', variant: 'error' })
    }
  }
  const containerRef = useRef<HTMLDivElement>(null)

  const encontrarCentro = () => {
    if (containerRef?.current) {
      const width = anchoGrid()
      setValue({
        translation: {
          x: width < 0 ? width : 50,
          y: 50,
        },
        scale: value.scale,
      })
    }
  }

  const anchoGrid = () => {
    if (!containerRef.current) return 0
    const gridContainer = containerRef.current?.getBoundingClientRect()
    let width = (gridContainer.width * -1) / 2 + 800
    if (lg) {
      width = (gridContainer.width * -1) / 2 + 650
    }
    if (md) {
      width = (gridContainer.width * -1) / 2 + 500
    }
    if (sm) {
      width = (gridContainer.width * -1) / 2 + 300
    }
    if (xs) {
      width = (gridContainer.width * -1) / 2 + 200
    }
    return width
  }

  const estaEnElCentro = () => {
    if (!containerRef?.current) return false
    const width = containerRef.current.offsetWidth
    const x = value.translation.x
    return x >= width - 50 && x <= width + 50
  }

  useEffect(() => {
    if (gridRef?.current && focusInRef) {
      const divRect = gridRef.current.getBoundingClientRect()
      const x = divRect.x < 0 ? divRect.x * -1 : divRect.x
      const y = divRect.y < 0 ? divRect.y * -1 : divRect.y

      setValue({
        translation: {
          x: x / 2,
          y: y / 2,
        },
        scale: value.scale,
      })

      gridRef.current.focus()
      gridRef.current.scrollIntoView({ behavior: 'smooth' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusInRef])

  return (
    <>
      {opcionesToolbar && (
        <>
          <Box
            justifyContent="flex-start"
            alignItems="flex-start"
            style={{
              position: 'absolute',
              zIndex: 1,
              marginLeft: '0.5rem',
              marginTop: '0.5rem',
            }}
          >
            <Grid
              container
              direction={'column'}
              style={{
                background: themeMode == 'light' ? '#EFEFEF' : '#37414C',
                borderRadius: '8px',
                border: `solid ${theme.palette.divider} 1px`,
              }}
            >
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'zoomInOrganigrama'}
                  titulo={'Acercar'}
                  color={'inherit'}
                  accion={() => {
                    zoomIn()
                  }}
                  desactivado={scale >= maxZoomScale || preload || preloadState}
                  icono={'add'}
                  name={'Acercar'}
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'zoomOutOrganigrama'}
                  titulo={'Alejar'}
                  color={'inherit'}
                  accion={() => {
                    zoomOut()
                  }}
                  desactivado={scale <= mimZoomScale || preload || preloadState}
                  icono={'remove'}
                  name={'Alejar'}
                />
              </Grid>

              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'resetTransFormOrganigrama'}
                  titulo={'Restablecer'}
                  color={'inherit'}
                  accion={() => {
                    resetTransform()
                  }}
                  desactivado={scale === 1 || preload || preloadState}
                  icono={'close'}
                  name={'Restablecer'}
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'descargar-pdf'}
                  titulo={'Descargar como PDF'}
                  color={'inherit'}
                  accion={() => {
                    handleDownloadPDF()
                  }}
                  desactivado={scale >= maxZoomScale || preload || preloadState}
                  icono={'picture_as_pdf'}
                  name={'Exportar a PDF'}
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'descargarOrganigrama'}
                  titulo={`Descargar como Imagen`}
                  color={'inherit'}
                  accion={() => {
                    handleDownloadImage().finally()
                  }}
                  desactivado={preload || preloadState}
                  icono={`download`}
                  name={`Descargar como Imagen`}
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'maximizarPantalla'}
                  titulo={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                  color={'inherit'}
                  accion={() => {
                    maximizarPantalla()
                  }}
                  desactivado={preload}
                  icono={`${
                    pantallaCompleta ? 'close_fullscreen' : 'open_in_full'
                  }`}
                  name={`${pantallaCompleta ? 'Minimizar' : 'Maximizar'}`}
                />
              </Grid>
              <Grid item xs={2} sm={2} md={2}>
                <IconoTooltip
                  id={'encontrarCentro'}
                  titulo={`Encontrar centro`}
                  color={'inherit'}
                  accion={() => {
                    encontrarCentro()
                  }}
                  desactivado={preload || estaEnElCentro()}
                  icono={`center_focus_strong`}
                  name={`Encontrar centro`}
                />
              </Grid>
              {actualizarVista && (
                <Grid item xs={2} sm={2} md={2}>
                  <IconoTooltip
                    id={'actualizarVista'}
                    titulo={'Actualizar Organigrama'}
                    key={`actualizarVista`}
                    accion={() => {
                      actualizarVista()
                    }}
                    color={'inherit'}
                    desactivado={preload || preloadState}
                    icono={'refresh'}
                    name={'Actualizar lista de Organigrama'}
                  />
                </Grid>
              )}
            </Grid>
          </Box>
          <Box
            justifyContent="flex-start"
            alignItems="flex-start"
            style={{
              position: 'absolute',
              zIndex: 1,
              marginLeft: '3.5rem',
              marginTop: '0.5rem',
            }}
          >
            {regionales && regionales.length > 0 && (
              <Grid
                container
                direction={'column'}
                style={{
                  background: themeMode == 'light' ? '#EFEFEF' : '#37414C',
                  borderRadius: '8px',
                  border: `solid ${theme.palette.divider} 1px`,
                }}
              >
                {regionales?.map((reg, regIndex) => {
                  return (
                    <Box
                      key={regIndex}
                      sx={{
                        textAlign: 'center',
                        borderRadius: 2,
                        pt: 0.1,
                        pr: 1,
                        pl: 1,
                        pb: 0.1,
                        border: 0,
                        minWidth: '100px',
                        width: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Box
                        sx={{
                          marginRight: '5px',
                          borderRadius: '99px',
                          height: '8px',
                          width: '8px',
                          backgroundColor: reg.color,
                          display: 'inline-flex',
                          flexShrink: 0,
                        }}
                      />
                      <Box
                        component={'span'}
                        sx={{
                          color:
                            themeMode === 'dark'
                              ? theme.palette.text.primary
                              : theme.palette.text.primary,
                          overflow: 'hidden',
                          fontWeight: '600',
                          opacity: 1,
                        }}
                      >
                        <Typography variant={'subtitle2'} noWrap>
                          {reg.nombre}
                        </Typography>
                      </Box>
                    </Box>
                  )
                })}
              </Grid>
            )}
          </Box>
        </>
      )}
      <MapInteractionCSS
        value={value}
        onChange={(newValue: any) => setValue(newValue)}
        showControls={false}
        disableZoom={false}
        disablePan={noDesplazarOrganigrama}
        disableMapInteraction={true}
        minScale={mimZoomScale}
        maxScale={maxZoomScale}
        translationBounds={{
          xMin: -30000,
          xMax: 30000,
          yMin: -30000,
          yMax: 30000,
        }}
      >
        <div ref={containerRef}>{children}</div>
      </MapInteractionCSS>
    </>
  )
}

export default MapInteractionComponent
