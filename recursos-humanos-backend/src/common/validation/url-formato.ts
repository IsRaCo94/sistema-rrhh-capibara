import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator'
import { ValidationMessageEnum } from './i18n/es.enum'

const expresionValidUrl =
  /^(https?:\/\/)(([\da-zA-Z0-9-]+)\.)+([a-zA-Z0-9-]{2,6})(:[0-9]{1,5})?(\/[^/\s][\w.-]*)*\/?$/
export const URL_FORMATO = 'urlFormato'
/**
 * Verifica el formato de la URL
 * @param value cadena a validar
 * @returns Si el valor dado no cumple, devuelve falso.
 */
function esURLValida(url: string) {
  try {
    const regex = new RegExp(expresionValidUrl)
    if (!regex.test(url)) return false
    new URL(url)
    return true
  } catch {
    return false
  }
}

export function IsValidURL(
  validationsOptions?: ValidationOptions
): PropertyDecorator {
  return ValidateBy(
    {
      name: 'URL_FORMATO',
      constraints: [],
      validator: {
        validate: (value): boolean => esURLValida(value),
        defaultMessage: buildMessage(
          () => ValidationMessageEnum.IS_URL,
          validationsOptions
        ),
      },
    },
    validationsOptions
  )
}
