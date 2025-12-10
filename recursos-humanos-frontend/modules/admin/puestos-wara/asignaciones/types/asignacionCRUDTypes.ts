import { optionType } from '@/common/components/ui/form'

export interface CrearEditarAsignacionCRUDType {
  id?: string
  idPuesto: string
  idUsuario?: optionType | null
  nroItem: number
  idRol: string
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
  fechaInicio?: string | null
  fechaFin?: string | null
  rol: RolType | null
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
}
