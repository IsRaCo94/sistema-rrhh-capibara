import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  delay,
  InterpreteMensajes,
  nombreCompleto,
} from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { Box, Button, DialogContent, Grid } from '@mui/material'
import {
  FormInputDate,
  FormInputText,
  optionType,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { UsuarioCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocomplete } from '../../../../common/components/ui/form/FormInputAutocomplete'
import { CrearEditarComisionCRUDType } from '../../permisos/types/comisionCRUDType'

export interface ModalComisionType {
  comision?: CrearEditarComisionCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalComision = ({
  comision,
  accionCorrecta,
  accionCancelar,
}: ModalComisionType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [funcionarios, setFuncionarios] = useState<UsuarioCRUDType[]>([])
  const [errorDataUsuarios, setErrorDataUsuarios] = useState<any>()

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, control } = useForm<CrearEditarComisionCRUDType>({
    defaultValues: {
      id: comision?.id,
      objetivo: comision?.objetivo,
      lugar: comision?.lugar,
      fechaInicio: comision?.fechaInicio,
      fechaFin: comision?.fechaFin,
      idUsuario: comision?.usuario.persona
        ? {
            label: nombreCompleto(comision?.usuario.persona),
            key: comision?.usuario.id,
            value: comision?.usuario.id,
          }
        : undefined,
    },
  })

  const obtenerUsuariosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar-nombres`,
      })
      setFuncionarios(respuesta.datos?.filas)
      setErrorDataUsuarios(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, errorDataUsuarios, e)
      setErrorDataUsuarios(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const guardarActualizarRespaldosAsistencia = async (
    data: CrearEditarComisionCRUDType
  ) => {
    const idFuncionario = data.idUsuario as unknown as optionType
    const datosComisionOficial: CrearEditarComisionCRUDType = {
      ...data,
      idUsuario: idFuncionario.value,
    }
    await guardarActualizarRespaldosAsistenciasPeticion(datosComisionOficial)
  }

  const guardarActualizarRespaldosAsistenciasPeticion = async (
    comisionOficial: CrearEditarComisionCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/comisiones-oficiales${
          comisionOficial.id ? `/${comisionOficial.id}` : ''
        }`,
        tipo: !!comisionOficial.id ? 'patch' : 'post',
        body: comisionOficial,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar parámetro`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  useEffect(() => {
    obtenerUsuariosPeticion()
    imprimir('comision', comision)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarActualizarRespaldosAsistencia)}>
      <DialogContent>
        <Grid container spacing={1}>
          <Grid item container spacing={1}>
            <Grid item xs={12}>
              <FormInputAutocomplete
                label="Funcionario Comisionado"
                name="idUsuario"
                id="idUsuario"
                control={control}
                loading={loadingModal}
                options={funcionarios.map((usuario: UsuarioCRUDType) => ({
                  label: `${usuario.persona.nombres} ${usuario.persona.primerApellido} ${usuario.persona.segundoApellido}`,
                  key: usuario.id,
                  value: usuario.id,
                }))}
                getOptionLabel={(option: optionType) => option.label}
                renderOption={(option: optionType) => <>{option.label}</>}
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormInputText
                id={'objetivo'}
                multiline
                rows={2}
                control={control}
                name="objetivo"
                label="Objetivo o Justificación"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormInputText
                id={'lugar'}
                control={control}
                name="lugar"
                label="Lugar"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid item container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormInputDate
                id={'fechaInicio'}
                control={control}
                name="fechaInicio"
                label="Fecha Partida"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInputDate
                id={'fechaFin'}
                control={control}
                name="fechaFin"
                label="Fecha Llegada"
                disabled={loadingModal}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'5px'} />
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
  )
}
