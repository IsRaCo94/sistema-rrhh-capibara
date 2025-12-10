import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  CardActionArea,
  DialogActions,
  DialogContent,
  Grid,
  Skeleton,
  alpha,
  styled,
  Stack,
} from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config/Constantes'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { gestionColorType, RegionalCRUDType } from '../regionalesCRUDTypes'
import { InterpreteMensajes, delay } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'

export interface ModalRegionalType {
  regionalesData?: RegionalCRUDType[]
  regional?: RegionalCRUDType | null
  idGestion: string
  accionCorrecta: () => void
  accionCancelar: () => void
}

type ColorTipo = {
  codigoColor: string
  asignado: boolean
}

export const GestionNacionalModal = ({
  regional,
  idGestion,
  accionCorrecta,
  accionCancelar,
}: ModalRegionalType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [colorSeleccionado, setColorSeleccionado] = useState<ColorTipo | null>(
    null
  )
  const [colores, setColores] = useState<ColorTipo[]>([])
  const [loading, setLoading] = useState(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  // Proveedor de la sesión
  const { sesionPeticion } = useSession()

  const peticionObtenerColores = async () => {
    setLoading(true)
    const respuesta = await sesionPeticion({
      url: `${Constantes.baseUrl}/admin/gestiones/${idGestion}/regionales/colores`,
    })
    setLoading(false)
    imprimir(respuesta.datos)

    if (!respuesta.datos) return []
    return respuesta.datos || []
  }

  const { handleSubmit, formState } = useForm<gestionColorType>({
    defaultValues: {
      color: regional?.color,
    },
    mode: 'onChange',
  })

  const actualizarRegional = async (data: gestionColorType) => {
    if (!colorSeleccionado) {
      Alerta({ mensaje: `Debe seleccionar un color`, variant: 'error' })
      return
    }
    // Actualiza el estado del gestor de correspondencia en el objeto data
    data.color = colorSeleccionado.codigoColor

    await actualizarRegionalesPeticion(data)
  }

  const actualizarRegionalesPeticion = async (regional: gestionColorType) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/gestiones/${idGestion}/cambio-color`,
        method: 'patch',
        body: regional,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al cambiar de color`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const BoxStyle = styled(CardActionArea)(({ theme }) => ({
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'red',
    border: `solid 1px ${theme.palette.divider}`,
    borderRadius: Number(theme.shape.borderRadius) * 1.25,
  }))

  //Todo: verificar funcionamiento de este seccion de codigo
  useEffect(() => {
    const init = async () => {
      const respuesta = await peticionObtenerColores()
      setColores(respuesta)
      const initialColor = respuesta?.find((color: ColorTipo) => color.asignado)
      setColorSeleccionado(initialColor || null)
    }
    init().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(actualizarRegional)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Box mt={4} mb={2}>
            <label htmlFor="Color">Color Selecionado</label>
          </Box>

          {colorSeleccionado && (
            <Box
              bgcolor={colorSeleccionado.codigoColor}
              sx={{
                width: '100%',
                height: '80px',
                borderRadius: '10px',
              }}
            ></Box>
          )}
          {(colorSeleccionado === null || colorSeleccionado === undefined) && (
            <Box>
              <Skeleton
                animation="wave"
                variant="rounded"
                sx={{
                  width: '100%',
                  height: '80px',
                }}
              />
            </Box>
          )}

          <Box mt={4} mb={2}>
            <label htmlFor="Color">Colores Disponibles</label>
          </Box>
          <Grid
            container
            direction="row"
            spacing={{ xs: 2, sm: 1, md: 2 }}
            my={4}
          >
            {loading &&
              Array.from({ length: 10 }).map((_, index) => (
                <Grid key={index} item xs={2.1}>
                  <BoxStyle sx={{ marginLeft: '20px' }}>
                    <Skeleton width={30} height={20} animation="wave" />
                  </BoxStyle>
                </Grid>
              ))}

            {!loading &&
              colores.length > 0 && [
                ...colores.slice(0, undefined).map((color) => {
                  const colorValue = color.codigoColor
                  const isSelected =
                    colorSeleccionado?.codigoColor === color.codigoColor
                  return (
                    <Grid key={colorValue} item xs={2.1}>
                      <BoxStyle
                        sx={{
                          marginLeft: '20px',
                          ...(isSelected && {
                            bgcolor: alpha(colorValue, 0.1),
                            borderColor: alpha(colorValue, 0.2),
                            transition: (theme) =>
                              theme.transitions.create('all', {
                                easing: theme.transitions.easing.easeInOut,
                                duration: theme.transitions.duration.shorter,
                              }),
                          }),
                        }}
                        onClick={() => setColorSeleccionado(color)}
                      >
                        <Box
                          sx={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            bgcolor: color.codigoColor,
                            transition: (theme) =>
                              theme.transitions.create('all', {
                                easing: theme.transitions.easing.easeInOut,
                                duration: theme.transitions.duration.shorter,
                              }),
                            ...(isSelected && { transform: 'none' }),
                          }}
                        />
                      </BoxStyle>
                    </Grid>
                  )
                }),
              ]}
          </Grid>
          <ProgresoLineal mostrar={loadingModal} />
        </Grid>
      </DialogContent>
      <DialogActions
        sx={{
          my: 1,
          mx: 2,
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
        }}
      >
        <Stack
          direction={'row'}
          justifyContent={'space-between'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Grid item>
            <Button
              variant={'text'}
              disabled={loadingModal}
              onClick={accionCancelar}
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            direction={'row'}
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: {
                xs: 0.5,
                sm: 1,
              },
              boxShadow: 2,
            }}
          >
            <Button
              variant={'contained'}
              disabled={!formState.isValid}
              type={'submit'}
              sx={{ boxShadow: 2 }}
            >
              Guardar
            </Button>
          </Grid>
        </Stack>
      </DialogActions>
    </form>
  )
}
