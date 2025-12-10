import { Box, Skeleton, Grid } from '@mui/material'

const FormSkeleton = () => {
  return (
    <Box
      sx={{
        width: '65vw',
        marginLeft: '-24px',
        marginRight: '-24px',
        padding: '2px',
      }}
    >
      <Skeleton variant="text" width="40%" height={40} sx={{ mb: 4, mr: 4 }} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={30}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={20}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={30}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={30}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12}>
          <Skeleton variant="rectangular" height={2} sx={{ mr: 4 }} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={30}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="text"
            width="70%"
            height={30}
            sx={{ mb: 1, mr: 4 }}
          />
          <Skeleton variant="rectangular" height={36} />
        </Grid>
        <Grid item xs={12}>
          <Skeleton variant="text" width="80%" height={30} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="60%" height={20} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" height={120} />
        </Grid>
      </Grid>
    </Box>
  )
}

export default FormSkeleton
