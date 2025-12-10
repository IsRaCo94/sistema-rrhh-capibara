import type { NextPage } from 'next'
import { useAuth } from '../../../context/auth'
import { LayoutUser } from '../../../common/components/layouts'
import { useEffect, useState } from 'react'
import { CasbinTypes } from '../../../common/types'
import { InterpreteMensajes, siteName } from '../../../common/utils'
import { Constantes } from '../../../config'

import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { ScreenToken } from '../../../modules/admin/token/screnToke'
import { RolType } from '../../../modules/admin/usuarios/types/usuariosCRUDTypes'

const Gestiones: NextPage = () => {
  const [rolesData, setRolesData] = useState<RolType[]>([])

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const router = useRouter()

  const obtenerRolesPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/roles/todos`,
      })
      if (respuesta.datos.filas) {
        setRolesData(
          respuesta.datos.filas.filter((rol: RolType) => rol.id === '7')
        )
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerRolesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  return (
    <>
      <LayoutUser title={`token - ${siteName()}`}>
        {permisos.create && <ScreenToken arroyRoles={rolesData} />}
      </LayoutUser>
    </>
  )
}

export default Gestiones
