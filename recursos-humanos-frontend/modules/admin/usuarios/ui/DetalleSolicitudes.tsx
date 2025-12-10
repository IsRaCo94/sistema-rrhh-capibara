import {
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import { CustomDialog } from '@/common/components/ui'
import ModalDocumentoCite from '../../mis-asistencias/ui/ModalDocumentoCite'
import { useState } from 'react'
import { delay } from '@/common/utils'

interface Solicitud {
  id: string
  cite: string
  fechaInicio: string
  fechaFin: string
  estado: string
}

interface Gasto {
  diasGasto?: number
  horasGasto?: number
  minutosGasto?: number
}

interface Props {
  solicitudes: Solicitud[]
  gastos: Gasto[]
  isGridView: boolean
  formatFecha: (fecha: string) => string
}

const DetalleSolicitudes: React.FC<Props> = ({
  solicitudes,
  gastos,
  isGridView,
  formatFecha,
}) => {
  const [cite, setCite] = useState<string>('')
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)

  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }

  const abrirModalSolicitud = (solicitud: Solicitud) => {
    if (solicitud.estado === 'CUMPLE') {
      setCite(solicitud.cite)
      setModalDocumentoCite(true)
    }
  }

  let totalDiasGasto = 0
  let totalHorasGasto = 0

  gastos.forEach((gasto) => {
    totalDiasGasto += gasto.diasGasto || 0
    totalHorasGasto += gasto.horasGasto || 0

    while (totalHorasGasto >= 8) {
      totalDiasGasto += 1
      totalHorasGasto -= 8
    }
  })

  if (!solicitudes || solicitudes.length === 0) {
    return (
      <Grid
        container
        spacing={0}
        direction="column"
        alignItems="center"
        justifyContent="center"
        sx={{ my: 1 }}
      >
        <Grid item xs={3} xl={4}>
          <Typography variant="subtitle2" component="h2">
            Sin registros
          </Typography>
        </Grid>
      </Grid>
    )
  }

  if (isGridView) {
    return (
      <Grid container spacing={2}>
        {solicitudes.map((solicitud, index) => {
          const gasto = gastos[index] || {}
          return (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card>
                <CardContent>
                  <InfoRow
                    label="Fecha Inicio"
                    value={formatFecha(solicitud.fechaInicio)}
                  />
                  <InfoRow
                    label="Fecha Fin"
                    value={formatFecha(solicitud.fechaFin)}
                  />
                  <InfoRow label="Días" value={gasto.diasGasto || '0'} />
                  <InfoRow label="Horas" value={gasto.horasGasto || '0'} />
                  <InfoRow label="Cite" value={solicitud.cite} />
                  <InfoRow label="Estado" value={solicitud.estado} />
                  <InfoRow
                    label="Acción"
                    value={
                      <VisibilityIcon
                        sx={{
                          fontSize: 18,
                          marginLeft: 0.5,
                          cursor:
                            solicitud.estado !== 'CUMPLE'
                              ? 'default'
                              : 'pointer',
                          color:
                            solicitud.estado !== 'CUMPLE' ? 'gray' : 'inherit',
                        }}
                        onClick={() => abrirModalSolicitud(solicitud)}
                      />
                    }
                  />
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>
    )
  }

  return (
    <>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Fecha Inicio
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Fecha Fin
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Días
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Horas
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Cite
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="caption" fontWeight={'600'}>
                Estado
              </Typography>
            </TableCell>
            <TableCell align="center">Acción</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {solicitudes.map((solicitud, index) => {
            const gasto = gastos[index] || {}
            return (
              <TableRow key={index}>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {formatFecha(solicitud.fechaInicio)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {formatFecha(solicitud.fechaFin)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {gasto.diasGasto || '0'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {gasto.horasGasto || '0'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">{solicitud.cite}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {solicitud.estado}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <VisibilityIcon
                    sx={{
                      fontSize: 18,
                      marginLeft: 0.5,
                      cursor:
                        solicitud.estado !== 'CUMPLE' ? 'default' : 'pointer',
                      color: solicitud.estado !== 'CUMPLE' ? 'gray' : 'inherit',
                    }}
                    onClick={() => abrirModalSolicitud(solicitud)}
                  />
                </TableCell>
              </TableRow>
            )
          })}
          <TableRow>
            <TableCell align="center">
              <Typography variant="subtitle2" fontWeight={'600'}>
                TOTAL
              </Typography>
            </TableCell>
            <TableCell align="center"></TableCell>
            <TableCell align="center">
              <Typography variant="subtitle2" fontWeight={'600'}>
                {totalDiasGasto}
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Typography variant="subtitle2" fontWeight={'600'}>
                {totalHorasGasto}
              </Typography>
            </TableCell>
            <TableCell align="center"></TableCell>
            <TableCell align="center"></TableCell>
            <TableCell align="center"></TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo Solicitud de Salida'}
        maxWidth="lg"
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
    </>
  )
}

interface InfoRowProps {
  label: string
  value: string | number | React.ReactNode
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => (
  <Grid
    container
    justifyContent="space-between"
    alignItems="center"
    sx={{ py: 0.5 }}
  >
    <Typography color="text.secondary" variant="subtitle2">
      {label}
    </Typography>
    <Typography>{value}</Typography>
  </Grid>
)

export default DetalleSolicitudes
