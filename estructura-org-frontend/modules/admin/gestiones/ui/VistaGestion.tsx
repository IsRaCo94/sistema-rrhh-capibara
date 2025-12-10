import { AlertDialog, CustomDialog } from '@/common/components/ui'
import { Paginacion } from '@/common/components/ui/datatable/Paginacion'
import { useAlerts, usePermisos } from '@/common/hooks'
import { InterpreteMensajes, delay } from '@/common/utils'
import {
  Box,
  Button,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { useGestiones, useGestionesMutation } from '../hooks'
import { ClonarGestionType } from '../types'
import { AccionesGestiones } from './AccionesGestiones'
import { CardGestion } from './CardGestion'
import { ModalClonarGestion } from './ModalClonarGestion'
import { SkeletonCardGestiones } from './SkeletonCardGestiones'
import { usePathname } from 'next/navigation'
import { ItemGestion } from './ItemGestion'
import AcordionGestion from './Acordion'
import { Estados } from '@/config'

export const VistaGestion = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [mostrarAlertaEstadoGestion, setMostrarAlertaEstadoGestion] =
    useState<boolean>(false)
  const [abrirModalClonar, setAbrirModalClonar] = useState<boolean>(false)
  const [filtro, setFiltro] = useState<string>('')
  const [gestionClonar, setGestionClonar] = useState<
    ClonarGestionType | undefined | null
  >()
  const [gestionEstado, setGestionEstado] = useState<{
    id: string
    estado: string
  }>()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const { Alerta } = useAlerts()
  const pathname = usePathname()

  const permisos = usePermisos(pathname)

  const { gestionesData, error, isLoading, refresh } = useGestiones(
    pagina,
    limite,
    filtro
  )

  const { cambiarEstadoGestion } = useGestionesMutation()

  const [vistaGrilla, setVistaGrilla] = useState<boolean>(false)
  const cambiarVista = () => {
    setVistaGrilla(!vistaGrilla)
  }

  const aceptarAlertaEstadoGestion = async () => {
    if (!gestionEstado) return
    try {
      const respuesta = await cambiarEstadoGestion(gestionEstado)
      await refresh()
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
    setMostrarAlertaEstadoGestion(false)
    await delay(500)
  }

  const cerrarModalClonarGestion = async () => {
    setGestionClonar(undefined)
    setAbrirModalClonar(false)
    await delay(500)
  }
  if (error) {
    return (
      <Box p={2}>
        <Typography variant="h6">Error al cargar la información</Typography>
        <Typography variant="subtitle2" color="error">
          {InterpreteMensajes(error)}
        </Typography>
        <Box height={20} />
        <Button variant="contained" onClick={refresh} sx={{ boxShadow: 2 }}>
          Recargar
        </Button>
      </Box>
    )
  }
  const expandirGestionActiva = (versiones: any[]) => {
    return versiones.some((item) => item.estado === Estados.ACTIVO)
  }
  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoGestion}
        titulo={'Confirmar acción'}
        texto={'¿Está seguro que desea cambiar el estado de la gestión?'}
      >
        <Stack
          direction={'row'}
          justifyContent={xs ? 'space-evenly' : 'space-between'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
        >
          <Grid item>
            <Button
              variant="text"
              color="secondary"
              onClick={() => setMostrarAlertaEstadoGestion(false)}
              sx={{ boxShadow: 2 }}
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            direction={xs ? 'column' : 'row'}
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
              variant="contained"
              color="primary"
              onClick={aceptarAlertaEstadoGestion}
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        title={`Copiar Gestión`}
        isOpen={abrirModalClonar}
        handleClose={cerrarModalClonarGestion}
      >
        <ModalClonarGestion
          gestionClonar={gestionClonar}
          accionCorrecta={() => {
            cerrarModalClonarGestion().finally()
            refresh().finally()
          }}
          accionCancelar={cerrarModalClonarGestion}
        />
      </CustomDialog>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Box
            sx={{
              ml: 2,
              mr: 1,
              pb: 1,
            }}
          >
            <AccionesGestiones
              titulo="Gestiones"
              xs={xs}
              permisoCrear={permisos.create}
              accionGrilla={cambiarVista}
              accionFiltro={setFiltro}
              estadoGrilla={!vistaGrilla}
              accionCorrecta={() => {
                refresh().finally()
              }}
            />
          </Box>
        </Grid>
        <Grid item xs={12}>
          <Box pl={3} pr={3}>
            {isLoading ? (
              <SkeletonCardGestiones />
            ) : vistaGrilla ? (
              <Grid container spacing={2}>
                {gestionesData.filas.map((gestion, index) => {
                  //Todo: mover const a un componente
                  const totalFilas = gestionesData.filas.length
                  const esPar = gestionesData.filas.length % 2 === 0
                  const isLastItem = index === totalFilas - 11
                  const isFirstItem = index === 0
                  const onlyOneItem = totalFilas === 1
                  const gridSize =
                    (isLastItem && !esPar) || (isFirstItem && onlyOneItem)
                      ? 12
                      : 6
                  return (
                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={gridSize}
                      lg={gridSize}
                      key={gestion.periodo + 'gestion-grid'}
                    >
                      <CardGestion titulo={gestion.periodo}>
                        <ItemGestion
                          permisos={permisos}
                          gestion={gestion}
                          gestionClonar={setGestionClonar}
                          setAbrirModalClonar={() => setAbrirModalClonar(true)}
                          setGestionEstado={setGestionEstado}
                          setMostrarAlertaEstadoGestion={() =>
                            setMostrarAlertaEstadoGestion(true)
                          }
                        />
                      </CardGestion>
                    </Grid>
                  )
                })}
              </Grid>
            ) : (
              gestionesData.filas.map((gestion, index) => {
                return (
                  <AcordionGestion
                    key={gestion.periodo + 'gestion-accordion' + index}
                    titulo={gestion.periodo}
                    expandido={expandirGestionActiva(gestion.versiones)}
                  >
                    <ItemGestion
                      permisos={permisos}
                      gestion={gestion}
                      gestionClonar={setGestionClonar}
                      setAbrirModalClonar={() => setAbrirModalClonar(true)}
                      setGestionEstado={setGestionEstado}
                      setMostrarAlertaEstadoGestion={() =>
                        setMostrarAlertaEstadoGestion(true)
                      }
                    />
                  </AcordionGestion>
                )
              })
            )}
          </Box>
        </Grid>
        <Grid item xs={12} ml={2}>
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
