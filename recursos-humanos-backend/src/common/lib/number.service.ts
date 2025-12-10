export class NumberService {
  static round(n: number, digitos = 2) {
    return +(Math.round(Number(n + 'e+' + digitos)) + 'e-' + digitos)
  }

  static verificarValor(valor: any) {
    if (valor === null || valor === undefined || isNaN(valor)) {
      return 0
    } else return valor
  }

  static obtenerSumatoria(valores: any[]) {
    let sumatoria = 0
    for (const valor of valores) {
      sumatoria += this.verificarValor(valor)
    }
    return sumatoria
  }
}
