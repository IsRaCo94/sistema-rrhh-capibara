import { useSession } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { ordenFiltrado } from '@/common/utils/orden'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import { PuestoCRUDType } from '../types/puestosCRUDTypes'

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
  pagina?: number,
  limite?: number,
  filtroNombre?: string,
  filtroEstado?: string,
  ordenCriterios?: Array<CriterioOrdenType>
) => {
  puestosData: {
    filas: Array<PuestoCRUDType>
    total: number
  }
  error: any
  isLoading: boolean
  refresh: () => Promise<any>
}

export const usePuestos: UsePuestosType = (
  idGestion: string | string[] | undefined,
  idUnidadOrganizacional: string | string[] | undefined,
  pagina: number = 1,
  limite: number = 10,
  filtroNombre: string = '',
  filtroEstado: string = '',
  ordenCriterios: Array<CriterioOrdenType> = []
) => {
  const url: string = `/admin/gestiones/${idGestion}/organigrama/${idUnidadOrganizacional}/puestos`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const { pagina, limite, filtroNombre, filtroEstado, ordenCriterios } =
        params

      const paramsToSend = {
        pagina,
        limite,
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
