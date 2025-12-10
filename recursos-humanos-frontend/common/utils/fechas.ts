import dayjs from 'dayjs'
import 'dayjs/locale/es'
import { imprimir } from './imprimir'

const customParseFormat = require('dayjs/plugin/customParseFormat')
dayjs.extend(customParseFormat)

export const stringToDate = (fecha: string, formatoInicial: string): Date => {
  return dayjs(fecha, formatoInicial, true).toDate()
}

export const validarFechaFormato = (date: string, format: string) => {
  imprimir(`${date} -> ${dayjs(date).format(format)}`)
  return dayjs(dayjs(date).format(format), format, true).isValid()
}

export const formatoFecha = (fecha: string, formatoNuevo: string): string => {
  dayjs.locale('es')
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
