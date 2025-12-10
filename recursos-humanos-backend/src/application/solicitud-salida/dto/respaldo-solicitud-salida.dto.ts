import { TurnoPeriodoEnum } from 'src/common/constants'

export enum TipoNombreColumnaDetalle {
  horaDias = 'Hora/Días',
  observacion = 'Observación',
}

export enum TurnosVacaciones {
  TM = 'Turno Mañana',
  TT = 'Turno Tarde',
  TC = 'Día Completo',
}

export interface DetallePermiso {
  fechaSolicitudSalida: string
  horaInicio: string
  horaFin: string
  tiempoSolicitado: string
}

export interface DetalleSolicitudVacaciones {
  id: string
  fechaSolicitudSalida: string | Date
  horaInicio: string
  horaFin: string
  turnoPeriodo?: TurnoPeriodoEnum
}

export interface RespaldoSolicitudSalidadType {
  titulo: string
  tipoPermiso: string
  justificacion: string
  cite: string
  nroDocumento: string
  usuario: string
  fechaSolicitud: string
  fechaAprobacion: string
  nombreApellidoUsuario: string
  item: string | number
  unidadOrganizacional: string
  observaciones: string
  solicitante: {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  }
  inmediatoSuperior: {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  }
  superiorJerarquico: {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  }
  detalle: {
    fechaSolicitudSalida: string
    horaInicio: string
    horaFin: string
    tiempoSolicitado: string
  }[]
  columnaDetalleTotal: TipoNombreColumnaDetalle
  tiempoTotalSolicitudSalida: string
  horaMarcadoOmision: string
  esOmision: boolean
  revisor: {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  }
  aprobador: {
    nombreCompleto: string | undefined
    fechaAprobacion: string
    nombrePuesto: string
  }
  esRespaldo: boolean
  marcaAgua: string
  estado: string
  logo: string
  nombreEntidad: string

  esVacacion: boolean
}
