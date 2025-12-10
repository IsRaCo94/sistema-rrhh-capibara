import dayjs from 'dayjs'
import { imprimir } from './imprimir'

const customParseFormat = require('dayjs/plugin/customParseFormat')
dayjs.extend(customParseFormat)

export const stringToDate = (fecha: string, formatoInicial: string): Date => {
  return dayjs(fecha, formatoInicial, true).toDate()
}

export const validarHoraFormato = (hora: string, formato: string) => {
  const hora24h = dayjs(hora, formato, true).format('HH:mm')
  return (
    hora24h === hora || hora24h === dayjs(hora, 'hh:mm A', true).format('HH:mm')
  )
}

export const formatoFecha = (fecha: string, formatoNuevo: string): string => {
  imprimir(`${fecha} -> ${formatoNuevo}:${dayjs(fecha).format(formatoNuevo)}`)
  return dayjs(fecha).format(formatoNuevo)
}

export const formatoHora = (hora: string, formatoNuevo: string): string => {
  imprimir(
    `${hora} -> ${formatoNuevo}: ${dayjs(hora, 'HH:mm:ss').format(
      formatoNuevo
    )}`
  )
  return dayjs(hora, 'HH:mm:ss').format(formatoNuevo)
}
