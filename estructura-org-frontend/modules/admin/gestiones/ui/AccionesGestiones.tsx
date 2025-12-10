import { CustomDialog, Icono, IconoTooltip } from '@/common/components/ui'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { FormInputText } from '@/common/components/ui/form'
import { delay } from '@/common/utils'
import { Box, Collapse, Grid, InputAdornment, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { AccionesGestionesType } from '../types'
import { ModalGestiones } from './ModalGestiones'

export const AccionesGestiones = ({
  titulo,
  xs,
  permisoCrear,
  accionCorrecta,
  accionFiltro,
  accionGrilla,
  estadoGrilla,
}: AccionesGestionesType) => {
  const [abrirModal, setAbrirModal] = useState<boolean>(false)
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)

  const { control, watch } = useForm()

  const filtro: string | undefined = watch('gestion')

  const debouncedFiltro = useDebouncedCallback((filtro: string) => {
    accionFiltro(filtro)
  }, 1000)

  const actualizacionFiltro = (filtro: string) => {
    debouncedFiltro(filtro)
  }

  const cerrarModalGestion = async () => {
    setAbrirModal(false)
    await delay(500)
  }

  useEffect(() => {
    actualizacionFiltro(filtro || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro])

  return (
    <>
      <CustomDialog
        title="Nueva Gestión"
        isOpen={abrirModal}
        handleClose={() => setAbrirModal(false)}
      >
        <ModalGestiones
          xs={xs}
          accionCorrecta={() => {
            cerrarModalGestion().finally()
            accionCorrecta()
          }}
          accionCancelar={cerrarModalGestion}
        />
      </CustomDialog>
      <Grid
        container
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        {titulo ? (
          <Typography variant={'h5'} sx={{ fontWeight: 'medium', pl: 1 }}>
            {`${titulo}`}
          </Typography>
        ) : (
          <Box />
        )}
        <Box>
          <Grid
            container
            direction={'row'}
            justifyContent={'space-between'}
            alignItems={'center'}
          >
            <Grid item xs={12} sm={4}>
              <Collapse in={mostrarFiltro} timeout={500}>
                <div>
                  <FormInputText
                    id="gestion"
                    control={control}
                    label="Buscar gestión"
                    size="small"
                    clearable
                    name="gestion"
                    bgcolor={'background.paper'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icono>search</Icono>
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>
              </Collapse>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Grid
                container
                direction={'row'}
                justifyContent={{
                  xs: 'space-between',
                  sm: 'flex-end',
                }}
                alignItems={'center'}
              >
                <Box>
                  <IconoTooltip
                    id="buscar"
                    titulo="Buscar"
                    icono="search"
                    name="Buscar"
                    accion={() => {
                      setMostrarFiltro(!mostrarFiltro)
                    }}
                  />
                  <IconoTooltip
                    id="cambioGrilla"
                    titulo={estadoGrilla ? 'Ver en Cuadricula' : 'Ver en Lista'}
                    icono={estadoGrilla ? 'grid_view' : 'view_list'}
                    name="Cambiar Vista"
                    accion={accionGrilla}
                  />
                  <IconoTooltip
                    id="actualizar"
                    titulo="Actualizar"
                    icono="refresh"
                    name="Actualizar"
                    accion={accionCorrecta}
                  />
                  {permisoCrear && (
                    <IconoBoton
                      id="nuevaGestion"
                      texto="Agregar"
                      icono="add_circle_outline"
                      variante={xs ? 'icono' : 'boton'}
                      descripcion="Agregar gestión"
                      accion={() => {
                        setAbrirModal(true)
                      }}
                    />
                  )}
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </>
  )
}
