import type { NextPage } from 'next'
import { siteName } from '../../../common/utils/utilidades'
import { LayoutUser } from '../../../common/components/layouts/LayoutUser'
import { Solicitud } from '../../../modules/admin/permisos/ui/Solicitud'

const Permisos: NextPage = () => {
  return (
    <>
      <LayoutUser title={`Bandeja de Solicitudes de Salida - ${siteName()}`}>
        <Solicitud />
      </LayoutUser>
    </>
  )
}
export default Permisos
