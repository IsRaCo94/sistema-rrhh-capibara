import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputDropdownFilter,
  optionType,
} from '@/common/components/ui/form'
import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes, nombreCompleto } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes } from '@/config'
import { AsignacionInterino } from '@/modules/puestos-wara/asignaciones/types'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { UsuarioCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import { AlertDialog, CustomDialog } from '@/common/components/ui'

enum Acciones {
  GUARDAR = 'GUARDAR',
  CANCEL_FORMULARIO = 'CANCEL FORMULARIO',
}
export interface RolTypeTipoPraticipacion {
  id: string
  rol: string
  nombre: string
  tipoParticipacion: string
}
interface ModalAsignacionInterinatoProps {
  verModal: boolean
  puesto?: puestoType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalAsignacionInterinato = ({
  verModal,
  puesto,
  accionCancelar,
  accionCorrecta,
}: ModalAsignacionInterinatoProps) => {
  const [verModalInterinato, SetVerModalInterinato] =
    useState<boolean>(verModal)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues } =
    useForm<AsignacionInterino>({
      defaultValues: {
        idUsuario:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion.funcionario.idUsuario
            : undefined,
        idPuesto: puesto?.id,
        idAsignacionPuesto:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion.id
            : undefined,
        fechaInicio:
          typeof puesto?.asignacion !== 'string' &&
          puesto?.asignacion?.idAsignacionOriginal
            ? puesto?.asignacion?.fechaInicio
            : undefined,
        fechaFin:
          typeof puesto?.asignacion !== 'string' &&
          puesto?.asignacion?.idAsignacionOriginal
            ? puesto?.asignacion?.fechaFin
            : undefined,
        idRol:
          typeof puesto?.asignacion === 'string' || !puesto?.asignacion.rol
            ? undefined
            : puesto?.asignacion.rol?.id,
      },
    })
  const [usuarios, setUsuariosData] = useState<UsuarioCRUDType[]>([])

  const listarUsuarios = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar/con-puesto-item`,
        tipo: 'get',
      })
      setUsuariosData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al listar usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const validarAsignacionDePuestoInterinato = async (
    data: AsignacionInterino
  ) => {
    if (
      puesto &&
      typeof puesto.asignacion !== 'string' &&
      data.idUsuario === puesto.asignacion.funcionario.idUsuario &&
      !puesto.asignacion.idAsignacionOriginal
    ) {
      Alerta({
        mensaje: `No se puede asignar interino de uno mismo`,
        variant: 'error',
      })
      return
    }
    data.fechaInicio = String(data.fechaInicio)
    data.fechaFin = String(data.fechaFin)
    await crearEditarInterinatoPeticion(data)
  }

  const crearEditarInterinatoPeticion = async (
    dataInterinato: AsignacionInterino
  ) => {
    let idAsignacion = null
    let url = `${Constantes.baseUrl}/asignaciones-puestos/interinato`
    if (
      typeof puesto?.asignacion !== 'string' &&
      puesto?.asignacion.idAsignacionOriginal
    ) {
      idAsignacion = puesto?.asignacion.id
      url = `${Constantes.baseUrl}/asignaciones-puestos/editar-fechas/${idAsignacion}`
    }
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: url,
        tipo: idAsignacion ? 'PATCH' : 'POST',
        body: dataInterinato,
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      accionCorrecta()
      accionCancelarWrap()
    } catch (error) {
      imprimir(`Error al crear interinato`, error)
      setVerAletConfimacion({
        ver: false,
        mensaje: '',
        accion: null,
      })
      SetVerModalInterinato(true)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }
  const [verAletConfimacion, setVerAletConfimacion] = useState<{
    ver: boolean
    mensaje: string
    accion: null | Acciones
  }>({ ver: false, mensaje: '', accion: null })
  const accionCancelarWrap = () => {
    setVerAletConfimacion({ ver: false, mensaje: '', accion: null })
    SetVerModalInterinato(false)
    accionCancelar()
  }

  const cerrarAlert = () => {
    setVerAletConfimacion({ ver: false, mensaje: '', accion: null })
    SetVerModalInterinato(true)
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
  const personasSelectable: optionType[] = usuarios.map((usuario) => {
    return {
      key: usuario.id,
      value: usuario.id,
      label: nombreCompleto(usuario.persona),
      subLabel:
        usuario.asignacionPuesto.length > 0
          ? usuario.asignacionPuesto[0].puesto.nombre
          : 'Sin Puesto',
    }
  })
  return (
    <Grid container>
      <AlertDialog
        isOpen={verAletConfimacion.ver}
        texto={verAletConfimacion.mensaje}
        titulo="Confirmar acción"
      >
        <Grid container item xs={12} justifyContent={'space-between'}>
          {verAletConfimacion.accion === Acciones.CANCEL_FORMULARIO && (
            <>
              <Button variant="outlined" onClick={cerrarAlert}>
                No
              </Button>
              <Button variant="contained" onClick={accionCancelarWrap}>
                Sí, cancelar
              </Button>
            </>
          )}
          {verAletConfimacion.accion === Acciones.GUARDAR && (
            <>
              <Grid item xs={12} sx={{ mb: 2 }}>
                <ProgresoLineal mostrar={loadingModal} />
              </Grid>
              <Button variant="outlined" onClick={accionCancelarWrap}>
                No
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit(validarAsignacionDePuestoInterinato)}
              >
                Sí, guardar
              </Button>
            </>
          )}
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={verModalInterinato}
        title={`${
          typeof puesto?.asignacion !== 'string' &&
          puesto?.asignacion?.idAsignacionOriginal
            ? 'Editar'
            : 'Asignar'
        } interino`}
        handleClose={accionCancelarWrap}
      >
        <form>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Puesto
                </Typography>
                <Typography variant="subtitle2">{puesto?.nombre}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Cargo
                </Typography>
                <Typography variant="subtitle2">
                  {puesto?.escalaSalarial?.cargo || 'Sin cargo asignado'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Haber mensual
                </Typography>
                <Typography variant="subtitle2">
                  Bs. {puesto?.escalaSalarial?.haberMensual || 0}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Funcionario
                </Typography>
                <Typography variant="subtitle2">
                  {puesto
                    ? typeof puesto.asignacion == 'string'
                      ? `${puesto.asignacion}`
                      : nombreCompleto(puesto.asignacion.funcionario)
                    : ''}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color={'text.secondary'}>
                  Nro. ítem
                </Typography>
                <Typography variant="subtitle2">
                  {puesto?.asignacion && typeof puesto?.asignacion != 'string'
                    ? puesto.asignacion.nroItem
                    : '-'}
                </Typography>
              </Grid>
              {typeof puesto?.asignacion !== 'string' && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Rol del titular
                  </Typography>
                  <Typography variant="subtitle2">
                    {!puesto?.asignacion.rol
                      ? 'Sin Rol'
                      : LibreriaCadena.reemplazarGuionBajoPorEspacio(
                          puesto?.asignacion.rol?.rol
                        )}
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12}>
                {/* <Divider /> */}
              </Grid>
              {(typeof puesto?.asignacion === 'string' ||
                !puesto?.asignacion.idAsignacionOriginal) && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Datos de la asignación
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <FormInputDropdownFilter
                      id={'idUsuario'}
                      name="idUsuario"
                      control={control}
                      setValue={setValue}
                      label="Funcionario interino"
                      disabled={loadingModal}
                      options={personasSelectable}
                      renderOption={(props, option, { selected }) => (
                        <li {...props}>
                          <Box>
                            <Typography
                              variant="subtitle2"
                              color={selected ? 'teal' : 'text.default'}
                            >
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
                      rules={{
                        required: 'Este campo es requerido',
                        validate: (value: string) => {
                          if (
                            puesto &&
                            typeof puesto.asignacion !== 'string' &&
                            value === puesto.asignacion.funcionario.idUsuario
                          ) {
                            return 'No se puede registrar interinato al mismo usuario'
                          }
                        },
                      }}
                    />
                  </Grid>
                </>
              )}
              <Grid item xs={12}>
                {typeof puesto?.asignacion === 'string' && (
                  <FormInputDropdown
                    id={'idRol'}
                    name="idRol"
                    control={control}
                    label="Rol"
                    options={roles.map((rol, indexrol) => {
                      return {
                        key: `rol-${rol.id}-${indexrol}`,
                        label: `${rol.rol}`,
                        value: rol.id,
                        data: `${rol.tipoParticipacion}`,
                      }
                    })}
                    textoToolTip="Asignación de roles exclusiva para puestos y cargos con responsabilidades de liderazgo y supervisión"
                    segundoLabel="(opcional)"
                  />
                )}
              </Grid>
              <Grid item xs={12} md={6}>
                <FormInputDate
                  control={control}
                  id="fechaInicio"
                  name="fechaInicio"
                  label="Fecha inicio"
                  minDate={LibreriaFechas.obtenerFechaActual()}
                  rules={{
                    required: 'Este campo es requerido',
                    validate: (value) => {
                      const fechaFin = getValues('fechaFin')
                      if (fechaFin)
                        if (
                          LibreriaFechas.esMayorA(
                            LibreriaFechas.formatearYYYYMMDD(value),
                            LibreriaFechas.formatearYYYYMMDD(fechaFin)
                          )
                        ) {
                          return 'La fecha inicio no puede ser mayo que la fecha fin'
                        }
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormInputDate
                  control={control}
                  id="fechaFin"
                  name="fechaFin"
                  label="Fecha fin"
                  minDate={LibreriaFechas.obtenerFechaActual()}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <CustomDialogActions>
            <Button
              variant={'outlined'}
              disabled={loadingModal}
              onClick={() => {
                setVerAletConfimacion({
                  ver: true,
                  mensaje:
                    '¿Está seguro de cancelar el registro de interinato?',
                  accion: Acciones.CANCEL_FORMULARIO,
                })
                SetVerModalInterinato(false)
              }}
            >
              Cancelar
            </Button>

            <Button
              variant={'contained'}
              disabled={loadingModal}
              onClick={handleSubmit(() => {
                setVerAletConfimacion({
                  ver: true,
                  mensaje: '¿Está seguro de guardar el registro interinato?',
                  accion: Acciones.GUARDAR,
                })
                SetVerModalInterinato(false)
              })}
            >
              Guardar
            </Button>
          </CustomDialogActions>
        </form>
      </CustomDialog>
    </Grid>
  )
}
