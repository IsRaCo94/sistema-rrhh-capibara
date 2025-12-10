import React, { useState } from 'react'
import { FormInputText } from '@/common/components/ui/form'
import ProgresoLineal from '@/common/components/ui/progreso/ProgresoLineal'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import {
  Box,
  Button,
  Card,
  DialogActions,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Grid,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { useGestionesMutation } from '../hooks'
import { ClonarGestionTypePeticion, ModalClonarGestionType } from '../types'
import { IconoTooltip } from '@/common/components/ui'

export const ModalClonarGestion = ({
  gestionClonar,
  accionCorrecta,
  accionCancelar,
}: ModalClonarGestionType) => {
  const { Alerta } = useAlerts()
  const { handleSubmit, control, watch, formState } =
    useForm<ClonarGestionTypePeticion>({
      defaultValues: {
        periodo: '',
        clonarTodo: true,
        clonarOrganigrama: false,
        clonarEscalaSalarial: false,
        clonarPuestos: false,
      },
      mode: 'onChange',
    })

  const [activeStep, setActiveStep] = useState(0)
  const steps = [
    'Seleccionar Gestión',
    'Opciones de Copiado',
    'Confirmar Copiado',
  ]

  const clonarTodo = watch('clonarTodo')
  const clonarOrganigrama = watch('clonarOrganigrama')
  const clonarEscalaSalarial = watch('clonarEscalaSalarial')
  const clonarPuestos = watch('clonarPuestos')

  const { clonarGestion, isLoading } = useGestionesMutation()

  const handleNextStep = () => {
    setActiveStep((prevStep) => prevStep + 1)
  }

  const [gestionSeleccionada, setGestionSeleccionada] = useState('')

  const handlePrevStep = () => {
    setActiveStep((prevStep) => prevStep - 1)
  }

  const handleClonarGestion = async (
    datosClonarGestion: ClonarGestionTypePeticion
  ) => {
    if (!gestionClonar) return
    try {
      const respuesta = await clonarGestion(
        gestionClonar.id,
        datosClonarGestion
      )
      accionCorrecta()
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
    } catch (e) {
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
    }
  }

  const handleFormSubmit = (data: ClonarGestionTypePeticion) => {
    if (activeStep === 0) {
      handleNextStep()
    } else if (activeStep === 1) {
      handleNextStep()
    } else if (activeStep === 2) {
      handleClonarGestion(data)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={12} md={12}>
            <Stepper activeStep={activeStep} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            {activeStep === 0 && (
              <Grid
                container
                direction={'column'}
                justifyContent={'space-evenly'}
                spacing={2}
              >
                <Grid item xs={12} sm={12} md={12}>
                  <FormInputText
                    id="periodo"
                    name="periodo"
                    label="Ingrese la gestión donde se copiara el contenido"
                    control={control}
                    rules={{
                      pattern: {
                        value: /^[0-9]{4}$/,
                        message: 'Solo se permiten números de 4 dígitos',
                      },
                      required: 'Este campo es requerido',
                    }}
                    inputProps={{
                      maxLength: 4,
                      minLength: 4,
                    }}
                    InputProps={{
                      placeholder: 'Ejemplo: 2024',
                    }}
                    onChange={(e) => setGestionSeleccionada(e.target.value)}
                  />
                </Grid>
              </Grid>
            )}
            {activeStep === 1 && (
              <Card sx={{ p: 2, borderRadius: '10px' }}>
                <Grid
                  container
                  direction={'column'}
                  justifyContent={'flex-start'}
                  spacing={2}
                >
                  <Grid item xs={12} sm={12} md={12}>
                    <FormControl component="fieldset" variant="standard">
                      <FormLabel component="legend">
                        <Typography
                          variant={'subtitle2'}
                          color={'text.primary'}
                        >
                          Contenido que se copiara en la nueva gestion
                        </Typography>
                      </FormLabel>
                      <Box height={'5px'} />
                      <FormGroup
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          ml: 0.5,
                        }}
                      >
                        <Controller
                          name="clonarTodo"
                          control={control}
                          defaultValue={clonarTodo}
                          render={({ field: { onChange, value } }) => (
                            <FormControlLabel
                              control={
                                <IconoTooltip
                                  id="clonarTodo"
                                  titulo={
                                    value
                                      ? 'Desactivar clonación completa'
                                      : 'Activar clonación completa'
                                  }
                                  color={value ? 'success' : 'error'}
                                  accion={() => {
                                    onChange(!value)
                                  }}
                                  icono={value ? 'toggle_on' : 'toggle_off'}
                                  name={
                                    value
                                      ? 'Desactivar clonación completa'
                                      : 'Activar clonación completa'
                                  }
                                />
                              }
                              label={
                                <Typography
                                  variant={'subtitle2'}
                                  color={
                                    clonarTodo ? 'primary' : 'text.secondary'
                                  }
                                  fontSize={'0.9rem'}
                                >
                                  Copiar todo lo relacionado a la gestión
                                </Typography>
                              }
                              labelPlacement="end"
                            />
                          )}
                        />
                        {!clonarTodo && (
                          <>
                            <Controller
                              name="clonarOrganigrama"
                              control={control}
                              defaultValue={false}
                              render={({ field: { onChange, value } }) => (
                                <FormControlLabel
                                  control={
                                    <IconoTooltip
                                      id="clonarOrganigrama"
                                      titulo={
                                        value
                                          ? 'Inhabilitar el copiado de organigrama'
                                          : 'Habilitar el copiado de organigrama'
                                      }
                                      color={value ? 'success' : 'error'}
                                      accion={() => {
                                        onChange(!value)
                                      }}
                                      icono={value ? 'toggle_on' : 'toggle_off'}
                                      name={
                                        value
                                          ? 'Inhabilitar el copiado de organigrama'
                                          : 'Habilitar el copiado de organigrama'
                                      }
                                    />
                                  }
                                  label={
                                    <Typography
                                      variant={'subtitle2'}
                                      color={
                                        clonarOrganigrama
                                          ? 'primary'
                                          : 'text.secondary'
                                      }
                                      fontSize={'0.9rem'}
                                    >
                                      Copiar Organigrama
                                    </Typography>
                                  }
                                  labelPlacement="end"
                                />
                              )}
                            />
                            <Controller
                              name="clonarEscalaSalarial"
                              control={control}
                              defaultValue={false}
                              render={({ field: { onChange, value } }) => (
                                <FormControlLabel
                                  control={
                                    <IconoTooltip
                                      id="clonarEscalaSalarial"
                                      titulo={
                                        value
                                          ? 'Desactivar copiado de escala salarial'
                                          : 'Activar copiado de escala salarial'
                                      }
                                      color={value ? 'success' : 'error'}
                                      accion={() => {
                                        onChange(!value)
                                      }}
                                      icono={value ? 'toggle_on' : 'toggle_off'}
                                      name={
                                        value
                                          ? 'Desactivar copiado de escala salarial'
                                          : 'Activar copiado de escala salarial'
                                      }
                                    />
                                  }
                                  label={
                                    <Typography
                                      variant={'subtitle2'}
                                      color={
                                        clonarEscalaSalarial
                                          ? 'primary'
                                          : 'text.secondary'
                                      }
                                      fontSize={'0.9rem'}
                                    >
                                      Copiar escala salarial
                                    </Typography>
                                  }
                                  labelPlacement="end"
                                />
                              )}
                            />
                            {clonarOrganigrama && clonarEscalaSalarial && (
                              <Controller
                                name="clonarPuestos"
                                control={control}
                                defaultValue={false}
                                render={({ field: { onChange, value } }) => (
                                  <FormControlLabel
                                    control={
                                      <IconoTooltip
                                        id="clonarPuestos"
                                        titulo={
                                          value
                                            ? 'Desactivar clonación de puestos'
                                            : 'Activar clonación de puestos'
                                        }
                                        color={value ? 'success' : 'error'}
                                        accion={() => {
                                          onChange(!value)
                                        }}
                                        icono={
                                          value ? 'toggle_on' : 'toggle_off'
                                        }
                                        name={
                                          value
                                            ? 'Desactivar clonación de puestos'
                                            : 'Activar clonación de puestos'
                                        }
                                      />
                                    }
                                    label={
                                      <Typography
                                        variant={'subtitle2'}
                                        color={
                                          value ? 'primary' : 'text.secondary'
                                        }
                                        fontSize={'0.9rem'}
                                      >
                                        Copiar Puestos
                                      </Typography>
                                    }
                                    labelPlacement="end"
                                  />
                                )}
                              />
                            )}
                          </>
                        )}
                      </FormGroup>
                    </FormControl>
                  </Grid>
                </Grid>
              </Card>
            )}
            {activeStep === 2 && (
              <Card sx={{ p: 2, borderRadius: '10px' }}>
                <Grid container direction="column" spacing={2}>
                  <Grid item>
                    <Typography variant="subtitle2">
                      Resumen de la clonación:
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Typography variant="subtitle2">
                      <strong>Gestión de destino:</strong> {gestionSeleccionada}
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Typography variant="subtitle2">
                      <strong>Gestión a clonar:</strong>{' '}
                      {gestionClonar?.periodo}
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Typography variant="subtitle2">
                      <strong>Opciones de copiado:</strong>
                    </Typography>
                    <ul>
                      {clonarTodo && (
                        <li>Copiar todo lo relacionado a la gestión</li>
                      )}
                      {!clonarTodo && (
                        <>
                          {clonarOrganigrama && <li>Copiar organigrama</li>}
                          {clonarEscalaSalarial && (
                            <li>Copiar escala salarial</li>
                          )}
                          {clonarPuestos &&
                            (clonarOrganigrama || clonarEscalaSalarial) && (
                              <li>Copiar puestos</li>
                            )}
                        </>
                      )}
                    </ul>
                  </Grid>
                </Grid>
              </Card>
            )}
          </Grid>
        </Grid>

        <ProgresoLineal mostrar={isLoading} />
      </DialogContent>
      <DialogActions>
        <Grid container justifyContent="space-between" p={2}>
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
          <Grid item>
            {activeStep !== 0 && (
              <Button
                variant="contained"
                color="secondary"
                onClick={handlePrevStep}
                sx={{ mr: 1, boxShadow: 2 }}
              >
                Atrás
              </Button>
            )}
            <Button
              variant="contained"
              color="primary"
              disabled={
                formState.isSubmitting ||
                isLoading ||
                (!clonarTodo &&
                  !clonarOrganigrama &&
                  !clonarEscalaSalarial &&
                  !clonarPuestos)
              }
              type="submit"
              sx={{ boxShadow: 2 }}
            >
              {activeStep === steps.length - 1 ? 'Confirmar' : 'Siguiente'}
            </Button>
          </Grid>
        </Grid>
      </DialogActions>
    </form>
  )
}
