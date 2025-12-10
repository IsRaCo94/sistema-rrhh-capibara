import { PreconditionFailedException } from '@nestjs/common'

export class CadenaService {
  static removerEspaciosMedioExtremo = (parametro: any): any => {
    if (typeof parametro === 'string') {
      return parametro.replace(/\s+/g, ' ').trim()
    } else {
      return parametro
    }
  }

  static removerEspaciosAtribObjeto<D>(objeto: D): D {
    if (typeof objeto === 'object') {
      for (const clave in objeto) {
        if (typeof objeto[clave] === 'string')
          objeto[clave] = this.removerEspaciosMedioExtremo(objeto[clave])
      }
    }
    return objeto
  }

  static concatenarMensajes(mensajes: string[]) {
    let cadena = ''
    for (const item of mensajes) {
      if (item) {
        cadena += ' ' + item
      }
    }
    return cadena.trim()
  }

  static validaNumero(valor) {
    if (valor === null || valor === undefined || isNaN(valor)) {
      return 0
    } else return valor
  }

  static quitarGuionBajo(cadena: string | null) {
    if (!cadena) {
      return '-'
    }
    const palabras = cadena.split('_')
    const resultado = palabras.map(
      (palabra) =>
        palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase()
    )
    return resultado.join(' ')
  }

  static capitalizarPrimeraLetra(cadena: string | null | undefined) {
    if (cadena) {
      const texto = cadena.toString()
      return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase()
    }
    return cadena as null
  }

  static primerasTresLetras(cadena: string | null) {
    if (cadena) {
      if (cadena.length >= 3) {
        return cadena.substring(0, 3)
      } else {
        return cadena
      }
    }
    return cadena as null
  }

  static capitalizarNombre(cadena: string | null) {
    if (cadena) {
      const palabras = cadena.toString().split(' ')
      const palabrasCapitalizados = palabras.map((palabra) => {
        if (palabra.length > 0) {
          return (
            palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase()
          )
        }
        return palabra
      })
      const nombreCapitalizado = palabrasCapitalizados.join(' ')

      return nombreCapitalizado
    }
  }

  static transformarCadenaBoleano(cadena: string | null | undefined) {
    if (cadena === 'true') {
      return true
    } else {
      return false
    }
  }

  static verificarVariableEntorno(
    variableEntorno: string | undefined
  ): Error | void {
    if (!variableEntorno)
      throw new Error('La variable de entorno no tiene un valor asignado.')
  }

  static removerTildes(cadena: string) {
    return cadena.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  }

  static convertirElementosNumericosACadenas(elementos: number[]) {
    const cadenas: string[] = []
    for (const elemento of elementos) {
      cadenas.push(String(elemento))
    }
    return cadenas
  }

  static concatenarStrings(
    datos: (string | undefined | null)[],
    mayuculas: boolean
  ) {
    let cadena = ''
    for (const dato of datos) {
      if (dato) {
        cadena = cadena + ' ' + dato
      }
    }
    return mayuculas ? cadena.toUpperCase() : cadena
  }

  static concatenarCadenasParaHash(cadenas: any[]) {
    return cadenas.join('>:-|')
  }

  static convertirArrayEnCadena(array: any[], separador: string) {
    return array.join(separador)
  }

  static obtenerKeyDeEncriptacion(palabra?: string) {
    if (!palabra) {
      throw new PreconditionFailedException(
        'El valor de la llave de encriptación no es válido.'
      )
    }
    return palabra
  }

  static obtenerVectorDeInicializacionDeEncriptacion(cadena?: string) {
    if (!cadena) {
      throw new PreconditionFailedException(
        'El valor de inicializacion no está definido.'
      )
    }
    return cadena
  }
}
