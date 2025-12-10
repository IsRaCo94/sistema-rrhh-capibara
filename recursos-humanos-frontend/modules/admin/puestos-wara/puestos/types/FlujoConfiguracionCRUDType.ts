import { optionType } from '@/common/components/ui/form'

export interface PermisosType {
  id: string
  sigla: string
  nombre: string
  aplicabilidad: string
  grupo: string
}

export interface CrearEditarConfiguracionFlujoCRUDType {
  unidad: string
  permisos: string[]
  dependientes: string[]
  para: optionType
  via?: optionType
}

export interface TablaConfiguracionesFlujoType {
  id: string
  idUnidadOrg: string
  tipoPermisos: string[]
  idRolPara: string
  idRolVia?: string | null
  estado: string
  // nombreUsuario: string
  // nombres: string
  // primerApellido: string
  // segundoApellido: string
  // estadoAsignacion: string
  rol: string
  puesto: string
  permisos: Permiso[]
  areas: Area[]
}

export interface Area {
  id: number
  nombre: string
  sigla: string
}

export interface Permiso {
  idPermiso: number
  nombre: string
  sigla: string
}
export interface FormCrudConfiguracionesFlujoType {
  id?: string
  idUnidadOrg: string
  unidad: string
  permisos: string[]
  dependientes: string[]
  para: optionType
  via?: optionType
}

export interface UnidadesAreasType {
  id: string
  nombre: string
  sigla: string
  // permisoEspecial: boolean
  idOrganismoPadre: string
  idNivel: string
  padreId: string
}
