import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import { NivelCRUDType } from '../nivelesCRUDTypes'

interface ParamsType {
  pagina?: number
  limite?: number
  filtroNombre?: string
  filtroEstado?: string
}

type UseNivelesType = (
  idGestion: string | string[] | undefined,
  pagina?: number,
  limite?: number,
  filtroNombre?: string,
  filtroEstado?: string
) => {
  nivelesData: {
    filas: Array<NivelCRUDType>
    total: number
  }
  error: any
  isLoading: boolean
  refresh: () => Promise<any>
}

export const useNiveles: UseNivelesType = (
  idGestion: string | string[] | undefined,
  pagina: number = 1,
  limite: number = 10,
  filtroNombre: string = '',
  filtroEstado: string = ''
) => {
  const { sesionPeticion } = useSession()
  const url: string = `/gestiones/${idGestion}/niveles`

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const { pagina, limite, filtroNombre, filtroEstado } = params

      const paramsToSend = {
        pagina,
        limite,
        ...(filtroNombre && { filtro: filtroNombre }),
        ...(filtroEstado && { estado: filtroEstado }),
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}${url}`,
        params: paramsToSend,
      })

      return respuesta.datos
    },
    [sesionPeticion]
  )

  const {
    data: nivelesData,
    error,
    isLoading,
    mutate: refresh,
  } = useSWR(
    [
      url,
      {
        pagina,
        limite,
        filtroNombre,
        filtroEstado,
      },
    ],
    ([url, params]) => fetcher(url, params)
  )

  return { nivelesData, error, isLoading, refresh }
}
