/// CRUD de FechaCortes

export enum FechaCorteEstado {
  PENDING = 'PENDIENTE',
  IN_PROGRESS = 'EN_CURSO',
  CLOSED = 'CERRADO',
  FINISHED = 'FINALIZADO',
}

export enum AccionType {
  EDIT = 'EDITAR',
  CREATE = 'CREAR',
  READ = 'LEER',
}

export interface FechaCorteCRUDType {
  id?: string
  mes: number
  fechaInicial: string
  fechaFinal: string
  gestion: number
  estado: FechaCorteEstado
}

export interface CrearEditarFechaCorteCRUDType {
  id?: string
  mes: number
  fechaInicial: string
  fechaFinal: string
}
