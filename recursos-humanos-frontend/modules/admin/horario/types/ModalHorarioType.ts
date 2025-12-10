import { HorariosCRUDType } from './CrearEditarHorarioType'

export interface ModalHorarioType {
  horario?: HorariosCRUDType | undefined
  accionCorrecta: () => void
  accionCancelar: () => void
}
export interface ModalHorarioDetalleType {
  horario?: HorariosCRUDType | undefined
  accionCancelar: () => void
}
