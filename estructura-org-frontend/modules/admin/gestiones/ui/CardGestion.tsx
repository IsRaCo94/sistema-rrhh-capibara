import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ReactNode } from 'react'

export interface CardGestionType {
  children: ReactNode
  titulo: string
}

export const CardGestion = ({ children, titulo }: CardGestionType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Grid>
      <Card
        variant="outlined"
        sx={{
          mt: 1,
          borderRadius: 3,
          bgcolor: 'background.paper',
        }}
        elevation={2}
      >
        <CardContent
          sx={{
            p: 0,
            m: 0,
          }}
        >
          <Box sx={{ height: 320, display: 'flex', flexDirection: 'column' }}>
            <Box
              sx={{
                marginBottom: 0.5,
                bgcolor: '#2323',
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 1,
              }}
            >
              <Typography variant={xs ? 'subtitle2' : 'h6'}>
                Periodo {titulo}
              </Typography>
            </Box>
            <Box
              sx={{
                flex: '1 1 auto',
                overflowX: 'hidden',
                overflowY: 'auto',
                scrollbarWidth: 'thin',
                padding: 2,
                scrollbarColor: (theme) =>
                  `${theme.palette.primary.main} ${theme.palette.background.paper}`,
              }}
            >
              {children}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  )
}
