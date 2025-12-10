import type { NextPage } from 'next'
import { LayoutUser } from '../../../common/components/layouts'
import { siteName } from '../../../common/utils'
import { TablaMultiSeleccion } from '../../../modules/admin/asignacion-horarios/ui/TablaMultiSeleccion'
const DesignacionHorarios: NextPage = () => {
  return (
    <>
      <LayoutUser title={`Asignación de Horarios - ${siteName()}`}>
        <TablaMultiSeleccion />
      </LayoutUser>
    </>
  )
}
export default DesignacionHorarios
