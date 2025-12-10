import { Injectable } from '@nestjs/common'
import { compare, hash } from 'bcrypt'
import { customAlphabet, nanoid } from 'nanoid'
import { v4, v5 } from 'uuid'
import zxcvbn from 'zxcvbn-typescript'
import { Configurations } from '../params'
import { ConfiguracionesConstanes } from '../constants'

@Injectable()
export class TextService {
  /**
   * Metodo para encriptar un password
   * @param password contraeña
   */
  static async encrypt(password: string) {
    return await hash(password, Configurations.SALT_ROUNDS)
  }

  static async compare(passwordInPlainText: string, hashedPassword: string) {
    return await compare(passwordInPlainText, hashedPassword)
  }

  /**
   * Metodo para convertir un texto a formato uuid
   * @param text Texto
   * @param namespace Uuid base
   */
  static textToUuid(
    text: string,
    namespace = 'bb5d0ffa-9a4c-4d7c-8fc2-0a7d2220ba45'
  ): string {
    return v5(text, namespace)
  }

  static generateUuid(): string {
    return v4()
  }

  static generateNro(): string {
    return `${Math.round(Math.random() * 10000)}`
  }

  /**
   * Metodo para generar un texto aleatorio corto de acuerdo a un alfabeto
   * @returns string
   */
  static generateShortRandomText(length = 8): string {
    const nanoid = customAlphabet(
      '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      length
    )
    return nanoid()
  }

  /**
   * Metodo para generar un texto aleatorio corto
   * @returns string
   */
  static generateNanoId(): string {
    return nanoid()
  }

  static validateLevelPassword(password: string) {
    const result = zxcvbn(password)
    return result.score >= ConfiguracionesConstanes.SCORE_PASSWORD
  }

  static decodeBase64 = (base64) => {
    const text = TextService.atob(base64)
    return decodeURI(text)
  }

  static isUuid(uuid: string) {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    return uuidRegex.test(uuid)
  }

  static removerCadenasVaciasEnArray(array: string[]): string[] {
    const arr: string[] = []
    for (const a of array) {
      if (typeof a === 'string' && a.length > 0) arr.push(a)
    }
    return arr
  }

  static atob = (cadena: string) =>
    Buffer.from(cadena, 'base64').toString('ascii')

  static btoa = (cadena: string) => Buffer.from(cadena).toString('base64')

  static async compararCadenas(primerCadena: string, segundaCadena: string) {
    if (primerCadena === segundaCadena) {
      return true
    }
    return false
  }

  static concatenarElementos(elementos: any[], devolverEnMayusculas: boolean) {
    const elementosNoVacios = elementos.filter(
      (elemento: string | undefined | null) => {
        return elemento !== undefined || elemento !== null || elemento !== ''
      }
    )
    if (devolverEnMayusculas) {
      return elementosNoVacios.join(' ').toUpperCase()
    } else {
      return elementosNoVacios.join(' ')
    }
  }

  static removerEspaciosExcedentes(cadena?: string) {
    return (cadena || '').trim().replace(/\s\s+/g, ' ')
  }
}
