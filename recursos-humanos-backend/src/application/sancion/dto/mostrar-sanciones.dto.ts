export class MostrarSancionesDto {
  idSancion: string
  idFaltaSancion: string
  origenRegistro: string
  nombre: string
  observacion: string
  estado: string
  tiempoIncumplido?: number
  codigoRip: string
  codigoFalta: string
  codigoSancion: string
  sancionCantidad: number
  memorandum: boolean
  resumen: string
  descripcion: string
  nombreFechaCorte: string
  fechaInicialCorte: string
  fechaFinalCorte: string
  fechaCreacion: string
  fechaModificacion: string | null | undefined
  detalleSancion: boolean
}
