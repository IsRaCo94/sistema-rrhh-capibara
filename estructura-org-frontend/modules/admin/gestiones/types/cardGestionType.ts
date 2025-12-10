export interface CardGestionType {
  xs: boolean
  gestion: string
  versiones: {
    id: string
    version: number
    tipo: string
    estado: string
  }[]
  setMostrarAlertaEstadoGestion: () => void
  setAbrirModalClonar: () => void
}
