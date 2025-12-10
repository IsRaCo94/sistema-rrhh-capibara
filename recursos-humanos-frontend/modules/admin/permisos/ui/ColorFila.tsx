import { EstadoPermisos } from '@/config'
import { PaletteMode } from '@mui/material'

export const ObtenerColorFila = (estado: string, mode: PaletteMode) => {
  if ([EstadoPermisos.APROBADO].includes(estado))
    return mode === 'dark' ? '#033346' : '#eff6f9'
  if ([EstadoPermisos.CUMPLE].includes(estado))
    return mode === 'dark' ? '#04250c' : '#ebf2eb'
  if (
    [
      EstadoPermisos.RECHAZADO,
      EstadoPermisos.ANULADO,
      EstadoPermisos.NO_CUMPLE,
    ].includes(estado)
  )
    return mode === 'dark' ? '#350505' : '#f6e5e2'
  if (estado === EstadoPermisos.OBSERVADO)
    return mode === 'dark' ? '#463102' : '#fbf3e3'
  return undefined
}
