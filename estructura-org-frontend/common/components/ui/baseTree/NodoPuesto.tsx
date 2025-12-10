import { Avatar, Box, Card, Grid, Typography } from '@mui/material'
import { puestoType } from './base-tree-types'
import { TreeNode } from 'react-organizational-chart'

interface nodoPuestoProps {
  puesto: puestoType
}

const NodoPuesto = ({ puesto }: nodoPuestoProps) => {
  return (
    <TreeNode
      label={
        <Card
          elevation={2}
          sx={{
            borderRadius: '15px',
            padding: 1,
            minWidth: '150px',
            maxWidth: '150px',
          }}
        >
          <Box
            style={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Grid container justifyContent="center" alignItems="center">
              <Box
                sx={{
                  width: '100%',
                  position: 'relative',
                }}
                display={'flex'}
                flexDirection={'column'}
                justifyContent={'space-between'}
                alignItems={'center'}
              >
                <Avatar />
                <Typography
                  variant="subtitle2"
                  fontSize={'10px'}
                  fontWeight={'600'}
                  sx={{
                    marginTop: '10px',
                  }}
                >
                  {puesto?.nombre}
                </Typography>
                <Typography
                  variant="subtitle2"
                  fontSize={'10px'}
                  fontWeight={'500'}
                  sx={{
                    marginTop: '5px',
                  }}
                >
                  {puesto?.cargo}
                </Typography>
                <Typography
                  variant="subtitle2"
                  fontSize={'10px'}
                  sx={{
                    marginTop: '5px',
                  }}
                >
                  Bs.{puesto?.haberMensual || '0.0'}
                </Typography>
              </Box>
            </Grid>
          </Box>
        </Card>
      }
    ></TreeNode>
  )
}
export default NodoPuesto
