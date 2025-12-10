import { TurnoPeriodoEnum } from 'src/common/constants'

export interface horasDinamicas {
  fecha: string
  horaInicio: string
  horaFin: string
  turnoPeriodo?: TurnoPeriodoEnum
}
