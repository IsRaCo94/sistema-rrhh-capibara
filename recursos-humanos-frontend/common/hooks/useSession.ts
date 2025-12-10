import { delay, eliminarCookie, guardarCookie, leerCookie } from '../utils'
import { imprimir } from '../utils/imprimir'
import {
  estadosSinPermiso,
  peticionFormatoMetodo,
  Servicios,
} from '../services'
import { verificarToken } from '../utils/token'
import { Constantes } from '../../config'
import { useFullScreenLoading } from '../../context/ui'
import { useRouter } from 'next/router'

export const useSession = () => {
  const router = useRouter()

  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const sesionPeticion = async ({
    url,
    tipo = 'get',
    body,
    headers,
    params,
    responseType,
    withCredentials,
  }: peticionFormatoMetodo) => {
    try {
      if (!leerCookie('token')) {
        borrarCookiesSesion()
        router.reload()
      }

      if (!verificarToken(leerCookie('token') ?? '')) {
        imprimir(`Token caducado ⏳`)
        await actualizarSesion()
      }

      const cabeceras = {
        accept: 'application/json',
        Authorization: `Bearer ${leerCookie('token') ?? ''}`,
        ...headers,
      }

      imprimir(`enviando 🔐🌍`, body, tipo, url, cabeceras)
      const response = await Servicios.peticionHTTP({
        url,
        tipo,
        headers: cabeceras,
        body,
        params,
        responseType,
        withCredentials,
      })
      imprimir('respuesta 🔐📡', body, tipo, url, response)
      return response.data
    } catch (error: import('axios').AxiosError | any) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('La conexión ha finalizado prematuramente.')
      }

      if (Servicios.isNetworkError(error)) {
        throw new Error(`Ocurrió un error en la conexión.`)
      }

      if (estadosSinPermiso.includes(error.response?.status)) {
        mostrarFullScreen()
        await cerrarSesion()
        ocultarFullScreen()
        return
      }

      throw error.response?.data || 'Ocurrió un error desconocido.'
    }
  }

  const borrarCookiesSesion = () => {
    eliminarCookie('token')
    eliminarCookie('rol')
    eliminarCookie('jid')
  }

  const cerrarSesion = async () => {
    try {
      mostrarFullScreen()
      await delay(1000)

      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/logout`,
      })

      if (respuesta?.url) {
        setTimeout(() => {
          window.location.href = respuesta.url
        }, 2000)
        imprimir(`finalizando con respuesta`, respuesta)
      } else {
        window.location.reload()
      }
      borrarCookiesSesion()
    } catch (e) {
      imprimir(`Error al cerrar sesión: `, e)
      window.location.reload()
    } finally {
      ocultarFullScreen()
    }
  }

  const actualizarSesion = async () => {
    imprimir(`Actualizando token 🚨`)
    try {
      const respuesta = await Servicios.post({
        url: `${Constantes.baseUrl}/token`,
        body: {
          token: leerCookie('token'),
        },
      })
      guardarCookie('token', respuesta.datos?.access_token)
      await delay(500)
    } catch (e) {
      imprimir('Error actualizando token 🚨', e)
      await cerrarSesion()
    }
  }

  return { sesionPeticion, cerrarSesion, borrarCookiesSesion }
}
