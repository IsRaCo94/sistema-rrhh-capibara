import { BLACK_LIST_EMAILS } from '@/config'

export const validarCorreoPersonal = (correo: string) => {
  const stringApartirDeArroba = correo.split('@')
  if (stringApartirDeArroba.length > 2) {
    return 'El correo solo tiene que tener un @'
  }
  if (!stringApartirDeArroba[1]) {
    return 'El correo tiene que tener un @'
  }

  if (process.env.NEXT_PUBLIC_APP_ENV === 'production') {
    const correoValido = BLACK_LIST_EMAILS.includes(stringApartirDeArroba[1])

    if (correoValido) {
      return `El correo ingresado no esta permitido`
    }
  }
}

export const validarCorreoInstitucionale = (correo: string) => {
  const stringApartirDeArroba = correo.split('@')
  if (stringApartirDeArroba.length > 2) {
    return 'El correo solo tiene que tener un @'
  }
  if (!stringApartirDeArroba[1]) {
    return 'El correo tiene que tener un @'
  }
  if (process.env.NEXT_PUBLIC_APP_ENV === 'production') {
    const correoValido = BLACK_LIST_EMAILS.includes(stringApartirDeArroba[1])

    if (correoValido) {
      return 'El correo institucional ingresado no es válido'
    }
  }
}
