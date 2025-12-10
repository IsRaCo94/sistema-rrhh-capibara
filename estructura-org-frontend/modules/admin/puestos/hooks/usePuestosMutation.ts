import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback, useState } from 'react'
import {
  CrearEditarPuestoCRUDType,
  PuestoCRUDType,
} from '../types/puestosCRUDTypes'

type UsePuestosMutationType = () => {
  guardarActualizarPuesto: (
    puesto: CrearEditarPuestoCRUDType,
    idGestion: string
  ) => Promise<any>
  cambiarEstadoPuesto: (
    puesto: PuestoCRUDType,
    idGestion: string
  ) => Promise<any>
  isLoading: boolean
}

export const usePuestosMutation: UsePuestosMutationType = () => {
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

  const guardarActualizarPuesto = useCallback(
    async (puesto: CrearEditarPuestoCRUDType, idGestion: string) => {
      return await manejarEstadoMutacion(async () => {
        const respueta = await sesionPeticion({
          url: `${apiUrl}/${idGestion}/organigrama/${puesto.idUnidadOrganizacional}/puestos${puesto.id ? `/${puesto.id}` : ''}`,
          method: puesto.id ? 'patch' : 'post',
          body: {
            ...puesto,
            idEscalaSalarial: puesto.idEscalaSalarial.value,
          },
        })
        return respueta
      })
    },
    [sesionPeticion, apiUrl]
  )

  const cambiarEstadoPuesto = useCallback(
    async (puesto: PuestoCRUDType, idGestion: string) => {
      return await manejarEstadoMutacion(async () => {
        const respuesta = await sesionPeticion({
          url: `${apiUrl}/${idGestion}/organigrama/${puesto.unidadOrganizacional.id}/puestos/${puesto.id}/cambiar-estado`,
          method: 'patch',
        })
        return respuesta
      })
    },
    [sesionPeticion, apiUrl]
  )

  return {
    guardarActualizarPuesto,
    cambiarEstadoPuesto,
    isLoading,
  }
}
