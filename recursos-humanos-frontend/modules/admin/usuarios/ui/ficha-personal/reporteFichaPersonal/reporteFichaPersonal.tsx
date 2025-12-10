import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { useAuth } from '../../../../../../context/auth'
import { useAlerts, useSession } from '../../../../../../common/hooks'
import { Constantes } from '../../../../../../config'
import { imprimir } from '../../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../../common/utils'
import { ArchivoType } from '../../../../../../common/components/ui/form'
import PdfPreview from '../../../../../../common/components/ui/preview/PdfPreview'
import { FullScreenLoading } from '../../../../../../common/components/ui/FullScreenLoading'

interface ReporteFichaPersonalProps {
  idFichaPersonal?: string
}
export const ReporteFichaPersonal = ({
  idFichaPersonal,
}: ReporteFichaPersonalProps) => {
  const { estaAutenticado } = useAuth()
  const { sesionPeticion } = useSession()
  const [reporte, setReporte] = useState<string | null>(null)
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState<boolean>(true)
  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `data:application/pdf;base64,${reporte}`,
  }
  const obtenerDatosLaboralesUser = async () => {
    if (idFichaPersonal) {
      try {
        setLoading(true)
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/reporte/ficha-personal/${idFichaPersonal}`,
        })
        setReporte(respuesta)
      } catch (e) {
        imprimir(`Error al obtener usuarios`, e)
        Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      } finally {
        setLoading(false)
      }
    }
  }
  useEffect(() => {
    if (estaAutenticado) {
      obtenerDatosLaboralesUser()
        .then(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idFichaPersonal])
  return (
    <Grid
      container
      item
      xs={12}
      direction="row"
      justifyContent="center"
      alignItems="center"
    >
      {loading ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
        >
          <FullScreenLoading />
        </Grid>
      ) : (
        <>{reporte && <PdfPreview archivo={archivo} />}</>
      )}
    </Grid>
  )
}
