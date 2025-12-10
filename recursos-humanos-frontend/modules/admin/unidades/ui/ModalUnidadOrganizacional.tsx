import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { Button, DialogContent, Grid, Typography } from '@mui/material'

export interface ModalOrganismoType {
  unidadOrganizacional: nodoType | null
  accionCancelar: () => void
}
export const VistaModalUnidadOrganizacional = ({
  unidadOrganizacional,
  accionCancelar,
}: ModalOrganismoType) => {
  return (
    <>
      <DialogContent>
        {unidadOrganizacional && (
          <Grid
            container
            direction={'column'}
            justifyContent="space-evenly"
            spacing={2}
          >
            {unidadOrganizacional?.padre && (
              <Grid item xs={12} sm={12} md={12}>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    noWrap
                    sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                  >
                    Unidad Organizacional padre
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">
                    {(unidadOrganizacional?.padre?.nombre).toUpperCase()}
                  </Typography>
                </Grid>
              </Grid>
            )}
            <Grid item xs={12} sm={12} md={12}>
              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  color={'text.secondary'}
                  noWrap
                  sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                >
                  Nombre
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">
                  {(unidadOrganizacional?.nombre).toUpperCase()}
                </Typography>
              </Grid>
            </Grid>
            <Grid item container spacing={2} xs={12} sm={12} md={12}>
              <Grid item xs={12} sm={12} md={2}>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    noWrap
                    sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                  >
                    Sigla
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">
                    {(unidadOrganizacional?.sigla).toUpperCase()}
                  </Typography>
                </Grid>
              </Grid>
              <Grid item xs={12} sm={12} md={8}>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    noWrap
                    sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                  >
                    Nivel
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">
                    {(unidadOrganizacional?.nombreNivel).toUpperCase()}
                  </Typography>
                </Grid>
              </Grid>
              <Grid item xs={12} sm={12} md={2}>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    color={'text.secondary'}
                    noWrap
                    sx={{ flexGrow: 1, fontWeight: 'medium', mb: 1 }}
                  >
                    Grado
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2">
                    {unidadOrganizacional?.gradoNivel}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
