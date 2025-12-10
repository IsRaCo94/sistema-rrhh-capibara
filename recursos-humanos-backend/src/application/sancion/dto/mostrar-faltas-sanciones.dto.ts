export class MostrarFaltasSancionesDto {
  id: string
  codigoRip: string
  codigoFalta: string
  codigoSancion: string
  registroAutomatico: boolean
  concepto: string
  resumen?: string
  descripcion: string
  procesoAdministrativoInterno: boolean
  aplicaReincidencia: boolean
  cantidadReincidencia: string
  reincidenciaContinua: boolean
  aplicaTiempo: boolean
  tiempoDesde: string
  tiempoHasta: string
  unidadTiempo: string
  sancionCantidad: string
  unidadSancion: string
  incidenciaMes: boolean
  incidenciaGestion: boolean
  porCadaDiaInasistencia: boolean
  sancionPorSeparado: boolean
  memorandum: boolean
  estado: string
  tiposFuncionarios: Array<string>
}
