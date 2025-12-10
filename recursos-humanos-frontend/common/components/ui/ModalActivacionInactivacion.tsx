import { Button, Grid } from '@mui/material'
import { delay, InterpreteMensajes } from '../../../common/utils'
import { Constantes } from '../../../config'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { AlertDialog } from './AlertDialog'

export interface ModalUsuarioType {
  isOpen: boolean
  address: string
  estado: string | undefined
  id: string | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}
export interface JustificacionModificacionType {
  justificacion: string
}

export const VistaModalActivacionInactivacion = ({
  isOpen,
  address,
  estado,
  id,
  accionCorrecta,
  accionCancelar,
}: ModalUsuarioType) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const cambiarEstadoUsuarioPeticion = async () => {
    try {
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/${address}/${id}/${
          estado == 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta accion en horario: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al inactivar o activar horario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  return (
    <AlertDialog
      isOpen={isOpen}
      titulo={'Confirmar acción'}
      texto={`¿Está seguro de ${
        estado == 'ACTIVO' ? 'inactivar' : 'activar'
      } este horario?`}
    >
      <Grid container justifyContent={'space-between'}>
        <Button variant={'outlined'} onClick={accionCancelar}>
          No
        </Button>
        <Button variant={'contained'} onClick={cambiarEstadoUsuarioPeticion}>
          {estado == 'ACTIVO' ? 'Si, inactivar' : 'Si, activar'}
        </Button>
      </Grid>
    </AlertDialog>
  )
}
