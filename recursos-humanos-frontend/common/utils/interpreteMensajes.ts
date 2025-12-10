const isHTML = RegExp.prototype.test.bind(/^(<([^>]+)>)$/i)
export interface msgError {
  mensaje: string
  variant: 'default' | 'error' | 'success' | 'warning' | 'info' | undefined
}
export const serializeError = (err: unknown) =>
  JSON.parse(JSON.stringify(err, Object.getOwnPropertyNames(err)))

export const InterpreteMensajes = (mensaje: any): string => {
  try {
    if (
      mensaje?.datos?.errores &&
      mensaje.datos.errores[0] &&
      typeof mensaje.datos.errores[0] === 'string'
    )
      return mensaje.datos.errores[0]
    if (mensaje?.datos?.errores && mensaje.datos.errores[0])
      return mensaje.datos.errores[0].message
    const errorMessage = serializeError(mensaje)
    return (
      errorMessage.mensaje ??
      errorMessage.message ??
      errorMessage.error ??
      'Error desconocido. 🚨'
    )
  } catch (e) {
    return isHTML(mensaje) ? 'Error desconocido. 🚨' : `${mensaje}`
  }
}

export const InterpreteMensajesConColor = (
  mensaje: any
): {
  mensaje: string
  variant: 'default' | 'error' | 'success' | 'warning' | 'info' | undefined
} => {
  try {
    const response: msgError = {
      mensaje: mensaje,
      variant: 'error',
    }
    if (mensaje?.codigo === 429) {
      response.variant = 'info'
    }
    if (
      mensaje?.datos?.errores &&
      mensaje.datos.errores[0] &&
      typeof mensaje.datos.errores[0] === 'string'
    ) {
      response.mensaje = mensaje.datos.errores[0]
      return response
    }
    if (mensaje?.datos?.errores && mensaje.datos.errores[0]) {
      response.mensaje = mensaje.datos.errores[0].message
      return response
    }
    const errorMessage = serializeError(mensaje)
    response.mensaje =
      errorMessage.mensaje ??
      errorMessage.message ??
      errorMessage.error ??
      'Error desconocido. 🚨'
    return response
  } catch (e) {
    return {
      mensaje: isHTML(mensaje) ? 'Error desconocido. 🚨' : `${mensaje}`,
      variant: 'error',
    }
  }
}
