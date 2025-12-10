import { PersonaCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import { RolGetType } from './roleCRUDTypes'

export interface UsuarioCRUDType {
  id: string
  correoElectronico: string
  persona: PersonaCRUDType
  usuarioRol: RolGetType
  asignacionPuesto: AsignacionPuesto[]
  asignacionPuestoEventual: AsignacionPuestoEventual[]
  estado: string
}

interface AsignacionPuesto {
  id: string
  tipoAsignacion: string
  nroItem: number
  puesto: {
    id: string
    nombre: string
    unidadOrganizacional: {
      id: string
      nombre: string
    }
  }
}

interface AsignacionPuestoEventual {
  id: string
  puestoEventual: {
    id: string
    nombre: string
    tipoPuesto: string
    unidadOrganizacional: {
      id: string
      nombre: string
    }
  }
}
