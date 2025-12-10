import { useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes, NombreRoles } from '@/config'
import { createContext, ReactNode, useEffect, useState } from 'react'
import { useAuth } from '../auth'
interface NotificacionRol {
  cantidad: number
  rol: string
}
interface DatoNotificacion {
  procesosTotalPendientes: number
  procesoAnulado: number
  procesoObservado: number
  procesoTotalAprobados: number
  procesoProcesado: number
  procesoModificado: number
  numeroCasEnviados: number
  casObservadas: number
  procesosDerivados: number
  procesoDerivadoModificado: number
  procesosTotalDerivados: number
  procesoOmision: number
  procesoOmisionAprovar: number
  procesoOmisionMarcar: number
  notificacionesRoles: NotificacionRol[]
  //setProcesosTotalPendientes: (value: number) => void
  actualizarProcesosOmisiones: () => void
  actualizarNumeroProcesos: () => void
  iniciarProcesoNotificacion: () => void
  actualizarCas: () => void
}

export const DataContext = createContext<DatoNotificacion>(
  {} as DatoNotificacion
)

export const NotificacionProvider = ({ children }: { children: ReactNode }) => {
  const { sesionPeticion } = useSession()
  const { rolUsuario, usuario } = useAuth()

  const [procesosTotalPendientes, setProcesosTotalPendientes] = useState(0)

  //USUARIOS
  const [procesoAnulado, setCantidadSolicitudesModificadas] =
    useState<number>(0)
  const [procesoObservado, setCantidadSolicitudesObservadas] =
    useState<number>(0)

  const obtenerNumeroSolicitudesProceso = async () => {
    try {
      const solicitudesObservadas = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-observadas/0`,
      })
      setCantidadSolicitudesObservadas(solicitudesObservadas.datos)

      const solicitudesModificadas = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-observadas/1`,
      })
      setCantidadSolicitudesModificadas(solicitudesModificadas.datos)
      setProcesosTotalPendientes(
        solicitudesObservadas.datos + solicitudesModificadas.datos
      )
    } catch (e) {
      imprimir(`Error al obtener la cantidad de solicitudes observadas`, e)
    }
  }

  //APROBADOS RRHH
  const [procesoProcesado, setProcesosProcesados] = useState(0)
  const [procesoModificado, setProcesosModificados] = useState(0)
  const [procesoTotalAprobados, setTotalProcesosAprobados] = useState(0)
  const obtenerNumeroSolicitudesPorAprobar = async () => {
    try {
      const solicitudesAprobadas = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-aprobados`,
      })
      setProcesosProcesados(solicitudesAprobadas.datos)

      const solicitudesPendites = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-anulados-modificados`,
      })
      setProcesosModificados(solicitudesPendites.datos)
      setTotalProcesosAprobados(
        solicitudesAprobadas.datos + solicitudesPendites.datos
      )
    } catch (e) {
      imprimir(`Error al obtener la cantidad de solicitudes pendientes`, e)
    }
  }

  //cas enviados a rrhh
  const [numeroCasEnviados, setNumeroCasEnviados] = useState(0)
  const obtenerNumeroCasEnviados = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/enviados`,
      })
      setNumeroCasEnviados(respuesta.datos?.total)
    } catch (e) {
      imprimir(`Error al obtener cas`, e)
    }
  }

  const [casObservadas, setCasObservadas] = useState(0)
  const cantidadCasObservadas = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/cas/observados`,
      })
      setCasObservadas(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los cas observados`, e)
    }
  }

  const [procesosDerivados, setProcesosDerivados] = useState(0)
  const [procesoDerivadoModificado, setProcesoDerivadoModificado] = useState(0)
  const [procesosTotalDerivados, setProcesoTotalDerivados] = useState(0)
  const obtenerNumeroSolicitudesDerivadas = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-derivada`,
      })
      setProcesosDerivados(respuesta.datos.datoDerivados)
      setProcesoDerivadoModificado(respuesta.datos.datoModificados)
      setProcesoTotalDerivados(
        respuesta.datos.datoDerivados + respuesta.datos.datoModificados
      )
    } catch (e) {
      imprimir(`Error al obtener los cas observados`, e)
    }
  }

  const [procesoOmision, setProcesoOmision] = useState(0)
  const obtenerNumeroOmisionesPorProcesar = async () => {
    try {
      const rol = 'REVISOR'
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-omision-revisar/${rol}`,
      })
      setProcesoOmision(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los cantidad de omisiones por procesar`, e)
    }
  }

  const [procesoOmisionAprovar, setProcesoOmisionAprovar] = useState(0)
  const obtenerNumeroOmisionesPorAprovar = async () => {
    try {
      const rol = 'RECURSOS_HUMANOS'
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-omision-revisar/${rol}`,
      })
      setProcesoOmisionAprovar(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los cantidad de omisiones por procesar`, e)
    }
  }

  const [procesoOmisionMarcar, setProcesoOmisionMarcar] = useState(0)
  const obtenerNumeroOmisionesPorMarcar = async () => {
    try {
      const rol = 'USUARIO'
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/cantidad-omision-revisar/${rol}`,
      })
      setProcesoOmisionMarcar(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los cantidad de omisiones por procesar`, e)
    }
  }

  const [notificacionesRoles, setNotificacionRoles] = useState<
    NotificacionRol[]
  >([])
  const obtenerNotificacionPorRoles = async () => {
    try {
      if (rolUsuario?.rol !== NombreRoles.CIUDADANO_DIGITAL) {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/permisos/cantidad-notificacion-rol`,
        })
        setNotificacionRoles(respuesta.datos)
      }
    } catch (e) {
      imprimir(`Error al obtener los datos de las notificaciones por rol`, e)
    }
  }

  const actualizarNumeroProcesos = () => {
    if (!rolUsuario) return
    if (rolUsuario.rol === NombreRoles.USUARIO) {
      obtenerNumeroSolicitudesProceso()
      obtenerNumeroOmisionesPorMarcar()
    }
    if (rolUsuario.rol === NombreRoles.RECURSOS_HUMANOS) {
      obtenerNumeroSolicitudesPorAprobar()
      obtenerNumeroOmisionesPorAprovar()
    }
    if (rolUsuario.rol === NombreRoles.REVISOR) {
      obtenerNumeroOmisionesPorProcesar()
    }
    if (
      rolUsuario.rol === NombreRoles.INMEDIATO_SUPERIOR ||
      rolUsuario.rol === NombreRoles.SUPERIOR_JERARQUICO ||
      rolUsuario.rol === NombreRoles.DIRECTOR
    ) {
      obtenerNumeroSolicitudesDerivadas()
    }
  }

  const actualizarProcesosOmisiones = () => {
    if (rolUsuario && rolUsuario.rol === NombreRoles.REVISOR)
      obtenerNumeroOmisionesPorProcesar()
    if (rolUsuario && rolUsuario.rol === NombreRoles.USUARIO)
      obtenerNumeroOmisionesPorMarcar()
    if (rolUsuario && rolUsuario.rol === NombreRoles.RECURSOS_HUMANOS)
      obtenerNumeroOmisionesPorAprovar()
  }

  const actualizarCas = () => {
    if (rolUsuario && rolUsuario.rol === NombreRoles.USUARIO)
      cantidadCasObservadas()
    if (rolUsuario && rolUsuario.rol === NombreRoles.RECURSOS_HUMANOS)
      obtenerNumeroCasEnviados()
  }

  const iniciarProcesoNotificacion = () => {
    //obtiene el numero de procesos por rol que tengo un usuario
    obtenerNotificacionPorRoles()
    /*
    usuario?.roles.forEach((rol) => {
      if (rol.rol === NombreRoles.USUARIO) {
        obtenerNumeroSolicitudesProceso()
        obtenerNumeroOmisionesPorMarcar()
        cantidadCasObservadas()
      }
      if (rol.rol === NombreRoles.RECURSOS_HUMANOS) {
        obtenerNumeroSolicitudesPorAprobar()
        obtenerNumeroOmisionesPorAprovar()
        obtenerNumeroCasEnviados()
      }
      if (rol.rol === NombreRoles.REVISOR) {
        obtenerNumeroOmisionesPorProcesar()
      }
      if (
        rol.rol === NombreRoles.INMEDIATO_SUPERIOR ||
        rol.rol === NombreRoles.SUPERIOR_JERARQUICO ||
        rol.rol === NombreRoles.DIRECTOR
      ) {
        obtenerNumeroSolicitudesDerivadas()
      }
    })
      */
  }
  useEffect(() => {
    actualizarNumeroProcesos()
    actualizarCas()
    actualizarProcesosOmisiones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])

  return (
    <DataContext.Provider
      value={{
        procesosTotalPendientes,
        procesoAnulado,
        procesoObservado,
        procesoTotalAprobados,
        procesoProcesado,
        procesoModificado,
        numeroCasEnviados,
        casObservadas,
        procesosDerivados,
        procesoDerivadoModificado,
        procesosTotalDerivados,
        procesoOmision,
        procesoOmisionAprovar,
        procesoOmisionMarcar,
        notificacionesRoles,
        actualizarProcesosOmisiones,
        actualizarNumeroProcesos,
        actualizarCas,
        iniciarProcesoNotificacion,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}
