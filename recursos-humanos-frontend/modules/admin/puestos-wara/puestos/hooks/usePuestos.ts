import { useSession } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { Constantes } from '@/config'
import { useCallback } from 'react'
import useSWR, { mutate } from 'swr'
import { ordenFiltrado } from '@/common/utils/order'
import {
  PuestoSeleccionadoType,
  puestoConVariasAsignacionesType,
} from '@/common/components/ui/baseTree/base-tree-types'

interface ParamsType {
  pagina?: number
  limite?: number
  filtroNombre?: string
  filtroEstado?: string
  filtroFuncionario?: string
  ordenCriterios?: Array<CriterioOrdenType>
  idPuesto?: string | null
}

type UsePuestosType = (
  idGestion: string | string[] | undefined,
  idUnidadOrganizacional: string | string[] | undefined,
  filtroNombre?: string,
  filtroEstado?: string,
  filtroFuncionario?: string,
  ordenCriterios?: Array<CriterioOrdenType>,
  pagina?: number,
  limite?: number,
  puestoSeleccionado?: PuestoSeleccionadoType | null
) => {
  puestosData: {
    filas: Array<puestoConVariasAsignacionesType>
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
  filtroFuncionario: string = '',
  ordenCriterios: Array<CriterioOrdenType> = [],
  pagina: number | undefined,
  limite: number | undefined,
  puestoSeleccionado: PuestoSeleccionadoType | undefined | null
) => {
  const url: string = `/gestiones/${idGestion}/organigrama/${
    puestoSeleccionado
      ? puestoSeleccionado.idUnidadPadre
      : idUnidadOrganizacional
  }/puestos`
  const { sesionPeticion } = useSession()

  const fetcher = useCallback(
    async (url: string, params: ParamsType) => {
      const {
        pagina,
        limite,
        filtroNombre,
        filtroEstado,
        filtroFuncionario,
        ordenCriterios,
        idPuesto,
      } = params

      const paramsToSend = {
        ...(pagina && { pagina }),
        ...(limite && { limite }),
        ...(idPuesto && { idPuesto }),
        ...(filtroNombre && { nombre: filtroNombre }),
        ...(filtroEstado && { estado: filtroEstado }),
        ...(filtroFuncionario && { funcionario: filtroFuncionario }),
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
        filtroFuncionario,
        ordenCriterios,
        ...(puestoSeleccionado && { idPuesto: puestoSeleccionado.id }),
      },
    ],
    ([url, params]) => fetcher(url, params)
  )
  mutate(
    fetcher(url, {
      pagina,
      limite,
      filtroNombre,
      filtroEstado,
      filtroFuncionario,
      ordenCriterios,
      ...(puestoSeleccionado && { idPuesto: puestoSeleccionado.id }),
    })
  )
  return { puestosData, error, isLoading, refresh }
}
