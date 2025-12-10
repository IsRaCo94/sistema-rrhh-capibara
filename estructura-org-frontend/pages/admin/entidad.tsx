import type { NextPage } from 'next'
import { Box, Card, Grid, Typography } from '@mui/material'
import { versionNumber } from '../../common/utils'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes } from '../../common/types'
import { CustomDialog, IconoTooltip } from '../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../common/utils'
import { Constantes } from '../../config'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import { IconoBoton } from '../../common/components/ui/botones/IconoBoton'
import { convertBase64ToBlob } from '@/common/utils/images'
import { EntidadCRUDType } from '@/modules/admin/entidad/types/entidadTypes'
import EntidadSetupForm from '@/modules/admin/entidad/ui/EntidadSetupForm'
import { formatoFecha } from '@/common/utils/fechas'
import InfoItem from '@/modules/admin/entidad/ui/Dashboard/InfoPanel'
import InfoChip from '@/modules/admin/entidad/ui/Dashboard/InfoChip'
import BannerEntidad from '@/modules/admin/entidad/ui/Dashboard/Banner'

const Entidades: NextPage = () => {
  const [entidadData, setEntidadData] = useState<EntidadCRUDType | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorEntidadesData, setErrorEntidadesData] = useState<any>()

  const [modalEntidad, setModalEntidad] = useState(false)

  const [entidadEdicion, setEntidadEdicion] = useState<EntidadCRUDType>()

  const { sesionPeticion } = useSession()

  const { estaAutenticado, permisoUsuario } = useAuth()

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const router = useRouter()

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarEntidad'}
      titulo={'Actualizar'}
      key={`accionActualizarEntidad`}
      accion={async () => {
        await obtenerEntidadPeticion()
      }}
      icono={'refresh'}
      desactivado={loading}
      name={'Actualizar lista de entidades'}
    />,
    permisos.update && (
      <IconoBoton
        id={'editarEntidades'}
        texto={entidadData ? 'Editar' : 'Crear'}
        descripcion={'Editar/Crear Entidad'}
        accion={() => {
          editarEntidadModal(entidadData as EntidadCRUDType)
        }}
        variante={'icono'}
        icono={'edit'}
      />
    ),
  ]

  const obtenerEntidadPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/entidades/verificar`,
      })
      setEntidadData(respuesta.datos)
      setErrorEntidadesData(null)
    } catch (e) {
      imprimir(`Error al obtener entidades`, e)
      setErrorEntidadesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
      imprimir(errorEntidadesData)
    }
  }

  const editarEntidadModal = (entidad?: EntidadCRUDType) => {
    setEntidadEdicion(entidad)
    setModalEntidad(true)
  }

  const cerrarModalEntidad = async () => {
    setModalEntidad(false)
    await delay(500)
    setEntidadEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    if (estaAutenticado) obtenerEntidadPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const informacionGeneral = [
    {
      nombre: 'Codigo Entidad',
      valor: entidadData?.codigoEntidad || 'Sin Codigo',
    },
    { nombre: 'Sigla', valor: entidadData?.sigla || 'Sin Sigla' },
    { nombre: 'Nit', valor: entidadData?.nit || 'Sin Nit' },
    {
      nombre: 'codigo Fuente',
      valor: entidadData?.codigoFuente || 'Sin Fuente',
    },
    { nombre: 'Fuente', valor: entidadData?.fuente || 'Sin Fuente' },
    { nombre: 'Organismo', valor: entidadData?.organismo || 'Sin Organismo' },
    {
      nombre: 'Codigo Organismo',
      valor: entidadData?.codigoOrganismo || 'Sin Organismo',
    },
    { nombre: 'Direccion', valor: entidadData?.direccion || 'Sin Dirección' },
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
      nombre: 'Ultima Modificación',
      valor:
        formatoFecha(entidadData?.fechaModificacion ?? '', 'DD-MM-YYYY') ||
        'Sin Configurar',
    },
  ]
  const contactoValores = [
    {
      nombre: 'Telefono',
      valor: entidadData?.telefono || 'Sin Telefono',
      icono: 'phone',
    },
    {
      nombre: 'Correo',
      valor: entidadData?.correoElectronico || 'Sin Correo',
      icono: 'email',
    },
  ]

  return (
    <>
      <CustomDialog
        isOpen={modalEntidad}
        handleClose={cerrarModalEntidad}
        title={entidadEdicion ? 'Editar entidad' : 'Configurar Entidad'}
        maxWidth="md"
      >
        <EntidadSetupForm
          entidad={entidadEdicion}
          accionCorrecta={() => {
            cerrarModalEntidad().finally()
            obtenerEntidadPeticion().finally()
          }}
          accionCancelar={cerrarModalEntidad}
        />
      </CustomDialog>

      <LayoutUser title={`Entidades - ${siteName()}`}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <BannerEntidad
            imagen={
              entidadData && entidadData.logo
                ? URL.createObjectURL(convertBase64ToBlob(entidadData?.logo))
                : ''
            }
            nombre={entidadData?.nombre || 'Sin Configurar'}
            sigla={entidadData?.sigla || 'Sin Configurar'}
            acciones={acciones}
          />
          <Grid container spacing={2} marginTop={1} paddingBottom={4}>
            <Grid item xs={12} sm={12} md={6}>
              <Card sx={{ padding: 2, height: '100%', borderRadius: '15px' }}>
                <Grid container spacing={2} padding={3}>
                  <Grid item xs={12}>
                    <Typography
                      textAlign={'start'}
                      fontWeight={600}
                      variant="h5"
                      gutterBottom
                    >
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
              <Card sx={{ padding: 2, height: '100%', borderRadius: '15px' }}>
                <Grid container spacing={2} padding={3}>
                  <Grid item xs={12}>
                    <Typography
                      textAlign={'start'}
                      fontWeight={600}
                      variant="h5"
                      gutterBottom
                    >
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
                    <Typography
                      textAlign={'start'}
                      fontWeight={600}
                      variant="h5"
                      gutterBottom
                    >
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
