export type EstadosDeAprobacion =
  | 'NUEVO'
  | 'ELABORACION'
  | 'REVISION'
  | 'RECHAZADO'
  | 'APROBADO'
  | 'ACTIVO'

export class EstadoGestion {
  estado: EstadosDeAprobacion
  action: string
  siguientesEstados: EstadoGestion[]
  constructor(
    estado: EstadosDeAprobacion,
    siguientesEstados: EstadoGestion[],
    action: string = 'NO ES ACTIVABLE'
  ) {
    this.estado = estado
    this.siguientesEstados = siguientesEstados
    this.action = action
  }
  setSiguienteEstado(estado: EstadoGestion) {
    this.siguientesEstados.push(estado)
  }
}
