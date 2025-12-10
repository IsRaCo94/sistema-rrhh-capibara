import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator'
import { ValidationMessageEnum } from './i18n/es.enum'

const expresionFecha = /^\d{4}-\d{2}-\d{2}$/

export const FECHA_FORMATO_YYYYMMDD = 'fechaFormatoYYYYMMDD'

/**
 * Verifica si el formato de la fecha es YYYY-MM-DD
 * @param value cadena a validar
 * @returns Si el valor dado no cumple, devuelve falso.
 */
export function formatearFechaYYYYMMDD(value?: string | null): boolean {
  const regex = new RegExp(expresionFecha)
  return value ? regex.test(value) : false
}

export function IsDateYYYYMMDD(
  validationsOptions?: ValidationOptions
): PropertyDecorator {
  return ValidateBy(
    {
      name: 'FECHA_FORMATO_YYYYMMDD',
      constraints: [],
      validator: {
        validate: (value): boolean => formatearFechaYYYYMMDD(value),
        defaultMessage: buildMessage(
          () => ValidationMessageEnum.DATE_FORMAT_YYYYMMDD,
          validationsOptions
        ),
      },
    },
    validationsOptions
  )
}
