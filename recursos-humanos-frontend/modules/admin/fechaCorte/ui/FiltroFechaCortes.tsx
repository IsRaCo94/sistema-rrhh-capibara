import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import { optionType } from '../../../../common/components/ui/form'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect, useState } from 'react'
import { FormInputAutocomplete } from '../../../../common/components/ui/form/FormInputAutocomplete'
import { Constantes } from '../../../../config'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../common/utils'

export interface FiltroType {
  gestion: optionType
}

export interface FiltroFechaCortesType {
  filtroFechaCorte: optionType
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroFechaCortes = ({
  filtroFechaCorte,
  accionCorrecta,
}: FiltroFechaCortesType) => {
  const { Alerta } = useAlerts()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { sesionPeticion } = useSession()

  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      gestion: filtroFechaCorte,
    },
  })

  const FechaCorteFiltro: optionType | undefined = watch('gestion')

  useEffect(() => {
    actualizacionFiltros({
      gestion: FechaCorteFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [FechaCorteFiltro])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 0)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const [gestiones, setGestiones] = useState([])

  const obtenerGestiones = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/fechas-cortes/gestiones`,
      })

      const respuestaGestiones = respuesta.datos.map(
        ({ gestion }: { gestion: string }) => {
          return {
            key: gestion.toString(),
            value: gestion.toString(),
            label: gestion.toString(),
          }
        }
      )
      setGestiones(respuestaGestiones)
    } catch (e) {
      imprimir(`Error al obtener gestiones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
    }
  }

  useEffect(() => {
    obtenerGestiones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container mt={1}>
        <Grid item sm={12}>
          <Box display="flex" alignItems={'center'} gap={2}>
            {!xs && (
              <Typography variant="subtitle1" fontSize={'1.2rem'} mt={1}>
                Gestión:
              </Typography>
            )}
            <Box width={'8rem'}>
              <FormInputAutocomplete
                key={'seleccionarGestion'}
                id="gestion"
                name={'gestion'}
                control={control}
                options={gestiones}
                rules={{ required: 'Este campo es requerido' }}
                label=""
                loading={false}
                getOptionLabel={(option: optionType) => option.label}
                renderOption={(option: optionType) => <>{option.label}</>}
              />
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
