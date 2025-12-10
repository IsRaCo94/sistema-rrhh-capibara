import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR from 'swr'
import {
  UnidadOrganizacionalEstado,
  UnidadType,
} from '../types/unidadOrganizacionalCRUDType'

type UseObtenerUnidadesSinPadreType = (
  idGestion: string | string[] | undefined,
  filtroNombre?: string
) => {
  unidadesSinPadreData: Array<UnidadType>
  tipoEntidadRegional: boolean
  error: any
  isLoadingUnidadesSinPadre: boolean
  refreshUnidadesSinPadre: () => Promise<any>
}

export const useObtenerUnidadesSinPadre: UseObtenerUnidadesSinPadreType = (
  idGestion,
  filtroNombre
) => {
  const url: string = `${Constantes.baseUrl}/admin/gestiones/${idGestion}/organigrama/unidades`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string, filtroNombre: string | undefined) => {
      const respuesta = await sesionPeticion({
        url,
        body: {
          ...(filtroNombre && { filtro: filtroNombre }),
          estado: UnidadOrganizacionalEstado.ACTIVO,
          ocultarPadre: 'ocultar',
        },
      })
      return respuesta.datos.filas
    },
    [sesionPeticion]
  )

  const {
    data: unidadesSinPadreData,
    error,
    isLoading: isLoadingUnidadesSinPadre,
    mutate: refreshUnidadesSinPadre,
  } = useSWR([url, filtroNombre], ([url, filtroNombre]) =>
    fetcher(url, filtroNombre)
  )

  return {
    unidadesSinPadreData: unidadesSinPadreData || [],
    tipoEntidadRegional: unidadesSinPadreData
      ? unidadesSinPadreData[0].tipoEntidad === 'REGIONAL'
      : false,
    error,
    isLoadingUnidadesSinPadre,
    refreshUnidadesSinPadre,
  }
}
