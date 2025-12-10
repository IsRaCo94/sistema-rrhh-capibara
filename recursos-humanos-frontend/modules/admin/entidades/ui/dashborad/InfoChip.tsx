import { Icono } from '@/common/components/ui'
import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'

interface InfoPanelProps {
  texto: string
  icono: string
  valor: string
}

export const InfoChip = ({ texto, icono, valor }: InfoPanelProps) => {
  const theme = useTheme()
  const matches = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Grid item xs={12} mb={2}>
      <Box
        sx={{
          //   border: '2px solid red',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: theme.palette.background.paper,
          borderRadius: '15px',
          padding: { xs: '12px', sm: '16px', md: '20px' },
          boxShadow: 1,
          gap: { xs: 1.5, sm: 2 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            width: '100%',
            flex: 1,
          }}
        >
          <Box display={'flex'} alignItems={'center'} gap={2}>
            <Box
              sx={{
                backgroundColor: 'primary.main',
                borderRadius: '50%',
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icono
                sx={{
                  color: theme.palette.getContrastText(
                    theme.palette.primary.main
                  ),
                  fontSize: '20px',
                }}
              >
                {icono}
              </Icono>
            </Box>
            {!matches && (
              <Typography
                variant="subtitle2"
                sx={{
                  color: theme.palette.text.primary,
                  whiteSpace: 'nowrap',
                }}
              >
                {texto}
              </Typography>
            )}
          </Box>

          <Typography
            variant="subtitle2"
            sx={{
              color: theme.palette.text.secondary,
              textAlign: { xs: 'left', sm: 'right' },
              width: { xs: '100%', sm: 'auto' },
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {valor}
          </Typography>
        </Box>
      </Box>
    </Grid>
  )
}

export default InfoChip
