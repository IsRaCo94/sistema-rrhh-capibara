import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'

import { Constantes, TiposAsignacionPuesto } from '@/config'
import { InterpreteMensajes, nombreCompleto } from '@/common/utils'
import {
  FormInputDropdown,
  FormInputDropdownFilter,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { useAlerts, useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { CrearEditarAsignacionCRUDType } from './types'
import { RolTypeTipoPraticipacion } from '../../unidades/ui/ModalAsignacionInterinato'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'

export interface ModalAsignacionDePuestoType {
  puesto?: puestoType | undefined | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalAsignacion = ({
  puesto,
  accionCorrecta,
  accionCancelar,
}: ModalAsignacionDePuestoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const { handleSubmit, control, setValue } =
    useForm<CrearEditarAsignacionCRUDType>({
      defaultValues: {
        idUsuario: {
          key: '',
          value: '',
          label: '',
        },
        idPuesto: puesto?.id,
        nroItem:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion.nroItem
            : undefined,
        idRol: undefined,
        id:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion.id
            : undefined,
      },
    })

  const guardarAsignacionDePuesto = async (
    asignacionPuesto: CrearEditarAsignacionCRUDType
  ) => {
    try {
      setLoadingModal(true)
      const datos: CrearEditarAsignacionCRUDType = {
        idUsuario: asignacionPuesto.idUsuario,
        idPuesto: asignacionPuesto.idPuesto,
        nroItem: Number(asignacionPuesto.nroItem),
        idRol: asignacionPuesto.idRol,
      }
      imprimir('msg', datos)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignaciones-puestos${
          asignacionPuesto.id ? '/editar/' + asignacionPuesto.id : ''
        }`,
        tipo: asignacionPuesto.id ? 'patch' : 'post',
        body: {
          ...datos,
          tipoAsignacion: TiposAsignacionPuesto.ITEM,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar asignacion de puesto`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }
  const [usuarios, setUsuariosData] = useState<UsuarioCRUDType[]>([])

  const listarUsuarios = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar/sin-puesto`,
        tipo: 'get',
      })
      setUsuariosData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al listar usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const [roles, setRoles] = useState<RolTypeTipoPraticipacion[]>([])
  const listarRoles = async () => {
    try {
      if (puesto) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/autorizacion/roles/roles-flujo/${puesto.unidadOrganizacional.nivel.grado}`,
          tipo: 'get',
        })
        setRoles(respuesta)
      }
    } catch (e) {
      imprimir(`Error al listar roles`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  useEffect(() => {
    if (puesto) {
      listarUsuarios().finally()
      listarRoles().finally()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const personasSelectable: optionType<UsuarioCRUDType>[] = usuarios.map(
    (persona) => {
      return {
        key: persona.id,
        value: persona.id,
        label: nombreCompleto(persona.persona),
        subLabel: 'C.I: ' + persona.persona.nroDocumento,
      }
    }
  )

  return (
    <>
      <form onSubmit={handleSubmit(guardarAsignacionDePuesto)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={12}>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Puesto
                  </Typography>
                  <Typography variant="subtitle2">{puesto?.nombre}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Grid container>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Cargo
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">
                        {puesto?.escalaSalarial?.cargo || 'Sin cargo asignado'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Grid container>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Haber mensual
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">
                        Bs. {puesto?.escalaSalarial?.haberMensual || 0}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            {typeof puesto?.asignacion !== 'string' &&
              puesto?.asignacion?.rol && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Personal
                  </Typography>
                  <Typography variant="subtitle2">
                    {nombreCompleto(puesto?.asignacion.funcionario)}
                  </Typography>
                </Grid>
              )}
            {typeof puesto?.asignacion !== 'string' &&
              puesto?.asignacion?.rol && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Rol del titular
                  </Typography>
                  <Typography variant="subtitle2">
                    {LibreriaCadena.reemplazarGuionBajoPorEspacio(
                      puesto?.asignacion.rol?.rol
                    )}
                  </Typography>
                </Grid>
              )}
            {typeof puesto?.asignacion === 'string' && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputDropdownFilter
                  id={'idUsuario'}
                  name="idUsuario"
                  control={control}
                  setValue={setValue}
                  label="Funcionario"
                  disabled={loadingModal}
                  options={personasSelectable}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <Box>
                        <Typography variant="subtitle2" color={'text.primary'}>
                          {option.label}
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          color={'text.secondary'}
                        >
                          {option.subLabel}
                        </Typography>
                      </Box>
                    </li>
                  )}
                />
              </Grid>
            )}
            {(typeof puesto?.asignacion === 'string' ||
              (typeof puesto?.asignacion !== 'string' &&
                !puesto?.asignacion?.rol)) && (
              <Grid item xs={12} sm={12} md={12}>
                <FormInputDropdown
                  id={'idRol'}
                  name="idRol"
                  control={control}
                  label="Rol"
                  options={roles.map((rol, indexrol) => {
                    return {
                      key: `rol-${rol.id}-${indexrol}`,
                      label: `${LibreriaCadena.reemplazarGuionBajoPorEspacio(
                        rol.rol
                      )}`,
                      value: rol.id,
                      data: `${rol.tipoParticipacion}`,
                    }
                  })}
                  segundoLabel="(opcional)"
                  textoToolTip="Asignación de roles exclusiva para puestos y cargos con responsabilidades de liderazgo y supervisión."
                />
              </Grid>
            )}

            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nroItem'}
                control={control}
                name="nroItem"
                label="Nro de ítem"
                rules={{
                  required: 'Este campo es requerido',
                  maxLength: {
                    value: 9,
                    message: 'Máximo de 9 caracteres',
                  },
                  minLength: {
                    value: 1,
                    message: 'Mínimo de 1 caracter',
                  },
                  pattern: {
                    value: /^[0-9]*$/,
                    message: 'Solo se permiten números',
                  },
                }}
              />
            </Grid>
            <ProgresoLineal mostrar={loadingModal} />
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

          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            disabled={loadingModal}
            type={'submit'}
          >
            Guardar
          </Button>
        </CustomDialogActions>
      </form>
    </>
  )
}
