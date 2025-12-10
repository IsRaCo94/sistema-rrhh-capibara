import {
  Avatar,
  Box,
  Card,
  Chip,
  Grid,
  // IconButton,
  Menu,
  MenuItem,
  //  Tooltip,
  Typography,
} from '@mui/material'
import { PuestoSeleccionadoType } from './base-tree-types'
import { TreeNode } from 'react-organizational-chart'
import { convertBase64ToBlob } from '@/common/utils/images'
import { Icono } from '../Icono'
import { useState } from 'react'
import { TiposAdicionalesAsignacionPuesto } from '@/config'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { useThemeContext } from '@/context/ui/ThemeContext'

interface nodoPuestoProps {
  puesto: PuestoSeleccionadoType
  verPuestoSeleccionado: (puesto: PuestoSeleccionadoType) => void
}

const NodoPuesto = ({ puesto, verPuestoSeleccionado }: nodoPuestoProps) => {
  const { themeMode } = useThemeContext()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const cerrarMenuOpciones = () => {
    setAnchorEl(null)
  }
  // const desplegarMenuOpciones = (event: React.MouseEvent<HTMLElement>) => {
  //   setAnchorEl(event.currentTarget)
  // }

  return (
    <>
      <Menu
        id={`basic-menu`}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        open={Boolean(anchorEl)}
        onClose={cerrarMenuOpciones}
        autoFocus={false}
        sx={{ top: '-10px', left: '10px' }}
      >
        <MenuItem
          id={`cargos-organismo`}
          sx={{
            p: 1,
            ml: 0,
            '&.MuiButtonBase-root:hover': {
              bgcolor: 'transparent',
            },
          }}
          onClick={() => {
            if (puesto) {
              verPuestoSeleccionado(puesto)
            }
            cerrarMenuOpciones()
          }}
        >
          <Icono>badge</Icono>
          <Box width={'10px'} />
          <Typography variant={'subtitle2'}>Ver puesto</Typography>
        </MenuItem>
      </Menu>
      <TreeNode
        label={
          <Card
            elevation={2}
            sx={{
              borderRadius: '15px',
              padding: 1,
              minWidth: '200px',
              maxWidth: '200px',
            }}
          >
            <Box
              style={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Grid
                container
                justifyContent="center"
                alignItems="center"
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  verPuestoSeleccionado(puesto)
                }}
              >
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
                  <Grid container>
                    <Grid item xs={12}>
                      <Typography
                        variant="subtitle2"
                        fontSize={'10px'}
                        fontWeight={'600'}
                        sx={{ marginTop: '10px' }}
                      >
                        {puesto?.nombre}
                      </Typography>
                      <Typography
                        variant="subtitle2"
                        fontSize={'10px'}
                        fontWeight={'500'}
                        sx={{ marginTop: '5px' }}
                      >
                        {puesto?.escalaSalarial.cargo}
                      </Typography>
                      <Typography
                        variant="subtitle2"
                        fontSize={'10px'}
                        sx={{ marginTop: '5px' }}
                      >
                        Bs.{puesto?.escalaSalarial.haberMensual || '0.0'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
                <Grid
                  item
                  container
                  justifyContent="center"
                  alignItems="center"
                >
                  {typeof puesto.asignacion === 'string' ? (
                    <Grid
                      item
                      container
                      xs={12}
                      justifyContent="center"
                      alignItems="center"
                    >
                      <Box
                        key={`asignacion-${puesto.id}`}
                        sx={{
                          width: '100%',
                          position: 'relative',
                        }}
                      >
                        <Box sx={{ position: 'relative', top: 19, left: 74 }}>
                          <Avatar src={''} />
                        </Box>
                        <Card
                          sx={{
                            border:
                              themeMode === 'light'
                                ? '0.1em solid #e8e8e8'
                                : '0.1em solid #4f4e4d',
                            borderRadius: '10px',
                            height: '4vh',
                          }}
                        >
                          <Grid
                            container
                            justifyContent="center"
                            alignItems="center"
                            direction={'column'}
                            sx={{
                              pt: 1,
                              pb: 1,
                              pl: '2px',
                              pr: '2px',
                            }}
                          >
                            <Typography
                              variant={'subtitle2'}
                              fontSize={'10px'}
                              fontWeight={'600'}
                              sx={{ marginTop: '10px' }}
                            >
                              {puesto.asignacion}
                            </Typography>
                          </Grid>
                        </Card>
                      </Box>
                    </Grid>
                  ) : (
                    <Grid
                      item
                      container
                      xs={12}
                      justifyContent="center"
                      alignItems="center"
                    >
                      {puesto.asignacion.map((asignacion, index) => (
                        <Box
                          key={`asignacion${asignacion.id}-${index}`}
                          sx={{
                            width: '100%',
                            position: 'relative',
                          }}
                        >
                          <Box sx={{ position: 'relative', top: 19, left: 74 }}>
                            <Avatar
                              src={URL.createObjectURL(
                                convertBase64ToBlob(asignacion.funcionario.foto)
                              )}
                            />
                          </Box>
                          <Card
                            sx={{
                              border:
                                themeMode === 'light'
                                  ? '0.1em solid #e8e8e8'
                                  : '0.1em solid #4f4e4d',
                              borderRadius: '10px',
                            }}
                          >
                            <Grid
                              container
                              justifyContent="center"
                              alignItems="center"
                              direction={'column'}
                              sx={{
                                pt: 1,
                                pb: 1,
                                pl: '2px',
                                pr: '2px',
                              }}
                            >
                              <Typography
                                variant={'subtitle2'}
                                fontSize={'10px'}
                                fontWeight={'600'}
                                sx={{ marginTop: '10px' }}
                              >
                                {LibreriaCadena.concatenarElementos(
                                  [
                                    asignacion.funcionario.nombres,
                                    asignacion.funcionario.primerApellido,
                                    asignacion.funcionario.segundoApellido,
                                  ],
                                  true
                                )}
                              </Typography>
                              <Box>
                                {[
                                  TiposAdicionalesAsignacionPuesto.INTERINATO,
                                  TiposAdicionalesAsignacionPuesto.COMISION,
                                ].includes(
                                  asignacion.asignacion as TiposAdicionalesAsignacionPuesto
                                ) ? (
                                  <Chip
                                    label={
                                      <Typography
                                        fontSize={'10px'}
                                        fontWeight={'500'}
                                      >
                                        {asignacion.asignacion}
                                      </Typography>
                                    }
                                    color="primary"
                                    size="small"
                                  />
                                ) : (
                                  <Typography
                                    fontSize={'10px'}
                                    fontWeight={'500'}
                                    sx={{ marginTop: '2px' }}
                                  >
                                    {asignacion.asignacion}
                                  </Typography>
                                )}
                              </Box>
                              {asignacion.unidadOrganizacionalComision && (
                                <Typography
                                  fontSize={9}
                                  fontWeight={500}
                                  sx={{ mt: 1 }}
                                >
                                  {`${asignacion.unidadOrganizacionalComision.nombre} - ${asignacion.unidadOrganizacionalComision.sigla}`}
                                </Typography>
                              )}
                            </Grid>
                          </Card>
                        </Box>
                      ))}
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Box>
          </Card>
        }
      ></TreeNode>
    </>
  )
}
export default NodoPuesto
