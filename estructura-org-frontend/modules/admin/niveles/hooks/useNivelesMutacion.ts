import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback, useState } from 'react'
import { CrearEditarNivelCRUDType, NivelCRUDType } from '../nivelesCRUDTypes'

type UseNivelesMutacionType = () => {
  crearActualizarNivel: (
    idGestion: string,
    nivel: CrearEditarNivelCRUDType
  ) => Promise<any>
  cambiarEstadoNivel: (
    idGestion: string,
    nivel: CrearEditarNivelCRUDType
  ) => Promise<any>
  isLoading: boolean
}

export const useNivelesMutacion: UseNivelesMutacionType = () => {
  const apiUrl = `${Constantes.baseUrl}/admin/gestiones`
  const { sesionPeticion } = useSession()
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const obtenerApiUrl = useCallback(
    (idGestion: string, nivel: NivelCRUDType | CrearEditarNivelCRUDType) => {
      return `${apiUrl}/${idGestion}/niveles${nivel.id ? `/${nivel.id}` : ''}`
    },
    [apiUrl]
  )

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

  const crearActualizarNivel = useCallback(
    async (idGestion: string, nivel: CrearEditarNivelCRUDType) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: obtenerApiUrl(idGestion, nivel),
          method: nivel.id ? 'patch' : 'post',
          body: {
            ...nivel,
            grado: Number(nivel.grado),
          },
        })
        return respuesta
      })
    },
    [sesionPeticion, obtenerApiUrl]
  )

  const cambiarEstadoNivel = useCallback(
    async (idGestion: string, nivel: CrearEditarNivelCRUDType) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${obtenerApiUrl(idGestion, nivel)}/cambiar-estado`,
          method: 'patch',
        })
        return respuesta
      })
    },
    [sesionPeticion, obtenerApiUrl]
  )

  return {
    crearActualizarNivel,
    cambiarEstadoNivel,
    isLoading,
  }
}
