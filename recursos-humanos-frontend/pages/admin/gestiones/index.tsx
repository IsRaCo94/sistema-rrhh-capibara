import { LayoutUser } from '@/common/components/layouts'
import { siteName } from '@/common/utils'
import { VistaGestion } from '@/modules/admin/gestiones/ui/VistaGestion'
import { NextPage } from 'next'

const Gestiones: NextPage = () => {
  return (
    <LayoutUser title={`Gestiones - ${siteName()}`}>
      <VistaGestion />
    </LayoutUser>
  )
}

export default Gestiones
