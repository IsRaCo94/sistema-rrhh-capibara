import { Icono } from '@/common/components/ui'
import {
  Avatar,
  Box,
  Card,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { ReactNode } from 'react'

interface InfoPanelProps {
  nombre: string
  sigla: string
  imagen: string
  acciones?: Array<ReactNode>
}

export const BannerEntidad = ({
  acciones = [],
  nombre,
  sigla,
  imagen,
}: InfoPanelProps) => {
  const theme = useTheme()

  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: xs || sm ? 'center' : 'end',
          alignItems: 'center',
          width: '100%',
          paddingTop: 2,
          mb: 2,
          mt: -4,
        }}
      >
        {acciones.map((accion, index) => (
          <div key={`accion-id-${index}`}>{accion}</div>
        ))}
      </Box>
      <Card
        sx={{
          boxShadow: 2,
          borderRadius: '14px',
          padding: { xs: '16px', sm: '20px', md: '24px' },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: { xs: 'center', sm: 'start' },
            gap: { xs: 2, sm: 3 },
            position: 'relative',
            zIndex: 1000,
          }}
        >
          <Avatar
            src={imagen}
            sx={{
              width: { xs: 100, sm: 130, md: 150 },
              height: { xs: 100, sm: 130, md: 150 },
              fontSize: { xs: '2em', sm: '2.5em', md: '3em' },
              bgcolor: theme.palette.primary.main,
              border: `6px solid ${theme.palette.grey[200]}`,
              flexShrink: 0,
            }}
          >
            <Icono
              fontSize="large"
              sx={{
                color: theme.palette.getContrastText(
                  theme.palette.primary.main
                ),
              }}
            >
              apartment
            </Icono>
          </Avatar>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'center', sm: 'flex-start' },
              justifyContent: 'center',
              marginLeft: { xs: 0, sm: '20px' },
              flexGrow: 1,
              textAlign: { xs: 'center', sm: 'left' },
              zIndex: 10,
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontSize: { xs: '22px', sm: '28px', md: '30px' },
                fontWeight: 500,
                wordBreak: 'break-word',
              }}
            >
              {nombre}
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                fontSize: { xs: '16px', sm: '18px' },
                fontWeight: 400,
                color: theme.palette.text.secondary,
                marginTop: '4px',
                wordBreak: 'break-word',
              }}
            >
              {sigla}
            </Typography>
          </Box>
        </Box>
      </Card>
    </>
  )
}

export default BannerEntidad
