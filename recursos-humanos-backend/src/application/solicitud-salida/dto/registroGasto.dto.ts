export interface RegistroGasto {
  idSolicitudSalida: string
  diasGasto: number
  horasGasto: number
  minutosGasto: number
  diaLaboral: string
  idSaldo: string
}

export class CalculoSistema {
  fechaCalculo: string
  diasGestion: number
  diasGasto: number
  diasCas: number
  totalDias: number
  observacion: string
  idSaldo?: string
  automatico: boolean
}
