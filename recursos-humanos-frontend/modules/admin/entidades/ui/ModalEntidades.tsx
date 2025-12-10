import {
  Card,
  CardContent,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material'
import { EntidadCRUDType } from '../types/entidadesCRUDTypes'

export interface ModalEntidadType {
  entidad?: Partial<EntidadCRUDType>
}

export const VistaModalEntidad = ({ entidad }: ModalEntidadType) => {
  return (
    <DialogContent>
      <Grid container>
        <Grid container>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <>
                  {entidad &&
                    Object.keys(entidad).map((key) => {
                      return (
                        <Grid
                          container
                          key={`${key}-ty-id`}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <>
                            <Typography
                              color="text.secondary"
                              variant={'subtitle2'}
                            >
                              {key}
                            </Typography>
                            <Typography
                              color="text.secondary"
                              variant={'subtitle2'}
                            >
                              {entidad[key as keyof EntidadCRUDType]}
                            </Typography>
                          </>
                        </Grid>
                      )
                    })}
                </>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>
    </DialogContent>
  )
}
