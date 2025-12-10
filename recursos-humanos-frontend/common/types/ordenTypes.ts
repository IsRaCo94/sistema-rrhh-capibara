export enum OrdenEnum {
  ASC = 'asc',
  DESC = 'desc',
}

export interface CriterioOrdenType {
  campo: string
  nombre: string
  orden?: OrdenEnum
  ordenar?: boolean
  hide?: boolean
  alineacion?: 'inherit' | 'left' | 'center' | 'right' | 'justify'
  color?: boolean
  noMostrar?: boolean
}
