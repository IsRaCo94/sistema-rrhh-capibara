export interface AnulacionSolicitudType {
  soilcitudSalida: SolicitudSalidaType
  justificacion: string
  adjunto: File
}

export interface SolicitudSalidaType {
  cite: string
  tipo: string
  justificacion: string
  fechaInicio: string
  fechaFin: string
  horaInicio: string
  horaFin: string
}
