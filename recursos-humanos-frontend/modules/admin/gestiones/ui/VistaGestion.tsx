import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes, delay } from '@/common/utils'
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useGestiones } from '../hooks'
import { AccionesGestiones } from './AccionesGestiones'

import { SkeletonCardGestiones } from './SkeletonCardGestiones'
import { ItemGestion } from './ItemGestion'
import AcordionGestion from './Acordion'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { CasbinTypes } from '@/common/types'
import { useRouter } from 'next/router'
import { useAuth } from '@/context/auth'
import { Constantes, Estados } from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { AlertDialog } from '@/common/components/ui'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'

export const VistaGestion = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const { Alerta } = useAlerts()
  const { estaAutenticado, permisoUsuario } = useAuth()
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const router = useRouter()
  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const [filtro, setFiltro] = useState<string>('')
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { sesionPeticion } = useSession()
  const sincronizarWara = async () => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/sincronizar-wara`,
        tipo: 'post',
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e) {
      imprimir(`Error al sinronizar con el sistema wara`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      sincronizarClose()
      refresh()
      setLoadingModal(false)
    }
  }

  const verificarVersionWara = async () => {
    try {
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/version-wara`,
        tipo: 'post',
      })
      setAccionSincronizar(respuesta.data)
      setAbrirModalSincronizar(true)
    } catch (e) {
      imprimir(`Error al obtener version del sistema wara`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      refresh()
      handleClose()
    }
  }
  const [accionSincronizar, setAccionSincronizar] = useState<boolean>()
  const [abrirModalSincronizar, setAbrirModalSincronizar] = useState(false)
  const [abrirModal, setAbrirModal] = useState(false)

  const handleOpen = () => {
    setAbrirModal(true)
  }
  const handleClose = () => {
    setAbrirModal(false)
  }

  const sincronizarClose = () => {
    setAbrirModalSincronizar(false)
  }

  const { gestionesData, error, isLoading, refresh } = useGestiones(
    pagina,
    limite,
    filtro
  )
  if (error) {
    return (
      <Box p={2}>
        <Typography variant="h6">Error al cargar la información</Typography>
        <Typography variant="subtitle2" color="error">
          {InterpreteMensajes(error)}
        </Typography>
        <Box height={20} />
        <Button variant="contained" onClick={refresh}>
          Recargar
        </Button>
      </Box>
    )
  }
  return (
    <>
      <AlertDialog
        isOpen={abrirModalSincronizar}
        titulo={'Confirmar Sincronización'}
        texto={
          accionSincronizar
            ? `Se encontraron actualizaciones del organigrama actual, si desea sincronizar se modificaran los datos, 
            ¿Está seguro de sincronizar los datos de gestión?`
            : `Se encontró una nueva versión del organigrama, si desea sincronizar se inactivaran los datos del organigrama actual y se reemplazaron por los de la nueva versión. 
            ¿Está seguro de sincronizar los datos de gestión ?`
        }
      >
        <Grid container direction={'column'}>
          <Grid item xs={12} sm={12} md={12}>
            <Box sx={{ marginBottom: 3 }}>
              <ProgresoLineal mostrar={loadingModal} />
            </Box>
          </Grid>
          <Grid container justifyContent={'space-between'}>
            <Button variant="outlined" onClick={sincronizarClose}>
              No
            </Button>
            <Button
              variant="contained"
              disabled={loadingModal}
              onClick={sincronizarWara}
            >
              Sí, sincronizar
            </Button>
          </Grid>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={abrirModal}
        titulo={'Confirmar Sincronización'}
        texto={`¿Está seguro de sincronizar los datos de gestión?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant="outlined" onClick={handleClose}>
            No
          </Button>
          <Button variant="contained" onClick={verificarVersionWara}>
            Sí, sincronizar
          </Button>
        </Grid>
      </AlertDialog>
      <Grid container p={2} spacing={2}>
        <Grid item xs={12}>
          <AccionesGestiones
            titulo="Gestiones"
            xs={xs}
            accionFiltro={setFiltro}
            accionCorrecta={() => {
              refresh().finally()
            }}
            sincronizarWara={handleOpen}
          />
        </Grid>
        <Grid item xs={12}>
          {isLoading ? (
            <SkeletonCardGestiones />
          ) : gestionesData?.filas.length === 0 ? (
            <Card
              variant="outlined"
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 2,
              }}
            >
              <Typography
                variant={'subtitle2'}
                noWrap={true}
                alignItems={'center'}
              >
                {`Sin registros`}
              </Typography>
            </Card>
          ) : (
            gestionesData?.filas.map((gestion, index) => {
              return (
                <AcordionGestion
                  key={`acordion-${gestion.periodo}-index-${index}`}
                  titulo={gestion.periodo}
                  expandido={gestion.versiones[0].estado === Estados.ACTIVO}
                >
                  <ItemGestion permisos={permisos} gestion={gestion} />
                </AcordionGestion>
              )
            })
          )}
        </Grid>
        <Grid item xs={12}>
          <Paginacion
            pagina={pagina}
            limite={limite}
            total={gestionesData?.total}
            cambioPagina={setPagina}
            cambioLimite={setLimite}
          />
        </Grid>
      </Grid>
    </>
  )
}
