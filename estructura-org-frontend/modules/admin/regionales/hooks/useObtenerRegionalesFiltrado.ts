import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import {
  RegionalEstado,
  RegionalType,
} from '../../unidades/types/unidadOrganizacionalCRUDType'

interface Regional extends RegionalType {
  color: string
}

type UseObtenerRegionalesFiltradoType = (
  idGestion: string | string[] | undefined,
  esEntidadRegional: boolean | undefined
) => {
  regionalesData: Array<Regional>

  error: any
  isLoadingRegionales: boolean
  refreshRegionales: () => Promise<any>
}

export const useObtenerRegionalesFiltrado: UseObtenerRegionalesFiltradoType = (
  idGestion,
  esEntidadRegional
) => {
  const url: string = `${Constantes.baseUrl}/admin/gestiones/${idGestion}/regionales`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string) => {
      const respuesta = await sesionPeticion({
        url,
        body: {
          estado: RegionalEstado.ACTIVO,
        },
      })
      return respuesta.datos.filas
    },
    [sesionPeticion]
  )

  const {
    data: regionalesData,
    error,
    isLoading: isLoadingRegionales,
    mutate: refreshRegionales,
  } = useSWR(esEntidadRegional ? url : null, fetcher)

  return {
    regionalesData: regionalesData || [],
    error,
    isLoadingRegionales,
    refreshRegionales,
  }
}
