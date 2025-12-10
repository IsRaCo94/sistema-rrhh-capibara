export interface AccionesGestionesType {
  titulo: string
  xs: boolean
  permisoCrear: boolean
  accionFiltro: (value: string) => void
  accionCorrecta: () => void
  accionGrilla: () => void
  estadoGrilla: boolean
}
