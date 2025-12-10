import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'

import { Constantes } from '@/config'
import { InterpreteMensajes, nombreCompleto } from '@/common/utils'
import {
  FormInputDropdownFilter,
  optionType,
} from '@/common/components/ui/form'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { useAlerts, useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import {
  CrearAsignacionPuestoEventualCRUDType,
  PuestoEventualCRUDTYpe,
} from '../types'

export interface ModalAsignacionDePuestoType {
  puesto?: PuestoEventualCRUDTYpe | undefined | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalAsignacionEventual = ({
  puesto,
  accionCorrecta,
  accionCancelar,
}: ModalAsignacionDePuestoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const { handleSubmit, control, setValue } =
    useForm<CrearAsignacionPuestoEventualCRUDType>({
      defaultValues: {
        idUsuario: {
          key: '',
          value: '',
          label: '',
        },
        idPuestoEventual: puesto?.id,
      },
    })

  const guardarAsignacionDePuestoEventual = async (
    datos: CrearAsignacionPuestoEventualCRUDType
  ) => {
    try {
      setLoadingModal(true)
      imprimir('msg', datos)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignaciones-puestos-eventuales`,
        tipo: 'post',
        body: {
          ...datos,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear el puesto`, e)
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
      <form onSubmit={handleSubmit(guardarAsignacionDePuestoEventual)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={12}>
              <Grid container marginBottom={2}>
                <Grid item xs={12} md={12}>
                  <Typography variant="subtitle2" color={'text.secondary'}>
                    Puesto:
                  </Typography>
                </Grid>
                <Grid item xs={12} md={12}>
                  <Typography variant="subtitle2">{puesto?.nombre}</Typography>
                </Grid>
              </Grid>
              <Grid container>
                <Grid item xs={12} md={6}>
                  <Grid container marginBottom={{ xs: 2 }}>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Tipo funcionario:
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">
                        {puesto?.tipoPuesto}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Grid container>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color={'text.secondary'}>
                        Haber mensual:
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2">
                        Bs. {puesto?.escalaSalarial.haberMensual}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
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
