import { LoggerService } from '../../core/logger'

export class BaseService {
  protected logger: LoggerService

  constructor() {
    this.logger = LoggerService.getInstance()
  }

  protected obtenerDatosPaginados<T>(
    datos: T[],
    skip: number,
    limit: number
  ): T[] {
    const inicio = skip
    const fin = inicio + limit
    return datos.slice(inicio, fin)
  }
}
