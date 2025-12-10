import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback, useState } from 'react'
import { ClonarGestionTypePeticion, GestionCRUDType } from '../types'

type UseGestionesMutationType = () => {
  crearGestion: (gestion: GestionCRUDType) => Promise<any>
  cambiarEstadoGestion: (gestionEstado: {
    id: string
    estado: string
  }) => Promise<any>
  clonarGestion: (
    gestionId: string,
    clonarGestion: ClonarGestionTypePeticion
  ) => Promise<any>
  isLoading: boolean
}

export const useGestionesMutation: UseGestionesMutationType = () => {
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

  const crearGestion = useCallback(
    async (gestion: GestionCRUDType) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: apiUrl,
          method: 'POST',
          body: gestion,
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  const cambiarEstadoGestion = useCallback(
    async (gestionEstado: { id: string; estado: string }) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${apiUrl}/${gestionEstado.id}/${
            gestionEstado.estado == 'ACTIVO' ? `inactivacion` : `activacion`
          }`,
          method: 'patch',
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  const clonarGestion = useCallback(
    async (gestionId: string, clonarGestion: ClonarGestionTypePeticion) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${apiUrl}/${gestionId}/clonar`,
          method: 'POST',
          body: clonarGestion,
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  return {
    crearGestion,
    cambiarEstadoGestion,
    clonarGestion,
    isLoading,
  }
}
