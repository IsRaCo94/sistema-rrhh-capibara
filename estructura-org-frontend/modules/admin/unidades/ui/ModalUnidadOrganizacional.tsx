import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import { FormInputText } from '@/common/components/ui/form'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes, delay } from '@/common/utils'
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Grid,
  Stack,
  Switch,
  Typography,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { CrearEditarUnidadOrganizacionalType } from '../types/unidadOrganizacionalCRUDType'
import { useRouter } from 'next/router'
import { useObtenerUnidadesSinPadre, useUnidadesMutation } from '../hooks'
import { useObtenerRegionalesFiltrado } from '../../regionales/hooks'
import { useObtenerNivelesFiltrado } from '../../niveles/hooks/useObtenerNivelesFiltrado'
import { InfoTooltip } from '@/common/components/ui/InfoTooltip'
import { useState } from 'react'

export interface ModalOrganismoType {
  unidadOrganizacional?: CrearEditarUnidadOrganizacionalType | undefined | null
  organismoPadre?: nodoType | null
  tipoEntidadRegional: boolean | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalUnidadOrganizacional = ({
  unidadOrganizacional,
  organismoPadre,
  tipoEntidadRegional,
  accionCorrecta,
  accionCancelar,
}: ModalOrganismoType) => {
  //alertas
  const { Alerta } = useAlerts()

  const router = useRouter()
  const { id } = router.query
  const [switchCheck, setSwitchCheck] = useState<boolean>(false)
  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSwitchCheck(event.target.checked)
  }

  const { unidadesSinPadreData, isLoadingUnidadesSinPadre } =
    useObtenerUnidadesSinPadre(id)

  const { regionalesData, isLoadingRegionales } = useObtenerRegionalesFiltrado(
    id,
    tipoEntidadRegional
  )

  const { nivelesData, isLoadingNiveles } = useObtenerNivelesFiltrado(id)
  const { handleSubmit, control, formState } =
    useForm<CrearEditarUnidadOrganizacionalType>({
      defaultValues: {
        id: unidadOrganizacional?.id,
        idOrganismoPadre: {
          key:
            (organismoPadre
              ? organismoPadre.id
              : unidadOrganizacional?.padre?.id) || '',
          label:
            (organismoPadre
              ? organismoPadre.nombre
              : unidadOrganizacional?.padre?.nombre) || '',
          value:
            (organismoPadre
              ? organismoPadre.id
              : unidadOrganizacional?.padre?.id) || '',
        },
        nombre: unidadOrganizacional?.nombre,
        sigla: unidadOrganizacional?.sigla,
        esUnidadRecursosHumanos: unidadOrganizacional?.esUnidadRecursosHumanos,
        idRegional: organismoPadre
          ? {
              key: organismoPadre?.idRegional,
              label: organismoPadre?.nombreRegional,
              value: organismoPadre?.idRegional,
            }
          : unidadOrganizacional?.idRegional,
        idNivel: organismoPadre
          ? {
              key: organismoPadre?.idNivel,
              label: organismoPadre?.nombreNivel,
              value: organismoPadre?.idNivel,
            }
          : unidadOrganizacional?.idNivel,
      },
      mode: 'all',
    })

  const estadoActual = () => {
    if (unidadOrganizacional)
      return unidadOrganizacional?.esUnidadRecursosHumanos
    return false
  }
  const { guardarActualizarUnidadOrganizacional, isLoading } =
    useUnidadesMutation()

  const handleGuardarActualizar = async (
    data: CrearEditarUnidadOrganizacionalType
  ) => {
    try {
      data.esUnidadRecursosHumanos = switchCheck
      await delay(500)
      const respuesta = await guardarActualizarUnidadOrganizacional(
        data,
        tipoEntidadRegional,
        organismoPadre,
        id as string
      )
      accionCorrecta()
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  return (
    <form onSubmit={handleSubmit(handleGuardarActualizar)}>
      <DialogContent>
        <Grid
          container
          direction={'column'}
          justifyContent="space-evenly"
          spacing={1}
        >
          {tipoEntidadRegional && (
            <>
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocomplete
                  id={'idRegional'}
                  loading={isLoadingRegionales}
                  control={control}
                  name="idRegional"
                  label="Regional de la que depende"
                  disabled={isLoadingRegionales}
                  options={regionalesData.map((region) => ({
                    key: region.id,
                    value: region.id,
                    label: region.nombre,
                  }))}
                  getOptionLabel={(option) => option.label}
                  renderOption={(option) => <>{option.label}</>}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            </>
          )}

          {(!unidadOrganizacional ||
            (unidadOrganizacional && unidadOrganizacional?.padre?.id)) && (
            <Grid item xs={12} sm={12} md={12}>
              <FormInputAutocomplete
                id={'idOrganismoPadre'}
                loading={isLoadingUnidadesSinPadre}
                control={control}
                disabled={
                  isLoadingUnidadesSinPadre || organismoPadre
                    ? true
                    : unidadOrganizacional
                      ? !unidadOrganizacional?.padre?.id
                      : false
                }
                name={'idOrganismoPadre'}
                label={'Organismo Padre'}
                options={unidadesSinPadreData.map((unidadOrganizacional) => ({
                  key: `${unidadOrganizacional.id}`,
                  value: `${unidadOrganizacional.id}`,
                  label: `${unidadOrganizacional.nombre}`,
                }))}
                getOptionLabel={(option) => option.label}
                renderOption={(option) => <>{option.label}</>}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
          )}
          <Grid item xs={12} sm={12} md={12}>
            <FormInputText
              id={'nombre'}
              control={control}
              name="nombre"
              label="Nombre de la unidad organizacional"
              rules={{
                required: 'Este campo es requerido',
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres.',
                },
                maxLength: {
                  value: 150,
                  message: 'Máximo 150 caracteres.',
                },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idNivel'}
              loading={isLoadingNiveles}
              control={control}
              name="idNivel"
              label="Nivel"
              disabled={
                isLoadingRegionales || unidadOrganizacional
                  ? unidadOrganizacional?.padre
                    ? false
                    : true
                  : false
              }
              options={nivelesData.map((nivel) => ({
                key: nivel.id,
                value: nivel.id,
                label: `${nivel.nombre} [${nivel.grado}]`,
              }))}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
          <Grid item container spacing={3} xs={12}>
            <Grid item xs={12} sm={12} md={4}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla"
                rules={{
                  required: 'Este campo es requerido',
                  minLength: {
                    value: 2,
                    message: 'Mínimo 2 caracteres.',
                  },
                  maxLength: {
                    value: 15,
                    message: 'Máximo 15 caracteres.',
                  },
                }}
              />
            </Grid>
            <Grid
              item
              display={'flex'}
              alignItems={'end'}
              xs={12}
              sm={12}
              md={8}
            >
              <FormControlLabel
                control={
                  <Switch
                    onChange={handleChangeCheck}
                    name={'esUnidadRecusosHumanos'}
                    defaultChecked={estadoActual()}
                  />
                }
                label="Definir como unidad organizacional de Recursos Humanos"
              />
              <InfoTooltip
                texto={
                  'Las solicitudes de salida realizadas por el Director(a) de la entidad serán derivadas al Superior Jerárquico o Inmediato Superior de esta unidad organizacional.'
                }
              />
            </Grid>
            {switchCheck && (
              <Grid item xs={12} sm={12}>
                <Alert severity="warning">
                  <Typography variant="subtitle2">
                    Si ya existe una unidad organizacional definida como
                    Recursos Humanos, esa será inactivada.
                  </Typography>
                </Alert>
              </Grid>
            )}
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={isLoading} />
          <Box height={'5px'} />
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
            }}
          >
            <Button
              variant={'contained'}
              disabled={
                isLoading || formState.isSubmitting || !formState.isValid
              }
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
