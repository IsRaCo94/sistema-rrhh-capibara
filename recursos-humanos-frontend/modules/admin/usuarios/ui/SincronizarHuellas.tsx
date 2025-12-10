import Typography from '@mui/material/Typography'
import { Alert, Box, Button, DialogContent, Grid } from '@mui/material'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes } from '../../../../config'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { BiometricoRegistradoCRUDType } from '../../../biometricos/types/biometricosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { ReactNode, useEffect, useState } from 'react'
import {
  AlertDialog,
  CustomDataTable,
  IconoTooltip,
} from '../../../../common/components/ui'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { CasbinTypes, ColumnaType } from '@/common/types'
import { useAuth } from '@/context/auth'
import { useRouter } from 'next/router'
interface HuellaModalType {
  accionCorrecta: () => void
  accionCancelar: () => void
  datosBiometricos: BiometricoRegistradoCRUDType[]
}

export default function SincronizarHuellas({
  accionCorrecta,
  accionCancelar,
  datosBiometricos,
}: HuellaModalType) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const { estaAutenticado, permisoUsuario } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const [idsSeleccionados, setIdsSeleccionados] = useState<Array<any>>([])

  const [
    mostrarAlertaAsyncUserBiometrico,
    setMostrarAlertaAsyncUserBiometrico,
  ] = useState<boolean>(false)

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'direccion', nombre: 'Dirección IP' },
    { campo: 'puerto', nombre: 'Puerto' },
    { campo: 'nombre-ubicacion', nombre: 'Nombre y Ubicación' },
    { campo: 'modelo', nombre: 'Modelo' },
    { campo: 'conectado', nombre: 'Conectado' },
  ]

  const contenidoTabla: Array<{
    row: Array<ReactNode>
    disableCheckbox: boolean
  }> =
    datosBiometricos.length > 0
      ? datosBiometricos.map((item, index) => ({
          row: [
            <Typography key={`${index + 1}-${index}-nro`} variant="subtitle2">
              {index + 1}
            </Typography>,
            <Typography key={`${index}-direccionIP`} variant="subtitle2">
              {item.url}
            </Typography>,
            <Typography key={`${index}-puerto`} variant="subtitle2">
              {item.puerto}
            </Typography>,
            <Grid
              key={`${index}-nombreYubicacion`}
              display={'flex'}
              flexDirection={'column'}
            >
              <Typography key={`${index}-nombre`} variant="subtitle2">
                {item.nombre}
              </Typography>
              <Typography
                key={`${index}-ubicacion`}
                variant="subtitle2"
                color={'secondary'}
              >
                {item.ubicacion}
              </Typography>
            </Grid>,
            <Typography key={`${index}-modelo`} variant="subtitle2">
              {item.modelo}
            </Typography>,
            <Grid key={`${item.id}-${index}-acciones`}>
              {permisos.create && (
                <IconoTooltip
                  id="estadoBiometrico"
                  name={item.online !== 'OFF_LINE' ? 'En línea' : 'Apagado'}
                  titulo={item.online !== 'OFF_LINE' ? 'En línea' : 'Apagado'}
                  color={item.online !== 'OFF_LINE' ? 'primary' : 'error'}
                  accion={() => {}}
                  icono={
                    item.online !== 'OFF_LINE'
                      ? 'wifi_tethering_icon'
                      : 'wifi_tethering_off_icon'
                  }
                />
              )}
            </Grid>,
          ],
          disableCheckbox: item.online === 'OFF_LINE',
        }))
      : []

  const sincronizarBiometricos = async () => {
    try {
      setLoading(true)
      setMostrarAlertaAsyncUserBiometrico(false)
      await delay(1500)
      if (idsSeleccionados.length < 1) {
        accionCancelar()
        Alerta({
          mensaje: 'Debe serleccionar al menos un biométricos',
          variant: 'warning',
        })
        return
      }

      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/biometricos/sincronizar`,
        tipo: 'post',
        body: {
          datosIdSeleccionados: idsSeleccionados,
        },
      })

      await delay(800)
      imprimir(`respuesta registrar huella: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      setLoading(false)
      setMostrarAlertaAsyncUserBiometrico(false)
      setLoadingModal(false)
      accionCorrecta()
    } catch (e) {
      await delay(1000)
      imprimir(`Error al sincronizar usuario con biometrico(s)`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      accionCancelar()
    }
  }

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const AlertaSincronizacion = () => {
    return (
      <AlertDialog
        isOpen={mostrarAlertaAsyncUserBiometrico}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro sincronizar todos los usuarios a los biométricos seleccionados ?`}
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
              onClick={sincronizarBiometricos}
            >
              Sí, sincronizar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
    )
  }
  useEffect(() => {
    if (estaAutenticado) {
      definirPermisos()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, limite, pagina])

  return (
    <>
      <AlertaSincronizacion />
      <DialogContent>
        <Grid
          container
          direction={'column'}
          justifyContent={'space-evenly'}
          alignItems={'baseline'}
        >
          <Box
            sx={{
              width: '100%',
              textAlign: 'center',
            }}
          >
            <Alert severity="info">
              <Typography variant="subtitle2">
                Elija los dispositivos biométricos en los que se registrarán y
                sincronizarán las huellas de los usuarios.
              </Typography>
            </Alert>
          </Box>
        </Grid>
        <CustomDataTable
          cargando={loading}
          columnas={columnas}
          seleccionable={true}
          seleccionados={(indices: Array<number>) => {
            setIdsSeleccionados(
              indices.map((indice) => datosBiometricos[indice].id)
            )
          }}
          contenidoTabla={contenidoTabla.map((item) => item.row)}
          disableCheckboxes={contenidoTabla.map((item) => item.disableCheckbox)}
          paginacion={
            <Paginacion
              pagina={pagina}
              limite={limite}
              total={datosBiometricos.length}
              cambioPagina={setPagina}
              cambioLimite={setLimite}
            />
          }
          seleccionarTodo={true}
        />
      </DialogContent>
      <ProgresoLineal mostrar={loading} />
      <CustomDialogActions>
        <Button variant={'text'} sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>

        <Button
          variant={'contained'}
          sx={{ boxShadow: 2 }}
          disabled={loadingModal || idsSeleccionados.length === 0}
          type={'submit'}
          onClick={() => {
            setMostrarAlertaAsyncUserBiometrico(true)
          }}
        >
          Sincronizar
        </Button>
      </CustomDialogActions>
    </>
  )
}
