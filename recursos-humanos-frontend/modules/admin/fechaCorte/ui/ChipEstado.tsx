import { FechaCorteEstado } from '../types/fechaCortesCRUDTypes'
import CustomMensajeEstado from '../../../../common/components/ui/CustomMensajeEstado'

export function ChipEstado({
  label,
  estado,
}: {
  label: string
  estado: string
}) {
  return (
    <CustomMensajeEstado
      titulo={label}
      descripcion={label}
      color={
        estado == FechaCorteEstado.IN_PROGRESS
          ? 'success'
          : estado == FechaCorteEstado.PENDING
          ? 'secondary'
          : estado == FechaCorteEstado.FINISHED
          ? 'warning'
          : 'info'
      }
    />
  )
}
