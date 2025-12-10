import type { NextPage } from 'next'
import VistaMisAsistencias from '@/modules/admin/mis-asistencias/ui/VistaMisAsistencias'
import { LayoutUser } from '../../../common/components/layouts'
import { siteName } from '../../../common/utils'
import { useAuth } from '@/context/auth'
import { FullScreenLoading } from '@/common/components/ui/FullScreenLoading'

const Asistencia: NextPage = () => {
  const { usuario } = useAuth()
  if (!usuario) return <FullScreenLoading />
  return (
    <LayoutUser title={`Mi Asistencia - ${siteName()}`}>
      <VistaMisAsistencias idUsuario={usuario?.id} />
    </LayoutUser>
  )
}
export default Asistencia
