import { PreconditionFailedException } from '@nestjs/common'

export const validarParametrosArray = (arrayParametros?: string[]) => {
  if (
    !arrayParametros ||
    (arrayParametros.length === 1 && arrayParametros.includes('-1'))
  ) {
    return undefined
  }
  //validacion si existe la opcions todos y valores especificos
  if (arrayParametros.length > 1 && arrayParametros.includes('-1')) {
    throw new PreconditionFailedException(
      'No se puede enviar la opcion todos y valores especificos'
    )
  }

  return arrayParametros
}
