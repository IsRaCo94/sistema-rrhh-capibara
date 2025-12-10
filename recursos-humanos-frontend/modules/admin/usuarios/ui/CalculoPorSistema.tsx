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
  Button,
  Box,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { useState } from 'react'
import { AgregarSaldoVacacion } from './AgregarNuevoCalculo'
import { CalculoSistemaType } from '../types/saldoVacaciones'
interface Props {
  calculoSistema: CalculoSistemaType[]
  isGridView: boolean
  idSaldo: string
  idUsuario: string
  idPermiso: string
  gestion: number
  cas: number | null
  formatFecha: (fecha: string) => string
  actualizar: () => void
}

const CalculoPorDias: React.FC<Props> = ({
  calculoSistema,
  isGridView,
  idUsuario,
  idSaldo,
  idPermiso,
  gestion,
  formatFecha,
  actualizar,
  cas,
}) => {
  const [agregarCalculo, setAgregarCalculo] = useState(true)

  const obtenerAnioAtras = (): number => {
    const anioActual = new Date().getFullYear()
    return anioActual - 3
  }
  const validarAnio = obtenerAnioAtras()

  const totalDiasPorGestion = calculoSistema.reduce((total, solicitud) => {
    return total + solicitud.diasGestion
  }, 0)

  const totalDiasPorCAS = calculoSistema.reduce((total, solicitud) => {
    return total + solicitud.diasCas
  }, 0)

  const totalDias = calculoSistema.reduce((total, solicitud) => {
    return total + solicitud.totalDias
  }, 0)

  if (!calculoSistema || (calculoSistema.length === 0 && agregarCalculo)) {
    return (
      <>
        {validarAnio <= gestion && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mr: 3,
              mb: 1,
            }}
          >
            <Button
              size="small"
              variant="contained"
              sx={{
                borderRadius: '50%',
                minWidth: 40,
                width: 40,
                height: 40,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onClick={() => {
                setAgregarCalculo(!agregarCalculo)
              }}
            >
              <AddIcon fontSize="small" />
            </Button>
          </Box>
        )}
        <Grid
          container
          spacing={0}
          direction="column"
          alignItems="center"
          justifyContent="center"
          sx={{ my: 1 }}
        >
          <Grid item xs={3} xl={4}>
            <Typography variant="subtitle2">Sin registros</Typography>
          </Grid>
        </Grid>
      </>
    )
  }

  if (isGridView) {
    return (
      <>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            mr: 3,
            mb: 1,
          }}
        >
          <Button
            size="small"
            variant="contained"
            sx={{
              borderRadius: '50%',
              minWidth: 40,
              width: 40,
              height: 40,
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={() => {
              setAgregarCalculo(!agregarCalculo)
            }}
          >
            <AddIcon fontSize="small" />
          </Button>
        </Box>
        {!agregarCalculo ? (
          <AgregarSaldoVacacion
            accionCancelar={() => setAgregarCalculo(!agregarCalculo)}
            accionCorrecta={() => {
              actualizar()
              setAgregarCalculo(!agregarCalculo)
            }}
            loading={() => {}}
            idSaldo={idSaldo}
            idUsuario={idUsuario}
            idPermiso={idPermiso}
            gestion={gestion}
            cas={cas}
          />
        ) : (
          <Grid container spacing={2}>
            {calculoSistema.map((calculos, index) => {
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <InfoRow
                        label="Fecha Inicio"
                        value={formatFecha(calculos.fechaCalculo)}
                      />
                      <InfoRow label="Fecha Fin" value={calculos.diasGestion} />
                      <InfoRow
                        label="Total días"
                        value={calculos.diasCas || '0'}
                      />
                      <InfoRow
                        label="Horas"
                        value={calculos.totalDias || '0'}
                      />
                      <InfoRow label="Cite" value={calculos.observacion} />
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        )}
      </>
    )
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <Button
          size="small"
          variant="contained"
          sx={{
            borderRadius: '50%',
            boxShadow: 2,
            minWidth: 40,
            width: 40,
            height: 40,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => {
            setAgregarCalculo(!agregarCalculo)
          }}
        >
          <AddIcon fontSize="small" />
        </Button>
      </Box>
      {!agregarCalculo ? (
        <AgregarSaldoVacacion
          accionCancelar={() => setAgregarCalculo(!agregarCalculo)}
          accionCorrecta={() => {
            actualizar()
            setAgregarCalculo(!agregarCalculo)
          }}
          loading={() => {}}
          idSaldo={idSaldo}
          idUsuario={idUsuario}
          idPermiso={idPermiso}
          gestion={gestion}
          cas={cas}
        />
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="center">
                <Typography variant="caption" fontWeight={'600'}>
                  Fecha Cálculo
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="caption" fontWeight={'600'}>
                  Días por Gestión
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="caption" fontWeight={'600'}>
                  Días por CAS
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="caption" fontWeight={'600'}>
                  Total días
                </Typography>
              </TableCell>
              <TableCell align="center" width={250}>
                <Typography variant="caption" fontWeight={'600'}>
                  Observaciones
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {calculoSistema.map((calculos, index) => (
              <TableRow key={index}>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {formatFecha(calculos.fechaCalculo)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {calculos.diasGestion}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {calculos.diasCas}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {calculos.totalDias}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="subtitle2">
                    {calculos.observacion}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell align="center">
                <Typography variant="subtitle2" fontWeight={'600'}>
                  TOTAL
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="subtitle2" fontWeight={'600'}>
                  {totalDiasPorGestion > 0 ? totalDiasPorGestion : 0}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="subtitle2" fontWeight={'600'}>
                  {totalDiasPorCAS > 0 ? totalDiasPorCAS : 0}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="subtitle2" fontWeight={'600'}>
                  {totalDias > 0 ? totalDias : 0}
                </Typography>
              </TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      )}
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

export default CalculoPorDias
