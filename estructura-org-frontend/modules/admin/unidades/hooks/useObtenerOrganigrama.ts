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
  const url: string = `${Constantes.baseUrl}/admin/gestiones/${idGestion}/organigrama/vista`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string) => {
      const respuesta = await sesionPeticion({
        url,
      })
      return respuesta.datos
    },
    [sesionPeticion]
  )

  const shouldFetchData = tabIndex === 0

  const {
    data: organigramaData,
    error,
    isLoading: isLoadingOrganigrama,
    mutate: refreshOrganigrama,
  } = useSWR(shouldFetchData ? url : null, fetcher)

  return {
    organigramaData: organigramaData || {},
    tipoEntidadRegional: organigramaData?.tipoEntidad === 'REGIONAL',
    error,
    isSuccess: !error && !isLoadingOrganigrama,
    isLoadingOrganigrama,
    refreshOrganigrama,
  }
}
