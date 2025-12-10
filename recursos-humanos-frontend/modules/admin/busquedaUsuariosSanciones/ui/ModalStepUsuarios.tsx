import { ReactNode, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import {
  Button,
  DialogContent,
  FormControl,
  FormControlLabel,
  Grid,
  Radio,
  RadioGroup,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputDropdownMultiple,
  FormInputText,
} from '../../../../common/components/ui/form'
import { isValidEmail } from '../../../../common/utils/validations'
import { useAlerts, useSession } from '../../../../common/hooks'
import { formatoFecha } from '../../../../common/utils/fechas'
import { imprimir } from '../../../../common/utils/imprimir'
import { ColumnaType } from '../../../../common/types'
import { CustomDataGrid } from '../../../../common/components/ui'
import {
  CrearEditarUsuarioType,
  RolType,
  UsuarioCRUDType,
} from '../../usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'

export interface ModalUsuarioType {
  usuario?: UsuarioCRUDType | undefined | null
  roles: RolType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

const steps = [
  'Datos Personales',
  'Datos de Usuario',
  'Datos del Personal',
  'Confirmación',
]

export const VistaModalStepUsuario = ({
  usuario,
  roles,
  accionCorrecta,
}: ModalUsuarioType) => {
  const [activeStep, setActiveStep] = useState(0)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const getRoles = (): string[] => {
    let roles = ['3']
    if (usuario) {
      roles = usuario.usuarioRol.map((rol) => rol.rol.id)
    }
    return roles
  }

  const [tipoFormulario, setTipoFormulario] = useState('PERSONALITEM')

  const handleRadioChange = (event: any) => {
    const value = event.target.value
    setTipoFormulario(value)
    setValue('personal.personalType', value)
  }

  imprimir('cambio de radio button', tipoFormulario)

  const { handleSubmit, control, setValue, getValues, trigger } =
    useForm<CrearEditarUsuarioType>({
      defaultValues: {
        id: usuario?.id,
        nombreUsuario: usuario?.nombreUsuario,
        roles: getRoles(),
        estado: usuario?.estado,
        correoElectronicoInstitucional: usuario?.correoElectronicoInstitucional,
        persona: {
          nroDocumento: usuario?.persona.nroDocumento,
          complemento: usuario?.persona.complemento,
          tipoDocumento: usuario?.persona.tipoDocumento,
          nombres: usuario?.persona.nombres,
          primerApellido: usuario?.persona.primerApellido,
          segundoApellido: usuario?.persona.segundoApellido,
          fechaNacimiento: usuario?.persona.fechaNacimiento,
          telefono: usuario?.persona.telefono,
          nroLibretaServicioMilitar: usuario?.persona.nroLibretaServicioMilitar,
          genero: usuario?.persona.genero,
          correoElectronicoPersonal: usuario?.persona.correoElectronicoPersonal,
        },
        personal: {
          nroRegistroProfesional: usuario?.personal.nroRegistroProfesional,
          profesion: usuario?.personal.profesion,
          fechaAsignacionItem: usuario?.personal.fechaAsignacionItem,
          idAsignacionPuesto: usuario?.idAsignacionPuesto,
          personalType: tipoFormulario,
          fechaInicio: usuario?.personal.fechaInicio,
          fechaFin: usuario?.personal.fechaFin,
          cite: usuario?.personal.cite,
        },
        ciudadaniaDigital: usuario?.ciudadaniaDigital,
      },
    })
  imprimir('Valores a enviar', getValues())

  const columnas: Array<ColumnaType> = [
    { campo: 'nroDocumento', nombre: 'Nro. de Documento' },
    { campo: 'nombres', nombre: 'Nombre' },
    { campo: 'primerApellido', nombre: 'Primer Apellido' },
    { campo: 'segundoApellido', nombre: 'Segundo Apellido' },
    { campo: 'fechaNacimiento', nombre: 'Fecha Nacimiento' },
    { campo: 'telefono', nombre: 'Teléfono' },
    { campo: 'profesion', nombre: 'Profesion' },
    { campo: 'genero', nombre: 'Genero' },
    { campo: 'correoPersonal', nombre: 'Correo Personal' },
    { campo: 'nombreUsuario', nombre: 'Nombre de Usuario' },
    { campo: 'correoInstitucional', nombre: 'Correo Institucional' },
    { campo: 'roles', nombre: 'Roles' },
    {
      campo: 'nroLibretaServicioMilitar',
      nombre: 'Nro. Libreta Servicio Militar',
    },
    { campo: 'nroRegistroProfesional', nombre: 'Nro. Registro Profesional' },
    { campo: 'nroFuncionarioCarrera', nombre: 'Nro. de Item' },
    { campo: 'fechaAsignacionItem', nombre: 'Fecha Asignacion Item' },
    { campo: 'fechaInicio', nombre: 'Fecha Inicio' },
    { campo: 'fechaFin', nombre: 'Fecha Fin' },
    { campo: 'cite', nombre: 'Cite' },
  ]

  const dataUsuariosGrid = [
    {
      nroDocumento: getValues('persona.nroDocumento'),
      nombres: getValues('persona.nombres'),
      primerApellido: getValues('persona.primerApellido'),
      segundoApellido: getValues('persona.segundoApellido'),
      fechaNacimiento: getValues('persona.fechaNacimiento'),
      telefono: getValues('persona.telefono'),
      profesion: getValues('personal.profesion'),
      genero: getValues('persona.genero'),
      correoPersonal: getValues('persona.correoElectronicoPersonal'),
      nombreUsuario: getValues('nombreUsuario'),
      correoInstitucional: getValues('correoElectronicoInstitucional'),
      roles: getValues('roles'),
      nroLibretaServicioMilitar: getValues('persona.nroLibretaServicioMilitar'),
      nroRegistroProfesional: getValues('personal.nroRegistroProfesional'),
      nroFuncionarioCarrera: getValues('nroFuncionarioCarrera'),
      fechaAsignacionItem: getValues('fechaAsignacionItem'),
      fechaInicio:
        formatoFecha(`${getValues('personal.fechaInicio')}`, 'DD-MM-YYYY') ===
        'Invalid Date'
          ? '-'
          : formatoFecha(`${getValues('personal.fechaInicio')}`, 'DD-MM-YYYY'),
      fechaFin:
        formatoFecha(`${getValues('personal.fechaFin')}`, 'DD-MM-YYYY') ===
        'Invalid Date'
          ? '-'
          : formatoFecha(`${getValues('personal.fechaFin')}`, 'DD-MM-YYYY'),

      cite: getValues('personal.cite') || '-',
    },
  ]

  const contenidoDataGrid: Array<Array<ReactNode>> = dataUsuariosGrid.map(
    (usuariosData, indexUsuario) => [
      <Typography key={`${indexUsuario}-nroDocumento`} variant={'subtitle2'}>
        {`${usuariosData.nroDocumento}`}
      </Typography>,
      <Typography key={`${indexUsuario}-nombres`} variant={'subtitle2'}>
        {`${usuariosData.nombres}`}
      </Typography>,
      <Typography key={`${indexUsuario}-primerApellido`} variant={'subtitle2'}>
        {`${usuariosData.primerApellido}`}
      </Typography>,
      <Typography key={`${indexUsuario}-segundoApellido`} variant={'subtitle2'}>
        {`${usuariosData.segundoApellido}`}
      </Typography>,
      <Typography key={`${indexUsuario}-fechaNacimiento`} variant={'subtitle2'}>
        {`${formatoFecha(usuariosData.fechaNacimiento, 'DD-MM-YYYY')}`}
      </Typography>,
      <Typography key={`${indexUsuario}-telefono`} variant={'subtitle2'}>
        {`${usuariosData.telefono}`}
      </Typography>,
      <Typography key={`${indexUsuario}-profesion`} variant={'subtitle2'}>
        {`${usuariosData.profesion}`}
      </Typography>,
      <Typography key={`${indexUsuario}-genero`} variant={'subtitle2'}>
        {`${usuariosData.genero}`}
      </Typography>,
      <Typography key={`${indexUsuario}-correoPersonal`} variant={'subtitle2'}>
        {`${usuariosData.correoPersonal}`}
      </Typography>,
      <Typography key={`${indexUsuario}-nombreUsuario`} variant={'subtitle2'}>
        {`${usuariosData.nombreUsuario}`}
      </Typography>,
      <Typography
        key={`${indexUsuario}-correoInstitucional`}
        variant={'subtitle2'}
      >
        {`${usuariosData.correoInstitucional}`}
      </Typography>,
      <Typography key={`${indexUsuario}-roles`} variant={'subtitle2'}>
        {`${usuariosData.roles}`}
      </Typography>,
      <Typography
        key={`${indexUsuario}-nroLibretaServicioMilitar`}
        variant={'subtitle2'}
      >
        {`${usuariosData.nroLibretaServicioMilitar}`}
      </Typography>,
      <Typography
        key={`${indexUsuario}-nroRegistroProfesional`}
        variant={'subtitle2'}
      >
        {`${usuariosData.nroRegistroProfesional}`}
      </Typography>,
      <Typography
        key={`${indexUsuario}-nroFuncionarioCarrera`}
        variant={'subtitle2'}
      >
        {`${usuariosData.nroFuncionarioCarrera}`}
      </Typography>,
      <Typography
        key={`${indexUsuario}-fechaAsignacionItem`}
        variant={'subtitle2'}
      >
        {`${formatoFecha(usuariosData.fechaAsignacionItem, 'DD-MM-YYYY')}`}
      </Typography>,
      <Typography key={`${indexUsuario}-fechaInicio`} variant={'subtitle2'}>
        {`${usuariosData.fechaInicio}`}
      </Typography>,
      <Typography key={`${indexUsuario}-fechaFin`} variant={'subtitle2'}>
        {`${usuariosData.fechaFin}`}
      </Typography>,
      <Typography key={`${indexUsuario}-cite`} variant={'subtitle2'}>
        {`${usuariosData.cite}`}
      </Typography>,
    ]
  )

  const handleNext = async () => {
    const isValid = await trigger()
    if (isValid) {
      setActiveStep((prevStep) => prevStep + 1)
    }
  }

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1)
  }

  const guardarActualizarUsuario = async (data: CrearEditarUsuarioType) => {
    const nroDocumento = data.persona.nroDocumento
    const complemento = data.persona.complemento
    if (complemento) {
      const documentoCompleto = `${nroDocumento}-${complemento}`
      data.persona.nroDocumento = documentoCompleto
    }
    await guardarActualizarUsuariosPeticion(data)
  }

  const quitarDatosOpcionalesVacios = (data: CrearEditarUsuarioType) => {
    const usuario = { ...data }
    if (usuario.personal.personalType === 'CONSULTOR') {
      delete usuario.personal.nroRegistroProfesional
      delete usuario.personal.fechaAsignacionItem
      delete usuario.personal.idAsignacionPuesto
      delete usuario.persona.nroLibretaServicioMilitar
    }
    if (usuario.personal.personalType === 'PERSONALITEM') {
      delete usuario.personal.fechaInicio
      delete usuario.personal.fechaFin
      delete usuario.personal.cite
    }

    return usuario
  }

  useEffect(() => {
    const documento = usuario?.persona.nroDocumento
    if (documento) {
      const [numero, complemento] = documento.split('-')
      setValue('persona.nroDocumento', numero)
      setValue('persona.complemento', complemento)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const guardarActualizarUsuariosPeticion = async (
    data: CrearEditarUsuarioType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const usuario = quitarDatosOpcionalesVacios(data)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios${
          usuario.id ? `/${usuario.id}` : ''
        }`,
        tipo: !!usuario.id ? 'patch' : 'post',
        body: {
          ...usuario,
          ...{
            persona: {
              ...usuario.persona,
              ...{
                nombres: usuario.persona.nombres.toUpperCase(),
                primerApellido: usuario.persona.primerApellido.toUpperCase(),
                segundoApellido: usuario.persona.segundoApellido.toUpperCase(),
                fechaNacimiento: formatoFecha(
                  usuario.persona.fechaNacimiento,
                  'YYYY-MM-DD'
                ),
              },
            },
          },
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar usuario: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const DatosPersonales = () => {
    return (
      <>
        <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
          <Grid item xs={12} sm={6} md={6}>
            <Grid container spacing={1}>
              <Grid item xs={7.2} sm={7.2} md={7.2}>
                <FormInputText
                  id={'nroDocumento'}
                  control={control}
                  name="persona.nroDocumento"
                  label="Nro. Documento"
                  disabled={loadingModal}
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
              <Grid item xs={4.8} sm={4.8} md={4.8}>
                <FormInputText
                  id={'complemento'}
                  control={control}
                  name="persona.complemento"
                  label="Complemento"
                  disabled={loadingModal}
                  rules={{
                    pattern: {
                      value: /^[1-9]\d*[A-Z]$/,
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
            </Grid>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'nombre'}
              control={control}
              name="persona.nombres"
              label="Nombres"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'primerApellido'}
              control={control}
              name="persona.primerApellido"
              label="Primer Apellido"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'segundoApellido'}
              control={control}
              name="persona.segundoApellido"
              label="Segundo apellido"
              disabled={loadingModal}
              rules={{}}
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputDate
              id={'fechaNacimiento'}
              control={control}
              name="persona.fechaNacimiento"
              label="Fecha de nacimiento"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'telefono'}
              control={control}
              name="persona.telefono"
              label="Teléfono"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'profesion'}
              control={control}
              name="personal.profesion"
              label="Profesión"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputDropdown
              id={'genero'}
              name="persona.genero"
              control={control}
              label="Género"
              disabled={loadingModal}
              options={[
                { key: 'M', value: 'M', label: 'MASCULINO' },
                { key: 'F', value: 'F', label: 'FEMENINO' },
                { key: 'OTRO', value: 'OTRO', label: 'OTRO' },
              ]}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <FormInputText
              id={'correoElectronicoPersonal'}
              control={control}
              name="persona.correoElectronicoPersonal"
              label="Correo Personal"
              disabled={loadingModal}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!isValidEmail(value)) return 'No es un correo válido'
                },
              }}
            />
          </Grid>
        </Grid>
        <CustomDialogActions>
          {activeStep > 0 && (
            <Button onClick={handleBack} variant={'outlined'}>
              Atras
            </Button>
          )}

          {activeStep < steps.length - 1 && (
            <Button
              disabled={loadingModal}
              onClick={handleNext}
              variant={'contained'}
            >
              Siguiente
            </Button>
          )}

          {activeStep === steps.length - 1 && (
            <Button
              variant={'contained'}
              disabled={loadingModal}
              type={'submit'}
            >
              Guardar
            </Button>
          )}
        </CustomDialogActions>
      </>
    )
  }

  const DatosUsuarios = () => {
    return (
      <>
        <Grid container direction="row" spacing={{ xs: 2, sm: 2, md: 2 }}>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'nombreUsuario'}
              control={control}
              name="nombreUsuario"
              label="Nombre de Usuario"
              disabled={loadingModal}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <FormInputText
              id={'correoElectronicoInstitucional'}
              control={control}
              name={'correoElectronicoInstitucional'}
              label="Correo Institucional"
              disabled={loadingModal}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!isValidEmail(value)) return 'No es un correo válido'
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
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
        <CustomDialogActions>
          {activeStep > 0 && (
            <Button onClick={handleBack} variant={'outlined'}>
              Atras
            </Button>
          )}

          {activeStep < steps.length - 1 && (
            <Button onClick={handleNext} variant={'contained'}>
              Siguiente
            </Button>
          )}

          {activeStep === steps.length - 1 && (
            <Button
              variant={'contained'}
              disabled={loadingModal}
              type={'submit'}
            >
              Guardar
            </Button>
          )}
        </CustomDialogActions>
      </>
    )
  }

  const PersonalConsultor = () => {
    return (
      <>
        <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
          <Grid item xs={12} sm={12} md={12}>
            <Grid container direction="column" alignItems="center">
              <FormControl>
                <RadioGroup
                  row
                  aria-label="tipoFormulario"
                  name="tipoFormulario"
                  value={tipoFormulario}
                  onChange={handleRadioChange}
                >
                  <FormControlLabel
                    value="PERSONALITEM"
                    control={<Radio />}
                    label="Personal con Item"
                  />
                  <FormControlLabel
                    value="CONSULTOR"
                    control={<Radio />}
                    label="Consultor"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            {tipoFormulario === 'PERSONALITEM' && (
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <>
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputText
                      id={'nroLibretaServicioMilitar'}
                      control={control}
                      name="persona.nroLibretaServicioMilitar"
                      label="Nro. Lib. Servicio Militar"
                      disabled={loadingModal}
                      rules={{
                        validate: {
                          required: (value) => {
                            const genero = getValues('persona.genero')
                            if (!value && genero === 'M')
                              return 'Este campo es requerido'
                            return true
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputText
                      id={'nroRegistroprofesiónal'}
                      control={control}
                      name="personal.nroRegistroProfesional"
                      label="Nro. registro profesiónal"
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      inputProps={{
                        style: { textTransform: 'uppercase' },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}></Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputDate
                      id={'fechaAsignacionItem'}
                      control={control}
                      name="personal.fechaAsignacionItem"
                      label="Fecha de Asignación de Ítem"
                      disabled={loadingModal}
                    />
                  </Grid>
                </>
              </Grid>
            )}
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            {tipoFormulario === 'CONSULTOR' && (
              <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
                <>
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputDate
                      id={'fechaInicio'}
                      control={control}
                      name="personal.fechaInicio"
                      label="Fecha Inicio"
                      disabled={loadingModal}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6}>
                    <FormInputDate
                      id={'fechaFin'}
                      control={control}
                      name="personal.fechaFin"
                      label="Fecha Fin"
                      disabled={loadingModal}
                    />
                  </Grid>

                  <Grid item xs={12} sm={12} md={12}>
                    <FormInputText
                      id={'cite'}
                      control={control}
                      name="personal.cite"
                      label="Cite"
                      disabled={loadingModal}
                      rules={{ required: 'Este campo es requerido' }}
                      inputProps={{
                        style: { textTransform: 'uppercase' },
                      }}
                    />
                  </Grid>
                </>
              </Grid>
            )}
          </Grid>
        </Grid>
        <CustomDialogActions>
          <>
            {activeStep > 0 && (
              <Button onClick={handleBack} variant={'outlined'}>
                Atras
              </Button>
            )}

            {activeStep < steps.length - 1 && (
              <Button onClick={handleNext} variant={'contained'}>
                Siguiente
              </Button>
            )}

            {activeStep === steps.length - 1 && (
              <Button
                variant={'contained'}
                disabled={loadingModal}
                type={'submit'}
              >
                Guardar
              </Button>
            )}
          </>
        </CustomDialogActions>
      </>
    )
  }

  const Confirmacion = () => {
    return (
      <>
        <Grid container direction="row" alignItems="center" spacing={2}>
          <Grid item xs={12}>
            <CustomDataGrid
              valueMd={3}
              columnas={columnas}
              contenidoDataGrid={contenidoDataGrid}
            />
          </Grid>
        </Grid>
        <CustomDialogActions>
          {activeStep > 0 && (
            <Button onClick={handleBack} variant={'outlined'}>
              Atras
            </Button>
          )}
          <>
            {activeStep < steps.length - 1 && (
              <Button onClick={handleNext} variant={'contained'}>
                Siguiente
              </Button>
            )}

            {activeStep === steps.length - 1 && (
              <Button
                variant={'contained'}
                disabled={loadingModal}
                type={'submit'}
              >
                Guardar
              </Button>
            )}
          </>
        </CustomDialogActions>
      </>
    )
  }

  const stepContent = (step: number) => {
    switch (step) {
      case 0:
        return <DatosPersonales />
      case 1:
        return <DatosUsuarios />
      case 2:
        return <PersonalConsultor />
      case 3:
        return <Confirmacion />
      default:
        return null
    }
  }

  return (
    <>
      <Stepper activeStep={activeStep} sx={{ py: 3 }} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      <form onSubmit={handleSubmit(guardarActualizarUsuario)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            {stepContent(activeStep)}
          </Grid>
        </DialogContent>
      </form>
    </>
  )
}
