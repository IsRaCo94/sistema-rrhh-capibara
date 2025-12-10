import { LayoutUser } from '@/common/components/layouts'
import { siteName } from '@/common/utils'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui/GestionBreadcrumbs'
import { TabUnidadesOrganizacionales } from '@/modules/admin/unidades/ui/TabUnidadesOrganizacionales'

const Organigramas = () => {
  return (
    <LayoutUser title={`Organigramas - ${siteName()}`}>
      <GestionBreadcrumbs seccion="Organigramas" />
      <TabUnidadesOrganizacionales />
    </LayoutUser>
  )
}
export default Organigramas
