export interface HorarioType {
  id: string
  cantidadPeriodos: number
  nombre: string
  periodos: Array<PeriodoType>
}

interface PeriodoType {
  entradaMaxima: string
  entradaMinima: string
  horaEntrada: string
  horaSalida: string
  incluirMinutosTolerancia: boolean
  minutosTolerancia: string
  salidaMaxima: string
  salidaMinima: string
}
