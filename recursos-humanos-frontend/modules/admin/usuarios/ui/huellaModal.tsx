import Typography from '@mui/material/Typography'
import {
  Box,
  Button,
  CircularProgress,
  DialogContent,
  Grid,
  Tab,
  Tabs,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes, TipoBiometrico } from '../../../../config'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { UsuarioCRUDType } from '../types/usuariosCRUDTypes'
import {
  BiometricoRegistradoCRUDType,
  BiometricosUsuarioType,
} from '../../../biometricos/types/biometricosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { ReactNode, useCallback, useEffect, useState } from 'react'
import {
  AlertDialog,
  CustomDataTable,
  IconoTooltip,
} from '../../../../common/components/ui'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { useForm } from 'react-hook-form'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { CasbinTypes, ColumnaType } from '@/common/types'
import { useAuth } from '@/context/auth'
import { useRouter } from 'next/router'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import BiometricoSelector from './SelectorBiometrico'
interface HuellaModalType {
  biometricosData: BiometricoRegistradoCRUDType[] | []
  usuarioHuella: UsuarioCRUDType | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

export default function HuellaModal({
  usuarioHuella,
  accionCorrecta,
  accionCancelar,
}: HuellaModalType) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [loadingAgetic, setLoadingAgetic] = useState<boolean>(false)
  const [loadingZkteco, setLoadingZkteco] = useState<boolean>(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const [checkboxIdsBiometrico, setCheckboxIdsBiometrico] = useState<string[]>(
    []
  )

  const [valorParaBiométricosAgetic, setValorParaBiométricosAgetic] =
    useState('')
  const [valorParaBiométricosZkteco, setValorParaBiométricosZkteco] =
    useState('')
  const { estaAutenticado, permisoUsuario } = useAuth()
  const router = useRouter()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const [biometricosUsuarioData, setBiometricosUsuarioData] = useState<
    BiometricosUsuarioType[]
  >([])

  const [verificarHuellaCapibara, setVerificarHuellaCapibara] =
    useState<boolean>(false)

  const [cambiarTabTipoBiometrico, setCambiarTabTipoBiometrico] =
    useState<TipoBiometrico>(TipoBiometrico.AGETIC)

  const cambiarTabDetallesBiometrico = useCallback(
    (_event: React.SyntheticEvent, tipo: TipoBiometrico) => {
      setCambiarTabTipoBiometrico(tipo)
    },
    [setCambiarTabTipoBiometrico]
  )

  const [
    mostrarAlertaAsyncUserBiometrico,
    setMostrarAlertaAsyncUserBiometrico,
  ] = useState<boolean>(false)

  const [mostrarAlertaDeleteUserHuella, setMostrarAlertaDeleteUserHuella] =
    useState<boolean>(false)

  const [
    mostrarAlertaDeleteUserBiometrico,
    setMostrarAlertaDeleteUserBiometrico,
  ] = useState<boolean>(false)

  const { control } = useForm<any>({
    defaultValues: {},
  })

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'url', nombre: 'Dirección IP' },
    { campo: 'puerto', nombre: 'Puerto' },
    { campo: 'nombre', nombre: 'Nombre y Ubicación' },
    { campo: 'modelo', nombre: 'Modelo' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'conexion', nombre: 'Conexión' },
  ]

  const abrilAlerta = () => {
    setMostrarAlertaAsyncUserBiometrico(true)
  }

  const abrirlAlertaEliminarBiometricos = () => {
    setMostrarAlertaDeleteUserBiometrico(true)
  }

  const acciones: Array<ReactNode> = [
    permisos.update && (
      <Grid
        display={
          cambiarTabTipoBiometrico === TipoBiometrico.ZKTECO ? 'none' : 'block'
        }
      >
        <IconoBoton
          id={'borrar-huella-biometrico'}
          key={'borrar-huella-biometrico'}
          texto={'Borrar huella'}
          variante={xs ? 'icono' : 'boton'}
          variant="outlined"
          icono={'delete_forever_icon'}
          descripcion={'Borrar huella en biométricos seleccionados'}
          accion={() => {
            abrirlAlertaEliminarBiometricos()
          }}
        />
      </Grid>
    ),
    permisos.update && checkboxIdsBiometrico.length > 0 && (
      <IconoBoton
        id={'sincronizar-todo'}
        key={'sincronizar-todo'}
        texto={'Sincronizar'}
        variante={xs ? 'icono' : 'boton'}
        variant="contained"
        icono={'sync_icon'}
        descripcion={'Sincroniza huellas'}
        accion={() => {
          abrilAlerta()
        }}
      />
    ),
  ]

  const accionDeshabilitada: Array<ReactNode> = [
    <Grid
      display={
        cambiarTabTipoBiometrico === TipoBiometrico.ZKTECO ? 'none' : 'block'
      }
      key={''}
    >
      <IconoBoton
        id={'borrar-huella-biometrico'}
        key={'borrar-huella-biometrico'}
        texto={'Borrar huella'}
        variante={xs ? 'icono' : 'boton'}
        variant="outlined"
        icono={'delete_forever_icon'}
        descripcion={'Borrar huella en biométricos seleccionados'}
        accion={() => {}}
        disabled={true}
      />
    </Grid>,
    <IconoBoton
      id={'sincronizar-todo'}
      key={'sincronizar-todo'}
      texto={'Sincronizar'}
      variante={xs ? 'icono' : 'boton'}
      variant="contained"
      icono={'sync_icon'}
      descripcion={'Sincroniza huellas'}
      accion={() => {}}
      disabled={true}
    />,
  ]

  const contenidoTablaBiometricos: Array<{
    row: Array<ReactNode>
    disableCheckbox: boolean
    mostrarCheckbox: boolean
    adicionarChecked: boolean
  }> = biometricosUsuarioData.map((item, index) => ({
    row: [
      <Typography key={`${index + 1}-${index}-nro`} variant={'subtitle2'}>{`${
        index + 1
      }`}</Typography>,
      <Typography
        key={`${index}-url`}
        variant={'subtitle2'}
      >{`${item.url}`}</Typography>,
      <Typography
        key={`${index}-puerto`}
        variant={'subtitle2'}
      >{`${item.puerto}`}</Typography>,
      <Grid
        key={`${index}-nombre-ubicacion`}
        display={'flex'}
        flexDirection={'column'}
      >
        <Typography variant={'subtitle2'}>{`${item.nombre}`}</Typography>
        <Typography
          variant={'subtitle2'}
          color={'text.secondary'}
        >{`${item.ubicacion}`}</Typography>
      </Grid>,
      <Typography
        key={`${index}-modelo`}
        variant={'subtitle2'}
      >{`${item.modelo}`}</Typography>,
      <Typography
        key={`${index}-estado`}
        variant={'subtitle2'}
      >{`${item.estado}`}</Typography>,

      <Grid
        key={`${item.id}-${index}-acciones`}
        display={'flex'}
        flexDirection={'row'}
      >
        <Grid>
          {permisos.create && (
            <IconoTooltip
              id={'estadoBiometrico'}
              name={item.online !== 'OFF_LINE' ? 'registrado' : 'No registrado'}
              titulo={item.online !== 'OFF_LINE' ? 'En línea' : 'Apagado'}
              color={item.online !== 'OFF_LINE' ? 'success' : 'error'}
              accion={() => {}}
              icono={
                item.online !== 'OFF_LINE'
                  ? 'wifi_tethering_icon'
                  : 'wifi_tethering_off_icon'
              }
            />
          )}
        </Grid>
        <Grid>
          {permisos.create && (
            <IconoTooltip
              id={'usuarioRrgistradoABiometrico'}
              name={item.estaRegistradaHuella ? 'Registrado' : 'No registrado'}
              titulo={
                item.estaRegistradaHuella
                  ? 'Huella registrada'
                  : 'Huella no registrada'
              }
              accion={() => {}}
              icono={'fingerprint'}
            />
          )}
        </Grid>
      </Grid>,
    ],
    disableCheckbox:
      cambiarTabTipoBiometrico === TipoBiometrico.AGETIC
        ? item.online === 'OFF_LINE'
        : item.online === 'OFF_LINE' || item.estaSincronizadoUsuario,
    mostrarCheckbox: false,
    adicionarChecked:
      cambiarTabTipoBiometrico === TipoBiometrico.ZKTECO
        ? item.estaSincronizadoUsuario
        : false,
  }))

  const obtenerBiometricosUsuarioPeticion = useCallback(async () => {
    try {
      setLoadingAgetic(cambiarTabTipoBiometrico === TipoBiometrico.AGETIC)
      setLoadingZkteco(cambiarTabTipoBiometrico === TipoBiometrico.ZKTECO)
      setLoading(true)
      await delay(200)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos-agetic/biometricos-usuario`,
        params: {
          id: usuarioHuella?.id,
          pagina: pagina,
          limite: limite,
          tipo: cambiarTabTipoBiometrico,
        },
      })

      setBiometricosUsuarioData(respuesta.datos.filas.biometricosEnLinea)
      setTotal(respuesta.datos.total)
      setVerificarHuellaCapibara(respuesta.datos.filas.verificarHuellaCapibara)
      procesarVerificacionBiometricos(
        cambiarTabTipoBiometrico,
        respuesta.datos.filas.biometricosEnLinea
      )
    } catch (e) {
      imprimir(`Error al obtener biometricos del usuario.`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingAgetic(false)
      setLoadingZkteco(false)
      setLoading(false)
    }
  }, [usuarioHuella?.id, pagina, limite, cambiarTabTipoBiometrico])

  const procesarVerificacionBiometricos = useCallback(
    (tipoBiometrico: string, biometricos: BiometricosUsuarioType[]) => {
      let contadorHuellaRegistradaBiometricos = 0
      for (const biometrico of biometricos) {
        if (biometrico.estaRegistradaHuella === true) {
          contadorHuellaRegistradaBiometricos++
        }
      }

      let nuevoValor = 'NUEVO'
      if (
        contadorHuellaRegistradaBiometricos === biometricos.length &&
        biometricos.length !== 0
      ) {
        nuevoValor = 'TOTAL'
      } else if (contadorHuellaRegistradaBiometricos > 0) {
        nuevoValor = 'PARCIAL'
      }

      if (tipoBiometrico === TipoBiometrico.AGETIC) {
        setValorParaBiométricosAgetic(nuevoValor)
        valorParaBiométricosAgetic
      } else {
        setValorParaBiométricosZkteco(nuevoValor)
      }
      valorParaBiométricosZkteco
    },
    []
  )

  useEffect(() => {
    imprimir(verificarHuellaCapibara)
  }, [verificarHuellaCapibara])

  useEffect(() => {
    if (estaAutenticado) {
      const fetchData = async () => {
        await obtenerBiometricosUsuarioPeticion()
        await definirPermisos()
      }

      fetchData()
    }
  }, [
    estaAutenticado,
    limite,
    pagina,
    cambiarTabTipoBiometrico,
    usuarioHuella?.id,
  ])

  const registrarAsyncUserBiometrico = async () => {
    try {
      const data = {
        idBiometricos: checkboxIdsBiometrico,
        idUsuarioBiometrico: usuarioHuella?.id!,
      }
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos/sincronizar-usuario`,
        tipo: 'post',
        body: { ...data, tipoBiometrico: cambiarTabTipoBiometrico },
      })
      imprimir(`respuesta registrar huella: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e) {
      imprimir(`Error al sincronizar usuario con biometrico(s)`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setMostrarAlertaAsyncUserBiometrico(false)
      accionCorrecta()
      setLoadingModal(false)
    }
  }

  const deleteUserHuella = async () => {
    try {
      if (usuarioHuella) {
        const data = {
          idUsuarioHuella: usuarioHuella?.id!,
        }

        setLoadingModal(true)
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/biometricos-agetic/usuario-huella`,
          tipo: 'delete',
          body: data,
        })
        imprimir(`Huella eliminada con exito: ${respuesta}`)
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
      }
    } catch (e) {
      imprimir(`Error al eliminar huella`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setMostrarAlertaDeleteUserHuella(false)
      accionCorrecta()
      setLoadingModal(false)
    }
  }
  const obtenerIdsCheckbox = useCallback(
    (indices: Array<number>) => {
      if (indices.length === 0) {
        setCheckboxIdsBiometrico([])
        return
      }
      const IdsActivosFijosData = indices.map(
        (index) => biometricosUsuarioData[index].id
      )
      setCheckboxIdsBiometrico(IdsActivosFijosData)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [checkboxIdsBiometrico, biometricosUsuarioData]
  )

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }
  const AlertAsyncBiometrico = () => {
    return (
      <AlertDialog
        isOpen={mostrarAlertaAsyncUserBiometrico}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de sincronizar este usuario en los lectores biométricos seleccionados?`}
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
                setMostrarAlertaAsyncUserBiometrico(false)
              }}
            >
              No
            </Button>

            <Button
              variant={'contained'}
              disabled={loadingModal}
              type={'button'}
              onClick={registrarAsyncUserBiometrico}
            >
              Sí, sincronizar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
    )
  }

  const AlerDeleteUserHuella = () => {
    return (
      <AlertDialog
        isOpen={mostrarAlertaDeleteUserHuella}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de borrar la huella del funcionario registrado?`}
        secondary={
          'Esta acción borrará la huella dactilar tanto del sistema como de todos los lectores biométricos.'
        }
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
                setMostrarAlertaDeleteUserHuella(false)
              }}
            >
              NO
            </Button>

            <Button
              variant={'contained'}
              disabled={loadingModal}
              color="error"
              type={'button'}
              onClick={deleteUserHuella}
            >
              Sí, borrar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
    )
  }

  const AlerDeleteHuellaEnBiometrico = () => {
    return (
      <AlertDialog
        isOpen={mostrarAlertaDeleteUserBiometrico}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de borrar la huella del funcionario en los lectores biométricos seleccionados?`}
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
                setMostrarAlertaDeleteUserBiometrico(false)
              }}
            >
              NO
            </Button>

            <Button
              variant={'contained'}
              disabled={loadingModal}
              color="error"
              type={'button'}
              onClick={deleteUserHuella}
            >
              Sí, borrar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
    )
  }

  return (
    <>
      <DialogContent>
        <Grid
          container
          direction={'column'}
          justifyContent={'space-evenly'}
          alignItems={'baseline'}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Funcionario
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaCadena.concatenarElementos(
                  [
                    usuarioHuella?.persona.nombres,
                    usuarioHuella?.persona.primerApellido,
                    usuarioHuella?.persona.segundoApellido,
                  ],
                  true
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Tipo de funcionario
              </Typography>
              <Typography variant={'subtitle2'}>
                {usuarioHuella?.asignacionPuesto.length !== 0
                  ? usuarioHuella?.asignacionPuesto[0].tipoAsignacion
                  : usuarioHuella?.asignacionPuestoEventual.length !== 0
                  ? usuarioHuella?.asignacionPuestoEventual[0].puestoEventual
                      .tipoPuesto
                  : 'No asignado.'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Puesto actual
              </Typography>
              <Typography variant={'subtitle2'}>
                {usuarioHuella?.asignacionPuesto.length !== 0
                  ? usuarioHuella?.asignacionPuesto[0].puesto.nombre
                  : usuarioHuella?.asignacionPuestoEventual.length !== 0
                  ? usuarioHuella?.asignacionPuestoEventual[0].puestoEventual
                      .nombre
                  : 'No asignado.'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Departamento
              </Typography>
              <Typography variant={'subtitle2'}>
                {usuarioHuella?.departamento.nombre}
              </Typography>
            </Grid>
          </Grid>
        </Grid>

        <Grid item sx={{ my: 2, width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={cambiarTabTipoBiometrico}
              onChange={cambiarTabDetallesBiometrico}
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
                value={TipoBiometrico.AGETIC}
                key={`biometrico-agetic`}
                label={`Lectores biométricos AGETIC`}
                disabled={loadingZkteco}
                icon={
                  <IconoTooltip
                    id={'huellaPersonalAgetic'}
                    titulo={'AGETIC'}
                    name={'AGETIC'}
                    color={
                      cambiarTabTipoBiometrico === TipoBiometrico.AGETIC
                        ? 'primary'
                        : 'secondary'
                    }
                    accion={() => {}}
                    icono={'fingerprint'}
                  />
                }
                iconPosition="start"
                sx={{
                  backgroundColor: 'background.paper',
                  transition: 'background-color 0.5s ease',
                  ':hover': { backgroundColor: 'divider' },
                }}
              />

              <Tab
                value={TipoBiometrico.ZKTECO}
                key={`biometricos-zkteco`}
                label={`Lectores biométricos ZKTECO`}
                disabled={loadingAgetic}
                icon={
                  <IconoTooltip
                    id={'huellaPersonalZkteco'}
                    titulo={'ZKTECO'}
                    name={'ZKTECO'}
                    color={
                      cambiarTabTipoBiometrico === TipoBiometrico.ZKTECO
                        ? 'primary'
                        : 'secondary'
                    }
                    accion={() => {}}
                    icono={'fingerprint'}
                  />
                }
                iconPosition="start"
                sx={{
                  backgroundColor: 'background.paper',
                  transition: 'background-color 0.5s ease',
                  ':hover': { backgroundColor: 'divider' },
                }}
              />
            </Tabs>
          </Box>
        </Grid>

        {loadingAgetic ? (
          <>
            <Grid
              width={'100%'}
              display={'flex'}
              flexDirection={'column'}
              justifyContent={'center'}
              alignItems={'center'}
              my={'3rem'}
            >
              <CircularProgress color="inherit" />
              <Typography marginTop={'2rem'} variant="subtitle2">
                Cargando lectores biométricos
              </Typography>
            </Grid>
          </>
        ) : cambiarTabTipoBiometrico === TipoBiometrico.AGETIC &&
          !verificarHuellaCapibara ? (
          <BiometricoSelector
            biometricos={biometricosUsuarioData}
            control={control}
            usuarioHuella={usuarioHuella}
            accionCorrecta={accionCorrecta}
          />
        ) : (
          <>
            {loading ? (
              <>
                <Grid
                  width={'100%'}
                  display={'flex'}
                  flexDirection={'column'}
                  justifyContent={'center'}
                  alignItems={'center'}
                  my={'3rem'}
                >
                  <CircularProgress color="inherit" />
                  <Typography marginTop={'2rem'} variant="subtitle2">
                    Cargando lectores biométricos
                  </Typography>
                </Grid>
              </>
            ) : (
              <CustomDataTable
                cargando={loading}
                accionesSeleccionas={acciones}
                acciones={accionDeshabilitada}
                columnas={columnas}
                seleccionable={true}
                seleccionados={obtenerIdsCheckbox}
                contenidoTabla={contenidoTablaBiometricos.map(
                  (item) => item.row
                )}
                disableCheckboxes={contenidoTablaBiometricos.map(
                  (item) => item.disableCheckbox
                )}
                ocultarCheckBoxes={contenidoTablaBiometricos.map(
                  (item) => item.mostrarCheckbox
                )}
                adicionarChecked={contenidoTablaBiometricos.map(
                  (item) => item.adicionarChecked
                )}
                paginacion={
                  <Paginacion
                    pagina={pagina}
                    limite={limite}
                    total={total}
                    cambioPagina={setPagina}
                    cambioLimite={setLimite}
                  />
                }
              />
            )}
          </>
        )}
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'text'} sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
      <AlertAsyncBiometrico />
      <AlerDeleteUserHuella />
      <AlerDeleteHuellaEnBiometrico />
    </>
  )
}
