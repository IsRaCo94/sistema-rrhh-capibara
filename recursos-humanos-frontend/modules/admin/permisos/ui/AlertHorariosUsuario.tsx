import { Alert, Box, Grid, Typography } from '@mui/material'
import { Horarios } from '../../asignacion-horarios/types/designacionHorariosCRUDTypes'
import { useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/common/hooks'
import { InterpreteMensajes } from '@/common/utils'
import { Constantes } from '@/config'
import { imprimir } from '@/common/utils/imprimir'

interface AlertaHorarioUsuarioProps {
  idUsuario: string
  mensaje?: string
}
export const AlertaHorarioDeUnUsuario = ({
  idUsuario,
  mensaje,
}: AlertaHorarioUsuarioProps) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [horarioUsuario, setHorarioUsuario] = useState<null | Horarios>(null)
  const obtenerHorarioUsuarioPeticion = async (idUsuario: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/obtener-horarios/usuario/${idUsuario}`,
      })
      setHorarioUsuario(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener horario por usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  useEffect(() => {
    if (idUsuario) {
      obtenerHorarioUsuarioPeticion(idUsuario).finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Grid item xs={12}>
      {horarioUsuario ? (
        <Alert severity="info">
          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
            }}
          >
            <Typography variant="subtitle2">
              {mensaje
                ? `${mensaje} ${horarioUsuario.nombre}`
                : `Su asignación de horario es ${horarioUsuario.nombre.toLocaleLowerCase()} `}

              {horarioUsuario.periodos.map((periodo, index) => (
                <Typography
                  key={index}
                  variant="subtitle2"
                  fontWeight={600}
                  sx={{ display: 'inline' }}
                >{` ${periodo.horaEntrada} - ${periodo.horaSalida} `}</Typography>
              ))}
            </Typography>
          </Box>
        </Alert>
      ) : (
        <Alert severity="error">
          <Typography variant="subtitle2">
            Usted no tiene asignado un horario de trabajo. Por favor,
            comuníquese con Recursos Humanos.
          </Typography>
        </Alert>
      )}
    </Grid>
  )
}
