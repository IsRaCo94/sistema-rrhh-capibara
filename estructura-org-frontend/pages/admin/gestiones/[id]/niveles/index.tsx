import { LayoutUser } from '@/common/components/layouts'
import { siteName } from '@/common/utils'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui'
import { TablaNiveles } from '@/modules/admin/niveles/ui/TablaNiveles'
import { Box } from '@mui/material'
import { NextPage } from 'next'
import { useRouter } from 'next/router'

const EscalasSalariales: NextPage = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <LayoutUser title={`Niveles - ${siteName()}`}>
      <GestionBreadcrumbs seccion="Niveles" />
      <Box height={'10px'} />
      <TablaNiveles idGestion={id} />
    </LayoutUser>
  )
}
export default EscalasSalariales
