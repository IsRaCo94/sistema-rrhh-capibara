import { useSession } from '@/common/hooks'
import { Constantes } from '@/config'
import { useCallback, useState } from 'react'
import {
  CrearEditarEscalaSalarialCRUDType,
  EscalaSalarialCRUDType,
} from '../types'

type UseEscalasSalarialesMutationType = () => {
  crearActualizarEscalaSalarial: (
    idGestion: string,
    escalaSalarial: CrearEditarEscalaSalarialCRUDType
  ) => Promise<any>
  cambiarEstadoEscalaSalarial: (
    escalaSalarial: EscalaSalarialCRUDType
  ) => Promise<any>
  isLoading: boolean
}

export const useEscalasSalarialesMutation: UseEscalasSalarialesMutationType =
  () => {
    const apiUrl = `${Constantes.baseUrl}/admin/gestiones`
    const { sesionPeticion } = useSession()
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const obtenerApiUrl = useCallback(
      (
        idGestion: string,
        escalaSalarial:
          | EscalaSalarialCRUDType
          | CrearEditarEscalaSalarialCRUDType
      ) => {
        let urlBase = `${apiUrl}/${idGestion}/escalas-salariales`
        if (escalaSalarial.id) {
          urlBase += `/${escalaSalarial.id}`
        }
        return urlBase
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

    const crearActualizarEscalaSalarial = useCallback(
      async (
        idGestion: string,
        escalaSalarial: CrearEditarEscalaSalarialCRUDType
      ) => {
        return await manejarEstadoMutacion(async () => {
          const respuesta = await sesionPeticion({
            url: obtenerApiUrl(idGestion, escalaSalarial),
            method: escalaSalarial.id ? 'patch' : 'post',
            body: {
              ...escalaSalarial,
              haberMensual: parseFloat(escalaSalarial.haberMensual),
              nivelSalarial: parseInt(escalaSalarial.nivelSalarial.toString()),
              frecuencia: parseInt(escalaSalarial.frecuencia.toString()),
            },
          })
          return respuesta
        })
      },
      [sesionPeticion, obtenerApiUrl]
    )

    const cambiarEstadoEscalaSalarial = useCallback(
      async (escalaSalarial: EscalaSalarialCRUDType) => {
        return await manejarEstadoMutacion(async () => {
          const respuesta = await sesionPeticion({
            url: `${obtenerApiUrl(escalaSalarial.idGestion, escalaSalarial)}/cambiar-estado`,
            method: 'patch',
          })
          return respuesta
        })
      },
      [sesionPeticion, obtenerApiUrl]
    )

    return {
      crearActualizarEscalaSalarial,
      cambiarEstadoEscalaSalarial,
      isLoading,
    }
  }
