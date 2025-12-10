import { ReactNode, useState } from 'react'
import { ColumnaType } from '../../../../common/types'
import { CustomDataTable, Icono } from '../../../../common/components/ui'
import { Box, Button, Typography } from '@mui/material'
import { formatoFecha } from '../../../../common/utils/fechas'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import {
  FechaCorteCRUDType,
  FechaCorteEstado,
} from '../types/fechaCortesCRUDTypes'

export function TablaFechaCortes({
  fechaCortesData,
}: {
  fechaCortesData: FechaCorteCRUDType[]
}) {
  const [errorFechaCortesData] = useState<unknown>()
  const [loadingModal] = useState<boolean>(false)

  const columnasPorGestion: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'mes', nombre: 'Mes' },
    { campo: 'fechaInicial', nombre: 'Fecha Inicio' },
    { campo: 'fechaFinal', nombre: 'Fecha Fin' },
    { campo: 'estado', nombre: 'Estado' },
  ]

  const contenidoTablaPorGestion: Array<Array<ReactNode>> = fechaCortesData.map(
    (fechaCorteData, indexFechaCorte) => [
      <Typography
        key={`${fechaCorteData.id}-${indexFechaCorte}-nro`}
        variant={'subtitle2'}
      >
        {indexFechaCorte + 1}
      </Typography>,
      <Typography
        key={`${fechaCorteData.id}-${indexFechaCorte}-mes`}
        variant={'subtitle2'}
      >
        {LibreriaCadena.formatearTexto(
          LibreriaFechas.obtenerNombreMesPorNumero(fechaCorteData.mes + 1)
        )}
      </Typography>,
      <Typography
        key={`${fechaCorteData.id}-${indexFechaCorte}-fechaInicial`}
        variant={'subtitle2'}
      >{`${formatoFecha(
        fechaCorteData.fechaInicial,
        'DD/MM/YYYY'
      )}`}</Typography>,
      <Typography
        key={`${fechaCorteData.id}-${indexFechaCorte}-fechaFinal`}
        variant={'subtitle2'}
      >{`${formatoFecha(
        fechaCorteData.fechaFinal,
        'DD/MM/YYYY'
      )}`}</Typography>,
      <Box
        key={`${fechaCorteData.id}-${indexFechaCorte}-estado`}
        textAlign={'start'}
        justifyContent={'center'}
      >
        <Button
          variant="text"
          size="small"
          color="inherit"
          disabled
          startIcon={
            <Icono color="inherit">
              {fechaCorteData.estado == FechaCorteEstado.IN_PROGRESS
                ? 'offline_pin'
                : fechaCorteData.estado == FechaCorteEstado.PENDING
                ? 'hourglass_empty'
                : fechaCorteData.estado == FechaCorteEstado.FINISHED
                ? 'done_all'
                : 'info'}
            </Icono>
          }
          sx={{
            '&:disabled': {
              color: 'inherit',
            },
          }}
        >
          {LibreriaCadena.formatearTextoMayusculas(fechaCorteData.estado, '_')}
        </Button>
      </Box>,
    ]
  )

  return (
    <>
      <Box>
        <CustomDataTable
          error={!!errorFechaCortesData}
          cargando={loadingModal}
          columnas={columnasPorGestion}
          contenidoTabla={contenidoTablaPorGestion}
          sxContainer={{
            ml: 0,
            mr: 0,
            mb: 0,
            mt: 0,
            pl: 0,
            pr: 0,
            pb: 0,
            pt: 0,
          }}
        />
      </Box>
    </>
  )
}
