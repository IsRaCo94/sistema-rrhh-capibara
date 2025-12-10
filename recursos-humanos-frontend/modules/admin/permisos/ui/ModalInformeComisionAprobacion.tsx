import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { Box, Button, DialogContent, Grid } from '@mui/material'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import {
  CrearEditarInformeComisionCRUDType,
  InformeComisionCRUDType,
} from '../../permisos/types/comisionCRUDType'
import { DocumentoType } from '../../permisos/types/permisosCRUDTypes'
import { ComisionPrevisualizacion } from './InformeComisionVIsualizacion'

export interface ModalComisionType {
  informe: InformeComisionCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalInformeComisionAprobacion = ({
  informe,
  accionCorrecta,
  accionCancelar,
}: ModalComisionType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, setValue, watch } =
    useForm<CrearEditarInformeComisionCRUDType>()

  const guardarActualizarRespaldosAsistencia = async (
    data: CrearEditarInformeComisionCRUDType
  ) => {
    await guardarActualizarRespaldosAsistenciasPeticion(data)
  }

  const guardarActualizarRespaldosAsistenciasPeticion = async (
    informeViaje: CrearEditarInformeComisionCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/informes-viajes/${informeViaje.id}/responder`,
        tipo: 'patch',
        body: informeViaje,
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

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentosPermisos = async () => {
    const adjuntosInformeViaje: Array<any> = []
    if (informe.documentos) {
      for await (const documento of informe.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        adjuntosInformeViaje.push(adjunto)
      }
    }
    setValue('adjuntos', adjuntosInformeViaje)
  }

  useEffect(() => {
    obtenerDocumentosPermisos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarActualizarRespaldosAsistencia)}>
      <DialogContent>
        <Grid container spacing={1} sx={{ px: 1 }}>
          <ComisionPrevisualizacion
            informe={informe}
            adjuntos={watch('adjuntos')}
          />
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
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={() => {
              alert('funcion aún no implementada')
            }}
          >
            Rechazar
          </Button>
          <Button
            variant={'contained'}
            disabled={loadingModal}
            onClick={() => {
              alert('funcion aún no implementada')
            }}
          >
            Aprobar
          </Button>
        </Box>
      </CustomDialogActions>
    </form>
  )
}
