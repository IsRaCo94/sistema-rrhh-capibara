import { Box, Grid, Typography } from '@mui/material'
import { PermisoCRUDType } from '../types/permisosCRUDTypes'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { ReactNode, useState } from 'react'
import { Icono } from '@/common/components/ui'
import { Variant } from '@mui/material/styles/createTypography'
import {
  obtenerNombreTurnoHorario,
  verificarCamposParaMostrar,
} from '../utils/utilidades'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

interface ColapseContenidoProps {
  contenido: ReactNode[]
  id: string
}
interface DetalleFechaType {
  permisoData: PermisoCRUDType
  labelVariant?: Variant
  colorText?: string
}

export const DetalleFechaPermiso = ({
  permisoData,
  labelVariant = 'caption',
  colorText = 'teal',
}: DetalleFechaType) => {
  const ColapseFechas = ({ contenido, id }: ColapseContenidoProps) => {
    const [verMas, setVerMas] = useState<boolean>(false)
    return (
      <Grid
        container
        display={'flex'}
        direction={'row'}
        style={{
          marginBottom: '.25rem',
          cursor: 'pointer',
        }}
        onClick={() => {
          setVerMas(!verMas)
        }}
      >
        {contenido.length > 0 && (
          <Grid style={{ paddingLeft: '0.5rem' }}>
            {contenido
              .slice(0, verMas ? contenido.length : 1)
              .map((contenido, index) => (
                <Grid
                  display={'flex'}
                  direction={'column'}
                  key={`contenido-${index}-${id}`}
                >
                  {contenido}
                </Grid>
              ))}
          </Grid>
        )}

        <Grid
          item
          sx={{ marginLeft: '.45rem' }}
          display={'flex'}
          direction={'row'}
        >
          <Icono
            fontSize={'small'}
            sx={{
              transform: verMas ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.5s ease',
            }}
            color="primary"
          >
            keyboard_arrow_down
          </Icono>
        </Grid>
      </Grid>
    )
  }

  return (
    <Box>
      {permisoData.horasDinamicas &&
      permisoData.arrayHorasDinamicas &&
      permisoData.arrayHorasDinamicas.length > 0 ? (
        <>
          <ColapseFechas
            key={`horasDimanicas-${permisoData.id}`}
            id={`${permisoData.id}`}
            contenido={permisoData.arrayHorasDinamicas.map((fecha, index) => (
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: {
                    xs: 'column',
                    sm: 'row',
                  },
                  gap: 1,
                }}
                key={`fecha-dinamica${index}`}
              >
                <Typography
                  variant={labelVariant}
                  fontWeight={500}
                  color={colorText}
                >
                  {`${index + 1}. `}
                  {`FECHA: ${LibreriaFechas.formatearDDMMYYYY(
                    String(fecha.fecha)
                  )}`}
                </Typography>
                <Typography
                  variant={labelVariant}
                  fontWeight={500}
                  color={colorText}
                >
                  {!verificarCamposParaMostrar(permisoData)
                    ? `HORA: ${fecha.horaInicio} - ${fecha.horaFin}`
                    : `${
                        LibreriaCadena.convertitAMayusculas(
                          obtenerNombreTurnoHorario(fecha.turnoPeriodo)
                        ) || ''
                      }`}
                </Typography>
              </Box>
            ))}
          />
        </>
      ) : (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: {
              xs: 'column',
              sm: 'row',
            },
            gap: 1,
            marginBottom: '.25rem',
          }}
        >
          <Typography variant={labelVariant} fontWeight={500} color={colorText}>
            {`FECHA: ${
              permisoData?.fechaInicio === permisoData?.fechaFin
                ? LibreriaFechas.formatearDDMMYYYY(permisoData?.fechaInicio)
                : `${LibreriaFechas.formatearDDMMYYYY(
                    permisoData?.fechaInicio
                  )} - ${LibreriaFechas.formatearDDMMYYYY(
                    permisoData?.fechaFin
                  )}`
            }`}
          </Typography>
          <Typography variant={labelVariant} fontWeight={500} color={colorText}>
            {!verificarCamposParaMostrar(permisoData)
              ? permisoData.horasDinamicas
                ? 'HORA: horario dinámico'
                : `HORA: ${permisoData?.horaInicio} - ${permisoData?.horaFin}`
              : `${
                  LibreriaCadena.convertitAMayusculas(
                    obtenerNombreTurnoHorario(permisoData.turnoPeriodo)
                  ) || ''
                }`}
          </Typography>
        </Box>
      )}
    </Box>
  )
}
