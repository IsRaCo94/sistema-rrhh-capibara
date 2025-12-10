import * as crypto from 'crypto'
import { CadenaService } from './cadena.service'
import { PreconditionFailedException } from '@nestjs/common'
export class EncriptacionService {
  private static inicializadorDeVector = Buffer.from(
    CadenaService.obtenerVectorDeInicializacionDeEncriptacion(
      process.env.VECTOR_INICIALIZADOR
    ),
    'hex'
  )

  private static key = Buffer.from(
    CadenaService.obtenerKeyDeEncriptacion(process.env.ENCRIPTACION_SECRET)
  )

  static desencriptarText(textoEncriptado: string) {
    try {
      if (!textoEncriptado)
        throw new PreconditionFailedException(
          'El valor que se desea desencriptar es nulo.'
        )
      const textoADesencriptar = Buffer.from(textoEncriptado, 'hex')

      const desencriptador = crypto.createDecipheriv(
        'aes-256-cbc',
        this.key,
        this.inicializadorDeVector
      )

      let urlDesencriptada = desencriptador.update(textoADesencriptar)

      urlDesencriptada = Buffer.concat([
        urlDesencriptada,
        desencriptador.final(),
      ])

      return urlDesencriptada.toString('utf8').trim()
    } catch (error) {
      throw new Error(`crypto.createDecipheriv: ${error}`)
    }
  }

  static encriptarText(textAEncriptar: string) {
    try {
      if (!textAEncriptar)
        throw new PreconditionFailedException(
          'El valor que se desea encriptar es nulo.'
        )
      const encriptador = crypto.createCipheriv(
        'aes-256-cbc',
        this.key,
        this.inicializadorDeVector
      )

      let textEncriptado = encriptador.update(textAEncriptar, 'utf8', 'hex')

      textEncriptado += encriptador.final('hex')

      return textEncriptado
    } catch (error) {
      throw new Error(`crypto.createCipheriv: ${error}`)
    }
  }
}
