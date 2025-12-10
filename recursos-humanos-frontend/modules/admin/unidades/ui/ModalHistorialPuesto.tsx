import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes, TiposAdicionalesAsignacionPuesto } from '@/config'
import {
  Alert,
  Button,
  Card,
  CardActionArea,
  DialogContent,
  Divider,
  Grid,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { CustomDialog } from '@/common/components/ui'
import { puestoConVariasAsignacionesType } from '@/common/components/ui/baseTree/base-tree-types'
import { AsignacionPuestoHistorico } from '../types/Historico'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
interface ModalHistorialPuestoProps {
  verModal: boolean
  puesto: puestoConVariasAsignacionesType | null
  accionCancelar: () => void
}

export const ModalHistorialPuesto = ({
  verModal,
  puesto,
  accionCancelar,
}: ModalHistorialPuestoProps) => {
  const tiposPuestoTabIndex: TiposAdicionalesAsignacionPuesto[] = [
    'TODOS' as TiposAdicionalesAsignacionPuesto,
    TiposAdicionalesAsignacionPuesto.INTERINATO,
    TiposAdicionalesAsignacionPuesto.COMISION,
  ]
  const tiposPuesto: TiposAdicionalesAsignacionPuesto[] = [
    TiposAdicionalesAsignacionPuesto.INTERINATO,
    TiposAdicionalesAsignacionPuesto.COMISION,
    TiposAdicionalesAsignacionPuesto.TITULAR,
  ]
  const [value, setValue] = useState<number>(0)
  const [verModalHistorial, SetVerModalHistorial] = useState<boolean>(verModal)
  const [loadingBtns, setLoadingBtns] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [asignacionesPuesto, setAsignacionesPuesto] = useState<
    AsignacionPuestoHistorico[]
  >([])
  const listarAsignacionesPuesto = async (
    tiposAsigancion: TiposAdicionalesAsignacionPuesto[]
  ) => {
    try {
      if (puesto) {
        setLoadingBtns(true)
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/asignaciones-puestos/historico/puesto/${puesto.id}`,
          tipo: 'get',
          params: { tiposAsignacion: tiposAsigancion },
        })
        setAsignacionesPuesto(respuesta.datos)
      }
    } catch (e) {
      imprimir(`Error al listar usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingBtns(false)
    }
  }

  const accionCancelarWrap = () => {
    SetVerModalHistorial(false)
    accionCancelar()
  }

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    if (tiposPuestoTabIndex[newValue]) {
      setValue(newValue)
      if (
        tiposPuestoTabIndex[newValue] ===
        ('TODOS' as TiposAdicionalesAsignacionPuesto)
      ) {
        listarAsignacionesPuesto(tiposPuesto)
      } else {
        listarAsignacionesPuesto([tiposPuestoTabIndex[newValue]])
      }
    }
  }
  useEffect(() => {
    if (puesto) {
      listarAsignacionesPuesto(tiposPuesto).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Grid container>
      <CustomDialog
        isOpen={verModalHistorial}
        title={'Historial de asignaciones del puesto'}
        handleClose={accionCancelarWrap}
        scroll="paper"
        maxWidth="md"
      >
        <DialogContent>
          {puesto ? (
            <Grid container spacing={1} item xs={12}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'GrayText'}>
                  Unidad organizacional
                </Typography>
                <Typography variant="subtitle2">
                  {puesto.unidadOrganizacional.nombre}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'GrayText'}>
                  Puesto
                </Typography>
                <Typography variant="subtitle2">{puesto.nombre}</Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'GrayText'}>
                  Cargo
                </Typography>
                <Typography variant="subtitle2">
                  {puesto.escalaSalarial?.cargo || 'Sin cargo asignado'}
                </Typography>
              </Grid>
              <Grid
                item
                xs={12}
                container
                direction="row"
                sx={{ mt: 2, mb: 1 }}
              >
                <Tabs
                  value={value}
                  onChange={handleChange}
                  aria-label="disabled tabs example"
                >
                  <Tab label="Todos" />
                  <Tab label="Interinato" />
                  <Tab label="Comisión" />
                </Tabs>
              </Grid>
              <Grid item xs={12}>
                <Divider />
                <ProgresoLineal mostrar={loadingBtns} />
              </Grid>
              <Grid
                item
                xs={12}
                container
                display={'flex'}
                direction={'column'}
              >
                {asignacionesPuesto.length > 0 ? (
                  <Grid>
                    {asignacionesPuesto.map((asignacion, index) => (
                      <Grid key={`asignacion${asignacion.id}-${index}`}>
                        <Card>
                          <CardActionArea>
                            <Grid
                              container
                              display={'flex'}
                              direction={'row'}
                              alignItems={'center'}
                              sx={{ py: 2, textAlign: 'left' }}
                              spacing={2}
                            >
                              <Grid
                                item
                                md={4}
                                xs={12}
                                display={'flex'}
                                direction="column"
                                alignItems={'flex-start'}
                              >
                                <Typography variant="subtitle2">
                                  {LibreriaCadena.concatenarElementos(
                                    [
                                      asignacion.usuario.persona.nombres,
                                      asignacion.usuario.persona.primerApellido,
                                      asignacion.usuario.persona
                                        .segundoApellido,
                                    ],
                                    true
                                  )}
                                </Typography>
                                <Typography
                                  variant="subtitle2"
                                  color={'text.secondary'}
                                >
                                  {`CI: ${
                                    asignacion.usuario.persona.nroDocumento ??
                                    '-'
                                  } TEL: ${
                                    asignacion.usuario.persona.telefono ?? '-'
                                  }`}
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                md={2}
                                xs={12}
                                display={'flex'}
                                direction="column"
                                alignItems={'center'}
                              >
                                {asignacion.usuarioRol ? (
                                  <Typography variant="subtitle2">
                                    {`${LibreriaCadena.formatearTexto(
                                      asignacion.usuarioRol.rol.rol
                                    ).toUpperCase()}`}
                                  </Typography>
                                ) : (
                                  <Typography variant="subtitle2">
                                    USUARIO
                                  </Typography>
                                )}
                              </Grid>
                              <Grid
                                item
                                md={2}
                                xs={12}
                                display={'flex'}
                                direction="column"
                                alignItems={'center'}
                              >
                                <Typography variant="subtitle2">
                                  {asignacion.asignacion}
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                md={4}
                                xs={12}
                                display={'flex'}
                                direction={'column'}
                                alignItems={'center'}
                              >
                                {asignacion.fechaInicio &&
                                asignacion.fechaFin ? (
                                  <Typography variant="subtitle2">
                                    {`${LibreriaFechas.formatearDDMMYYYY(
                                      String(asignacion.fechaInicio)
                                    )} - ${LibreriaFechas.formatearDDMMYYYY(
                                      String(asignacion.fechaFin)
                                    )}`}
                                  </Typography>
                                ) : (
                                  <Typography variant="subtitle2">
                                    PUESTO ACTUAL
                                  </Typography>
                                )}
                              </Grid>
                            </Grid>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Grid
                    item
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    sx={{ m: 2 }}
                  >
                    <Typography variant="subtitle2">
                      No hay registros
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Grid>
          ) : (
            <Grid item xs={12} container>
              <Alert severity="info">Error al obtener información.</Alert>
            </Grid>
          )}
        </DialogContent>
        <CustomDialogActions>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
            onClick={() => {
              accionCancelarWrap()
            }}
          >
            Cerrar
          </Button>
        </CustomDialogActions>
      </CustomDialog>
    </Grid>
  )
}
