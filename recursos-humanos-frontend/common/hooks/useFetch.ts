import { Constantes } from '@/config'
import { ResponseType } from 'axios'
import { useCallback } from 'react'
import { useSession } from './useSession'
import useSWR from 'swr'

type FetchResponse<T> = {
  data: T
  error: any
  isLoading: boolean
  refreshData: () => void
  isValidating: boolean
}

type FetchProps = {
  url: string
  body?: object
  params?: any
  responseType?: ResponseType
  shouldFetch?: boolean
  options?: {
    revalidateOnFocus?: boolean
    revalidateOnReconnect?: boolean
    revalidateOnMount?: boolean
  }
}

/**
 * Hook personalizado para realizar peticiones a una API.
 *
 * @template T El tipo de dato esperado en la respuesta.
 * @param {FetchProps} fetchProps Las propiedades para configurar la petición fetch.
 * @param {string} fetchProps.url La URL a la que se hará la petición.
 * @param {object} [fetchProps.body={}] El cuerpo de la petición, para métodos POST o PUT.
 * @param {any} [fetchProps.params={}] Parámetros de la consulta para la petición.
 * @param {ResponseType} [fetchProps.responseType='json'] El tipo de respuesta esperada ('json', 'blob', etc.).
 * @param {boolean} [fetchProps.shouldFetch=true] Indica si se debe realizar la petición fetch.
 * @param {object} [fetchProps.options={ revalidateOnFocus: true, revalidateOnReconnect: true, revalidateOnMount: true }] Opciones para revalidar la petición en ciertos eventos.
 * @param {boolean} [fetchProps.options.revalidateOnFocus=true] Revalida la petición al enfocar la ventana.
 * @param {boolean} [fetchProps.options.revalidateOnReconnect=true] Revalida la petición al reconectar la red.
 * @param {boolean} [fetchProps.options.revalidateOnMount=true] Revalida la petición al montar el componente.
 * @returns {FetchResponse<T>} Un objeto con los datos de la respuesta, el estado de carga, posibles errores, un método para refrescar los datos y si la petición está siendo validada.
 * @example
 * const { data, error, isLoading, refreshData, isValidating } = useFetch<{
 *  total: number
 *  filas: datosType[]
 * }>({
 *  url: `/api/datos`,
 * params: {
 *  pagina,
 *  limite,
 * },
 * options: {
 *  revalidateOnFocus: true,
 *  revalidateOnReconnect: true,
 *  revalidateOnMount: true,
 * },
 */

export const useFetch = <T>({
  url,
  body = {},
  params = {},
  responseType = 'json',
  shouldFetch = true,
  options = {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    revalidateOnMount: true,
  },
}: FetchProps): FetchResponse<T> => {
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (
      url: string,
      params: any,
      body: object,
      responseType: ResponseType
    ) => {
      const respuesta = await sesionPeticion({
        url: Constantes.baseUrl + url,
        body,
        params: {
          ...params,
        },
        responseType,
      })
      return respuesta.datos || respuesta
    },
    [sesionPeticion]
  )

  const { data, error, isLoading, mutate, isValidating } = useSWR(
    shouldFetch ? [url, params, body, responseType] : null,
    ([url, params, body, responseType]) =>
      fetcher(url, params, body, responseType),
    options
  )

  return { data, error, isLoading, refreshData: mutate, isValidating }
}
