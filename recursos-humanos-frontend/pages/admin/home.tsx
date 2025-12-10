import CardModulos from '@/modules/admin/dashboard/ui/CardModulos'
import { Box, ButtonBase, Grid, Typography } from '@mui/material'
import type { NextPage } from 'next'
import { LayoutUser } from '../../common/components/layouts'
import { siteName, titleUpperCase } from '../../common/utils'
import { useAuth } from '../../context/auth'
import { useRouter } from 'next/router'
import React from 'react'
import CiudadanoDigital from './ciudadano-digital'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const Home: NextPage = () => {
  const router = useRouter()
  const { usuario, rolUsuario } = useAuth()
  return (
    <LayoutUser title={`Home - ${siteName()}`}>
      {rolUsuario && rolUsuario?.idRol === '10' ? (
        <>
          <CiudadanoDigital
            nombreUsuario={`${LibreriaCadena.capitalizarTexto(
              LibreriaCadena.concatenarElementos(
                [
                  usuario?.persona.nombres,
                  usuario?.persona.primerApellido,
                  usuario?.persona.segundoApellido,
                ],
                false
              )
            )}`}
          />
        </>
      ) : (
        <>
          <Grid
            container
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1 }}
          >
            <Grid item>
              <Typography
                variant={'h5'}
                noWrap={true}
                sx={{ flexGrow: 1, fontWeight: 'medium' }}
              >
                Bienvenid@ {titleUpperCase(usuario?.persona?.nombres ?? '')}{' '}
                {titleUpperCase(
                  usuario?.persona?.primerApellido ??
                    usuario?.persona?.segundoApellido ??
                    ''
                )}
              </Typography>
              <Typography variant={'subtitle2'}>
                {rolUsuario?.nombre}
              </Typography>
            </Grid>
          </Grid>
          <Grid container direction="row" alignItems="center" marginBottom={3}>
            <Grid container direction="row">
              {usuario?.roles
                .filter((ur) => ur.idRol == rolUsuario?.idRol)
                .map((rolUsuario, index) => (
                  <React.Fragment key={index}>
                    {rolUsuario.modulos.map((modulo, index1) => (
                      <Grid
                        container
                        direction="row"
                        key={`rolUsuario-${index}-${index1}`}
                      >
                        <Grid>
                          <Box height={'10px'} />
                          <Typography
                            variant="subtitle2"
                            fontSize={16}
                            fontWeight={600}
                          >
                            {modulo.label}
                          </Typography>
                          <Box height={'10px'} />
                        </Grid>
                        <Grid
                          container
                          direction="row"
                          spacing={{ xs: 2, md: 3 }}
                          columns={{ xs: 2, sm: 8, md: 12, xl: 12 }}
                        >
                          {modulo.subModulo.map((subModulo, index2) => (
                            <Grid
                              item
                              xs={3}
                              sm={4}
                              md={4}
                              key={`$subModulo-${index}-${index1}-${index2}`}
                            >
                              <ButtonBase
                                style={{
                                  display: 'block',
                                  textAlign: 'inherit',
                                  width: '100%',
                                }}
                                onClick={async () =>
                                  await router.push(subModulo.url)
                                }
                              >
                                <CardModulos
                                  titulo={subModulo.label}
                                  descripcion={
                                    subModulo.propiedades.descripcion
                                  }
                                  icono={subModulo.propiedades.icono}
                                />
                              </ButtonBase>
                            </Grid>
                          ))}
                        </Grid>
                      </Grid>
                    ))}
                  </React.Fragment>
                ))}
            </Grid>
          </Grid>
        </>
      )}
    </LayoutUser>
  )
}
export default Home
