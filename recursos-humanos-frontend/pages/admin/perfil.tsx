import type { NextPage } from 'next'
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  Fab,
  Grid,
  Tooltip,
  Typography,
} from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import React, { useEffect, useState } from 'react'
import { InterpreteMensajes, siteName, titleUpperCase } from '../../common/utils'
import { CustomDialog, Icono } from '../../common/components/ui'
import { formatoFecha } from '../../common/utils/fechas'
import { CambioPassModal } from '../../modules/admin/perfil/CambioPassModal'
import { ConfiguracionAplicacion, Constantes } from '../../config'
import { BotonCiudadania } from '../../modules/login/ui/BotonCiudadania'
import ApartmentIcon from '@mui/icons-material/Apartment'
import MapsHomeWorkSharpIcon from '@mui/icons-material/MapsHomeWorkSharp'
import AssignmentIndSharpIcon from '@mui/icons-material/AssignmentIndSharp'
import LanOutlinedIcon from '@mui/icons-material/LanOutlined'
import { useAlerts, useSession } from '@/common/hooks'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { imprimir } from '@/common/utils/imprimir'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { convertBase64ToBlob } from '@/common/utils/images'
import { FileUpload } from '@mui/icons-material'
const Perfil: NextPage = () => {
  const { usuario } = useAuth()

  const { sesionPeticion } = useSession()
  const [modalAyuda, setModalAyuda] = useState(false)
  const [usuarioData, setUsuariosData] = useState<UsuarioCRUDType>()
  const { Alerta } = useAlerts()
  const abrirModalAyuda = () => {
    setModalAyuda(true)
  }
  const cerrarModalAyuda = () => {
    setModalAyuda(false)
  }

  const obtenerPerfilUsuario = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/perfil`,
      })
      setUsuariosData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerDatosLaborales = (usuario: UsuarioCRUDType) => {
    const { asignacionPuesto, asignacionPuestoEventual } = usuario
    if (asignacionPuesto && asignacionPuesto.length > 0) {
      const puesto = asignacionPuesto[0].puesto
      if (puesto) {
        const unidad = puesto.unidadOrganizacional
          ? puesto.unidadOrganizacional.nombre
          : '-'
        return {
          nroItem: asignacionPuesto[0].nroItem,
          tipoAsignacion: asignacionPuesto[0].tipoAsignacion,
          puesto: puesto.nombre,
          unidadOrganizaciona: unidad,
        }
      }
    }
    if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
      const puesto = asignacionPuestoEventual[0].puestoEventual
      if (puesto) {
        const unidad = puesto.unidadOrganizacional
          ? puesto.unidadOrganizacional.nombre
          : '-'
        return {
          nroItem: '',
          tipoAsignacion: puesto.tipoPuesto,
          puesto: puesto.nombre,
          unidadOrganizaciona: unidad,
        }
      }
    }
    return {
      nroItem: '',
      tipoAsignacion: '-',
      puesto: '-',
      unidadOrganizaciona: '-',
    }
  }

  useEffect(() => {
    obtenerPerfilUsuario()
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const descargarImagen = (base64String: string, nombrePublico: string) => {
    const blob = convertBase64ToBlob(base64String)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = nombrePublico
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    URL.revokeObjectURL(url)
  }

  const Connector = () => (
    <Box
      sx={{
        marginLeft: '18px',
        height: '30px',
        width: '1px',
        backgroundColor: 'gray',
        alignSelf: 'flex-start',
      }}
    />
  )

  const GridWithConnectors = ({ usuario }: { usuario: UsuarioCRUDType }) => {
    return (
      <Grid container spacing={2}>
        <Grid item md={12}>
          <Typography variant="subtitle1" fontWeight={600}>
            Información laboral
          </Typography>
        </Grid>
        <Grid
          item
          md={12}
          container
          display="flex"
          direction="column"
          alignItems="flex-start"
          justifyContent={'space-around'}
        >
          <Grid item display={'flex'} alignItems={'center'}>
            <ApartmentIcon
              fontSize="large"
              sx={{
                marginRight: 2,
                textAlign: 'center',
              }}
            />
            <Grid
              display={'flex'}
              direction={'column'}
              marginLeft={'1em'}
              container
              justifyContent={'center'}
            >
              <Typography variant="subtitle2" color={'GrayText'}>
                Entidad
              </Typography>
              <Typography variant="subtitle2">
                {usuarioData?.entidad.nombre ?? '-'}
              </Typography>
            </Grid>
          </Grid>
          <Connector />
          <Grid item display={'flex'} alignItems={'center'}>
            <LanOutlinedIcon
              fontSize="large"
              sx={{
                marginRight: 2,
                textAlign: 'center',
              }}
            />
            <Grid
              container
              display={'flex'}
              direction={'column'}
              marginLeft={'1em'}
              justifyContent={'center'}
            >
              <Typography variant="subtitle2" color={'GrayText'}>
                Unidad organizacional
              </Typography>
              <Typography variant="subtitle2">
                {obtenerDatosLaborales(usuario).unidadOrganizaciona}
              </Typography>
            </Grid>
          </Grid>
          <Connector />
          <Grid item display={'flex'} alignItems={'center'}>
            <MapsHomeWorkSharpIcon
              fontSize="large"
              sx={{
                marginRight: 2,
                textAlign: 'center',
              }}
            />
            <Grid
              container
              display={'flex'}
              direction={'column'}
              marginLeft={'1em'}
              justifyContent={'center'}
            >
              <Typography variant="subtitle2" color={'GrayText'}>
                Puesto
              </Typography>
              <Typography variant="subtitle2">
                {obtenerDatosLaborales(usuario).puesto}
              </Typography>
            </Grid>
          </Grid>
          <Connector />
          <Grid item display={'flex'} alignItems={'center'}>
            <AssignmentIndSharpIcon
              fontSize="large"
              sx={{
                marginRight: 2,
                textAlign: 'center',
              }}
            />
            <Grid
              container
              display={'flex'}
              direction={'column'}
              marginLeft={'1em'}
              justifyContent={'center'}
            >
              <Typography variant="subtitle2" color={'GrayText'}>
                Asignación
              </Typography>
              <Typography variant="subtitle2">
                {`${obtenerDatosLaborales(usuario).tipoAsignacion} ${
                  obtenerDatosLaborales(usuario).nroItem
                }`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          {!usuario.ciudadaniaDigital &&
            Constantes.configuracionAplicacion ===
              ConfiguracionAplicacion.BASE && (
              <Box display={'flex'} flexDirection={'column'}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Cambiar credenciales de acceso
                </Typography>
                <Button
                  size="large"
                  onClick={() => {
                    abrirModalAyuda()
                  }}
                  color="primary"
                  variant="contained"
                  style={{ textTransform: 'none' }}
                  sx={{ boxShadow: 2 }}
                >
                  <Icono color={'inherit'}>vpn_key</Icono>
                  <Box width={'10px'} />
                  <Typography
                    sx={{ fontWeight: 'medium' }}
                    variant={'subtitle2'}
                  >
                    Cambiar contraseña
                  </Typography>
                </Button>
              </Box>
            )}
          {usuario.ciudadaniaDigital && (
            <Box display={'flex'} paddingX={5}>
              <BotonCiudadania
                altText={'Ver perfil en Ciudadanía'}
                accion={() => {
                  window.open(Constantes.ciudadaniaUrl, '_blank')
                }}
                fullWidth
              >
                <Typography
                  variant={'subtitle2'}
                  sx={{ fontWeight: 'medium', pl: 1, pr: 1 }}
                >
                  Ver perfil en Ciudadanía
                </Typography>
                <Box width={'10px'} />
                <Icono color={'inherit'}>north_east</Icono>
              </BotonCiudadania>
            </Box>
          )}
        </Grid>
      </Grid>
    )
  }

  return (
    <>
      <CustomDialog
        isOpen={modalAyuda}
        handleClose={cerrarModalAyuda}
        title={'Cambio de contraseña'}
      >
        <CambioPassModal
          accionCorrecta={cerrarModalAyuda}
          accionCancelar={cerrarModalAyuda}
        />
      </CustomDialog>
      <LayoutUser
        title={`Perfil - ${titleUpperCase(
          usuario?.persona.nombres ?? ''
        )} - ${siteName()}`}
      >
        <Grid justifyContent="space-between" alignItems="center">
          <Typography variant={'h5'} sx={{ fontWeight: 'medium' }}>
            Perfil
          </Typography>
        </Grid>
        <Box height={'20px'} />
        <Card
          sx={{
            boxShadow: 2,
            borderRadius: '14px',
            padding: { xs: '16px', sm: '20px', md: '24px' },
          }}
        >
          {usuarioData && (
            <Grid container spacing={2} sx={{ px: 3, py: 1 }}>
              <Grid
                container
                display={'flex'}
                spacing={2}
                item
                xs={12}
                sm={12}
                md={6}
                width={'70%'}
              >
                <Grid item xs={12} sm={12} md={12}>
                  <Grid display={'flex'}>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      badgeContent={
                        <Tooltip title="Descargas imagen">
                          <Fab
                            sx={{ transform: 'rotate(180deg)' }}
                            component={'span'}
                            color="primary"
                            size="small"
                            onClick={() => {
                              if (usuarioData.foto && usuarioData.fotografia) {
                                descargarImagen(
                                  usuarioData?.foto,
                                  usuarioData.fotografia[0]?.nombrePublico
                                )
                              }
                            }}
                          >
                            <FileUpload />
                          </Fab>
                        </Tooltip>
                      }
                    >
                      <Avatar
                        alt="Avatar"
                        src={
                          usuarioData.foto
                            ? URL.createObjectURL(
                                convertBase64ToBlob(usuarioData?.foto)
                              )
                            : ''
                        }
                        sx={{ width: 120, height: 120 }}
                      />
                    </Badge>
                    <Grid
                      container
                      display={'flex'}
                      direction={'column'}
                      marginLeft={'2em'}
                      justifyContent={'center'}
                    >
                      <Typography variant="h6" fontWeight={600}>
                        {LibreriaCadena.concatenarElementos(
                          [
                            usuarioData.persona.nombres,
                            usuarioData.persona.primerApellido,
                            usuarioData.persona.segundoApellido,
                          ],
                          true
                        )}
                      </Typography>
                      <Typography variant="subtitle2" color={'teal'}>
                        {usuarioData.departamento.nombre} - Bolivia
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} sm={12} md={12}>
                  <Grid container display={'flex'} spacing={1}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Información personal
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Nombres
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Apellidos
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.persona.nombres}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">{`${usuarioData.persona.primerApellido} ${usuarioData.persona.segundoApellido}`}</Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Nro. de documento
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Fecha de nacimiento
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">{`${usuarioData.persona.tipoDocumento}: ${usuarioData.persona.nroDocumento}`}</Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuario
                          ? formatoFecha(
                              usuarioData?.persona.fechaNacimiento,
                              'DD/MM/YYYY'
                            )
                          : '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Teléfono
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Género
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.persona.telefono}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.persona.genero === 'M'
                          ? 'Masculino'
                          : 'Femenino'}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={12}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Correo personal
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={12}>
                      <Typography variant="subtitle2">
                        {usuarioData.persona.correoElectronicoPersonal}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} sm={12} md={12}>
                  <Grid container spacing={1}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Información adicional
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Correo institucional
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Nombre de usuario
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.correoElectronicoInstitucional}
                      </Typography>
                    </Grid>
                    <Grid item md={6} xs={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.nombreUsuario}
                      </Typography>
                    </Grid>
                    <Grid item md={6} xs={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Departamento
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2" color={'GrayText'}>
                        Roles
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      <Typography variant="subtitle2">
                        {usuarioData.departamento.nombre}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={6}>
                      {usuarioData.usuarioRol.map(
                        (itemUsuarioRol, indexUsuarioRol) => (
                          <React.Fragment
                            key={`usuario-rol-${indexUsuarioRol}`}
                          >
                            <Box sx={{ my: '4px', mr: '4px' }}>
                              <Chip
                                size={'small'}
                                label={LibreriaCadena.reemplazarGuionBajoPorEspacio(
                                  itemUsuarioRol.rol.rol
                                )}
                              />
                            </Box>
                          </React.Fragment>
                        )
                      )}
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <GridWithConnectors usuario={usuarioData} />
              </Grid>
            </Grid>
          )}
        </Card>
      </LayoutUser>
    </>
  )
}

export default Perfil
