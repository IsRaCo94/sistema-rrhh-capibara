import { Box, Grid } from '@mui/material'
import React, { ReactNode } from 'react'

interface AccionesMobileProps {
  backgroud?: string
  childs: ReactNode[]
}
export const AccionesMobile = ({ childs, backgroud }: AccionesMobileProps) => {
  return (
    <Box
      sx={{
        background: backgroud,
        position: 'fixed',
        bottom: 0,
        right: 0,
        margin: 2,
        padding: 2,
      }}
    >
      <Grid container direction="column" spacing={1}>
        {childs.map((child, index) => (
          <React.Fragment key={`item-child-mobile-${index}`}>
            {child}
          </React.Fragment>
        ))}
      </Grid>
    </Box>
  )
}
