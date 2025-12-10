import { useSession } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import { UnidadOrganizacionalCRUDType } from '../types/unidadOrganizacionalCRUDType'
import { optionType } from '@/common/components/ui/form'
import { ordenFiltrado } from '@/common/utils/orden'

interface ParamsType {
  pagina?: number
  limite?: number
  filtroNombre?: string
  filtroEstado?: string
  filtroRegional?: optionType | undefined
  ordenCriterios?: Array<CriterioOrdenType>
}

type UseObtenerUnidadesType = (
  idGestion: string | string[] | undefined,
  tabIndex: number,
  pagina?: number,
  limite?: number,
  filtroNombre?: string,
  filtroEstado?: string,
  filtroRegional?: optionType | undefined,
  ordenCriterios?: Array<CriterioOrdenType>
) => {
  unidadesOrganizacionalesData: {
    filas: Array<UnidadOrganizacionalCRUDType>
    total: number
  }
  tipoEntidadRegional: boolean
  error: any
  isLoadingUnidades: boolean
  refreshUnidades: () => Promise<any>
}

export const useObtenerUnidades: UseObtenerUnidadesType = (
  idGestion,
  tabIndex,
  pagina = 1,
  limite = 10,
  filtroNombre = '',
  filtroEstado = '',
  filtroRegional,
  ordenCriterios = []
) => {
  const url: string = `${Constantes.baseUrl}/admin/gestiones/${idGestion}/organigrama`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const {
        pagina,
        limite,
        filtroNombre,
        filtroEstado,
        filtroRegional,
        ordenCriterios,
      } = params
      const paramsToSend = {
        pagina,
        limite,
        ...(filtroNombre && { filtro: filtroNombre }),
        ...(filtroEstado && { estado: filtroEstado }),
        ...(filtroRegional?.value.length == 0
          ? {}
          : { idRegional: filtroRegional?.value }),
        ...(ordenCriterios && ordenFiltrado(ordenCriterios).length !== 0
          ? { orden: ordenFiltrado(ordenCriterios).join(',') }
          : {}),
      }
      const respuesta = await sesionPeticion({
        url,
        params: paramsToSend,
      })
      return respuesta.datos
    },
    [sesionPeticion]
  )

  const shouldFetchData = tabIndex === 1
  const {
    data: unidadesOrganizacionalesData,
    error,
    isLoading: isLoadingUnidades,
    mutate: refreshUnidades,
  } = useSWR(
    shouldFetchData
      ? [
          url,
          {
            pagina,
            limite,
            filtroNombre,
            filtroEstado,
            filtroRegional,
            ordenCriterios,
          },
        ]
      : null,
    shouldFetchData ? ([url, params]) => fetcher(url, params) : null
  )

  return {
    unidadesOrganizacionalesData: unidadesOrganizacionalesData || {
      filas: [],
      total: 0,
    },
    tipoEntidadRegional: unidadesOrganizacionalesData
      ? unidadesOrganizacionalesData.filas[0]?.tipoEntidad === 'REGIONAL'
      : false,
    error,
    isLoadingUnidades,
    refreshUnidades,
  }
}
