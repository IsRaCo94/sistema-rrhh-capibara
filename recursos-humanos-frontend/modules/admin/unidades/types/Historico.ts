import { TiposAdicionalesAsignacionPuesto } from '@/config'
import { RolTypeAsignacion } from '../../permisos/types/permisosCRUDTypes'
import { UsuarioCRUDType } from '../../permisos/types/usuarioCRUDType'

export interface AsignacionPuestoHistorico {
  id: string
  estado: string
  idPuesto: string
  tipoAsignacion: string
  usuario: UsuarioCRUDType
  usuarioRol: usuarioRolAsignacion
  fechaInicio: Date
  fechaFin: Date
  asignacion: TiposAdicionalesAsignacionPuesto
}

interface usuarioRolAsignacion {
  id: string
  estado: string
  idRol: string
  idUsuario: string
  rol: RolTypeAsignacion
  usuario: UsuarioCRUDType
}
