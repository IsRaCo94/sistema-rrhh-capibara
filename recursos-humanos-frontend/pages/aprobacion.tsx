import {
  Alert,
  AlertTitle,
  Box,
  Card,
  Grid,
  Link,
  Typography,
} from '@mui/material'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { LayoutUser } from '../common/components/layouts'
import { siteName } from '../common/utils'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Constantes } from '@/config'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

export interface RespuestaAprobacionCDType {
  estado: boolean
  severity: 'warning' | 'success'
  mensaje: string | undefined
  linkVerificacionUnico: string | undefined
}

const AprobacionCiudadania: NextPage = () => {
  const router = useRouter()
  const [respuestaAprobacion, setRespuestaAprobacion] =
    useState<RespuestaAprobacionCDType>({
      estado: false,
      severity: 'warning',
      mensaje: '',
      linkVerificacionUnico: '',
    })
  useEffect(() => {
    if (router.isReady) {
      const respuestaCiudadania = router.query
      const estado = respuestaCiudadania?.estado === 'true' ? true : false
      const mensaje = estado
        ? `La aprobación del documento con Ciudadania Digital se ha realizado exitosamente.`
        : `La aprobación del documento con Ciudadania Digital ha sido rechazada.`
      setRespuestaAprobacion({
        estado: estado,
        severity: !estado ? 'warning' : 'success',
        mensaje: mensaje,
        linkVerificacionUnico:
          respuestaCiudadania.linkVerificacionUnico?.toString(),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady])
  return (
    <LayoutUser title={`Aprobación con Ciudadanía Digital - ${siteName()}`}>
      <Grid justifyContent="space-between" alignItems="center">
        <Typography variant={'h5'} sx={{ fontWeight: 'medium' }}>
          Aprobación de documentos
        </Typography>
      </Grid>
      <Box height={'20px'} />
      <Card
        sx={{
          borderRadius: '14px',
          padding: { xs: '16px', sm: '20px', md: '24px' },
        }}
      >
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          flexDirection="column"
          sx={{ minHeight: '50vh' }}
        >
          <Grid
            item
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Image
              src={`${Constantes.sitePath}/cd3-logo.svg`}
              alt={'imag'}
              width={187}
              height={77}
              priority
            />

            <Alert
              severity={respuestaAprobacion.severity}
              sx={{ mt: 4, width: '100%', maxWidth: 600 }}
            >
              <AlertTitle>
                <Typography variant="subtitle2">
                  {respuestaAprobacion.mensaje}
                </Typography>
              </AlertTitle>
            </Alert>
          </Grid>
          <Grid
            container
            direction="row"
            justifyContent="center"
            spacing={2}
            alignItems="center"
            sx={{ mt: 2 }}
          >
            {respuestaAprobacion.estado && (
              <Link
                href={respuestaAprobacion.linkVerificacionUnico}
                target="_blank"
                rel="noreferrer"
                sx={{ mr: 2, display: 'inline-flex', alignItems: 'center' }}
              >
                <Typography variant="subtitle2">
                  Verificar aprobación <OpenInNewIcon fontSize="inherit" />
                </Typography>
              </Link>
            )}
            <Link href="/admin/home" rel="noreferrer">
              <Typography variant="subtitle2">Ir al inicio</Typography>
            </Link>
          </Grid>
        </Grid>
      </Card>
    </LayoutUser>
  )
}
export default AprobacionCiudadania
