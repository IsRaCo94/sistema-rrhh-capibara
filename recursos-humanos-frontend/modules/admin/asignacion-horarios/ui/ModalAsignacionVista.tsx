import React, { ReactNode } from 'react'
import { Button, DialogContent, Grid, Stack, Typography } from '@mui/material'
import { useAlerts } from '../../../../common/hooks'
import {
  DesignacionHorariosCRUDType,
  Horarios,
} from '../types/designacionHorariosCRUDTypes'
import { CustomDataTable } from '../../../../common/components/ui'
import { ColumnaType } from '../../../../common/types'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

export interface ModalDesignarType {
  designacion?: DesignacionHorariosCRUDType
  accionCancelar: () => void
  horariosData: Horarios[]
  error: string
}

export const VistaModalDesignacionVer = ({
  designacion,
  accionCancelar,
  horariosData,
  error,
}: ModalDesignarType) => {
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  if (error) {
    Alerta({ mensaje: `Error al obtener horarios`, variant: 'error' })
  }
  const horasEmpty: Horarios = {
    id: '',
    nombre: '',
    fechaInicio: '',
    fechaFin: '',
    cantidadPeriodos: 0,
    periodos: [
      {
        id: 0,
        horaEntrada: '00:00',
        entradaMaxima: '00:00',
        entradaMinima: '00:00',
        horaSalida: '00:00',
        salidaMaxima: '00:00',
        salidaMinima: '00:00',
        incluirMinTolerancia: true,
        minutosTolerancia: '3',
      },
    ],
  }
  const horariosDefault: Horarios | undefined = horariosData.find(
    (a) => a.id === designacion?.horario?.id
  )
  const hora: Horarios = horariosDefault ? horariosDefault : horasEmpty

  const columnas: Array<ColumnaType> = [
    { campo: 'empty', nombre: 'Periodo' },
    { campo: 'entrada', nombre: 'Entrada' },
    { campo: 'salida', nombre: 'Salida' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = hora.periodos.map(
    (horariosData, indice) => [
      <Typography key={`${horariosData.id}`} variant={'subtitle2'}>
        {indice + 1}
      </Typography>,
      <Typography
        key={`${horariosData.id}`}
        variant={'subtitle2'}
      >{`${horariosData.horaEntrada}`}</Typography>,
      <Typography
        key={`${horariosData.id}`}
        variant={'subtitle2'}
      >{`${horariosData.horaSalida}`}</Typography>,
    ]
  )
  // const [mostrarTabla, setMostrarTabla] = useState<boolean>(false)
  // const funcionMostrarTabla = () => {
  //   setMostrarTabla(!mostrarTabla)
  // }
  return (
    <>
      <DialogContent>
        <Grid container>
          <Grid container spacing={1}>
            <Grid item sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Funcionario
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaCadena.concatenarElementos(
                  [
                    designacion?.usuario?.persona?.nombres,
                    designacion?.usuario?.persona?.primerApellido,
                    designacion?.usuario?.persona?.segundoApellido,
                  ],
                  true
                )}
              </Typography>
            </Grid>
            <Grid item sm={12} md={6}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Unidad Organizacional
              </Typography>
              <Typography variant={'subtitle2'}>
                {designacion?.usuario.asignacionPuesto &&
                designacion?.usuario.asignacionPuesto.length > 0
                  ? designacion?.usuario.asignacionPuesto[0].puesto
                      .unidadOrganizacional?.nombre
                  : designacion?.usuario.asignacionPuestoEventual &&
                    designacion?.usuario.asignacionPuestoEventual.length > 0
                  ? designacion?.usuario.asignacionPuestoEventual[0]
                      .puestoEventual.unidadOrganizacional.nombre
                  : '-'}
              </Typography>
            </Grid>
            <Grid item sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Puesto
              </Typography>
              <Typography variant={'subtitle2'}>
                {designacion?.usuario.asignacionPuesto &&
                designacion.usuario.asignacionPuesto.length > 0
                  ? designacion.usuario.asignacionPuesto[0].puesto.nombre
                  : designacion?.usuario.asignacionPuestoEventual &&
                    designacion.usuario.asignacionPuestoEventual.length > 0
                  ? designacion.usuario.asignacionPuestoEventual[0]
                      .puestoEventual.nombre
                  : '-'}
              </Typography>
            </Grid>
            <Grid item sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Horario
              </Typography>
              <Typography variant={'subtitle2'}>
                {designacion?.horario?.nombre ?? '-'}
              </Typography>
            </Grid>
            <Grid item direction="row" sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'text.secondary'}>
                Días
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  flexWrap: 'wrap',
                }}
              >
                {designacion?.lunes && (
                  <Typography variant="subtitle2">Lunes</Typography>
                )}
                {designacion?.martes && (
                  <Typography variant="subtitle2">Martes</Typography>
                )}
                {designacion?.miercoles && (
                  <Typography variant="subtitle2">Miercoles</Typography>
                )}
                {designacion?.jueves && (
                  <Typography variant="subtitle2">Jueves</Typography>
                )}
                {designacion?.viernes && (
                  <Typography variant="subtitle2">Viernes</Typography>
                )}
                {designacion?.sabado && (
                  <Typography variant="subtitle2">Sábado</Typography>
                )}
                {designacion?.domingo && (
                  <Typography variant="subtitle2">Domingo</Typography>
                )}
              </Stack>
            </Grid>
          </Grid>
          <Grid item xs={12} sm={12} md={12} sx={{ my: 2 }}>
            {/* <Typography
              onClick={funcionMostrarTabla}
              variant="subtitle2"
              sx={{
                color: '#3449a8ff',
                '&:hover': {
                  color: 'black',
                  cursor: 'pointer',
                },
              }}
            >
              {(mostrarTabla ? '[-] Esconder detalle' : '[+] Ver detalle') +
                ' de horario'}
            </Typography> */}
            {/* {mostrarTabla && (
              <CustomDataTable
                columnas={columnas}
                contenidoTabla={contenidoTabla}
              />
              )} */}
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              Detalle de horario
            </Typography>
            <CustomDataTable
              columnas={columnas}
              contenidoTabla={contenidoTabla}
            />
          </Grid>
          {/* TODO: Analizar si corresponde mostrar prioridad de horario */}
          {/* <Grid
            item
            display="flex"
            flexDirection="column"
            xs={12}
            sm={12}
            md={12}
          >
            <Typography variant={'subtitle2'} color={'text.secondary'}>
            Nivel Prioridad
            </Typography>
            <Typography variant={'subtitle2'}>
              {designacion?.prioritario ?? '-'}
            </Typography>
          </Grid> */}
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="outlined" onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
