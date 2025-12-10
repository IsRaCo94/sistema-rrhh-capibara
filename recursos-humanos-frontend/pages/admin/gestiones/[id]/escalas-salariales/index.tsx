import { LayoutUser } from '@/common/components/layouts'
import { siteName } from '@/common/utils'
import { TablaEscalasSalariales } from '@/modules/admin/escalas-salariales/ui'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui/GestionBreadcrumbs'
import { Box } from '@mui/material'
import { NextPage } from 'next'
import { useRouter } from 'next/router'

const EscalasSalariales: NextPage = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <LayoutUser title={`Escalas Salariales - ${siteName()}`}>
      <GestionBreadcrumbs seccion="Escalas Salariales" />
      <Box height={'10px'} />
      <TablaEscalasSalariales idGestion={id} />
    </LayoutUser>
  )
}
export default EscalasSalariales
