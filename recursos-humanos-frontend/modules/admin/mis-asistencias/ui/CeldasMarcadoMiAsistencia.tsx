import { Box, Grid, Typography, useTheme } from '@mui/material'
import React from 'react'
import { DetallesAsistenciaType } from '../types/mis-asistenciasCRUDTypes'
import { TiposSolicitudAbreviatura } from '@/config'

interface StyleAsistenciaPeriodo {
  texto: string | null
  borderBottom: boolean
}

export const CeldaMarcadoDetalle = ({
  detalles,
}: {
  detalles: Array<DetallesAsistenciaType>
}) => {
  const theme = useTheme()

  const esDoble = detalles.length > 1

  const marcacionInicioPrimerPeriodo =
    detalles.length > 0 ? detalles[0].marcacionInicio : ''
  const marcacionFinPrimerPeriodo =
    detalles.length > 0 ? detalles[0].marcacionFin : ''
  const horasSolicitudesSalidasPrimerPeriodo =
    detalles.length > 0 ? detalles[0].horasSolicitudesSalida : []

  const marcacionInicioSegundoPeriodo =
    detalles.length > 1 ? detalles[1].marcacionInicio : ''
  const marcacionFinSegundoPeriodo =
    detalles.length > 1 ? detalles[1].marcacionFin : ''
  const horasSolicitudesSalidasSegundoPeriodo =
    detalles.length > 1 ? detalles[1].horasSolicitudesSalida : []

  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'
  const celdaColorFondo = (valor: string | null) => {
    if (valor === null)
      return theme.palette.mode === 'light' ? '#cee6fc' : '#2a2a2a'
    if (valor && valor.includes(TiposSolicitudAbreviatura.OMISION))
      return theme.palette.mode === 'light' ? '#fff' : '#1a2e3a'
    return 'inherit'
  }
  const CeldaMarcadoPeriodo = ({
    texto,
    borderBottom,
  }: StyleAsistenciaPeriodo) => {
    return (
      <Box
        sx={{
          minHeight: esDoble ? 47 : 47,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          backgroundColor: celdaColorFondo(texto),
          borderBottom: borderBottom ? colorBorder : '',
        }}
      >
        <Typography variant="subtitle2">{texto}</Typography>
      </Box>
    )
  }
  return (
    <Grid
      direction="column"
      container
      spacing={2}
      sx={{ width: '100%', marginLeft: 0, marginTop: 0 }}
    >
      <CeldaMarcadoPeriodo
        texto={marcacionInicioPrimerPeriodo}
        borderBottom={true}
      />
      {horasSolicitudesSalidasPrimerPeriodo.length > 0 &&
        horasSolicitudesSalidasPrimerPeriodo.map((hora, index) => {
          const { horaInicio, horaFin } = hora
          if (horaInicio !== null && horaFin !== null) {
            return (
              <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                <CeldaMarcadoPeriodo
                  texto={hora.marcacionInicio}
                  borderBottom={true}
                />
                <CeldaMarcadoPeriodo
                  texto={hora.marcacionFin}
                  borderBottom={true}
                />
              </React.Fragment>
            )
          }
          if (horaInicio || (!horaInicio && hora.marcacionInicio && horaFin)) {
            return (
              <CeldaMarcadoPeriodo
                key={`${horaInicio}-${index}`}
                texto={hora.marcacionInicio}
                borderBottom={true}
              />
            )
          }
          if (horaFin || (!horaFin && hora.marcacionFin && horaInicio)) {
            return (
              <CeldaMarcadoPeriodo
                key={`${horaFin}-${index}`}
                texto={hora.marcacionFin}
                borderBottom={true}
              />
            )
          }
        })}

      <CeldaMarcadoPeriodo
        texto={marcacionFinPrimerPeriodo}
        borderBottom={true && esDoble}
      />
      {esDoble && (
        <>
          <CeldaMarcadoPeriodo
            texto={marcacionInicioSegundoPeriodo}
            borderBottom={true}
          />
          {horasSolicitudesSalidasSegundoPeriodo.length > 0 &&
            horasSolicitudesSalidasSegundoPeriodo.map((hora, index) => {
              const { horaInicio, horaFin } = hora
              if (horaInicio !== null && horaFin !== null) {
                return (
                  <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                    <CeldaMarcadoPeriodo
                      texto={hora.marcacionInicio}
                      borderBottom={true}
                    />
                    <CeldaMarcadoPeriodo
                      texto={hora.marcacionFin}
                      borderBottom={true}
                    />
                  </React.Fragment>
                )
              }
              if (
                horaInicio ||
                (!horaInicio && hora.marcacionInicio && horaFin)
              ) {
                return (
                  <CeldaMarcadoPeriodo
                    key={`${horaInicio}-${index}`}
                    texto={hora.marcacionInicio}
                    borderBottom={true}
                  />
                )
              }
              if (horaFin || (!horaFin && hora.marcacionFin && horaInicio)) {
                return (
                  <CeldaMarcadoPeriodo
                    key={`${horaInicio}-${index}`}
                    texto={hora.marcacionFin}
                    borderBottom={true}
                  />
                )
              }
            })}
          <CeldaMarcadoPeriodo
            texto={marcacionFinSegundoPeriodo}
            borderBottom={false}
          />
        </>
      )}
    </Grid>
  )
}
