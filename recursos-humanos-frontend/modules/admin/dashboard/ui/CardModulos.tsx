import { Icono } from '@/common/components/ui'
import {
  Avatar,
  Card,
  CardActions,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'
import { CardModulosProps } from '../types/dashboardType'

const CardModulos = ({ titulo, descripcion, icono }: CardModulosProps) => {
  return (
    <Card
      sx={{
        boxShadow: 2,
        borderRadius: 3,
      }}
    >
      <CardContent
        sx={{
          pt: '12px',
          pb: '8px',
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                height: 50,
                width: 50,
                backgroundColor: 'primary.main',
              }}
            >
              <Icono color="inherit">{icono}</Icono>
            </Avatar>
            <Stack>
              <Typography
                variant="subtitle2"
                color="text"
                fontSize={15}
                fontWeight={600}
              >
                {titulo}
              </Typography>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontSize={13}
              >
                {descripcion}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
      <CardActions
        sx={{
          pt: 0,
          pb: 1,
          justifyContent: 'flex-end',
        }}
      ></CardActions>
    </Card>
  )
}
export default CardModulos
