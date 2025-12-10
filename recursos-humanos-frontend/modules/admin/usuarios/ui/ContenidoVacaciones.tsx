import Typography from '@mui/material/Typography'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  DialogContent,
  Divider,
  Grid,
  Stack,
  Tab,
  Tabs,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { delay, InterpreteMensajes } from '@/common/utils'
import { Constantes } from '@/config'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { useAuth } from '@/context/auth'
import { saldoVacacionesType } from '../types/saldoVacaciones'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { PermisoSimpleType } from '../../permisos/types/tipoPermisoCRUDType'
import Image from 'next/image'
import DetalleSolicitudes from './DetalleSolicitudes'
import CalculoPorDias from './CalculoPorSistema'
import ManageHistoryIcon from '@mui/icons-material/ManageHistory'
import DescriptionIcon from '@mui/icons-material/Description'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

interface ContenidoVacacionesProps {
  permisoSaldo: PermisoSimpleType
  usuarioSaldoVacaciones: UsuarioCRUDType
  modificarGenerarCalculo: () => void
  accionCancelar: () => void
}

const ContenidoVacaciones: React.FC<ContenidoVacacionesProps> = ({
  permisoSaldo,
  usuarioSaldoVacaciones,
  modificarGenerarCalculo,
  accionCancelar,
}) => {
  const { sesionPeticion } = useSession()
  const { estaAutenticado } = useAuth()
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [expandirAcordion, setExpandirAcordion] = useState<string | false>(
    false
  )
  const [actualizarRegistro, setActualizarRegistro] = useState(false)
  const [editando, setEditando] = useState(false)
  const [cambiarTab, setCambiarTab] = useState(0)

  const [TotalVacaciones, setTotalVacaciones] = useState<number>(0)
  const [fechaIngreso, setFechaIngreso] = useState<string | null>()

  const [saldoVacaionesData, setSaldoVacacionesData] = useState<
    saldoVacacionesType[]
  >([])

  const [HorasVacaciones, setHorasVacaciones] = useState<number>(0)
  const [tagPanel, setTagPanel] = useState('')
  const validarExpansionAcordion =
    (panel: string) => (_: React.SyntheticEvent, expandirPanel: boolean) => {
      if (!editando) {
        setExpandirAcordion(expandirPanel ? panel : false)
      }
      if (panel === tagPanel) setTagPanel('')
      else setTagPanel(panel)
    }

  const actualizarNuevoRegistro = () => {
    setActualizarRegistro(!actualizarRegistro)
  }

  const CambiarTabDetalles = useCallback(
    (_event: React.SyntheticEvent, nuevoValor: number) => {
      setCambiarTab(nuevoValor)
      setEditando(false)
    },
    [setCambiarTab, setEditando]
  )

  const [loading, setLoading] = useState<boolean>(false)
  const permiso = permisoSaldo
  const AsignarTabMemo = useMemo(
    () => (index: number) => ({
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    }),
    []
  )

  const obtenerSaldoVacacionesPeticion = async () => {
    setLoading(true)
    await delay(150)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/saldos-detalle-permisos/${permiso.id}`,
        params: {
          id: usuarioSaldoVacaciones?.id,
        },
      })

      const saldosConSolicitudes = respuesta.datos.saldosConSolicitudes
      const fechaIngreso = respuesta.datos.fechaIngreso
      setFechaIngreso(fechaIngreso)
      const ordenando = saldosConSolicitudes.sort(
        (a: any, b: any) => b.gestion - a.gestion
      )

      const maxGestion = Math.max(
        ...saldosConSolicitudes.map((data: any) => data.gestion)
      )
      const totalVacacion = saldosConSolicitudes
        .filter(
          (data: any) =>
            data.gestion === maxGestion || data.gestion === maxGestion - 1
        )
        .reduce((sum: any, data: any) => sum + data.diasSaldo, 0)
      setSaldoVacacionesData(ordenando)

      const horasVacaciones = saldosConSolicitudes
        .filter(
          (data: any) =>
            data.gestion === maxGestion || data.gestion === maxGestion - 1
        )
        .reduce((sum: any, data: any) => sum + data.horasSaldo, 0)
      setSaldoVacacionesData(ordenando)

      setHorasVacaciones(horasVacaciones)
      setTotalVacaciones(totalVacacion)
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (estaAutenticado) {
      obtenerSaldoVacacionesPeticion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualizarRegistro])

  return (
    <>
      <DialogContent
        sx={{
          flexGrow: 1,
          maxHeight: '700px',
          overflowY: 'auto',
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="GrayText">
              Funcionario
            </Typography>
            <Typography variant="subtitle2">
              {LibreriaCadena.concatenarElementos(
                [
                  usuarioSaldoVacaciones?.persona.nombres,
                  usuarioSaldoVacaciones?.persona.primerApellido,
                  usuarioSaldoVacaciones?.persona.segundoApellido,
                ],
                true
              )}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="GrayText">
              Fecha Inicio Laboral
            </Typography>
            <Typography variant="subtitle2">
              {fechaIngreso
                ? LibreriaFechas.formatearDDMMYYYY(fechaIngreso)
                : 'Sin Registro'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="GrayText">
              Puesto
            </Typography>
            <Typography variant="subtitle2">
              {usuarioSaldoVacaciones?.asignacionPuesto.length !== 0
                ? usuarioSaldoVacaciones?.asignacionPuesto[0].puesto.nombre
                : usuarioSaldoVacaciones?.asignacionPuestoEventual.length !== 0
                ? usuarioSaldoVacaciones?.asignacionPuestoEventual[0]
                    .puestoEventual.nombre
                : 'No asignado.'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="GrayText">
              Total vacaciones
            </Typography>
            <Typography variant="subtitle2">
              {TotalVacaciones}D {HorasVacaciones || 0}H
            </Typography>
          </Grid>
        </Grid>
        <Divider
          sx={{
            mt: 1,
            mb: 2,
            borderColor: 'divider',
          }}
        />
        <Grid container justifyContent="flex-end">
          <Button
            variant="contained"
            sx={{ boxShadow: 2 }}
            onClick={() => modificarGenerarCalculo()}
          >
            Generar vacaciones
          </Button>
        </Grid>

        <Grid
          container
          direction={'column'}
          justifyContent={'space-evenly'}
          alignItems={'center'}
        ></Grid>
        <Box sx={{ width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mb: 2,
            }}
          ></Box>
          {saldoVacaionesData && saldoVacaionesData.length > 0 ? (
            saldoVacaionesData.map((item, index) => (
              <Accordion
                key={item.id}
                style={{ marginBottom: '14px' }}
                expanded={expandirAcordion === `panel-${item.id}`}
                onChange={validarExpansionAcordion(`panel-${item.id}`)}
              >
                <AccordionSummary
                  aria-controls={`panel${index}-content`}
                  expandIcon={<ExpandMoreIcon />}
                  id={`panel${index}-header`}
                  sx={{
                    display: 'flex',
                    padding: 2,
                    backgroundColor: 'background.paper',
                    boxShadow:
                      '0px -1px 0px rgba(0, 0, 0, 0.2), 0px 1px 0px rgba(0, 0, 0, 0.2)',
                    borderColor: 'rgba(0, 0, 0.2, 0.2)',
                    '&.Mui-expanded': {
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'light'
                          ? theme.palette.grey[200]
                          : theme.palette.grey[600],
                    },
                  }}
                >
                  <Stack spacing={2} sx={{ width: '100%' }}>
                    {`panel-${item.id}` === tagPanel && (
                      <Box sx={{ width: '100%' }}>
                        <Grid
                          container
                          alignItems="center"
                          spacing={2}
                          sx={{ flexWrap: 'nowrap' }}
                        >
                          <Grid item xs={4} sm={1}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 600 }}
                            >
                              Gestión
                            </Typography>
                          </Grid>
                          <Grid item xs={4} sm={3.5}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 600 }}
                            >
                              {item.gestion}
                            </Typography>
                          </Grid>
                          <Grid item xs={3} sm={2}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Días
                            </Typography>
                          </Grid>
                          <Grid item xs={3}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Horas
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>
                    )}
                    <Box sx={{ width: '100%' }}>
                      <Grid
                        container
                        alignItems="center"
                        spacing={2}
                        sx={{ flexWrap: 'nowrap' }}
                      >
                        {`panel-${item.id}` !== tagPanel && (
                          <>
                            <Grid item xs={4} sm={1}>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 600 }}
                              >
                                Gestión
                              </Typography>
                            </Grid>
                            <Grid item xs={4} sm={2}>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 600 }}
                              >
                                {item.gestion}
                              </Typography>
                            </Grid>
                          </>
                        )}
                        {`panel-${item.id}` === tagPanel && (
                          <>
                            <Grid item xs={xs ? 4.5 : 8} sm={3}></Grid>
                            <Grid
                              item
                              xs={xs ? 0 : 1.5}
                              sm={1.65}
                              mr={xs ? 2 : 0}
                            >
                              <Typography
                                variant="subtitle2"
                                color="text.secondary"
                                fontWeight={'bold'}
                              >
                                Total:
                              </Typography>
                            </Grid>
                          </>
                        )}

                        {`panel-${item.id}` !== tagPanel && (
                          <Grid item xs={xs ? 0 : 1}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Días
                            </Typography>
                          </Grid>
                        )}
                        <Grid item xs={xs ? 3 : 2}>
                          <Typography variant="subtitle2" color="text.primary">
                            {`panel-${item.id}` !== tagPanel
                              ? item.diasSaldo
                              : item.totalDias}
                          </Typography>
                        </Grid>

                        {`panel-${item.id}` !== tagPanel && (
                          <Grid item xs={xs ? 0 : 1}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Horas
                            </Typography>
                          </Grid>
                        )}
                        <Grid item xs={2}>
                          <Typography variant="subtitle2" color="text.primary">
                            {`panel-${item.id}` !== tagPanel
                              ? item.horasSaldo
                              : item.totalHoras}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                    {`panel-${item.id}` === tagPanel && (
                      <Box sx={{ width: '100%' }}>
                        <Grid
                          container
                          alignItems="center"
                          spacing={2}
                          sx={{ flexWrap: 'nowrap' }}
                        >
                          <Grid item xs={xs ? 3.5 : 8} sm={3} />
                          <Grid
                            item
                            xs={xs ? 0 : 1.5}
                            sm={1.65}
                            mr={xs ? 2.5 : 0}
                          >
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Utilizado:
                            </Typography>
                          </Grid>

                          <Grid item xs={xs ? 3 : 2}>
                            <Typography
                              variant="subtitle2"
                              color="text.primary"
                            >
                              {item.totalDias - item.diasSaldo}
                            </Typography>
                          </Grid>
                          <Grid item xs={2}>
                            <Typography
                              variant="subtitle2"
                              color="text.primary"
                            >
                              {item.totalHoras - item.horasSaldo > 0
                                ? item.totalHoras - item.horasSaldo
                                : (item.totalHoras - item.horasSaldo) * -1}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>
                    )}
                    {`panel-${item.id}` === tagPanel && (
                      <Box sx={{ width: '100%' }}>
                        <Grid
                          container
                          alignItems="center"
                          spacing={2}
                          sx={{ flexWrap: 'nowrap' }}
                        >
                          <Grid item xs={xs ? 4.5 : 8} sm={3} />

                          <Grid
                            item
                            xs={xs ? 0 : 1.5}
                            sm={1.65}
                            mr={xs ? 2 : 0}
                          >
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              fontWeight={'bold'}
                            >
                              Saldo:
                            </Typography>
                          </Grid>

                          <Grid item xs={xs ? 3 : 2}>
                            <Typography
                              variant="subtitle2"
                              color="text.primary"
                            >
                              {item.diasSaldo}
                            </Typography>
                          </Grid>
                          <Grid item xs={2}>
                            <Typography
                              variant="subtitle2"
                              color="text.primary"
                            >
                              {item.horasSaldo}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>
                    )}
                  </Stack>
                </AccordionSummary>

                <AccordionDetails>
                  <Box sx={{ width: '100%', my: 2 }}>
                    <Tabs
                      value={cambiarTab}
                      onChange={CambiarTabDetalles}
                      variant="fullWidth"
                      orientation="horizontal"
                      sx={{
                        flexDirection: {
                          xs: 'column',
                          md: 'row',
                        },
                        [`& .MuiTabs-flexContainer`]: {
                          flexDirection: {
                            xs: 'column',
                            md: 'row',
                          },
                        },
                      }}
                    >
                      <Tab
                        key={'Calculo-por-sistema'}
                        label={'Cálculo por sistema'}
                        icon={<ManageHistoryIcon />}
                        iconPosition="start"
                        {...AsignarTabMemo(index)}
                        sx={{
                          backgroundColor: 'background.paper',
                          transition: 'background-color 0.5s ease',
                          ':hover': { backgroundColor: 'divider' },
                        }}
                      />

                      <Tab
                        key={'Detalle-de-solicitudes'}
                        label={'Detalle de solicitudes'}
                        icon={<DescriptionIcon />}
                        iconPosition="start"
                        {...AsignarTabMemo(index)}
                        sx={{
                          backgroundColor: 'background.paper',
                          transition: 'background-color 0.5s ease',
                          ':hover': { backgroundColor: 'divider' },
                        }}
                      />
                    </Tabs>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}></Box>
                  </Box>

                  {cambiarTab === 0 && (
                    <CalculoPorDias
                      calculoSistema={item.arrayCalculoSistema}
                      isGridView={xs}
                      formatFecha={(fecha) =>
                        LibreriaFechas.formatearDDMMYYYY(fecha)
                      }
                      idSaldo={item.id}
                      idUsuario={item.idUsuario}
                      idPermiso={permisoSaldo.id}
                      gestion={item.gestion}
                      cas={item.cas}
                      actualizar={actualizarNuevoRegistro}
                    />
                  )}

                  {cambiarTab === 1 && (
                    <DetalleSolicitudes
                      solicitudes={item.solicitudes}
                      gastos={item.arrayRegistrosGastos}
                      isGridView={xs}
                      formatFecha={(fecha) =>
                        LibreriaFechas.formatearDDMMYYYY(fecha)
                      }
                    />
                  )}
                </AccordionDetails>
              </Accordion>
            ))
          ) : !loading ? (
            <Grid
              container
              direction="column"
              alignItems="center"
              justifyContent="center"
              sx={{ mt: 3 }}
            >
              <Grid item xs={12} sm={8} lg={4}>
                <Image
                  src={`${Constantes.sitePath}/ventanilla/sin-data.png`}
                  alt={`${Constantes.siteName}`}
                  width={xs ? 100 : 240}
                  height={xs ? 100 : 240}
                  style={{ display: 'block', margin: '0 auto' }}
                />
                <Typography
                  variant="subtitle2"
                  align="center"
                  sx={{ mt: 2, color: 'text.secondary' }}
                >
                  Sin registros
                </Typography>
              </Grid>
            </Grid>
          ) : null}
        </Box>
      </DialogContent>

      <ProgresoLineal mostrar={loading} />

      <CustomDialogActions>
        <Button variant="text" sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}

export default ContenidoVacaciones
