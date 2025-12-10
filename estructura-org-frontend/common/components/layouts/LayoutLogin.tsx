import { Box, CssBaseline } from '@mui/material'
import Head from 'next/head'
import { FC, PropsWithChildren } from 'react'
import { siteName } from '../../utils'

interface Props {
  title?: string
}

export const LayoutLogin: FC<PropsWithChildren<Props>> = ({
  title = siteName(),
  children,
}) => {
  return (
    <Box sx={{ display: 'flex' }}>
      <Head>
        <title>{title}</title>
      </Head>
      <Box component="main" sx={{ flexGrow: 1 }}>
        <CssBaseline />
        {children}
      </Box>
    </Box>
  )
}
