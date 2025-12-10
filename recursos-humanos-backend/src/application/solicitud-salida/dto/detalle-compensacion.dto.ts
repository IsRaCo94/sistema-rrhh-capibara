export class DetalleCompensacionDto {
  idSolicitudSalida?: string
  fechaCompensacion?: Date
  horaInicio: string
  horaFin: string
  horasACompensar?: number
  horaInicioMarcado?: string
  horaFinMarcado?: string
  horasCompensadas?: number
  minutosDeAtraso?: number
  marcacionInicio?: string
  marcacionFin?: string
}

export class ActualizarDetalleCompensacionDto {
  horasCompensadas: number
  minutosDeAtraso: number
  marcacionInicio: string
  marcacionFin: string
}
