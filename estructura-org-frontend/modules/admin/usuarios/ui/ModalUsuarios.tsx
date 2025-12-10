/// Vista modal de usuario
import React, { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  CrearEditarUsuarioType,
  RolType,
  UsuarioCRUDType,
} from '../types/usuariosCRUDTypes'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes, Roles } from '../../../../config'
import {
  Box,
  Button,
  Chip,
  DialogActions,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdownMultiple,
  FormInputText,
} from '../../../../common/components/ui/form'
import { isValidEmail } from '../../../../common/utils/validations'
import ProgresoLineal from '../../../../common/components/ui/progreso/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { formatoFecha } from '../../../../common/utils/fechas'
import { imprimir } from '../../../../common/utils/imprimir'
import { FormInputAvatar } from '@/common/components/ui/form/FormInputAvatar'
import { convertBase64ToBlob } from '@/common/utils/images'

export interface ModalUsuarioType {
  usuario?: UsuarioCRUDType | undefined | null
  roles: RolType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalUsuario = ({
  usuario,
  roles,
  accionCorrecta,
  accionCancelar,
}: ModalUsuarioType) => {
  // Flag que índica que hay un proceso en ventana modal cargando visualmente
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const tamanioMaximoImagen = 1

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  // Proveedor de la sesión
  const { sesionPeticion } = useSession()

  const { handleSubmit, control } = useForm<CrearEditarUsuarioType>({
    defaultValues: {
      id: usuario?.id,
      usuario: usuario?.usuario,
      roles:
        usuario?.usuarioRol.length === 1
          ? usuario?.usuarioRol[0].rol.rol !== Roles.CIUDADANO_DIGITAL
            ? usuario?.usuarioRol.map((rol) => rol.rol.id)
            : []
          : usuario?.usuarioRol.map((rol) => rol.rol.id),
      estado: usuario?.estado,
      correoElectronico: usuario?.correoElectronico,
      persona: {
        nroDocumento: usuario?.persona.nroDocumento,
        nombres: usuario?.persona.nombres,
        primerApellido: usuario?.persona.primerApellido,
        segundoApellido: usuario?.persona.segundoApellido,
        fechaNacimiento: usuario?.persona.fechaNacimiento,
        fotografia:
          usuario?.foto != null ? convertBase64ToBlob(usuario.foto) : null,
      },
      ciudadaniaDigital: usuario?.ciudadaniaDigital,
    },
  })

  const guardarActualizarUsuario = async (usuario: CrearEditarUsuarioType) => {
    const formData = new FormData()
    formData.append('correoElectronico', usuario.correoElectronico ?? '')

    // Solo enviar persona al crear (no al editar)
    if (!usuario.id) {
      const persona = {
        nroDocumento: usuario.persona.nroDocumento,
        nombres: usuario.persona.nombres.toUpperCase(),
        primerApellido: usuario.persona.primerApellido
          ? usuario.persona.primerApellido.toUpperCase()
          : '',
        segundoApellido: usuario.persona.segundoApellido
          ? usuario.persona.segundoApellido.toUpperCase()
          : '',
        fechaNacimiento: formatoFecha(usuario.persona.fechaNacimiento, 'YYYY-MM-DD'),
      }
      formData.append('persona', JSON.stringify(persona))
    } else {
      formData.append('estado', usuario.estado ?? '')
    }

    formData.append('roles', JSON.stringify(usuario.roles))

    if (usuario.persona.fotografia instanceof File) {
      formData.append('fotografia', usuario.persona.fotografia)
    }

    await guardarActualizarUsuariosPeticion(formData, usuario.id)
  }

  const guardarActualizarUsuariosPeticion = async (
    usuario: FormData,
    idUsuario?: string
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios${idUsuario ? `/${idUsuario}` : ''}`,
        method: !!idUsuario ? 'patch' : 'post',
        body: usuario,
      })

      // Mostrar contraseña generada si existe
      if (respuesta?.datos?.contrasenaGenerada) {
        const correo = usuario.get('correoElectronico') as string
        Alerta({
          mensaje: `${InterpreteMensajes(respuesta)}\n\n👤 Usuario: ${correo}\n🔑 Contraseña temporal: ${respuesta.datos.contrasenaGenerada}\n\n⚠️ IMPORTANTE: Copia esta contraseña y comunícala al usuario. No se volverá a mostrar.`,
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
      }

      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar usuario: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const esEditable = () => {
    return usuario ? true : false
  }

  const validarCorreoPersonal = (correo: string) => {
    const stringApartirDeArroba = correo.split('@')
    if (stringApartirDeArroba.length > 2) {
      return 'El correo solo tiene que tener un @'
    }
    if (!stringApartirDeArroba[1]) {
      return 'El correo tiene que tener un @'
    }
  }

  const selectedRoles = useWatch({
    control,
    name: 'roles',
  })

  return (
    <form onSubmit={handleSubmit(guardarActualizarUsuario)}>
      <DialogContent>
        <Grid container spacing={2} direction={'row'}>
          <Grid item xs={12} md={12}>
            <Typography variant={'subtitle2'} fontWeight={600}>
              Datos personales
            </Typography>
          </Grid>
          <Grid
            item
            container
            spacing={2}
            xs={12}
            md={12}
            sx={{ flexDirection: { xs: 'row-reverse', md: 'row' } }}
          >
            <Grid
              container
              item
              spacing={2}
              xs={12}
              md={8}
              order={{ xs: 2, md: 1 }}
            >
              <Grid item xs={12} md={6}>
                <FormInputText
                  id={'nroDocumento'}
                  control={control}
                  name="persona.nroDocumento"
                  label="Nro. documento"
                  disabled={esEditable()}
                  type="text"
                  inputProps={{
                    placeholder: '1234567',
                    inputMode: 'numeric',
                  }}
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      const regex = /^[0-9]+$/
                      if (!regex.test(value)) {
                        return 'El valor debe contener solo números'
                      }
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormInputDate
                  id={'fechaNacimiento'}
                  control={control}
                  name="persona.fechaNacimiento"
                  label="Fecha de nacimiento"
                  disabled={esEditable()}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Grid>
              <Grid item xs={12} md={12}>
                <FormInputText
                  id={'nombre'}
                  control={control}
                  name="persona.nombres"
                  label="Nombres"
                  disabled={esEditable()}
                  rules={{ required: 'Este campo es requerido' }}
                  inputProps={{ style: { textTransform: 'uppercase' } }}
                />
              </Grid>
            </Grid>
            <Grid
              container
              item
              spacing={2}
              xs={12}
              md={4}
              order={{ xs: 1, md: 2 }}
            >
              <Grid item xs={12} sm={12} md={12}>
                <Box
                  justifyContent={'center'}
                  alignItems={'center'}
                  alignContent={'center'}
                  display={'flex'}
                  flexDirection={'column'}
                  position="relative"
                >
                  <FormInputAvatar
                    id={'foto'}
                    name="persona.fotografia"
                    control={control}
                    label={'Foto de perfil'}
                    sxStyles={{ width: '120px', height: '120px' }}
                    tamanioMaximo={tamanioMaximoImagen}
                    TiposPemitidos={['image/jpeg', 'image/png']}
                  />
                  <Typography
                    sx={{ position: 'absolute', bottom: { xs: -20, md: -30 } }}
                    variant="caption"
                    color={'GrayText'}
                    align="center"
                    mt={1}
                  >
                    {`Tamaño máximo ${tamanioMaximoImagen} MB`}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>
          <Grid item container spacing={2} xs={12} md={12}>
            <Grid item xs={12} md={6}>
              <FormInputText
                id={'primerApellido'}
                control={control}
                name="persona.primerApellido"
                label="Primer apellido"
                disabled={esEditable()}
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormInputText
                id={'segundoApellido'}
                control={control}
                name="persona.segundoApellido"
                label="Segundo apellido"
                disabled={esEditable()}
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'correoElectronicoPersonal'}
                control={control}
                name="correoElectronico"
                label="Correo personal"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!isValidEmail(value)) return 'No es un correo válido'
                    return validarCorreoPersonal(value)
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12} sx={{ position: 'relative' }}>
              {(!selectedRoles || selectedRoles.length === 0) &&
                usuario?.usuarioRol[0].rol.rol === Roles.CIUDADANO_DIGITAL && (
                  <Chip
                    key={'ciudadano-digital'}
                    label={'Ciudadano Digital'}
                    sx={{ position: 'absolute', top: 50, zIndex: 9999 }}
                  />
                )}

              <FormInputDropdownMultiple
                id={'roles'}
                name="roles"
                control={control}
                label="Roles"
                disabled={loadingModal}
                options={roles.map((rol) => ({
                  key: rol.id,
                  value: rol.id,
                  label: rol.nombre,
                }))}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Grid item xs={12}>
            <ProgresoLineal mostrar={loadingModal} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions
        sx={{
          my: 1,
          mx: 2,
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
        }}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            disabled={loadingModal}
            onClick={accionCancelar}
            sx={{ boxShadow: 2 }}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            disabled={loadingModal}
            type={'submit'}
            sx={{ boxShadow: 2 }}
          >
            {esEditable() ? 'Actualizar' : 'Agregar'}
          </Button>
        </Grid>
      </DialogActions>
    </form>
  )
}
