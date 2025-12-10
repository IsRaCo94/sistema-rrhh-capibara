import { PuestoCRUDType } from '@/modules/admin/puestos-wara/puestos/types/puestosCRUDTypes'
import { PersonaCRUDType } from '../../admin/usuarios/types/usuariosCRUDTypes'

export interface CrearEditarBiometricoCRUDType {
  id: string
  nombre: string
  tipo: string
  modelo: string
  usuario: string
  contrasenia: string
  ubicacion: string
  tipoDispositivoDescripcion: string
  estado: string
  cantidadUsuarios: number
  online?: string
  url: string
  puerto: number
}

export interface UsuarioBiometricoCRUDType {
  id: string
  persona: PersonaCRUDType
  asignacionPuesto: AsignacionPuestoType[]
}

export interface AsignacionPuestoType {
  id: string
  puesto: PuestoCRUDType
}

export interface ActualizarCredenciales {
  id: string
  contrasenaNueva: string
  contrasenaNuevaRepetida: string
}

export interface TiposBiometricosType {
  id?: string
  codigo: string
  nombre: string
}

export interface RegistrarHuellaABiometricoType {
  idUsuarioBiometrico: string
  idBiometrico: string
}

export interface BiometricoRegistradoCRUDType {
  id: string
  nombre: string
  url: string
  modelo: string
  ubicacion: string
  tipoDispositivo: string
  estado: string
  esRegistrado: boolean
  tipo: string
  online: string
  puerto: string
}

export interface BiometricosUsuarioType {
  estado: string
  id: string
  nombre: string
  modelo: string
  url: string
  ubicacion: string
  usuarios: [
    {
      estado: string
      id: string
      idUsuario: string
    }
  ]
  online: string
  puerto: number
  estaRegistradaHuella: boolean
  estaSincronizadoUsuario: boolean
}
