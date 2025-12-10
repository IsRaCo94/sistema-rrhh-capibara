import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'

type UseObtenerOrganigramaType = (
  idGestion: string | string[] | undefined,
  tabIndex: number
) => {
  organigramaData: nodoType
  tipoEntidadRegional: boolean
  error: any
  isSuccess: boolean
  isLoadingOrganigrama: boolean
  refreshOrganigrama: () => Promise<any>
}

export const useObtenerOrganigrama: UseObtenerOrganigramaType = (
  idGestion,
  tabIndex
) => {
  const url: string = `${Constantes.baseUrl}/gestiones/${idGestion}/organigrama/vista`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string) => {
      if (!idGestion) return []
      const respuesta = await sesionPeticion({
        url,
      })
      return respuesta.datos
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sesionPeticion]
  )

  const shouldFetchData = tabIndex === 0

  const {
    data: organigramaData,
    error,
    isLoading: isLoadingOrganigrama,
    mutate: refreshOrganigrama,
  } = useSWR(shouldFetchData ? url : null, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    revalidateOnMount: true,
  })

  return {
    organigramaData: organigramaData || {},
    tipoEntidadRegional: organigramaData?.tipoEntidad === 'REGIONAL',
    error,
    isSuccess: !error && !isLoadingOrganigrama,
    isLoadingOrganigrama,
    refreshOrganigrama,
  }
}
