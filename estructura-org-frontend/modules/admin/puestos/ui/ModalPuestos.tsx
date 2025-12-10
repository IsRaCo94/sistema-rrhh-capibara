import { FormInputText } from '@/common/components/ui/form'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import {
  Box,
  Button,
  Card,
  CardContent,
  DialogActions,
  DialogContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { CrearEditarUnidadOrganizacionalType } from '../../unidades/types/unidadOrganizacionalCRUDType'
import {
  CrearEditarPuestoCRUDType,
  PuestoCRUDType,
} from '../types/puestosCRUDTypes'
import { useEscalasSalariales } from '../../escalas-salariales/hooks'
import { usePuestosMutation } from '../hooks'

export interface ModalPuestoType {
  puesto?: PuestoCRUDType | null
  unidadOrganizacional?: CrearEditarUnidadOrganizacionalType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalPuestos = ({
  puesto,
  unidadOrganizacional,
  accionCancelar,
  accionCorrecta,
}: ModalPuestoType) => {
  const [filtroCargo, setFiltroCargo] = useState<string>('')

  const { Alerta } = useAlerts()

  const router = useRouter()

  const { id } = router.query

  const { handleSubmit, control, formState } =
    useForm<CrearEditarPuestoCRUDType>({
      defaultValues: {
        id: puesto?.id,
        nombre: puesto?.nombre,
        idUnidadOrganizacional: unidadOrganizacional?.id,
        idEscalaSalarial: {
          key: puesto?.escalaSalarial.id,
          value: puesto?.escalaSalarial.id,
          label: puesto?.escalaSalarial.cargo,
        },
      },
      mode: 'onChange',
    })

  const { escalasSalarialesData, isLoading } = useEscalasSalariales(
    id as string,
    1,
    30,
    filtroCargo
  )

  const debouncedEscalasSalariales = useDebouncedCallback(
    (filtroCargo: string) => {
      setFiltroCargo(filtroCargo)
    },
    1000
  )
  const { guardarActualizarPuesto, isLoading: isLoadingPuestos } =
    usePuestosMutation()
  const handleGuardarActualizarPuesto = async (
    data: CrearEditarPuestoCRUDType
  ) => {
    try {
      const respuesta = await guardarActualizarPuesto(data, id as string)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (error) {
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }

  return (
    <form onSubmit={handleSubmit(handleGuardarActualizarPuesto)}>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid item xs={12} sm={12} md={12}>
            <Card
              sx={{
                borderRadius: 3,
              }}
              variant="outlined"
            >
              <CardContent>
                <Grid
                  container
                  direction={'column'}
                  justifyContent="space-evenly"
                  alignItems="flex-start"
                >
                  <Typography color="text.secondary" variant={'subtitle2'}>
                    Unidad Organizacional:
                  </Typography>
                  {unidadOrganizacional?.nombre}
                  {unidadOrganizacional?.nombreRegional && (
                    <>
                      <Box height={'10px'} />
                      <Typography color="text.secondary" variant={'subtitle2'}>
                        Regional de la que depende:
                      </Typography>
                      {unidadOrganizacional.nombreRegional}
                    </>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputAutocomplete
                id={'idEscalaSalarial'}
                loading={isLoading}
                control={control}
                name="idEscalaSalarial"
                label={'Cargo'}
                freeSolo
                newValues
                forcePopupIcon
                disabled={isLoading}
                options={
                  escalasSalarialesData
                    ? escalasSalarialesData.filas.map((escala) => ({
                        key: escala.id,
                        value: escala.id,
                        label: escala.cargo,
                      }))
                    : []
                }
                onInputChange={(event, value) => {
                  debouncedEscalasSalariales(value)
                }}
                getOptionLabel={(option) => option.label}
                renderOption={(option) => <>{option.label}</>}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nombre'}
                name="nombre"
                control={control}
                label="Nombre"
                disabled={isLoading}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={isLoadingPuestos} />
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
          sx={{
            justifyContent: {
              lg: 'space-between',
              md: 'space-between',
              xs: 'space-evenly',
            },
          }}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Button
            variant={'text'}
            disabled={isLoadingPuestos}
            onClick={accionCancelar}
            sx={{ boxShadow: 2 }}
          >
            Cancelar
          </Button>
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
              variant={'contained'}
              disabled={
                !formState.isValid ||
                unidadOrganizacional === null ||
                isLoadingPuestos
              }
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
