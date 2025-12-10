import { Card, CardContent, Divider, Grid, Skeleton } from '@mui/material'

export const SkeletonCardGestiones = () => {
  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        m: 2,
        mt: 1,
        borderRadius: 2,
        bgcolor: 'background.paper',
      }}
    >
      <CardContent
        sx={{
          p: 0,
          m: 0,
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Skeleton variant="text" width="100%" height={50} />
          </Grid>
        </Grid>
        <Divider sx={{ mt: 2, mb: 2 }} />
        <Grid container spacing={2}>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
        </Grid>
        <Divider sx={{ mt: 2, mb: 2 }} />
        <Grid container spacing={2}>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
          <Grid item xs={4} sm={6} md={4}>
            <Skeleton variant="rounded" width="100%" height={30} />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
