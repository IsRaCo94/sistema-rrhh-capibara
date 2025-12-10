import { Injectable } from '@nestjs/common'
import { CITE, TiposSolicitudesSalida } from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'

@Injectable()
export class LibreriaCiteService {
  // TODO: Analizar generacion de cites para nueva gestion
  static generarCite(
    secuencia: string,
    tipoSolicitudSalida: TiposSolicitudesSalida
  ) {
    const siglaEntidad = process.env.SIGLA_ENTIDAD
    const solicitudSalida = tipoSolicitudSalida
    const nroSecuencia = this.completarLongitudCite(secuencia)
    const gestionActual = DateService.obtenerGestionActual()
    return (
      siglaEntidad +
      '/' +
      solicitudSalida +
      '/' +
      nroSecuencia +
      '/' +
      gestionActual
    )
  }

  static completarLongitudCite(secuencia: string) {
    do {
      secuencia = '0' + secuencia
    } while (secuencia.length < CITE.longitud)
    return secuencia
  }
}
