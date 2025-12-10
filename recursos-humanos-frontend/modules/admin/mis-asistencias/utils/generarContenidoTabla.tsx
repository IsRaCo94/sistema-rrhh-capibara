import { Box, Grid, Theme, Typography } from '@mui/material'
import { MisAsistenciasType } from '../types/mis-asistenciasCRUDTypes'
import {
  CeldaDescripcion,
  CeldaDetalle,
  CeldaFecha,
  CeldaFuncionario,
  CeldaObservaciones,
} from '../ui/CeldasTablasMiAsistencia'
import { IconoTooltip } from '@/common/components/ui'
import { SetStateAction } from 'react'
import { CeldaMarcadoDetalle } from '../ui/CeldasMarcadoMiAsistencia'
import { CeldaAtrasoDetalle } from '../ui/CeldasAtrasoMiAsistencia'

interface ContenidoTablaType {
  accionEliminarHorario?: (asistencia: MisAsistenciasType) => void
  permisoEliminar?: boolean
  asistencias: MisAsistenciasType[]
  accionVerDetalles: (asistencia: MisAsistenciasType) => void
  accionCambiarCite: (value: SetStateAction<string>) => void
  acctionIdAsistencia?: (value: SetStateAction<string>) => void
  accionVerCite: () => void
  accionCambiarFlujo: (value: SetStateAction<string>) => void
  accionVerFlujo: () => void
  columnaFuncionario?: boolean
  xs?: boolean
  theme?: Theme
  accionEditarHorario?: (asistencia: MisAsistenciasType) => void
  permisoEditar?: boolean
  rolUsuarioArea?: boolean
}

export const generarContenidoTabla = ({
  accionEliminarHorario,
  permisoEliminar,
  asistencias,
  accionVerDetalles,
  columnaFuncionario,
  accionCambiarCite,
  acctionIdAsistencia,
  accionVerCite,
  accionCambiarFlujo,
  accionVerFlujo,
  xs,
  theme,
  accionEditarHorario,
  permisoEditar,
  rolUsuarioArea,
}: ContenidoTablaType) => {
  const corlorBorde =
    xs && theme
      ? theme.palette.mode === 'dark'
        ? '1px solid #424242'
        : '1px solid #bfbfbf'
      : undefined
  if (!asistencias) return []
  return asistencias.map((asistencia) => {
    const contenido = [
      <CeldaFecha
        key={`contenedor-fecha-xs-mobile${asistencia.id}`}
        fecha={asistencia.fecha}
        horarioAsignado={asistencia.horario.nombre}
      />,
      ...(xs
        ? [
            <Grid
              key={`contenedor-columnsa-xs-mobile ${asistencia.id}`}
              container
              direction="column"
            >
              <Grid
                item
                xs={12}
                container
                direction="row"
                sx={{
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  pb: 1,
                  borderBottom: corlorBorde,
                }}
              >
                <Grid
                  item
                  xs={4}
                  container
                  sx={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="subtitle2">Detalle</Typography>
                </Grid>
                <Grid
                  item
                  xs={4}
                  container
                  sx={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="subtitle2">Marcado</Typography>
                </Grid>
                <Grid
                  item
                  xs={4}
                  container
                  sx={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="subtitle2">Atraso</Typography>
                </Grid>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex' }}>
                  <CeldaDetalle detalles={asistencia.detalles} />
                  <CeldaMarcadoDetalle detalles={asistencia.detalles} />
                  <CeldaAtrasoDetalle detalles={asistencia.detalles} />
                </Box>
              </Grid>
            </Grid>,
          ]
        : [
            <CeldaDetalle
              key={`${asistencia.id}-detalle`}
              detalles={asistencia.detalles}
            />,
            <CeldaMarcadoDetalle
              key={`${asistencia.id}-marcacion`}
              detalles={asistencia.detalles}
            />,
            <CeldaAtrasoDetalle
              key={`${asistencia.id}-atrazo`}
              detalles={asistencia.detalles}
            />,
          ]),
      <Box
        display={'flex'}
        sx={{
          border: corlorBorde,
          borderRadius: xs ? 2 : undefined,
        }}
        key={`${asistencia.id}-observaciones`}
      >
        {xs && (
          <Grid
            item
            xs={1}
            container
            sx={{
              justifyContent: 'center',
              alignItems: 'center',
              borderRight: corlorBorde,
              pt: 1,
              pb: 1,
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                writingMode: 'vertical-lr',
                transform: 'rotate(180deg)',
              }}
            >
              Observaciones
            </Typography>
          </Grid>
        )}
        <CeldaObservaciones
          key={`${asistencia.id}-observaciones`}
          observacionesMejoradas={asistencia.observaciones}
          esDoble={tieneDosPeriodos(asistencia)}
          verificacionMarcaciones={asistencia.sonMarcacionesConstantes}
        />
      </Box>,
      <Box
        display={'flex'}
        sx={{
          border: corlorBorde,
          borderRadius: xs ? 2 : undefined,
        }}
        key={`${asistencia.id}-descripcion`}
      >
        {xs && (
          <Grid
            item
            xs={1}
            container
            sx={{
              justifyContent: 'center',
              alignItems: 'center',
              borderRight: corlorBorde,
              pt: 1,
              pb: 1,
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                writingMode: 'vertical-lr',
                transform: 'rotate(180deg)',
              }}
            >
              Descripción
            </Typography>
          </Grid>
        )}
        <CeldaDescripcion
          descripcion={asistencia.descripcion}
          accionCambiarCite={accionCambiarCite}
          accionAbrirModalDocumentoCite={() => {
            accionVerCite()
            if (acctionIdAsistencia) acctionIdAsistencia(asistencia.id)
          }}
          acccionCambiarFlujo={accionCambiarFlujo}
          accionAbrirModalFlujo={accionVerFlujo}
        />
      </Box>,
      <Box
        key={`${asistencia.id}-acciones`}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <IconoTooltip
          id="ver-detalles"
          name="Ver detalles"
          titulo="Ver detalles"
          icono="visibility_outlined"
          accion={() => {
            accionVerDetalles(asistencia)
          }}
        />
        {accionEditarHorario && permisoEditar && (
          <IconoTooltip
            id="asignar-horario"
            name="Asignar horario"
            titulo="Editar horario de asistencia"
            icono="edit"
            accion={() => {
              if (accionEditarHorario) accionEditarHorario(asistencia)
            }}
          />
        )}
        {accionEliminarHorario && permisoEliminar && (
          <IconoTooltip
            id="eliminar-asistencia"
            name="Eliminar asistencia"
            titulo="Eliminar asistencia"
            icono="delete"
            color="error"
            accion={() => {
              if (accionEliminarHorario) accionEliminarHorario(asistencia)
            }}
          />
        )}
      </Box>,

      ,
    ]

    if (columnaFuncionario) {
      contenido.splice(
        1,
        0,
        <CeldaFuncionario
          key={asistencia.id}
          nombres={asistencia.usuario.persona.nombres}
          primerApellido={asistencia.usuario.persona.primerApellido}
          segundoApellido={asistencia.usuario.persona.segundoApellido}
          unidadOrganizacional={
            !rolUsuarioArea ? obtenerUnidadOrganizacional(asistencia) : ''
          }
          puesto={obtenerPuesto(asistencia)}
        />
      )
    }
    return contenido
  })
}

const tieneDosPeriodos = (asistencia: MisAsistenciasType) => {
  return asistencia.horario.periodos.length > 1
}

const obtenerUnidadOrganizacional = (asistencia: MisAsistenciasType) => {
  const { asignacionPuesto, asignacionPuestoEventual } = asistencia.usuario
  if (asignacionPuesto && asignacionPuesto.length > 0) {
    return asignacionPuesto[0].puesto.unidadOrganizacional
      ? asignacionPuesto[0].puesto.unidadOrganizacional.nombre
      : ''
  }

  if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
    return asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional
      ? asignacionPuestoEventual[0].puestoEventual.unidadOrganizacional.nombre
      : ''
  }
  return ''
}

const obtenerPuesto = (asistencia: MisAsistenciasType) => {
  const { asignacionPuesto, asignacionPuestoEventual } = asistencia.usuario
  if (asignacionPuesto && asignacionPuesto.length > 0) {
    return asignacionPuesto[0].puesto ? asignacionPuesto[0].puesto.nombre : ''
  }

  if (asignacionPuestoEventual && asignacionPuestoEventual.length > 0) {
    if (asignacionPuestoEventual[0].puestoEventual) {
      const puestoCompleto = asignacionPuestoEventual[0].puestoEventual.nombre
      const partes = puestoCompleto.split(' - ')
      const puesto = partes.slice(0, 2).join(' - ')
      return puesto
    } else {
      return ''
    }
    // return asignacionPuestoEventual[0].puestoEventual
    //   ? asignacionPuestoEventual[0].puestoEventual.nombre
    //   : ''
  }
  return ''
}
