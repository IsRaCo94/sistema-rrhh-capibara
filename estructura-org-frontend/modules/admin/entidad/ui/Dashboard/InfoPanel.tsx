import { Grid, Typography } from '@mui/material'

interface InfoPanelProps {
  texto: string
  valor: string
}

export const InfoItem = ({ texto, valor }: InfoPanelProps) => {
  return (
    <Grid
      container
      spacing={1}
      alignItems="center"
      sx={{
        py: 1.2,
        px: 1,
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      <Grid item xs={6}>
        <Typography
          variant="body2"
          component="span"
          sx={{
            fontWeight: 400,
            fontSize: { xs: '13.5px', md: '14.5px' },
            letterSpacing: 0.2,
          }}
        >
          {texto}
        </Typography>
      </Grid>

      <Grid item xs={6} sx={{ textAlign: 'right' }}>
        <Typography
          variant="body2"
          component="span"
          sx={{
            fontWeight: 600,
            fontSize: { xs: '14.5px', md: '15.5px' },
          }}
        >
          {valor}
        </Typography>
      </Grid>
    </Grid>
  )
}

export default InfoItem
