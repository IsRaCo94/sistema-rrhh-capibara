import { LayoutUser } from '@/common/components/layouts'
import { siteName } from '@/common/utils'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui/GestionBreadcrumbs'
import { TablaNiveles } from '@/modules/admin/niveles/ui/TablaNiveles'
import { Box } from '@mui/material'
import { NextPage } from 'next'
import { useRouter } from 'next/router'

const Niveles: NextPage = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <LayoutUser title={`Escalas Salariales - ${siteName()}`}>
      <GestionBreadcrumbs seccion="Escalas Salariales" />
      <Box height={'10px'} />
      <TablaNiveles idGestion={id} />
    </LayoutUser>
  )
}
export default Niveles
