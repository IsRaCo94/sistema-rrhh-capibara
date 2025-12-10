export interface ModalClonarGestionType {
  gestionClonar: ClonarGestionType | null | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}

export interface ClonarGestionTypePeticion {
  periodo: string
  clonarTodo: boolean
  clonarOrganigrama: boolean
  clonarEscalaSalarial: boolean
  clonarPuestos: boolean
}

export interface ClonarGestionType {
  id: string
  periodo: string
  version: number
}
