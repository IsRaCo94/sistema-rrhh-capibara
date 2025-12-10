import React, { useState } from 'react'
import {
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  useMediaQuery,
  CircularProgress,
} from '@mui/material'
import CheckCircle from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import { FormInputAutocompleteSearch } from '@/common/components/ui/form/FormInputAutocompleteSearch'
import {
  BiometricosUsuarioType,
  RegistrarHuellaABiometricoType,
} from '@/modules/biometricos/types/biometricosCRUDTypes'
import { UsuarioCRUDType } from '../types/usuariosCRUDTypes'
import { imprimir } from '@/common/utils/imprimir'
import { useAlerts, useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { delay, InterpreteMensajes } from '@/common/utils'
import { AlertDialog } from '@/common/components/ui'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import TouchAppIcon from '@mui/icons-material/TouchApp'

interface Biometrico {
  id: number
  nombre: string
  modelo: string
  ubicacion: string
  url: string
}

interface OpcionSelect {
  key: string
  value: string
  label: string
  data: string
}

interface Props {
  biometricos: BiometricosUsuarioType[]
  control: any
  usuarioHuella: UsuarioCRUDType | undefined
  accionCorrecta: () => void
}

const BiometricoSelector: React.FC<Props> = ({
  biometricos,
  control,
  usuarioHuella,
  accionCorrecta,
}) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const [verAlertConfirmacion, setVerAlertConfirmacion] = useState(false)
  const [aprobarOmison, setAprobarOmison] = useState(false)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [datosRegistroBiometrico, setDatosPararegistroBiometrico] =
    useState<RegistrarHuellaABiometricoType>()
  const registrarhuellaEnBiometrico = (
    datosRegistro: RegistrarHuellaABiometricoType
  ) => {
    setVerAlertConfirmacion(true)
    setAprobarOmison(true)
    setDatosPararegistroBiometrico(datosRegistro)
  }

  const [loadingVerificar, setLoadingVerificar] = useState<boolean>(false)
  const [estadoBiometricoVerificado, setEstadoBiometricoVerificado] =
    useState<Boolean>(false)

  const verificarEstadoBiometricoPeticion = async (idBiometrico: string) => {
    try {
      setLoadingVerificar(true)
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos-agetic/online`,
        params: {
          id: idBiometrico,
        },
      })
      if (respuesta.datos && respuesta.datos.estado === 'ON_LINE') {
        setEstadoBiometricoVerificado(true)
      } else {
        setEstadoBiometricoVerificado(false)
      }
    } catch (e) {
      imprimir(`Error al verificar biometrico.`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setLoadingVerificar(false)
    } finally {
      setLoadingVerificar(false)
    }
  }

  const xs = useMediaQuery('(max-width:600px)')
  const [defaultBiometrico, setDefaultBiometrico] = useState<OpcionSelect>({
    key: '',
    value: '',
    label: '',
    data: '',
  })
  const [biometricoItem, setBiometricoItem] = useState<Biometrico | any>({})
  const [estadoVerificado, setEstadoVerificado] = useState(false)

  const registrarHuellaPeticion = async () => {
    try {
      if (!datosRegistroBiometrico) {
        Alerta({
          mensaje: `Error al enviar datos para registro de la huella`,
          variant: 'error',
        })
        return
      }
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos-agetic`,
        tipo: 'post',
        body: datosRegistroBiometrico,
      })
      imprimir(`respuesta registrar huella: ${respuesta}`)

      accionCorrecta()

      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e) {
      imprimir(`Error al registrar huella`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setVerAlertConfirmacion(false)
    }
  }

  const AlertaConfirmacion = () => {
    return (
      <AlertDialog
        isOpen={verAlertConfirmacion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          aprobarOmison ? 'registrar la huella' : 'borrar la huella'
        } del funcionario?`}
      >
        <Grid container direction={'column'}>
          <Grid item xs={12} sm={12} md={12}>
            <Box sx={{ marginBottom: 3 }}>
              <ProgresoLineal mostrar={loadingModal} />
            </Box>
          </Grid>
          <Grid container justifyContent={'space-between'}>
            <Button
              variant={'outlined'}
              onClick={() => {
                setVerAlertConfirmacion(false)
              }}
            >
              NO
            </Button>
            {aprobarOmison && (
              <Button
                variant={'contained'}
                disabled={loadingModal}
                type={'button'}
                onClick={registrarHuellaPeticion}
              >
                Sí, registrar
              </Button>
            )}
          </Grid>
        </Grid>
      </AlertDialog>
    )
  }

  return (
    <>
      <Grid container height={xs ? '290px' : '240px'}>
        <Grid item xs={12} sx={{ mb: biometricoItem ? 2 : 14 }}>
          <FormInputAutocompleteSearch
            id="idBiometrico"
            size="medium"
            name="idBiometrico"
            control={control}
            loading={false}
            label=""
            placeholder="Seleccione un lector biométrico"
            options={biometricos.map((b) => ({
              key: `${b.id}`,
              value: `${b.id}`,
              label: `${b.nombre} (modelo ${b.modelo})`,
              data: `${b.ubicacion}`,
            }))}
            defaultValue={defaultBiometrico}
            onClear={() =>
              setDefaultBiometrico({ key: '', value: '', label: '', data: '' })
            }
            onSelect={async (select: any) => {
              const biometrico = biometricos.find(
                (b) => `${b.id}` === select.key
              )
              if (biometrico) {
                setDefaultBiometrico(select)
                setBiometricoItem(biometrico)
                setEstadoVerificado(false)
                await verificarEstadoBiometricoPeticion(biometrico.id)
                setEstadoVerificado(true)
              }
            }}
          />
        </Grid>

        <Box height="15px" />
        {biometricoItem.id && (
          <>
            {xs ? (
              <Card>
                <CardContent>
                  <Grid container spacing={2} justifyContent={'center'}>
                    <Grid item xs={12} container justifyContent="center">
                      {loadingVerificar ? (
                        <CircularProgress color="inherit" />
                      ) : estadoBiometricoVerificado ? (
                        <CheckCircle
                          sx={{ color: 'green', fontSize: '3rem' }}
                        />
                      ) : (
                        <CancelIcon sx={{ color: 'red', fontSize: '3rem' }} />
                      )}
                    </Grid>
                    <Grid item md={12} justifyContent="center" sx={{ my: 1 }}>
                      <Typography variant="subtitle2">
                        {biometricoItem.nombre}
                      </Typography>
                      <Typography variant="subtitle2" color="GrayText">
                        {biometricoItem.url}
                      </Typography>
                      <Typography variant="subtitle2" color="GrayText">
                        {biometricoItem.ubicacion}
                      </Typography>
                    </Grid>
                    <Grid item md={12} justifyContent="center">
                      <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        disabled={!estadoVerificado}
                        startIcon={<TouchAppIcon />}
                        onClick={() => {
                          registrarhuellaEnBiometrico({
                            idUsuarioBiometrico: usuarioHuella?.id!,
                            idBiometrico: biometricoItem.id,
                          })
                        }}
                      >
                        Registrar huella
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ) : (
              <Box
                width="100%"
                sx={{
                  boxShadow: 3,
                  borderRadius: 2,
                  pl: 3,
                  pr: 8,
                  py: 3,
                  backgroundColor: 'background.paper',
                }}
              >
                <Grid
                  container
                  alignItems="center"
                  spacing={2}
                  sx={{ mx: 1, pl: 4, pr: 5, py: 3 }}
                >
                  <Grid item md={2}>
                    {loadingVerificar ? (
                      <CircularProgress color="inherit" />
                    ) : estadoBiometricoVerificado ? (
                      <CheckCircle sx={{ color: 'green', fontSize: '3rem' }} />
                    ) : (
                      <CancelIcon sx={{ color: 'red', fontSize: '3rem' }} />
                    )}
                  </Grid>

                  <Grid item md={6}>
                    <Typography variant="subtitle2">
                      {biometricoItem.nombre}
                    </Typography>
                    <Typography variant="subtitle2" color="GrayText">
                      {biometricoItem.url}
                    </Typography>
                    <Typography variant="subtitle2" color="GrayText">
                      {biometricoItem.ubicacion}
                    </Typography>
                  </Grid>

                  <Grid item md={4}>
                    <Box display="flex" justifyContent="flex-end">
                      <Button
                        size="large"
                        variant="contained"
                        disabled={!estadoVerificado}
                        startIcon={<TouchAppIcon />}
                        onClick={() => {
                          registrarhuellaEnBiometrico({
                            idUsuarioBiometrico: usuarioHuella?.id!,
                            idBiometrico: biometricoItem.id,
                          })
                        }}
                      >
                        Registrar huella
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )}
          </>
        )}
      </Grid>
      <AlertaConfirmacion />
    </>
  )
}

export default BiometricoSelector
