export interface AccionesGestionesType {
  titulo: string
  xs: boolean
  accionFiltro: (value: string) => void
  accionCorrecta: () => void
  sincronizarWara: () => void
}
