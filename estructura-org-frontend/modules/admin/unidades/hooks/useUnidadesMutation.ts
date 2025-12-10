import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback, useState } from 'react'
import { CrearEditarUnidadOrganizacionalType } from '../types/unidadOrganizacionalCRUDType'

type UseUnidadesMutationType = () => {
  cambiarEstadoUnidadOrganizacional: (
    unidad: CrearEditarUnidadOrganizacionalType,
    idGestion: string
  ) => Promise<any>
  guardarActualizarUnidadOrganizacional: (
    unidad: CrearEditarUnidadOrganizacionalType,
    tipoEntidadRegional: boolean | undefined,
    organismoPadre: any,
    idGestion: string
  ) => Promise<any>
  isLoading: boolean
}

export const useUnidadesMutation: UseUnidadesMutationType = () => {
  const apiUrl = `${Constantes.baseUrl}/admin/gestiones`
  const { sesionPeticion } = useSession()
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const manejarEstadoMutacion = async <T>(peticion: () => Promise<T>) => {
    try {
      setIsLoading(true)
      const respuesta = await peticion()
      return respuesta
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const cambiarEstadoUnidadOrganizacional = useCallback(
    async (unidad: CrearEditarUnidadOrganizacionalType, idGestion: string) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${apiUrl}/${idGestion}/organigrama/${unidad.id}/cambiar-estado`,
          method: 'patch',
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  const guardarActualizarUnidadOrganizacional = useCallback(
    async (
      unidad: CrearEditarUnidadOrganizacionalType,
      tipoEntidadRegional: boolean | undefined,
      organismoPadre: any,
      idGestion: string
    ) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${apiUrl}/${idGestion}/organigrama${unidad?.id ? `/${unidad?.id}` : ''}`,
          method: unidad.id ? 'patch' : 'post',
          body: {
            ...unidad,
            idOrganismoPadre: unidad?.idOrganismoPadre?.value,
            idRegional: !tipoEntidadRegional ? null : unidad?.idRegional?.value,
            idOrganigrama: organismoPadre?.idOrganigrama,
            idNivel: unidad?.idNivel?.value,
            idGestion,
          },
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  return {
    cambiarEstadoUnidadOrganizacional,
    guardarActualizarUnidadOrganizacional,
    isLoading,
  }
}
