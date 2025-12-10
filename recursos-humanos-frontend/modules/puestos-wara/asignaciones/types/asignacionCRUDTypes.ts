import { optionType } from '@/common/components/ui/form'
import { UnidadOrganizacional } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'

export interface CrearEditarAsignacionCRUDType {
  id?: string
  idPuesto: string
  idUsuario?: optionType | null
  nroItem: number
}

export interface RolType {
  id: string
  rol: string
}
export interface AsignacionCRUDType {
  id: string
  nroItem: number
  tipoAsignacion: string
  asignacion: string
  estado: string
  fechaInicio?: string
  fechaFin?: string
  rol: RolType | null
  idAsignacionOriginal?: string | null
  funcionario: {
    idUsuario: string
    nombres: string
    primerApellido: string
    segundoApellido: string
    nroDocumento: string
    telefono: string
    correo: string
    foto: any
  }
  unidadOrganizacionalComision: null | UnidadOrganizacional
}

export interface AsignacionInterino {
  idAsignacionPuesto?: string
  idUsuario: string
  idPuesto: string
  fechaInicio?: string
  fechaFin?: string
  idRol?: string
  idAsignacionOriginal?: string | null
}
