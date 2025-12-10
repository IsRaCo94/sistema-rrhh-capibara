import { useSession } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import { ordenFiltrado } from '@/common/utils/order'
import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'

interface ParamsType {
  pagina?: number
  limite?: number
  filtroNombre?: string
  filtroEstado?: string
  ordenCriterios?: Array<CriterioOrdenType>
}

type UsePuestosType = (
  idGestion: string | string[] | undefined,
  idUnidadOrganizacional: string | string[] | undefined,
  filtroNombre?: string,
  filtroEstado?: string,
  ordenCriterios?: Array<CriterioOrdenType>,
  pagina?: number,
  limite?: number
) => {
  puestosData: {
    filas: Array<puestoType>
    total: number
  }
  error: any
  isLoading: boolean
  refresh: () => Promise<any>
}

export const usePuestos: UsePuestosType = (
  idGestion: string | string[] | undefined,
  idUnidadOrganizacional: string | string[] | undefined,
  filtroNombre: string = '',
  filtroEstado: string = '',
  ordenCriterios: Array<CriterioOrdenType> = [],
  pagina: number | undefined,
  limite: number | undefined
) => {
  const url: string = `/gestiones/${idGestion}/organigrama/${idUnidadOrganizacional}/puestos`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const { pagina, limite, filtroNombre, filtroEstado, ordenCriterios } =
        params

      const paramsToSend = {
        ...(pagina && { pagina }),
        ...(limite && { limite }),
        ...(filtroNombre && { nombre: filtroNombre }),
        ...(filtroEstado && { estado: filtroEstado }),
        ...(ordenCriterios && ordenFiltrado(ordenCriterios).length !== 0
          ? { orden: ordenFiltrado(ordenCriterios).join(',') }
          : {}),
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
    data: puestosData,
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
        ordenCriterios,
      },
    ],
    ([url, params]) => fetcher(url, params)
  )

  return { puestosData, error, isLoading, refresh }
}
