export class contravencionRegistrada {
  idSancion: string
  idForaneaDetalle: string
  idDetalle: string
  idFaltaSancion: string
}

export class ContravencionesDto {
  contravencionesPorRegistrar: number[] = []
  contravencionesPorAnular: number[] = []
  contravencionesRegistradas: contravencionRegistrada[] = []
  contravencionesCometidas: any[] = [] //proviene de campos select de distintas tablas asitencias, permisos y compensaciones
  idSancion: string
}
