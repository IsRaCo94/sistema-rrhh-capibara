export interface FiltroFuncionarioOrganigramaType {
  id: string
  nombreUsuario: string
  persona: {
    id: string
    nombres: string
    primerApellido: string
    segundoApellido: string
    nroDocumento: string
  }
}

export interface FiltroUnidadesOrganizacionalesType {
  id: string
  nombre: string
  sigla: string
}

export interface FiltroEscalaSalarialType {
  id: string
  nivelSalarial: string
  cargo: string
  haberMensual: number
  frecuencia: string
  idGestion: string
}
