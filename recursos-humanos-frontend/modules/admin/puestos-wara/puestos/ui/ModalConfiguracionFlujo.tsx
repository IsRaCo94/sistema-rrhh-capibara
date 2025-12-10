import { optionType } from '@/common/components/ui/form'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import { FormInputAutocompleteSearch } from '@/common/components/ui/form/FormInputAutocompleteSearch'
import { Box, Button, DialogActions, DialogContent, Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  CrearEditarConfiguracionFlujoCRUDType,
  FormCrudConfiguracionesFlujoType,
  PermisosType,
  TablaConfiguracionesFlujoType,
  UnidadesAreasType,
} from '../types/FlujoConfiguracionCRUDType'
import { useAlerts, useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import { InterpreteMensajes } from '@/common/utils'
import { Constantes } from '@/config'
import { PermisoEspecialParaType } from '../types/PermisosType'
import { UnidadesDependientesType } from '../types/UnidadesDependientes'
import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import { AlertDialog } from '@/common/components/ui/AlertDialog'
import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'

export interface ModalSolicitudesArticuloType {
  unidadOrganizacional: nodoType | null | undefined
  unidadesOrganizacionales: UnidadesAreasType[]
  idUnidadOrganizacional: string
  flujoEdicion: TablaConfiguracionesFlujoType | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalConfiguracionFlujo = ({
  unidadOrganizacional,
  unidadesOrganizacionales,
  idUnidadOrganizacional,
  flujoEdicion,
  accionCorrecta,
  accionCancelar,
}: ModalSolicitudesArticuloType) => {
  const [loading, setLoading] = useState<boolean>(false)
  const defaultOption = { key: '', value: '', label: '' }
  const [
    defaultUnidadOrganizacionalOption,
    setDefaultUnidadOrganizacionalOption,
  ] = useState<optionType>(defaultOption)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const [configuracionFlujo, setConfiguracionFlujo] =
    useState<CrearEditarConfiguracionFlujoCRUDType>(
      {} as CrearEditarConfiguracionFlujoCRUDType
    )
  const [alertaGuardarConfiguracionFlujo, setAlertaGuardarConfiguracionFlujo] =
    useState<boolean>(false)

  const [
    alertaCancelarConfiguracionFlujo,
    setAlertaCancelarConfiguracionFlujo,
  ] = useState<boolean>(false)

  const { handleSubmit, control } = useForm<FormCrudConfiguracionesFlujoType>({
    defaultValues: {
      unidad: unidadesOrganizacionales.find(
        (unidad) => `${unidad.id}` === idUnidadOrganizacional
      )?.id,
      permisos:
        flujoEdicion?.permisos.map((permiso) => permiso.idPermiso.toString()) ??
        [],
      dependientes: flujoEdicion?.areas
        .filter((area) => {
          return `${area.id}` !== idUnidadOrganizacional
        })
        .map((area) => area.id.toString() ?? []),
      para: flujoEdicion?.id
        ? {
            key: flujoEdicion?.idRolPara,
            value: flujoEdicion?.idRolPara,
            label: flujoEdicion?.rol.replace('_', ' '),
          }
        : { key: '', value: '', label: '' },
    },
  })
  const [permisos, setPermisos] = useState<Array<PermisosType>>([])
  const [permisosEspecialesPara, setPermisosEspecialesPara] = useState<
    Array<PermisoEspecialParaType>
  >([])
  const [unidadesDependientes, setUnidadesDependientes] = useState<
    Array<UnidadesDependientesType>
  >([])

  const guardarConfiguracion = async (
    data: CrearEditarConfiguracionFlujoCRUDType
  ) => {
    if (!data.para.key) {
      Alerta({
        mensaje:
          'Seleccionar una opción para quién será dirigida la solicitud.',
        variant: 'error',
      })
      return
    }
    setConfiguracionFlujo(data)
    await mostrarAlertaGuardarConfiguracionFlujo()
  }

  const guardarConfiguracionFlujo = async (
    data: CrearEditarConfiguracionFlujoCRUDType
  ) => {
    try {
      let valorArea: Array<string> = []
      if (unidadesDependientes.length > 0) {
        valorArea = data.dependientes.filter((idAreas) => {
          return idAreas !== data.unidad
        })
      }
      valorArea.unshift(data.unidad)

      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permiso-especial`,
        tipo: !!flujoEdicion?.id ? 'put' : 'post',
        body: {
          id: flujoEdicion?.id,
          idUnidadOrg: data.unidad,
          tipoPermisos: data.permisos,
          areas: valorArea,
          idRolPara: data.para.key,
          idRolVia: data.via?.key,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerPermisos = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/activo`,
      })
      if (respuesta && respuesta.datos && respuesta.datos.filas) {
        setPermisos(respuesta.datos.filas)
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerDestinatarios = async () => {
    try {
      if (!unidadOrganizacional || !idUnidadOrganizacional) {
        Alerta({
          mensaje: `Se requiere la unidad organizacional`,
          variant: 'warning',
        })
        return
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/permiso-especial-para`,
      })
      if (respuesta && respuesta.datos) {
        setPermisosEspecialesPara(respuesta.datos)
      }
    } catch (e) {
      imprimir(`Error al obtener Almacenes`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerAreasDependientes = async () => {
    try {
      if (!idUnidadOrganizacional) return
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/dependientes`,
        params: {
          id: `${idUnidadOrganizacional}`,
        },
      })
      if (respuesta && respuesta.datos) {
        const valor = respuesta.datos.dependientes?.filter(
          (item: UnidadesDependientesType) => {
            return item.id !== idUnidadOrganizacional
          }
        )
        setUnidadesDependientes(valor)
      }
    } catch (e) {
      imprimir(`Error al obtener Almacenes`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const mostrarAlertaGuardarConfiguracionFlujo = async () => {
    setAlertaGuardarConfiguracionFlujo(true)
  }

  const cancelarAlertaGuardarConfiguracionFlujo = async () => {
    setAlertaGuardarConfiguracionFlujo(false)
  }

  useEffect(() => {
    obtenerPermisos().then().finally()
    obtenerDestinatarios()
      .then()
      .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (unidadOrganizacional) {
      const current = unidadesOrganizacionales.find(
        (unidad) => `${unidad.id}` === idUnidadOrganizacional
      )
      if (current) {
        setDefaultUnidadOrganizacionalOption({
          key: `${current.id}`,
          value: `${current.id}`,
          label: `${current.nombre}`,
        })
      }
      obtenerAreasDependientes()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unidadOrganizacional])
  return (
    <>
      <AlertDialog
        isOpen={alertaGuardarConfiguracionFlujo}
        titulo={'Confirmar acción'}
        texto={
          '¿Está seguro de guardar la configuración del flujo de aprobación?'
        }
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
            onClick={cancelarAlertaGuardarConfiguracionFlujo}
          >
            No
          </Button>
          <Button
            variant="contained"
            sx={{ boxShadow: 2 }}
            onClick={() => {
              guardarConfiguracionFlujo(configuracionFlujo)
            }}
          >
            Sí, guardar
          </Button>
        </Grid>
      </AlertDialog>
      <AlertDialog
        isOpen={alertaCancelarConfiguracionFlujo}
        titulo={'Confirmar acción'}
        texto={
          '¿Está seguro de cancelar la configuración del flujo de aprobación?'
        }
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
            onClick={() => {
              setAlertaCancelarConfiguracionFlujo(false)
            }}
          >
            No
          </Button>
          <Button
            variant="contained"
            sx={{ boxShadow: 2 }}
            onClick={accionCancelar}
          >
            Sí, cancelar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(guardarConfiguracion)}>
        <DialogContent>
          <Grid container>
            <Grid container display="flex" justifyContent="space-between">
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocompleteSearch
                  id={'unidad'}
                  loading={loading}
                  control={control}
                  key={`unidad-organizacional`}
                  name="unidad"
                  label={'Unidad Organizacional'}
                  placeholder={
                    'Ej.: Seleccionar Área de Arquitectura y desarrrollo de Software'
                  }
                  filtro={<></>}
                  options={unidadesOrganizacionales.map((unidad) => ({
                    key: `${unidad.id}`,
                    value: `${unidad.id}`,
                    label: `${unidad.nombre}`,
                  }))}
                  defaultValue={defaultUnidadOrganizacionalOption}
                  onSelect={(select) => {
                    const current = unidadesOrganizacionales.find(
                      (unidad) => `${unidad.id}` === select.key
                    )
                    if (current) {
                      setDefaultUnidadOrganizacionalOption({
                        key: `${current.id}`,
                        value: `${current.id}`,
                        label: `${current.nombre}`,
                      })
                    }
                  }}
                  rules={{ required: 'Este campo es requerido' }}
                  disabled={true}
                />
              </Grid>
              {unidadesDependientes.length > 0 && (
                <>
                  <Box sx={{ ml: 2, mt: 2 }} />
                  <Grid item xs={12} sm={12} md={12}>
                    <FormInputAutocompleteMultiCheck
                      id={'dependientes'}
                      key={'dependientes'}
                      control={control}
                      name={'dependientes'}
                      loading={loading}
                      label={'Unidades organizacionales dependientes'}
                      options={unidadesDependientes
                        .filter((dependiente) => {
                          return dependiente.id !== idUnidadOrganizacional
                        })
                        .map((permiso) => ({
                          key: `${permiso.id}`,
                          value: `${permiso.id}`,
                          label: `${permiso.sigla} -${permiso.nombre}`,
                        }))}
                      rules={{
                        required: 'Este campo es requerido',
                      }}
                    />
                  </Grid>
                </>
              )}
              <Box sx={{ ml: 2, mt: 2 }} />
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocompleteMultiCheck
                  id={'permisos'}
                  key={'permisos'}
                  control={control}
                  name={'permisos'}
                  loading={loading}
                  label={'Tipos de permisos'}
                  options={permisos.map((permiso) => ({
                    key: `${permiso.id}`,
                    value: `${permiso.id}`,
                    label: `${permiso.sigla} - ${permiso.nombre}`,
                  }))}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            </Grid>
            <Box sx={{ ml: 2, mt: 2 }} />
            <Grid container display="flex" justifyContent="space-between">
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocomplete
                  id={'para'}
                  key={'destinatario-para'}
                  loading={loading}
                  control={control}
                  name="para"
                  label={'Para'}
                  options={permisosEspecialesPara.map((para) => ({
                    key: `${para.id}`,
                    value: `${para.id}`,
                    label: `${para.nombre.toUpperCase()}`,
                  }))}
                  defaultValue={defaultOption}
                  getOptionLabel={(option: optionType) => option.label}
                  renderOption={(option: optionType) => (
                    <>
                      <Grid
                        key={`opcion-para-${Math.floor(
                          Math.random() * (100 - 10 + 1) + 10
                        )}`}
                      >
                        <Grid key={`para`}>
                          <div key={`titulo`}>{option.label}</div>
                        </Grid>
                        <Grid key={'opcion-personalizada'}>
                          {option.data?.split(';').map((valor, index) => (
                            <>
                              <Grid key={`opcion-detalles-${index}`}>
                                {valor}
                              </Grid>
                            </>
                          ))}
                        </Grid>
                      </Grid>
                    </>
                  )}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Grid>
              <Box sx={{ ml: 2, mt: 2 }} />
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
          <Grid
            width={'100%'}
            display={'flex'}
            justifyContent={'space-between'}
          >
            <Button
              variant="text"
              sx={{ boxShadow: 2 }}
              disabled={loading}
              onClick={() => {
                setAlertaCancelarConfiguracionFlujo(true)
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              sx={{ boxShadow: 2 }}
              disabled={loading}
              type={'submit'}
            >
              Guardar
            </Button>
          </Grid>
        </DialogActions>
      </form>
    </>
  )
}
