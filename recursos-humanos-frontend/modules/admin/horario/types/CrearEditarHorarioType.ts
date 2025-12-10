export interface HorariosCRUDType {
  id: string
  nombre: string
  esPrincipal: boolean
  descripcion: string
  respaldo: string
  cantidadPeriodos: number
  estado: string
  modalidad: string
  fechaInicio: string
  fechaFin: string | null
  periodos: HoraCRUDType[]
  esRefrigerio: boolean
  horasTrabajo: number
}

export interface CrearHorariosCRUDType {
  id: string
  nombre: string
  esPrincipal: boolean
  descripcion: string
  respaldo: string
  cantidadPeriodos: number
  estado: string
  modalidad: string
  fechaInicio: string
  fechaFin: string | null
  periodos: HoraCRUDType[]
  esRefrigerio: boolean
  horasTrabajo: number
  horaCorte?: string
}

export interface HoraCRUDType {
  id: number
  horaEntrada: string
  entradaMaxima: string
  entradaMinima: string
  horaSalida: string
  salidaMaxima: string
  salidaMinima: string
  minutosTolerancia: string
  incluirMinutosTolerancia: boolean
}
export interface NewHoraCRUDType {
  horaEntrada: string
  entradaMaxima: string
  entradaMinima: string
  horaSalida: string
  salidaMaxima: string
  salidaMinima: string
  minutosTolerancia: string
  incluirMinutosTolerancia: boolean
}

export interface TypeConfig {
  definicion: string
  config1: string
  config2: string
  config3: string
  config4: string
  config5: string
  descripcion: string
  configuracionDefault: string
}
