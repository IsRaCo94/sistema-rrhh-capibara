export interface FeriadosCRUDType {
  id: string
  nombre: string
  fecha: string
  dia: string
  diaFeriado: string
  mes: string
  anio: string
  esFeriadoNacional: boolean
  departamento: DepartamentoType
}

export interface CrearEditarFeriadosCRUDType {
  id: string
  nombre: string
  dia: string
  mes: string
  esFeriadoNacional: boolean
  departamento: DepartamentoType
}

export interface DepartamentoType {
  id: string
  nombre: string
}
