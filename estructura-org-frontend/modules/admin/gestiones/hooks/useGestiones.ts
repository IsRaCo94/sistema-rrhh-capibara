import useSWR from 'swr'
import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import { GestionCRUDResponseType } from '../types'

type UseGestionesType = (
  pagina?: number,
  limite?: number,
  filtro?: string
) => {
  gestionesData: {
    filas: Array<GestionCRUDResponseType>
    total: number
  }
  error: any
  isLoading: boolean
  refresh: () => Promise<any>
}

export const useGestiones: UseGestionesType = (
  pagina?: number,
  limite?: number,
  filtro?: string
) => {
  const { sesionPeticion } = useSession()
  const url: string = '/admin/gestiones'

  const fetcher = useCallback(
    async (
      url: string,
      params: { pagina?: number; limite?: number; filtro?: string }
    ) => {
      const { pagina, limite, filtro } = params
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}${url}`,
        params: {
          pagina,
          limite,
          ...(filtro?.length == 0 ? {} : { periodo: filtro }),
        },
      })

      return respuesta.datos
    },
    [sesionPeticion]
  )

  const {
    data: gestionesData,
    error,
    isLoading,
    mutate: refresh,
  } = useSWR([url, { pagina, limite, filtro }], ([url, params]) =>
    fetcher(url, params)
  )

  return { gestionesData, error, isLoading, refresh }
}
