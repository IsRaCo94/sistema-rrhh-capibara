import { Box, Grid, useMediaQuery, useTheme } from '@mui/material'
import Head from 'next/head'
import { FC, PropsWithChildren } from 'react'

import { NavbarUser } from '../ui'
import Toolbar from '@mui/material/Toolbar'
import { useSidebar } from '../../../context/ui'
import { siteName } from '../../utils'

interface Props {
  title?: string
}

export const LayoutUser: FC<PropsWithChildren<Props>> = ({
  title = siteName(),
  children,
}) => {
  const { sideMenuOpen } = useSidebar()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Grid container spacing={0} direction="column" alignItems={'flex-end'}>
      <Grid
        container
        spacing={0}
        direction="column"
        alignItems="center"
        justifyContent="center"
        justifyItems={'center'}
      >
        <Box sx={{ display: 'flex' }}>
          <Head>
            <title>{title}</title>
          </Head>
          <NavbarUser />
        </Box>
        <Box
          component="main"
          sx={{
            width: {
              xs: '100%',
              sm: '100%',
              md: '90%',
              lg: sideMenuOpen ? '80%' : '92%',
              xl: sideMenuOpen ? '85%' : '95%',
            },
            display: 'flex',
            flexDirection: 'column',
            ml: {
              xs: '0',
              sm: '0',
              md: '80px',
              lg: sideMenuOpen ? '230px' : '65px',
              xl: sideMenuOpen ? '220px' : '70px',
            },
            transition: 'all 0.2s ease-out !important',
          }}
        >
          <Toolbar />
          <Grid
            container
            spacing={0}
            direction="column"
            alignItems="center"
            justifyContent="initial"
            justifyItems={'center'}
            sx={{
              minHeight: '80vh',
              marginLeft: xs ? '' : '10px',
            }}
          >
            <div
              style={{
                height: '75vh',
                width: xs || sm ? '90%' : '95%',
              }}
            >
              <Box height={'30px'} />
              {children}
            </div>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  )
}
