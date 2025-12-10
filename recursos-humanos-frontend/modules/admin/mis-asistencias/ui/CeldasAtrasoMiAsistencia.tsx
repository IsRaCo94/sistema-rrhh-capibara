import { Box, Grid, Typography, useTheme } from '@mui/material'
import React from 'react'
import { DetallesAsistenciaType } from '../types/mis-asistenciasCRUDTypes'

interface AtrasoAsistenciaPeriodo {
  texto: number
  borderBottom: boolean
}

export const CeldaAtrasoDetalle = ({
  detalles,
}: {
  detalles: Array<DetallesAsistenciaType>
}) => {
  const theme = useTheme()

  const esDoble = detalles.length > 1

  const atrasoPrimerPeriodo = detalles.length > 0 ? detalles[0].atraso : 0
  const horasSolicitudesSalidasPrimerPeriodo =
    detalles.length > 0 ? detalles[0].horasSolicitudesSalida : []

  const atrasoSegundoPeriodo = detalles.length > 1 ? detalles[1].atraso : 0
  const horasSolicitudesSalidasSegundoPeriodo =
    detalles.length > 1 ? detalles[1].horasSolicitudesSalida : []

  const colorBorder =
    theme.palette.mode === 'dark' ? '1px solid #424242' : '1px solid #bfbfbf'
  const colorFondo = (valor: number) => {
    if (valor && valor > 0)
      return theme.palette.mode === 'light' ? '#ff7342' : '#b0411c'
    return 'inherit'
  }
  const CeldaAtrasoPeriodo = ({
    texto,
    borderBottom,
  }: AtrasoAsistenciaPeriodo) => {
    return (
      <Box
        sx={{
          minHeight: esDoble ? 47 : 47,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 0.5,
          backgroundColor: colorFondo(texto),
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
      <CeldaAtrasoPeriodo texto={atrasoPrimerPeriodo} borderBottom={true} />
      {horasSolicitudesSalidasPrimerPeriodo.length > 0 &&
        horasSolicitudesSalidasPrimerPeriodo.map((hora, index) => {
          const { horaInicio, horaFin } = hora
          if (horaInicio !== null && horaFin !== null) {
            return (
              <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                <CeldaAtrasoPeriodo borderBottom={true} texto={0} />
                <CeldaAtrasoPeriodo borderBottom={true} texto={hora.atraso} />
              </React.Fragment>
            )
          }
          if (horaInicio !== null) {
            return (
              <CeldaAtrasoPeriodo
                borderBottom={true}
                key={`${horaInicio}-${index}`}
                texto={hora.atraso}
              />
            )
          }
          if (horaFin !== null) {
            return (
              <CeldaAtrasoPeriodo
                borderBottom={true}
                key={`${horaFin}-${index}`}
                texto={hora.atraso}
              />
            )
          }
        })}
      <CeldaAtrasoPeriodo borderBottom={true && esDoble} texto={0} />
      {esDoble && (
        <>
          <CeldaAtrasoPeriodo
            borderBottom={true}
            texto={atrasoSegundoPeriodo}
          />
          {horasSolicitudesSalidasSegundoPeriodo.length > 0 &&
            horasSolicitudesSalidasSegundoPeriodo.map((hora, index) => {
              const { horaInicio, horaFin } = hora
              if (horaInicio !== null && horaFin !== null) {
                return (
                  <React.Fragment key={`${horaInicio}-${horaFin}-${index}`}>
                    <CeldaAtrasoPeriodo borderBottom={true} texto={0} />
                    <CeldaAtrasoPeriodo
                      borderBottom={true}
                      texto={hora.atraso}
                    />
                  </React.Fragment>
                )
              }
              if (horaInicio !== null) {
                return (
                  <CeldaAtrasoPeriodo
                    borderBottom={true}
                    key={`${horaInicio}-${index}`}
                    texto={hora.atraso}
                  />
                )
              }
              if (horaFin !== null) {
                return (
                  <CeldaAtrasoPeriodo
                    borderBottom={true}
                    key={`${horaFin}-${index}`}
                    texto={hora.atraso}
                  />
                )
              }
            })}
          <CeldaAtrasoPeriodo borderBottom={false} texto={0} />
        </>
      )}
    </Grid>
  )
}
