import { useAuth } from '@/context/auth'
import { useCallback, useEffect, useState } from 'react'
import { CasbinTypes } from '../types'

type UsePermisosType = (path: string) => CasbinTypes

export const usePermisos: UsePermisosType = (path: string) => {
  const { permisoUsuario } = useAuth()
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const obtenerPermisos = useCallback(async () => {
    const permisos = await permisoUsuario(path)
    setPermisos(permisos)
  }, [path, permisoUsuario])

  useEffect(() => {
    obtenerPermisos()
  }, [obtenerPermisos])

  return permisos
}
