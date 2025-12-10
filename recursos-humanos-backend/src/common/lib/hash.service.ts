import * as bcrypt from 'bcrypt'

export class HashService {
  private static salto = 10

  static obtenerHash = async (cadena: string) => {
    try {
      return await bcrypt.hash(cadena, HashService.salto)
    } catch (error) {
      throw new Error(error)
    }
  }

  static compararHash = async (cadena: string, hash: string) => {
    try {
      return await bcrypt.compare(cadena, hash)
    } catch (error) {
      throw new Error(error)
    }
  }
}
