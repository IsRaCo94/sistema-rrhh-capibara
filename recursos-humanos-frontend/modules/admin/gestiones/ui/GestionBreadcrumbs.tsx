import { Icono } from '@/common/components/ui'
import { Breadcrumbs, Link as LinkMui, Typography } from '@mui/material'
import Link from 'next/link'

export const GestionBreadcrumbs = ({ seccion }: { seccion: string }) => {
  return (
    <Breadcrumbs separator=">">
      <LinkMui
        href="/admin/gestiones"
        underline="hover"
        color="inherit"
        component={Link}
        sx={{
          display: 'flex',
          alignItems: 'center',
          ':hover': {
            color: 'primary.main',
          },
        }}
      >
        <Icono sx={{ marginRight: '10px' }} color="inherit" fontSize="inherit">
          event
        </Icono>
        Gestiones
      </LinkMui>
      <Typography color="textPrimary">{seccion}</Typography>
    </Breadcrumbs>
  )
}
