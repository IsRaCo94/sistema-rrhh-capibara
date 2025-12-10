import type { NextPage } from 'next'
import { LayoutLogin } from '../../common/components/layouts'
import { delay, InterpreteMensajes, siteName } from '../../common/utils'
import { useFullScreenLoading } from '../../context/ui'
import { useEffect } from 'react'
import { useAlerts } from '../../common/hooks'
import InicioSesion from '@/common/components/login/InicioSesion'

const Index: NextPage = () => {
  const { Alerta } = useAlerts()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const obtenerEstado = async () => {
    try {
      mostrarFullScreen()
      await delay(1000)
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      ocultarFullScreen()
    }
  }

  useEffect(() => {
    obtenerEstado().then(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <LayoutLogin title={siteName()}>
      <InicioSesion />
    </LayoutLogin>
  )
}

export default Index
