import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'

import { NivelCRUDType, NivelEstado } from '../../niveles/nivelesCRUDTypes'

type UseObtenerRegionalesFiltradoType = (
  idGestion: string | string[] | undefined
) => {
  nivelesData: Array<NivelCRUDType>
  error: any
  isLoadingNiveles: boolean
  refreshNiveles: () => Promise<any>
}

export const useObtenerNivelesFiltrado: UseObtenerRegionalesFiltradoType = (
  idGestion
) => {
  const url: string = `${Constantes.baseUrl}/admin/gestiones/${idGestion}/niveles`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string) => {
      const respuesta = await sesionPeticion({
        url,
        body: {
          estado: NivelEstado.ACTIVO,
        },
      })
      return respuesta.datos.filas
    },
    [sesionPeticion]
  )

  const {
    data: nivelesData,
    error,
    isLoading: isLoadingNiveles,
    mutate: refreshNiveles,
  } = useSWR(url, fetcher)

  return {
    nivelesData: nivelesData || [],
    error,
    isLoadingNiveles,
    refreshNiveles,
  }
}
