import { Box, IconButton, Tooltip, Typography } from '@mui/material'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { useFetch } from '@/common/hooks'
import { TipoCorte } from '@/config'
import { PeriodoType } from '../../reportes/types/reportesCRUDTypes'
import { useEffect, useState } from 'react'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'

interface PaginacionPorPeriodoProps {
  obtenerFechaInicio: (fechaInicio: string) => void
  obtenerFechaFin: (fechaFin: string) => void
  cambiarPagina: (pagina: number) => void
  tipoPeriodoCierreAsistencia: string
}

const PaginacionPorPeriodo = ({
  obtenerFechaFin,
  obtenerFechaInicio,
  cambiarPagina,
  tipoPeriodoCierreAsistencia,
}: PaginacionPorPeriodoProps) => {
  const { data: periodos, error } = useFetch<PeriodoType[]>({
    url: '/fechas-cortes/periodos',
    params: {
      tipo: TipoCorte.ASISTENCIA,
      gestion: LibreriaFechas.obtenerGestionActual(),
      tipoAsignacion: tipoPeriodoCierreAsistencia,
    },
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      revalidateOnMount: true,
    },
  })

  const listaPeridos: Array<string> =
    periodos && periodos.length > 0
      ? periodos.map((periodo) => {
          return `${LibreriaFechas.obtenerNombreMesPorNumero(periodo.mes)}/${
            periodo.gestion
          }`
        })
      : []

  const [periodoSeleccionado, setPeriodoSeleccionado] = useState<string>('')
  const [totalPeriodos, setTotalPeriodos] = useState<number>(
    listaPeridos.length
  )

  const handlePreviousPeriod = () => {
    const index = listaPeridos.indexOf(periodoSeleccionado)
    const periodoActual = periodos[index - 1]
    obtenerFechaInicio(
      LibreriaFechas.formatearYYYYMMDD(periodoActual.fechaInicial)
    )
    obtenerFechaFin(LibreriaFechas.formatearYYYYMMDD(periodoActual.fechaFinal))
    setPeriodoSeleccionado(listaPeridos[index - 1])
    setTotalPeriodos(totalPeriodos - 1)
    cambiarPagina(1)
  }

  const handleNextPeriod = () => {
    const index = listaPeridos.indexOf(periodoSeleccionado)
    const periodoActual = periodos[index + 1]
    obtenerFechaInicio(
      LibreriaFechas.formatearYYYYMMDD(periodoActual.fechaInicial)
    )
    obtenerFechaFin(LibreriaFechas.formatearYYYYMMDD(periodoActual.fechaFinal))
    setPeriodoSeleccionado(listaPeridos[index + 1])
    setTotalPeriodos(totalPeriodos + 1)
    cambiarPagina(1)
  }

  const deshabilitarSiguientePeriodo = () => {
    return totalPeriodos === listaPeridos.length
  }

  const deshabilitarAnteriorPeriodo = () => {
    return totalPeriodos === 1
  }

  useEffect(() => {
    if (periodos && periodos.length > 0) {
      const periodoActual = periodos[periodos.length - 1]
      setPeriodoSeleccionado(
        `${LibreriaFechas.obtenerNombreMesPorNumero(periodoActual.mes)}/${
          periodoActual.gestion
        }`
      )
      setTotalPeriodos(listaPeridos.length)
      obtenerFechaInicio(periodoActual.fechaInicial)
      obtenerFechaFin(periodoActual.fechaFinal)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodos])

  if (error) {
    return <Box>Error al cargar los periodos</Box>
  }

  return (
    <Box
      display={'flex'}
      justifyContent={'space-between'}
      alignItems={'center'}
      gap={1}
    >
      <Tooltip title="Periodo anterior">
        <span>
          <IconButton
            onClick={handlePreviousPeriod}
            disabled={deshabilitarAnteriorPeriodo()}
          >
            <NavigateBeforeIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Typography variant="subtitle2">{periodoSeleccionado}</Typography>
      <Tooltip title="Siguiente periodo">
        <span>
          <IconButton
            onClick={handleNextPeriod}
            disabled={deshabilitarSiguientePeriodo()}
          >
            <NavigateNextIcon />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  )
}
export default PaginacionPorPeriodo
