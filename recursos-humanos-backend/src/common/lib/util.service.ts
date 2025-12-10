import { Injectable } from '@nestjs/common'

@Injectable()
export class UtilService {
  static armarQueryParams(datos: any) {
    return Object.keys(datos)
      .map((dato) => `"${dato}":"${datos[dato]}"`)
      .join(', ')
  }

  /**
   * Devuelve una expresión SQL para validar el campo estado de un modelo
   * @param items {object} Conjunto de valores.
   * @returns {string} expresión SQL
   * @example
   * enum PersonaEstadoEnum {
   *   ACTIVO = 'ACTIVO',
   *   INACTIVO = 'INACTIVO',
   * }
   * const expression = UtilService.buildCheck(PersonaEstadoEnum)
   * console.log(expression) // "_estado IN ('ACTIVO', 'INACTIVO')"
   */
  static buildStatusCheck(items: object = {}): string {
    return UtilService.buildCheck('_estado', items)
  }

  static buildDymanicStatusCheck(property: string, items: object = {}): string {
    return UtilService.buildCheck(property, items)
  }

  /**
   * Devuelve una expresión SQL para validar tipos enumerados (Se utiliza con el decorador `@Check()`)
   * @param field {string} Nombre del campo de la tabla (tal y como se encuentra definido en la base de datos)
   * @param items {object} Conjunto de valores.
   * @returns {string} expresión SQL
   * @example
   * enum PersonaTipoDocumentoEnum {
   *   CI = 'CI',
   *   PASAPORTE = 'PASAPORTE',
   * }
   * const expression = UtilService.buildCheck('tipo_documento', PersonaTipoDocumentoEnum)
   * console.log(expression) // "tipo_documento IN ('CI', 'PASAPORTE')"
   * @example
   * const PersonaTipoDocumento = {
   *   CI: 'CI',
   *   PASAPORTE: 'PASAPORTE',
   * }
   * const expression = UtilService.buildCheck('tipo_documento', PersonaTipoDocumento)
   * console.log(expression) // "tipo_documento IN ('CI', 'PASAPORTE')"
   */
  static buildCheck(field: string, items: object = {}): string {
    const values = Object.keys(items).map((k) => items[k])
    if (values.length === 0) {
      throw new Error('[buildCheck] Debe especificarse al menos un item')
    }
    return `${field} IN ('${values.join(`','`)}')`
  }

  /**
   *  Devuelve el mimeType de un archivo según su extensión.
   * @param extension {string} Ej.: 'pdf', 'csv', 'odt', 'jpg', 'jpeg', 'png', etc.
   * @param _isDataUrl {boolean} Si es true, devuelve el mimeType con el prefijo 'data:'. Por defecto es true.
   * @returns {string} mimeType
   * @example
   * const mimeType = UtilService.getMimeType('pdf')
   * console.log(mimeType) // "application/pdf"
   */
  static getMimeType(extension: string, _isDataUrl = true): string {
    let ext = extension
    if (extension.includes('.')) {
      ext = extension.split('.').pop() || ''
    }
    const defaultMime = 'application/octet-stream'
    const mimeTypes = {
      pdf: 'application/pdf',
      csv: 'text/csv',
      odt: 'application/vnd.oasis.opendocument.text',
      jpg: 'image/jpg',
      jpeg: 'image/jpg',
      png: 'image/png',
      ods: 'application/vnd.oasis.opendocument.spreadsheet',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }
    const mimeType = mimeTypes[ext.toLowerCase().trim()] || defaultMime
    return _isDataUrl ? `data:${mimeType};base64,` : mimeType
  }

  private static esObjeto(obj: any): boolean {
    return typeof obj === 'object'
  }
}
