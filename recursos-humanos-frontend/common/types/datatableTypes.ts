// DataTable

export interface ColumnaType {
  campo: string
  nombre: string
  alineacion?: 'inherit' | 'left' | 'center' | 'right' | 'justify'
  ordenar?: boolean
}

export interface ColumnaTypeFichaAsistencia extends ColumnaType {
  esColoreable: boolean
}
