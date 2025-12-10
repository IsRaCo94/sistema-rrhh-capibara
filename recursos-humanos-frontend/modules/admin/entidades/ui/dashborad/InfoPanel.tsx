import { Grid, Typography } from '@mui/material'

interface InfoPanelProps {
  texto: string
  valor: string
}

export const InfoItem = ({ texto, valor }: InfoPanelProps) => {
  return (
    <Grid
      container
      alignItems="center"
      sx={{
        py: 1,
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      <Grid item xs={6}>
        <Typography
          variant="subtitle2"
          color={'text.secondary'}
          sx={{
            letterSpacing: 0.2,
          }}
        >
          {texto}
        </Typography>
      </Grid>

      <Grid item xs={6} sx={{ textAlign: 'right' }}>
        <Typography variant="subtitle2">{valor}</Typography>
      </Grid>
    </Grid>
  )
}

export default InfoItem
