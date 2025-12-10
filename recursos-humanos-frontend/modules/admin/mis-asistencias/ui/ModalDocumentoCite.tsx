import { useAlerts, useFetch } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import { DialogContent, Typography } from '@mui/material'

interface TypeDocumento {
  cite: string
  asistencia?: string
}

const ModalDocumentoCite = ({ cite, asistencia }: TypeDocumento) => {
  const { Alerta } = useAlerts()
  const {
    data: datosPDF,
    isLoading,
    error,
  } = useFetch<any>({
    url: `/reporte/respaldo-solicitud-salida`,
    params: { cite, asistencia },
    shouldFetch: !!cite,
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateOnMount: true,
    },
  })
  if (error) {
    Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
  }
  return (
    <DialogContent>
      {isLoading ? (
        <Typography variant="subtitle2">Cargando...</Typography>
      ) : (
        datosPDF && (
          <iframe
            title="Respaldo de solicitud de salida"
            src={datosPDF}
            width="100%"
            height="500px"
          />
        )
      )}
    </DialogContent>
  )
}
export default ModalDocumentoCite
