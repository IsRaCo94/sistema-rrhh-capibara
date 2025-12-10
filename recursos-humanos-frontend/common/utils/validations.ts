export const isValidEmail = (email: string): boolean => {
  const match = String(email)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}])|(([a-zA-Z\-\d]+\.)+[a-zA-Z]{2,}))$/
    )

  return !!match
}

export const validarFechaNacimiento = (fechaNacimiento: Date) => {
  if (!fechaNacimiento) return true
  //let fechaNacimiento = new Date(fecha_Nacimiento)
  let fechaActual = new Date()

  let fechaLimite = new Date(
    fechaActual.getFullYear() - 18,
    fechaActual.getMonth(),
    fechaActual.getDate()
  )

  return fechaNacimiento <= fechaLimite
}

export const campoDuplicado = (
  value: string,
  reference: Array<string>
): boolean => {
  const existe = reference.find((element) => element === value)
  if (existe) {
    return false
  }
  return true
}

export const validarCaracteres = (values: string): boolean => {
  if (values.match(/^[A-Z\s]*$/)) return true
  return false
}

export const limiteMaximo = (value: string, limite: number) => {
  if (value.length <= limite) {
    return false
  }
  return true
}
