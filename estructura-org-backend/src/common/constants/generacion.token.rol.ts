import { RolesParaGenerarToken } from '.'

export enum criterioDuracion {
  // criterio de duracion de token solo para servicio de generarion de toke con rol ajeno a
  // sistema de autenticacion de ususarios
  DIAS = 'dias',
  MESES = 'mes',
  ANOS = 'anos',
}

export const rolesValidosParaGeneracionDeToken = RolesParaGenerarToken
