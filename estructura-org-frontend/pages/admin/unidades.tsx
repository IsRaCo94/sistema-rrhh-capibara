import { LayoutUser } from '@/common/components/layouts'
import { TabUnidadesOrganizacionales } from '@/modules/admin/unidades/ui/TabUnidadesOrganizacionales'
import { NextPage } from 'next'

const UnidadOrganizacional: NextPage = () => {
  return (
    <>
      <LayoutUser>
        <TabUnidadesOrganizacionales />
      </LayoutUser>
    </>
  )
}
export default UnidadOrganizacional
