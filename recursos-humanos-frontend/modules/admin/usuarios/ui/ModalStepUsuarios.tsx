import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  CrearEditarUsuarioType,
  RolType,
  UsuarioCRUDType,
  UsuarioRolCRUDType,
} from '../types/usuariosCRUDTypes'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import {
  ConfiguracionAplicacion,
  Constantes,
  minimoDeAniosDeRegistroDeUsuario,
  Roles,
} from '../../../../config'
import {
  Alert,
  Box,
  Button,
  Chip,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputDropdownFilter,
  FormInputDropdownMultiple,
  FormInputText,
  FormInputAvatar,
  optionType,
} from '../../../../common/components/ui/form'
import { isValidEmail } from '../../../../common/utils/validations'
import { useAlerts, useSession } from '../../../../common/hooks'
import { formatoFecha } from '../../../../common/utils/fechas'
import { imprimir } from '../../../../common/utils/imprimir'
import { RoleType } from '../../../login/types/loginTypes'
import { DepartamentoType } from '../../feriados/types/feriadosCRUDTypes'
import { convertBase64ToBlob } from '../../../../common/utils/images'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import {
  validarCorreoInstitucionale,
  validarCorreoPersonal,
} from '@/common/lib/libreria-validacion-correos'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { useWatch } from 'react-hook-form'
export interface ModalUsuarioType {
  usuario?: UsuarioCRUDType | undefined | null
  roles: RolType[]
  rolUsuario?: RoleType
  departamentos: DepartamentoType[]
  fotoUsuario?: string
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalStepUsuario = ({
  usuario,
  roles,
  departamentos,
  fotoUsuario,
  accionCorrecta,
  accionCancelar,
}: ModalUsuarioType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [datosVerificados] = useState<boolean>(usuario ? true : false)
  const [tamanioMaximoFoto, setTamanioMaximoFoto] = useState<number>(1)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const rolesUsuario = usuario?.usuarioRol ?? []

  const obtenerRolesActivos = () => {
    // Mostrar todos los roles disponibles
    return roles.map((rol) => ({
      key: rol.id,
      value: rol.id,
      label: rol.nombre,
      esEditable: rol.esEditable,
    }))
  }

  const limpiarRoles = (roles: UsuarioRolCRUDType[]) => {
    const keysActivos = obtenerRolesActivos().map(({ key }) => key)
    return roles
      .map(({ rol }) => rol.id)
      .filter((id) => keysActivos.includes(id))
  }

  const idRoles = limpiarRoles(rolesUsuario)

  const { handleSubmit, control, setValue, getValues, watch } =
    useForm<CrearEditarUsuarioType>({
      defaultValues: {
        id: usuario?.id,
        nombreUsuario: usuario?.nombreUsuario,
        roles: idRoles,
        estado: usuario?.estado,
        correoElectronicoInstitucional: usuario?.correoElectronicoInstitucional,
        persona: {
          fotografia:
            convertBase64ToBlob(
              usuario ? (fotoUsuario ? fotoUsuario : '') : ''
            ) ?? '',
          nroDocumento: usuario?.persona.nroDocumento,
          complemento: usuario?.persona.complemento,
          tipoDocumento: usuario?.persona.tipoDocumento,
          nombres: usuario?.persona.nombres,
          primerApellido: usuario?.persona.primerApellido,
          segundoApellido: usuario?.persona.segundoApellido,
          fechaNacimiento: usuario?.persona.fechaNacimiento,
          telefono: usuario?.persona.telefono,
          genero: usuario?.persona.genero,
          correoElectronicoPersonal: usuario?.persona.correoElectronicoPersonal,
        },
        ciudadaniaDigital: usuario?.ciudadaniaDigital,
        idDepartamento: usuario?.departamento.id,
        idDispositivo: usuario?.dispositivoUsuario?.idDipositivo,
      },
    })

  const guardarActualizarUsuario = async (datos: CrearEditarUsuarioType) => {
    const nroDocumento = datos.persona.nroDocumento
    const complemento = datos.persona.complemento
    if (complemento) {
      const documentoCompleto = `${nroDocumento}-${complemento}`
      datos.persona.nroDocumento = documentoCompleto
    }
    const persona = {
      nombres: datos.persona.nombres.toUpperCase(),
      primerApellido: datos.persona.primerApellido
        ? datos.persona.primerApellido.toUpperCase()
        : '',
      segundoApellido: datos.persona.segundoApellido
        ? datos.persona.segundoApellido.toUpperCase()
        : '',
      tipoDocumento: datos.persona.tipoDocumento,
      correoElectronicoPersonal: datos.persona.correoElectronicoPersonal,
      nroDocumento: datos.persona.nroDocumento,
      fechaNacimiento: formatoFecha(
        datos.persona.fechaNacimiento,
        'YYYY-MM-DD'
      ),
      telefono: datos.persona.telefono,
      genero: datos.persona.genero,
    }

    const formData = new FormData()
    formData.append('nombreUsuario', datos.nombreUsuario ?? '')
    formData.append(
      'correoElectronicoInstitucional',
      datos.correoElectronicoInstitucional
    )
    formData.append('roles', JSON.stringify(datos.roles))
    formData.append('idDepartamento', datos.idDepartamento)
    formData.append('idDispositivo', datos.idDispositivo)
    formData.append('telefono', datos.persona.telefono)
    formData.append('genero', datos.persona.genero)
    if (datos.persona.fotografia instanceof File) {
      formData.append('fotografia', datos.persona.fotografia)
    }
    formData.append('persona', JSON.stringify(persona))
    await guardarActualizarUsuariosPeticion(formData)
  }

  const guardarActualizarUsuariosPeticion = async (datos: FormData) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const usuarioId = getValues('id')
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios${
          usuarioId ? `/${usuarioId}` : ''
        }`,
        tipo: !!usuarioId ? 'patch' : 'post',
        body: datos,
      })
      
      // Mostrar contraseña generada si existe
      if (respuesta?.datos?.contrasenaGenerada) {
        Alerta({
          mensaje: `${InterpreteMensajes(respuesta)}\n\n🔑 Contraseña temporal: ${respuesta.datos.contrasenaGenerada}\n\n⚠️ IMPORTANTE: Copia esta contraseña y comunícala al usuario. No se volverá a mostrar.`,
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
      }
      
      accionCorrecta()
    } catch (e: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      e.mensaje =
        traducirMensajes[e.mensaje as keyof typeof traducirMensajes] ||
        e.mensaje
      imprimir(`Error al crear o actualizar usuario: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const departamentosSeleccionables: optionType<DepartamentoType>[] =
    departamentos.map((departamento) => {
      return {
        key: departamento.id,
        value: departamento.id,
        label: departamento.nombre,
        data: departamento,
      }
    })
  const obtenerFechaMAximaDeNacimiento = () => {
    return LibreriaFechas.reducirAniosAlaFechaActual(
      minimoDeAniosDeRegistroDeUsuario
    )
  }

  const obtenerTamanioImagen = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
        params: { imagen: true },
      })
      if (respuesta.MAX_MB_CADA_IMAGEN) {
        setTamanioMaximoFoto(Number(respuesta.MAX_MB_CADA_IMAGEN))
      }
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const validarSiTienePrimeroOSegundoApellido = () => {
    const primerApellido = watch('persona.primerApellido')
    const segundoApellido = watch('persona.segundoApellido')
    if (!primerApellido && !segundoApellido) {
      return 'La persona almenos debe tener un apellido'
    }
  }
  useEffect(() => {
    obtenerTamanioImagen().finally()
    const documento = usuario?.persona.nroDocumento
    if (documento) {
      const [numero, complemento] = documento.split('-')
      setValue('persona.nroDocumento', numero)
      setValue('persona.complemento', complemento)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
          <Grid item container spacing={2} xs={12} md={12}>
            <Grid container item spacing={2} xs={12} md={8}>
              <Grid item xs={12} md={8}>
                <FormInputText
                  id={'nroDocumento'}
                  control={control}
                  name="persona.nroDocumento"
                  label="Nro. documento"
                  disabled={datosVerificados}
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
              <Grid item xs={12} md={4}>
                <FormInputText
                  id={'complemento'}
                  control={control}
                  name="persona.complemento"
                  label="Complemento"
                  disabled={datosVerificados}
                  rules={{
                    pattern: {
                      value: /^[1-9]\d*[A-Z,a-z]$/,
                      message: 'El formato es incorrecto',
                    },
                  }}
                  inputProps={{
                    placeholder: '1A',
                    style: { textTransform: 'uppercase' },
                    maxLength: 2,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={12}>
                <FormInputText
                  id={'nombre'}
                  control={control}
                  name="persona.nombres"
                  label="Nombres"
                  disabled={datosVerificados}
                  rules={{ required: 'Este campo es requerido' }}
                  inputProps={{ style: { textTransform: 'uppercase' } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormInputText
                  id={'primerApellido'}
                  control={control}
                  name="persona.primerApellido"
                  label="Primer apellido"
                  disabled={datosVerificados}
                  rules={{
                    validate: () => {
                      return validarSiTienePrimeroOSegundoApellido()
                    },
                  }}
                  inputProps={{ style: { textTransform: 'uppercase' } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormInputText
                  id={'segundoApellido'}
                  control={control}
                  name="persona.segundoApellido"
                  label="Segundo apellido"
                  disabled={datosVerificados}
                  rules={{
                    validate: () => {
                      return validarSiTienePrimeroOSegundoApellido()
                    },
                  }}
                  inputProps={{ style: { textTransform: 'uppercase' } }}
                />
              </Grid>
            </Grid>
            <Grid container item spacing={2} xs={12} md={4}>
              <Grid item xs={12} sm={12} md={12}>
                <Box
                  justifyContent={'center'}
                  alignItems={'center'}
                  display={'flex'}
                >
                  <FormInputAvatar
                    id={'fotografia'}
                    name="persona.fotografia"
                    control={control}
                    label={'Foto de perfil'}
                    sxStyles={{ width: '135px', height: '135px' }}
                    tamanioMaximo={tamanioMaximoFoto}
                    TiposPemitidos={['image/jpeg', 'image/png']}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={12}>
                <FormInputDate
                  id={'fechaNacimiento'}
                  control={control}
                  name="persona.fechaNacimiento"
                  label="Fecha de nacimiento"
                  disabled={datosVerificados}
                  maxDate={obtenerFechaMAximaDeNacimiento()}
                  rules={{
                    validate: (value) => {
                      if (
                        LibreriaFechas.esMayorA(
                          LibreriaFechas.formatearYYYYMMDD(value),
                          LibreriaFechas.formatearYYYYMMDD(
                            obtenerFechaMAximaDeNacimiento()
                          )
                        )
                      ) {
                        return 'La fecha de nacimiento no puede ser posterior a hace 18 años.'
                      }
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={12} md={12}>
            <Alert severity="info" sx={{ mt: 1, mb: 2 }}>
              <Typography variant="subtitle2">
                La verificación de identidad con SEGIP{' '}
                {ConfiguracionAplicacion.SEGIP ===
                Constantes.configuracionAplicacion
                  ? 'está habilitado'
                  : 'no está habilitado.'}
              </Typography>
            </Alert>
            <Typography variant={'subtitle2'} fontWeight={600}>
              Datos adicionales
            </Typography>
          </Grid>
          <Grid item container spacing={2} xs={12} md={12}>
            <Grid item xs={12} md={3}>
              <FormInputDropdown
                id={'genero'}
                name="persona.genero"
                control={control}
                label="Género"
                disabled={loadingModal}
                options={[
                  { key: 'M', value: 'M', label: 'MASCULINO' },
                  { key: 'F', value: 'F', label: 'FEMENINO' },
                ]}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'correoElectronicoPersonal'}
                control={control}
                name="persona.correoElectronicoPersonal"
                label="Correo personal"
                disabled={
                  usuario?.usuarioRol[0].rol.id === Roles.CIUDADANO_DIGITAL
                }
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!isValidEmail(value)) return 'No es un correo válido'

                    return validarCorreoPersonal(value)
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormInputText
                id={'telefono'}
                control={control}
                name="persona.telefono"
                label="Teléfono"
                inputProps={{
                  placeholder: '77711170',
                  inputMode: 'numeric',
                }}
                disabled={
                  usuario?.usuarioRol[0].rol.id === Roles.CIUDADANO_DIGITAL
                }
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    const regex = /^[0-9]+$/
                    if (!regex.test(value)) {
                      return 'El valor debe contener solo números'
                    }
                  },
                  maxLength: {
                    value: 10,
                    message: 'Máximo de 10 caracteres',
                  },
                  minLength: {
                    value: 7,
                    message: 'Mínimo de 7 carácter',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant={'subtitle2'} fontWeight={600}>
              Datos laborales
            </Typography>
          </Grid>
          <Grid item container spacing={2} xs={12} md={12}>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputDropdownFilter
                id={'idDepartamento'}
                name="idDepartamento"
                control={control}
                setValue={setValue}
                label="Departamento"
                disabled={loadingModal}
                options={departamentosSeleccionables}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <FormInputText
                id={'nombreUsuario'}
                control={control}
                name="nombreUsuario"
                label="Usuario"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputText
                id={'correoElectronicoInstitucional'}
                control={control}
                name="correoElectronicoInstitucional"
                label="Correo institucional"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!isValidEmail(value)) return 'No es un correo válido'

                    return validarCorreoInstitucionale(value)
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12} sx={{ position: 'relative' }}>
              {(!selectedRoles || selectedRoles.length === 0) &&
                usuario?.usuarioRol[0].rol.id === Roles.CIUDADANO_DIGITAL && (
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
                options={obtenerRolesActivos()}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Grid item xs={12}>
            <ProgresoLineal mostrar={loadingModal} />
          </Grid>
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'text'}
          sx={{ boxShadow: 2 }}
          disabled={loadingModal}
          onClick={accionCancelar}
        >
          Cancelar
        </Button>
        <Button variant={'contained'} sx={{ boxShadow: 2 }} type={'submit'}>
          Guardar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
