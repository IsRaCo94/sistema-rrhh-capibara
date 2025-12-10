import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  DialogContent,
  Grid,
  Paper,
  Typography,
} from '@mui/material'

import { Constantes, TiposAsignacionPuesto } from '@/config'
import { InterpreteMensajes, nombreCompleto } from '@/common/utils'
import {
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
        nroItem: undefined,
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
      }
      imprimir('msg', datos)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignaciones-puestos`,
        tipo: 'post',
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

  useEffect(() => {
    listarUsuarios().finally()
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
              <Paper sx={{ p: 2, borderRadius: '15px' }} variant="outlined">
                <Grid container>
                  <Grid item xs={12} md={12}>
                    <Typography variant="caption">PUESTO:</Typography>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Typography variant="body1">{puesto?.nombre}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Grid container>
                      <Grid item xs={12}>
                        <Typography variant="caption">CARGO:</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body1">
                          {puesto?.escalaSalarial.cargo}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Grid container>
                      <Grid item xs={12}>
                        <Typography variant="caption">
                          HABER MENSUAL:
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body1">
                          {puesto?.escalaSalarial.haberMensual}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputDropdownFilter
                id={'idUsuario'}
                name="idUsuario"
                control={control}
                setValue={setValue}
                label="Personal"
                disabled={loadingModal}
                options={personasSelectable}
                renderOption={(props, option, { selected }) => (
                  <li {...props}>
                    <Box>
                      <Typography
                        fontWeight={
                          selected ? 'fontWeightMedium' : 'fontWeightRegular'
                        }
                      >
                        {option.label}
                      </Typography>
                      <Typography fontSize={13} color={'text.secondary'}>
                        {option.subLabel}
                      </Typography>
                    </Box>
                  </li>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nroItem'}
                control={control}
                name="nroItem"
                label="Nro Item"
                rules={{
                  required: 'Este campo es requerido',
                  maxLength: {
                    value: 70,
                    message: 'Máximo de 70 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'Mínimo de 3 caracteres',
                  },
                }}
              />
            </Grid>
            <ProgresoLineal mostrar={loadingModal} />
          </Grid>
        </DialogContent>
        <CustomDialogActions>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>

          <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
            Guardar
          </Button>
        </CustomDialogActions>
      </form>
    </>
  )
}
