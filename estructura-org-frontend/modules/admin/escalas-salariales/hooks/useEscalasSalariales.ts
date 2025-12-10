import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import { EscalaSalarialCRUDType } from '../types'
import { ordenFiltrado } from '@/common/utils/orden'
import { CriterioOrdenType } from '@/common/types/ordenTypes'

interface ParamsType {
  pagina?: number
  limite?: number
  filtroCargo?: string
  filtroEstado?: string
  filtroHaberMensual?: string
  ordenCriterios?: Array<CriterioOrdenType>
}

type UseEscalasSalarialesType = (
  idGestion: string | string[] | undefined,
  pagina?: number,
  limite?: number,
  filtroCargo?: string,
  filtroEstado?: string,
  filtroHaberMensual?: string,
  ordenCriterios?: Array<CriterioOrdenType>
) => {
  escalasSalarialesData: {
    filas: Array<EscalaSalarialCRUDType>
    total: number
  }
  error: any
  isLoading: boolean
  refresh: () => Promise<any>
}

export const useEscalasSalariales: UseEscalasSalarialesType = (
  idGestion: string | string[] | undefined,
  pagina: number = 1,
  limite: number = 10,
  filtroCargo: string = '',
  filtroEstado: string = '',
  filtroHaberMensual: string = '',
  ordenCriterios: Array<CriterioOrdenType> = []
) => {
  const { sesionPeticion } = useSession()
  const url: string = `/admin/gestiones/${idGestion}/escalas-salariales`

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const {
        pagina,
        limite,
        filtroCargo,
        filtroEstado,
        filtroHaberMensual,
        ordenCriterios,
      } = params

      const envioParametros = {
        pagina,
        limite,
        ...(filtroCargo && { cargo: filtroCargo }),
        ...(filtroEstado && { estado: filtroEstado }),
        ...(filtroHaberMensual && { haberMensual: filtroHaberMensual }),
        ...(ordenCriterios && ordenFiltrado(ordenCriterios).length !== 0
          ? { orden: ordenFiltrado(ordenCriterios).join(',') }
          : {}),
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}${url}`,
        params: envioParametros,
      })

      return respuesta.datos
    },
    [sesionPeticion]
  )

  const {
    data: escalasSalarialesData,
    error,
    isLoading,
    mutate: refresh,
  } = useSWR(
    [
      url,
      {
        pagina,
        limite,
        filtroCargo,
        filtroEstado,
        filtroHaberMensual,
        ordenCriterios,
      },
    ],
    ([url, params]) => fetcher(url, params)
  )
  return { escalasSalarialesData, error, isLoading, refresh }
}
