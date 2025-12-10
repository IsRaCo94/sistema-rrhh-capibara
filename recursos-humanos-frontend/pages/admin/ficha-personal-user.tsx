import type { NextPage } from 'next'
import { Button, Grid } from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { InterpreteMensajes, siteName } from '../../common/utils'
import { ModalFichaPersonal } from '../../modules/admin/usuarios/ui'
import { useAlerts, useSession } from '../../common/hooks'
import { useEffect, useState } from 'react'
import { Constantes, Roles } from '../../config'
import { UsuarioCRUDType } from '../../modules/admin/usuarios/types/usuariosCRUDTypes'
import { imprimir } from '../../common/utils/imprimir'
import { FullScreenLoading } from '../../common/components/ui/FullScreenLoading'

const FichaPersonalUser: NextPage = () => {
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState<boolean>(true)
  const { Alerta } = useAlerts()
  const [usuarioEdicion, setUsuarioEdicion] = useState<
    UsuarioCRUDType | undefined | null
  >()
  const { estaAutenticado, rolUsuario } = useAuth()
  const obtenerUsuariosPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar/listar-un-usuario`,
      })

      setUsuarioEdicion(respuesta?.datos)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (estaAutenticado)
      obtenerUsuariosPeticion()
        .catch(() => {})
        .finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])
  return (
    <>
      <LayoutUser title={`Datos Laborales - ${siteName()}`}>
        <Grid container direction="row">
          {!usuarioEdicion && !loading && (
            <Grid
              item
              container
              xs={12}
              direction="row"
              justifyContent="center"
              alignItems="center"
              height={600}
            >
              {' '}
              <Button variant="contained" onClick={obtenerUsuariosPeticion}>
                Intentar nuevamente
              </Button>
            </Grid>
          )}
          {loading ? (
            <Grid
              container
              direction="row"
              justifyContent="center"
              alignItems="center"
            >
              <FullScreenLoading />
            </Grid>
          ) : (
            <>
              {estaAutenticado &&
                usuarioEdicion &&
                rolUsuario?.idRol === Roles.USUARIO && (
                  <ModalFichaPersonal
                    FichaPersonal={usuarioEdicion}
                    functionRefresh={obtenerUsuariosPeticion}
                  />
                )}
            </>
          )}
        </Grid>
      </LayoutUser>
    </>
  )
}

export default FichaPersonalUser
