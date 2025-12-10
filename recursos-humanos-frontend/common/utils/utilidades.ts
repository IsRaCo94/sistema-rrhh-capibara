import childProcess from 'child_process'
import { Constantes } from '../../config'
import { IZXCVBNResult } from 'zxcvbn-typescript'
import packageJson from '../../package.json'

export const delay = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const encodeBase64 = (data: string) => {
  return Buffer.from(data).toString('base64')
}
export const decodeBase64 = (data: string) => {
  return Buffer.from(data, 'base64').toString('ascii')
}

export const titleCase = (word: string) => {
  if (!word) return ''
  return word.length <= 1
    ? word.toUpperCase()
    : word
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
}

export const titleUpperCase = (word: string) => {
  if (!word) return ''
  return word.length <= 1
    ? word.toUpperCase()
    : word
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
}

export const titleUperCase = (word: string) => {
  if (!word) return ''
  return word.length <= 1
    ? word.toUpperCase()
    : word
      .toUpperCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
}

export const execChildProcess = async (comando: string) => {
  const childProcess = require('child_process')
  return await new Promise((resolve, reject) => {
    childProcess.exec(
      comando,
      (error: childProcess.ExecException, stdout: string, stderr: string) => {
        return error ? reject(stderr) : resolve(stdout)
      }
    )
  })
}

export const versionNumber = () => {
  return packageJson.version
}

export const siteName = () => {
  return Constantes.siteName ?? ''
}

export const seguridadPass = async (pass: string): Promise<IZXCVBNResult> => {
  const zxcvbnLib = (await import('zxcvbn-typescript')).default
  return zxcvbnLib(pass)
}

/**
 * Concatena el nombre de una Persona
 * @param {Object} persona - El objeto con 'nombres', 'primerApellido' y 'segundoApellido'
 * @returns {Array<number>} La lista de periodos generada
 */
export const nombreCompleto = ({
  nombres,
  primerApellido,
  segundoApellido,
}: {
  nombres: string
  primerApellido?: string
  segundoApellido?: string
}) =>
  `${nombres ?? ''} ${primerApellido ?? ''} ${segundoApellido ?? ''
    }`.toUpperCase()
