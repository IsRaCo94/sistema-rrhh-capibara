import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Alert,
  Box,
  Button,
  CardActionArea,
  DialogActions,
  DialogContent,
  Grid,
  Skeleton,
  Tooltip,
  Typography,
  alpha,
  styled,
  Stack,
} from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config/Constantes'
import { FormInputText } from '@/common/components/ui/form'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { Icono } from '@/common/components/ui'
import {
  CrearEditarRegionalCRUDType,
  RegionalCRUDType,
} from '../regionalesCRUDTypes'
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

export const VistaModalRegional = ({
  regional,
  idGestion,
  accionCorrecta,
  accionCancelar,
}: ModalRegionalType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [colorSeleccionado, setColorSeleccionado] = useState<ColorTipo | null>({
    codigoColor: regional?.color || '',
    asignado: true,
  })
  const [colores, setColores] = useState<ColorTipo[]>([])
  const [loading, setLoading] = useState(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  // Proveedor de la sesión
  const { sesionPeticion } = useSession()

  const [mostrarTodos, setMostrarTodos] = useState(false)
  const [openTooltip, setOpenTooltip] = useState(false)

  const handleTooltipClose = () => {
    setOpenTooltip(false)
  }

  const handleTooltipOpen = () => {
    setOpenTooltip(true)
  }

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

  const { handleSubmit, control, formState } =
    useForm<CrearEditarRegionalCRUDType>({
      defaultValues: {
        id: regional?.id,
        nombre: regional?.nombre,
        sigla: regional?.sigla,
        color: regional?.color,
        idGestion: regional?.idGestion || idGestion,
      },
      mode: 'onChange',
    })

  const guardarActualizarRegional = async (
    data: CrearEditarRegionalCRUDType
  ) => {
    if (!colorSeleccionado) {
      Alerta({ mensaje: `Debe seleccionar un color`, variant: 'error' })
      return
    }
    // Actualiza el estado del gestor de correspondencia en el objeto data
    data.sigla = data.sigla.toUpperCase()
    data.color = colorSeleccionado.codigoColor

    await guardarActualizarRegionalesPeticion(data)
  }

  const guardarActualizarRegionalesPeticion = async (
    regional: CrearEditarRegionalCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/gestiones/${idGestion}/regionales${
          regional.id ? `/${regional.id}` : ''
        }`,
        method: !!regional.id ? 'patch' : 'post',
        body: regional,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar regional`, e)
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

  useEffect(() => {
    const init = async () => {
      const respuesta = await peticionObtenerColores()
      setColores(respuesta)

      if (regional) {
        const initialColor = respuesta?.find(
          (color: ColorTipo) => color.codigoColor === regional?.color
        )
        setColorSeleccionado(initialColor || null)
        if (
          respuesta?.findIndex(
            (color: ColorTipo) => color.codigoColor === regional?.color
          ) > 9
        ) {
          setMostrarTodos(true)
        }
      }
    }
    init().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarActualizarRegional)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre"
                disabled={loadingModal}
                onChange={() => {}}
                rules={{
                  required: 'Este campo es requerido.',
                  maxLength: {
                    value: 150,
                    message: 'Máximo 150 caracteres.',
                  },
                  minLength: {
                    value: 3,
                    message: 'Mínimo 3 caracteres.',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12} mt={2}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido.',
                  validate: (value) => {
                    if (/\s/.test(value)) {
                      return 'Este campo no debe contener espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 20,
                    message: 'Máximo 20 caracteres.',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo 1 caracter.',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box mt={4} mb={2}>
            <label htmlFor="Color">Color</label>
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
              colores.filter(
                (color) =>
                  !color.asignado || color.codigoColor === regional?.color
              ).length === 0 && (
                <Grid item width={'100%'}>
                  <Alert severity="warning">
                    <Typography variant={'subtitle2'}>
                      Alcanzó el número máximo regionales.
                    </Typography>
                  </Alert>
                </Grid>
              )}
            {!loading &&
              colores.length > 0 && [
                ...colores
                  .filter(
                    (color) =>
                      !color.asignado || color.codigoColor === regional?.color
                  )
                  .slice(0, mostrarTodos ? undefined : 9)
                  .map((color) => {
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

                colores.length > 9 && (
                  <Grid key={'mostrarTodosBtn'} item xs={2.1}>
                    <Tooltip
                      title={mostrarTodos ? 'Mostrar menos' : 'Mostrar todos'}
                      onClose={handleTooltipClose}
                      open={openTooltip}
                      placement={'bottom'}
                      onMouseOver={handleTooltipOpen}
                    >
                      <BoxStyle
                        sx={{
                          marginLeft: '20px',
                        }}
                        onClick={() => {
                          handleTooltipClose()
                          setMostrarTodos((mostrarTodos) => !mostrarTodos)
                        }}
                      >
                        <Icono>
                          {mostrarTodos ? 'expand_less' : 'expand_more'}
                        </Icono>
                      </BoxStyle>
                    </Tooltip>
                  </Grid>
                ),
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
          alignItems={'center'}
          spacing={2}
          width={'100%'}
          sx={{
            justifyContent: {
              xs: 'space-evenly',
              sm: 'space-between',
            },
          }}
        >
          <Grid item>
            <Button
              variant="text"
              color="secondary"
              onClick={accionCancelar}
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>

          <Grid
            item
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              direction: {
                xs: 'column',
                sm: 'row',
              },
              gap: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <Button
              variant="contained"
              color="primary"
              disabled={formState.isSubmitting || loading || !formState.isValid}
              type="submit"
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
