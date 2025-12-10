import type { NextPage } from 'next'
import { Box, Button, Card, Grid, Typography } from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes } from '../../common/types'
import { AlertDialog, CustomDialog } from '../../common/components/ui'
import { InterpreteMensajes, delay, versionNumber } from '../../common/utils'
import { Constantes } from '../../config'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import { EntidadCRUDType } from '../../modules/admin/entidades/types/entidadesCRUDTypes'
import { Programa } from '../../modules/admin/entidades/ui/programa/Programa'
import { convertBase64ToBlob } from '@/common/utils/images'
import BannerEntidad from '@/modules/admin/entidades/ui/dashborad/BannerEntidad'
import InfoItem from '@/modules/admin/entidades/ui/dashborad/InfoPanel'
import { formatoFecha } from '@/common/utils/fechas'
import InfoChip from '@/modules/admin/entidades/ui/dashborad/InfoChip'

const Entidades: NextPage = () => {
  const [entidadData, setEntidadData] = useState<EntidadCRUDType | null>(null)
  useState<Partial<EntidadCRUDType>>()
  const [codigoEntidad, setCodigoEntidad] = useState<string | null>(null)
  const [verNrosPrograma, setVerNumerosPrograma] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const [errorEntidadesData, setErrorEntidadesData] = useState<any>()

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroEntidad, setFiltroEntidad] = useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroEntidades, setMostrarFiltroEntidades] = useState(false)

  const [mostrarAlertaSincronizar, setMostrarAlertaSincronizar] =
    useState<boolean>(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const router = useRouter()

  const cancelarMostrarAlertaSincronizar = () => {
    setMostrarAlertaSincronizar(false)
  }

  const aceptarMostrarAlertaSincronizar = async () => {
    setMostrarAlertaSincronizar(false)
    await sincronizarEntidadPeticion()
    await delay(500)
  }

  const acciones: Array<ReactNode> = [
    permisos.update && (
      <Button
        id={'NroPrograma'}
        key={`accionActualizarEntidad`}
        variant="text"
        sx={{ boxShadow: 2, marginY: 1, marginRight: 1 }}
        onClick={() => verProgramas()}
      >
        Ver programas
      </Button>
    ),
    <Button
      id={'actualizarEntidad'}
      key={`accionActualizarEntidad`}
      variant="contained"
      sx={{ boxShadow: 2, marginY: 1 }}
      onClick={() => setMostrarAlertaSincronizar(true)}
    >
      Sincronizar entidad
    </Button>,
  ]

  const verProgramas = () => {
    setCodigoEntidad(entidadData!.id)
    setVerNumerosPrograma(true)
  }
  const cerrarProgramas = () => {
    setCodigoEntidad(null)
    setVerNumerosPrograma(false)
  }
  const obtenerEntidadesPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/entidades`,
      })
      setEntidadData(respuesta.datos[0])
      setErrorEntidadesData(null)
    } catch (e) {
      imprimir(`Error al obtener entidades`, e)
      setErrorEntidadesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      imprimir(errorEntidadesData)
    }
  }

  const sincronizarEntidadPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/entidades/sincronizar`,
      })
      await obtenerEntidadesPeticion()
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
    }
  }

  const informacionGeneral = [
    {
      nombre: 'Código Entidad',
      valor: entidadData?.codigoEntidad || 'Sin Codigo',
    },
    { nombre: 'Sigla', valor: entidadData?.sigla || 'Sin Sigla' },
    { nombre: 'Nit', valor: entidadData?.nit || 'Sin Nit' },
    {
      nombre: 'Código Fuente',
      valor: entidadData?.codigoFuente || 'Sin Fuente',
    },
    { nombre: 'Fuente', valor: entidadData?.fuente || 'Sin Fuente' },
    { nombre: 'Organismo', valor: entidadData?.organismo || 'Sin Organismo' },
    {
      nombre: 'Código Organismo',
      valor: entidadData?.codigoOrganismo || 'Sin Organismo',
    },
    { nombre: 'Dirección', valor: entidadData?.direccion || 'Sin Dirección' },
  ]

  const sistemaValores = [
    { nombre: 'Versión de sistema', valor: `v${versionNumber()}` },
    { nombre: 'Estado del Sistema', valor: 'Sincronizado' },
    {
      nombre: 'Fecha de Implementación',
      valor:
        formatoFecha(entidadData?.fechaCreacion ?? '', 'DD-MM-YYYY') ||
        'Sin Configurar',
    },
    {
      nombre: 'Última Modificación',
      valor:
        formatoFecha(entidadData?.fechaModificacion ?? '', 'DD-MM-YYYY') ||
        'Sin Configurar',
    },
  ]
  const contactoValores = [
    {
      nombre: 'Teléfono',
      valor: entidadData?.telefono || 'Sin Telefono',
      icono: 'phone',
    },
    {
      nombre: 'Correo',
      valor: entidadData?.correoElectronico || 'Sin Correo',
      icono: 'email',
    },
  ]

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerEntidadesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, filtroEntidad])

  useEffect(() => {
    if (!mostrarFiltroEntidades) {
      setFiltroEntidad('')
    }
  }, [mostrarFiltroEntidades])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaSincronizar}
        titulo="Confirmar acción"
        texto="¿Está seguro que desea realizar la sincronización de los datos de la entidad con el sistema Wara?"
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarMostrarAlertaSincronizar}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={async () => await aceptarMostrarAlertaSincronizar()}
          >
            Si, sincronizar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={verNrosPrograma}
        handleClose={cerrarProgramas}
        title={`Programas`}
        maxWidth="md"
      >
        {codigoEntidad && (
          <Programa
            codigoEntidad={codigoEntidad}
            cerrarCarDerecha={cerrarProgramas}
          />
        )}
      </CustomDialog>
      <LayoutUser>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <BannerEntidad
            imagen={
              entidadData && entidadData.logoBase64
                ? URL.createObjectURL(
                    convertBase64ToBlob(entidadData?.logoBase64)
                  )
                : ''
            }
            nombre={entidadData?.nombre || 'Sin Configurar'}
            sigla={entidadData?.sigla || 'Sin Configurar'}
            acciones={acciones}
          />
          <Grid container spacing={2} marginTop={1} paddingBottom={2}>
            <Grid item xs={12} sm={12} md={6}>
              <Card
                sx={{
                  boxShadow: 2,
                  padding: 2,
                  height: '100%',
                  borderRadius: '15px',
                }}
              >
                <Grid container padding={3}>
                  <Grid item xs={12} p={0}>
                    <Typography fontWeight={600} variant="h6" gutterBottom>
                      Información General
                    </Typography>
                  </Grid>
                  {informacionGeneral.map((item, index) => (
                    <InfoItem
                      key={'item-info' + index}
                      texto={item.nombre}
                      valor={item.valor}
                    />
                  ))}
                </Grid>
              </Card>
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <Card
                sx={{
                  boxShadow: 2,
                  padding: 2,
                  height: '100%',
                  borderRadius: '15px',
                }}
              >
                <Grid container padding={3}>
                  <Grid item xs={12}>
                    <Typography fontWeight={600} variant="h6" gutterBottom>
                      Detalles de Contacto
                    </Typography>
                  </Grid>
                  {contactoValores.map((item, index) => (
                    <InfoChip
                      key={'contact-info' + index}
                      texto={item.nombre}
                      icono={item.icono}
                      valor={item.valor}
                    />
                  ))}

                  <Grid item xs={12} mt={2}>
                    <Typography fontWeight={600} variant="h6" gutterBottom>
                      Detalles de Sistema
                    </Typography>
                  </Grid>
                  {sistemaValores.map((item, index) => (
                    <InfoItem
                      key={'system-info' + index}
                      texto={item.nombre}
                      valor={item.valor}
                    />
                  ))}
                </Grid>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </LayoutUser>
    </>
  )
}
export default Entidades
