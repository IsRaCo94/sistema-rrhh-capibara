import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import {
  FormInputDate,
  FormInputDropdownFilter,
  optionType,
} from '@/common/components/ui/form'
import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes, nombreCompleto } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes } from '@/config'
import {
  Box,
  Button,
  DialogContent,
  Divider,
  Grid,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { UnidadOrganizacional } from '../../usuarios/types/usuariosCRUDTypes'
import { AlertDialog, CustomDialog } from '@/common/components/ui'
import { AsignacionComision } from '../types/unidadOrganizacionalCRUDType'

enum Acciones {
  GUARDAR = 'GUARDAR',
  CANCEL_FORMULARIO = 'CANCEL FORMULARIO',
}
interface ModalAsignacionComisionProps {
  idGestion?: string
  verModal: boolean
  puesto?: puestoType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalAsignacionComision = ({
  idGestion,
  verModal,
  puesto,
  accionCancelar,
  accionCorrecta,
}: ModalAsignacionComisionProps) => {
  const [verModalComision, SetVerModalComision] = useState<boolean>(verModal)
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, setValue, getValues } =
    useForm<AsignacionComision>({
      defaultValues: {
        idUnidadOrganizacional: undefined,
        idAsignacionPuesto:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion.id
            : undefined,
        fechaInicio:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion?.fechaInicio
            : undefined,
        fechaFin:
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion?.fechaFin
            : undefined,
      },
    })
  const [unidadesOrganizacionales, setUnidadesOrganizacionales] = useState<
    UnidadOrganizacional[]
  >([])

  const listarUnidadesOrganizacionales = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/unidades-organizacionales/listar-por-gestion/${idGestion}`,
        tipo: 'get',
      })
      setUnidadesOrganizacionales(respuesta.datos[0])
    } catch (e) {
      imprimir(`Error al listar usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const validarAsignacionDeComision = async (data: AsignacionComision) => {
    data.fechaInicio = String(data.fechaInicio)
    data.fechaFin = String(data.fechaFin)
    await crearEditarComisionPeticion(data)
  }

  const crearEditarComisionPeticion = async (
    dataComision: AsignacionComision
  ) => {
    let idAsignacion = null
    let url = `${Constantes.baseUrl}/asignaciones-puestos/comision`
    if (
      typeof puesto?.asignacion !== 'string' &&
      puesto?.asignacion.idAsignacionOriginal
    ) {
      idAsignacion = puesto.asignacion.id
      url = `${Constantes.baseUrl}/asignaciones-puestos/editar-fechas/${idAsignacion}`
    }
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        url: url,
        tipo: idAsignacion ? 'PATCH' : 'POST',
        body: dataComision,
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      accionCorrecta()
      accionCancelarWrap()
    } catch (error) {
      imprimir(`Error al crear comision`, error)
      setVerAletConfimacion({
        ver: false,
        mensaje: '',
        accion: null,
      })
      SetVerModalComision(true)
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
    SetVerModalComision(false)
    accionCancelar()
  }

  const cerrarAlert = () => {
    setVerAletConfimacion({ ver: false, mensaje: '', accion: null })
    SetVerModalComision(true)
  }
  useEffect(() => {
    if (idGestion) {
      listarUnidadesOrganizacionales().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const UnidadSelectable: optionType[] = unidadesOrganizacionales.map(
    (unidadOrganizacional) => {
      return {
        key: unidadOrganizacional.id,
        value: unidadOrganizacional.id,
        label: unidadOrganizacional.nombre,
        subLabel: unidadOrganizacional.sigla,
      }
    }
  )
  return (
    <Grid container>
      <AlertDialog
        isOpen={verAletConfimacion.ver}
        texto={verAletConfimacion.mensaje}
        titulo="Confirmación"
      >
        <Grid container item xs={12} justifyContent={'space-between'}>
          {verAletConfimacion.accion === Acciones.CANCEL_FORMULARIO && (
            <>
              <Button
                variant="text"
                sx={{ boxShadow: 2 }}
                onClick={cerrarAlert}
              >
                No
              </Button>
              <Button
                variant="contained"
                sx={{ boxShadow: 2 }}
                onClick={accionCancelarWrap}
              >
                Sí, cancelar
              </Button>
            </>
          )}
          {verAletConfimacion.accion === Acciones.GUARDAR && (
            <>
              <Grid item xs={12} sx={{ mb: 2 }}>
                <ProgresoLineal mostrar={loadingModal} />
              </Grid>
              <Button
                variant="text"
                sx={{ boxShadow: 2 }}
                onClick={accionCancelarWrap}
              >
                No
              </Button>
              <Button
                variant="contained"
                sx={{ boxShadow: 2 }}
                onClick={handleSubmit(validarAsignacionDeComision)}
              >
                Sí, guardar
              </Button>
            </>
          )}
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={verModalComision}
        title={`${
          typeof puesto?.asignacion !== 'string' &&
          puesto?.asignacion?.idAsignacionOriginal
            ? 'Editar'
            : 'Asignar'
        } comisión`}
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
                  Personal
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
                  Nro. de ítem
                </Typography>
                <Typography variant="subtitle2">
                  {puesto?.asignacion && typeof puesto?.asignacion != 'string'
                    ? puesto.asignacion.nroItem
                    : '-'}
                </Typography>
              </Grid>
              {typeof puesto?.asignacion !== 'string' &&
                puesto?.asignacion.idAsignacionOriginal && (
                  <>
                    <Grid item xs={12}>
                      <Divider />
                      <Typography
                        variant="subtitle2"
                        fontWeight={600}
                        sx={{ mt: 1 }}
                      >
                        UNIDAD/ÁREA EN COMISIÓN
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      {puesto?.asignacion.unidadOrganizacionalComision?.nombre}
                    </Grid>
                  </>
                )}
              {typeof puesto?.asignacion !== 'string' &&
                !puesto?.asignacion.idAsignacionOriginal && (
                  <>
                    <Grid item xs={12}>
                      <FormInputDropdownFilter
                        id={'idUnidadOrganizacional'}
                        name="idUnidadOrganizacional"
                        control={control}
                        setValue={setValue}
                        label="Unidad / Área dependencia"
                        disabled={loadingModal}
                        options={UnidadSelectable}
                        renderOption={(props, option, { selected }) => (
                          <li {...props}>
                            <Box>
                              <Typography
                                variant="subtitle2"
                                fontWeight={
                                  selected
                                    ? 'fontWeightRegular'
                                    : 'fontWeightMedium'
                                }
                              >
                                {option.subLabel} - {option.label}
                              </Typography>
                            </Box>
                          </li>
                        )}
                        rules={{ required: 'Este campo es requerido.' }}
                      />
                    </Grid>
                  </>
                )}
              <Grid item xs={12} md={6}>
                <FormInputDate
                  control={control}
                  id="fechaInicio"
                  name="fechaInicio"
                  label="Fecha inicio"
                  minDate={LibreriaFechas.obtenerFechaActual()}
                  rules={{
                    required: 'Este campo es requerido.',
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
                    required: 'Este campo es requerido.',
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <CustomDialogActions>
            <Button
              variant="text"
              sx={{ boxShadow: 2 }}
              disabled={loadingModal}
              onClick={() => {
                setVerAletConfimacion({
                  ver: true,
                  mensaje: '¿Está seguro de cancelar el registro de comisión?',
                  accion: Acciones.CANCEL_FORMULARIO,
                })
                SetVerModalComision(false)
              }}
            >
              Cancelar
            </Button>

            <Button
              variant="contained"
              sx={{ boxShadow: 2 }}
              disabled={loadingModal}
              onClick={handleSubmit(() => {
                setVerAletConfimacion({
                  ver: true,
                  mensaje: '¿Está seguro de guardar el registro de comisión?',
                  accion: Acciones.GUARDAR,
                })
                SetVerModalComision(false)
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
