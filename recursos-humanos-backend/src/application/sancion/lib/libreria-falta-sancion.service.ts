import { Injectable } from '@nestjs/common'
import { ContravencionesDto } from '../dto/contravenciones.dto'

@Injectable()
export class LibreriaFaltaSancionService {
  static obtenerParaRegistrarAnualar(atrasosAsistencia, sancionesRegistradas) {
    try {
      const asistenciasPorRegistrar: number[] = []
      let asistenciaRegistrada = false
      const sancionesPorAnular: number[] = []
      let sancionAnular = false

      for (const asistencia of atrasosAsistencia) {
        asistenciaRegistrada = false
        for (const sancion of sancionesRegistradas) {
          if (asistencia.id === sancion.idAsistencia) {
            asistenciaRegistrada = true
          }
        }
        if (!asistenciaRegistrada) {
          asistenciasPorRegistrar.push(asistencia.id)
        }
      }

      for (const sancion of sancionesRegistradas) {
        sancionAnular = false
        for (const asistencia of atrasosAsistencia) {
          if (sancion.idAsistencia === asistencia.id) {
            sancionAnular = true
          }
        }
        if (!sancionAnular) {
          sancionesPorAnular.push(sancion.id_sancion_asistencia)
        }
      }
      return {
        asistenciasPorRegistrar: asistenciasPorRegistrar,
        sancionesPorAnular: sancionesPorAnular,
      }
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerParaRegistrarAnularPermisos(
    atrasosAsistenciaPermiso,
    sancionesRegistradasPermisos
  ) {
    try {
      let asistenciasPorRegistrar: number[] = []
      let asistenciaRegistrada = false
      const sancionesPorAnular: number[] = []
      let sancionAnular = false

      for (const asistencia of atrasosAsistenciaPermiso) {
        asistenciaRegistrada = false
        for (const sancion of sancionesRegistradasPermisos) {
          if (asistencia.id === sancion.id_permiso) {
            asistenciaRegistrada = true
          }
        }
        if (!asistenciaRegistrada) {
          asistenciasPorRegistrar.push(asistencia.id)
        }
      }

      for (const sancion of sancionesRegistradasPermisos) {
        sancionAnular = false
        for (const asistencia of atrasosAsistenciaPermiso) {
          if (sancion.id_permiso === asistencia.id) {
            sancionAnular = true
          }
        }
        if (!sancionAnular) {
          sancionesPorAnular.push(sancion.id_sancion_permiso)
        }
      }

      asistenciasPorRegistrar = asistenciasPorRegistrar.filter(function (
        elemento,
        indice,
        arreglo
      ) {
        return arreglo.indexOf(elemento) === indice
      })
      return {
        asistenciasPorRegistrar: asistenciasPorRegistrar,
        sancionesPorAnular: sancionesPorAnular,
      }
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerParaRegistrarAnularCompensaciones(
    atrasosAsistenciaCompensacion,
    sancionesRegistradasCompensacion
  ) {
    try {
      let asistenciasPorRegistrar: number[] = []
      let asistenciaRegistrada = false
      const sancionesPorAnular: number[] = []
      let sancionAnular = false

      for (const asistencia of atrasosAsistenciaCompensacion) {
        asistenciaRegistrada = false
        for (const sancion of sancionesRegistradasCompensacion) {
          if (asistencia.id === sancion.id_compensacion) {
            asistenciaRegistrada = true
          }
        }
        if (!asistenciaRegistrada) {
          asistenciasPorRegistrar.push(asistencia.id)
        }
      }

      for (const sancion of sancionesRegistradasCompensacion) {
        sancionAnular = false
        for (const asistencia of atrasosAsistenciaCompensacion) {
          if (sancion.id_compensacion === asistencia.id) {
            sancionAnular = true
          }
        }
        if (!sancionAnular) {
          sancionesPorAnular.push(sancion.id_sancion_compensacion)
        }
      }

      asistenciasPorRegistrar = asistenciasPorRegistrar.filter(function (
        elemento,
        indice,
        arreglo
      ) {
        return arreglo.indexOf(elemento) === indice
      })
      return {
        asistenciasPorRegistrar: asistenciasPorRegistrar,
        sancionesPorAnular: sancionesPorAnular,
      }
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerIdSancion(
    asistencia: ContravencionesDto,
    permiso: ContravencionesDto,
    compensacion: ContravencionesDto
  ) {
    if (asistencia.idSancion !== '') {
      return asistencia.idSancion
    } else {
      if (permiso.idSancion !== '') {
        return permiso.idSancion
      } else {
        if (compensacion.idSancion !== '') {
          return compensacion.idSancion
        } else {
          return ''
        }
      }
    }
  }

  static obtieneParaRegistrarYParaAnular(
    pContravencionesCometidas,
    pContravencionesRegistradas
  ) {
    try {
      const contravencionesPorRegistrar: number[] = []
      const contravencionesPorAnular: number[] = []
      let flagContravencionRegistrada = false
      let flagContravencionAnular = false
      for (const contravencionCometida of pContravencionesCometidas) {
        flagContravencionRegistrada = false
        for (const contravencionRegistrada of pContravencionesRegistradas) {
          if (
            contravencionCometida.id ===
            contravencionRegistrada.id_foranea_detalle
          ) {
            flagContravencionRegistrada = true
          }
        }
        if (!flagContravencionRegistrada) {
          contravencionesPorRegistrar.push(contravencionCometida.id)
        }
      }

      for (const contravencionRegistrada of pContravencionesRegistradas) {
        flagContravencionAnular = false
        for (const contravencionCometida of pContravencionesCometidas) {
          if (
            contravencionCometida.id ===
            contravencionRegistrada.id_foranea_detalle
          ) {
            flagContravencionAnular = true
          }
        }
        if (!flagContravencionAnular) {
          contravencionesPorAnular.push(contravencionRegistrada.id_detalle)
        }
      }
      return {
        contravencionesPorRegistrar: contravencionesPorRegistrar,
        contravencionesPorAnular: contravencionesPorAnular,
      }
    } catch (error) {
      throw new Error(
        `Error al obtener registros para anular y registrar.` + error
      )
    }
  }
}
