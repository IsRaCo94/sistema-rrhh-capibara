import { Icono, IconoTooltip } from '@/common/components/ui'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { FormInputText } from '@/common/components/ui/form'
import { Box, Grid, InputAdornment, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { AccionesGestionesType } from '../types'

export const AccionesGestiones = ({
  titulo,
  xs,
  accionCorrecta,
  accionFiltro,
  sincronizarWara,
}: AccionesGestionesType) => {
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)

  const { control, watch } = useForm()

  const filtro: string | undefined = watch('gestion')

  const debouncedFiltro = useDebouncedCallback((filtro: string) => {
    accionFiltro(filtro)
  }, 1000)

  const actualizacionFiltro = (filtro: string) => {
    debouncedFiltro(filtro)
  }
  useEffect(() => {
    actualizacionFiltro(filtro || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro])

  return (
    <>
      <Grid
        container
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Grid
          item
          xs={12}
          sm={12}
          md={12}
          container
          display={'flex'}
          alignItems={'center'}
        >
          <Grid item xs={12} sm={6}>
            <Typography variant={'h5'} sx={{ fontWeight: 'medium' }}>
              {`${titulo}`}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} container>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                justifyContent: xs ? 'flex-start' : 'flex-end',
              }}
            >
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
                id="actualizar"
                titulo="Actualizar"
                icono="refresh"
                name="Actualizar"
                accion={accionCorrecta}
              />
              <IconoBoton
                id="sincronizarGestion"
                texto="Sincronizar"
                icono="cloud_sync"
                variante={xs ? 'icono' : 'boton'}
                descripcion="Sincronizar Informacion"
                accion={sincronizarWara}
              />
            </Box>
          </Grid>
        </Grid>
        <Grid
          item
          xs={12}
          sm={12}
          md={12}
          sx={{
            display: mostrarFiltro ? 'block' : 'none',
            borderRadius: 2,
            p: 2,
            mt: 2,
          }}
          bgcolor={'background.paper'}
        >
          <Grid xs={12} sm={12} md={6}>
            <FormInputText
              id="gestion"
              control={control}
              label="Buscar gestión"
              size="small"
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
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}
