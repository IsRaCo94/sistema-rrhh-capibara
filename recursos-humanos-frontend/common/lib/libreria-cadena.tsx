import { Constantes } from '../../config'

export class LibreriaCadena {
  static formatearTexto(cadena: string) {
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

  static formatearTextoMayusculas(cadena: string, separador?: string) {
    if (!cadena) return cadena
    if (separador) {
      return cadena.split(separador).join(' ').toUpperCase()
    }
    return cadena.toUpperCase()
  }

  static capitalizarTexto(cadena: string) {
    if (!cadena) {
      return '-'
    }
    const palabras = cadena.split(' ')
    const resultado = palabras.map(
      (palabra) =>
        palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase()
    )
    return resultado.join(' ')
  }

  static obtenerPrimerasTresLetras(cadena: string) {
    if (cadena.length >= 3) {
      return cadena.substring(0, 3)
    } else {
      return cadena
    }
  }

  static reemplazarValorNullPorGuion(valor: any) {
    if (valor === null) {
      return '-'
    }
    return valor
  }

  static ordenObservaciones(primerValor: boolean, segundoValor: string) {
    if (primerValor) {
      return '-'
    } else {
      return LibreriaCadena.formatearTexto(segundoValor)
    }
  }

  static validarDatos(primerValor: string | null, segundoValor: string | null) {
    if (primerValor) {
      return primerValor
    } else {
      return segundoValor
    }
  }

  static validarMarcado(primerValor: string) {
    if (primerValor && primerValor === Constantes.noMarco) {
      return LibreriaCadena.formatearTexto(primerValor)
    } else {
      return primerValor
    }
  }

  static transformarCadenaBoleano(cadena: string | null | undefined) {
    if (cadena === 'true') {
      return true
    } else {
      return false
    }
  }

  static reemplazarGuionBajoPorEspacio(cadena: string) {
    return cadena.replaceAll('_', ' ')
  }

  static convertitAMayusculas(cadena: string) {
    return cadena.toUpperCase()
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

  static formatearTextoObservaciones(cadena: string) {
    const palabras = cadena.split(':')
    const primerTexto = palabras[0].split(' ')
    const primeraPalabra =
      primerTexto[0].charAt(0).toUpperCase() +
      primerTexto[0].slice(1).toLowerCase()
    const restoCadena = palabras.slice(1).join(':')
    const resultado = [
      primeraPalabra,
      primerTexto.slice(1).join(' '),
      restoCadena,
    ].join(' ')
    return resultado
  }
}
