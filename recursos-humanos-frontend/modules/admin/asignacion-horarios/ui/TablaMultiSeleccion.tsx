import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import {
  DesignacionHorariosCRUDType,
  Horarios,
  usuariosNoAsignados,
} from '../types/designacionHorariosCRUDTypes'
import { Constantes, Estados } from '../../../../config'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { InterpreteMensajes, delay } from '../../../../common/utils'
import { Paginacion } from '../../../../common/components/ui/Paginacion'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../common/components/ui'
import { useState } from 'react'
import { FiltroDesignacion } from './FiltroAsignacion'
import { Button, Grid, useMediaQuery } from '@mui/material'
import { VistaModalDesignacion } from './ModalAsignacion'
import { VistaModalDesignacionEditar } from './ModalAsignacionEditar'
import { VistaModalDesignacionVer } from './ModalAsignacionVista'
import { IconoTooltipBadge } from '../../../../common/components/ui/IconoTooltipBadge'
import { IconoBoton } from '../../../../common/components/ui/botones/IconoBoton'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { AreasType } from '../../busquedaUsuariosSanciones/types/sancionesCRUDTypes'
import { useAuth } from '@/context/auth'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'
import { VistaModalUsuarioSinAsignacion } from './ModalUsuarioSinAsignacion'

export const TablaMultiSeleccion = () => {
  const [mostrarFiltro, setMostrarFiltro] = useState(false)

  const [columnas, setColumnas] = useState<Array<CriterioOrdenType>>([
    { campo: 'nro', nombre: 'Nro.', ordenar: false },
    { campo: 'funcionario', nombre: 'Funcionario', ordenar: false },
    { campo: 'tipoAsignacion', nombre: 'Tipo', ordenar: false },
    { campo: 'horario', nombre: 'Horario', ordenar: false },
    { campo: 'periodo', nombre: 'Periodo', ordenar: false },
    { campo: 'asignacionPuesto', nombre: 'Asignación puesto', ordenar: false },
    { campo: 'acciones', nombre: 'Acciones', ordenar: false },
  ])

  const [lista, setLista] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = React.useState<boolean>(true)
  const { sesionPeticion } = useSession()
  const [horarioData, setHorarioData] = React.useState<Horarios[]>([])
  const [limite, setLimite] = React.useState<number>(10)
  const [pagina, setPagina] = React.useState<number>(1)
  const [errorHorariosData, setErrorHorariosData] = React.useState<any>()
  const { estaAutenticado } = useAuth()
  const [filtrofuncionario, setFiltrofuncionario] = React.useState<string>('')
  const [filtroasignacion, setFiltroasignacion] = React.useState<string>('')
  const [filtrounidadOrganizacional, setFiltrounidadOrganizacional] =
    useState<string>('')
  const [filtrohorario, setFiltrohorario] = React.useState<Array<string>>([])
  const [filtroEstado, setFiltroEstado] = React.useState<string>('')
  const { Alerta } = useAlerts()
  const [areas, setAreas] = useState<AreasType[]>([])
  const {
    data: designacionData,
    isLoading: loadingDesignacionData,
    refreshData: refreshDesigancionData,
  } = useFetch<{
    filas: DesignacionHorariosCRUDType[]
    total: number
  }>({
    url: '/asignacion-horarios',
    params: {
      pagina: pagina,
      limite: limite,
      ...(filtrofuncionario.length == 0
        ? {}
        : { funcionario: filtrofuncionario }),
      ...(filtroasignacion.length == 0 ? {} : { asignacion: filtroasignacion }),
      ...(filtrounidadOrganizacional.length == 0
        ? {}
        : { idunidadOrganizacional: filtrounidadOrganizacional }),
      ...(filtrohorario.length == 0
        ? {}
        : { idhorario: filtrohorario.join(',') }),
      ...(!filtroEstado ? {} : { estado: filtroEstado }),
    },
  })

  const obtenerHorarioPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/listar`,
      })
      setHorarioData(respuesta.datos?.filas)
      setErrorHorariosData(null)
    } catch (e) {
      imprimir(`Error al obtener políticas`, e)
      setErrorHorariosData(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const [usuariosNoAsignados, setUsuariosNoAsignados] =
    useState<usuariosNoAsignados>()

  const [errorUsuariosNoAsignados, setErrorUsuariosNoAsignados] =
    useState<any>()

  const obtenerUsuariosNoAsignados = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignacion-horarios/no-asignados`,
      })
      setUsuariosNoAsignados(respuesta.datos)
      setErrorUsuariosNoAsignados(null)
    } catch (e) {
      imprimir(`Error al obtener políticas`, e)
      setErrorUsuariosNoAsignados(e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)} Error: ${errorUsuariosNoAsignados}`,
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }
  const obtenerAreas = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/unidades-organizacionales-activas`,
      })
      setAreas(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [designacionEdicion, setDesignacionEdicion] = useState<
    DesignacionHorariosCRUDType | undefined
  >()

  const [modalEditarDesignacion, setModalEditarDesignacion] = useState(false)
  const editarDesignacionModal = (designacion: DesignacionHorariosCRUDType) => {
    setDesignacionEdicion(designacion)
    setModalEditarDesignacion(true)
  }
  const cerrarModalEditarAsignacion = async () => {
    setModalEditarDesignacion(false)
    await delay(500)
  }
  const cerrarModalAsignacion = async () => {
    setModalDesignacion(false)
    await delay(500)
  }
  const [mostrarAlertaEstadoDesignacion, setMostrarAlertaEstadoDesignacion] =
    useState(false)
  const editarEstadoAsignacionModal = async (
    designacion: DesignacionHorariosCRUDType
  ) => {
    setDesignacionEdicion(designacion)
    setMostrarAlertaEstadoDesignacion(true)
  }
  const [modalVerDesignacion, setModalVerDesignacion] = useState<boolean>(false)
  const verDesignacionModal = (designacion: DesignacionHorariosCRUDType) => {
    setDesignacionEdicion(designacion)
    setModalVerDesignacion(true)
  }
  const cerrarModalVerAsignacion = async () => {
    setModalVerDesignacion(false)
    await delay(500)
  }

  const cambiarEstadoAsignacionPeticion = async (
    designacion: DesignacionHorariosCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignacion-horarios/${designacion.id}/${
          designacion.estado == Estados.ACTIVO ? 'inactivacion' : 'activacion'
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta estado designacion: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      refreshDesigancionData()
    } catch (e) {
      imprimir(`Error estado designacion`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  const aceptarAlertaEstadoAsignacion = async () => {
    setMostrarAlertaEstadoDesignacion(false)
    if (designacionEdicion) {
      await cambiarEstadoAsignacionPeticion(designacionEdicion)
      await obtenerUsuariosNoAsignados()
    }
    setDesignacionEdicion(undefined)
  }

  const [modalDesignacion, setModalDesignacion] = useState(false)
  const agregarDesignacionModal = async () => {
    setModalDesignacion(true)
  }

  const contenidoTabla: Array<Array<React.ReactNode>> = designacionData
    ? designacionData.filas.map((asignacionHorario, indice) => {
        const contenido = [
          <Typography
            key={`${asignacionHorario.id}-${indice}`}
            variant={'subtitle2'}
          >
            {`${indice + 1}`}
          </Typography>,
          <Box
            key={`${asignacionHorario.id}-${indice}-funcionario`}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              flexDirection: 'column',
            }}
          >
            <Typography variant={'subtitle2'}>
              {`${LibreriaCadena.concatenarElementos(
                [
                  asignacionHorario.usuario.persona.nombres,
                  asignacionHorario.usuario.persona.primerApellido,
                  asignacionHorario.usuario.persona.segundoApellido,
                ],
                true
              )}`}
            </Typography>
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              {asignacionHorario.usuario.asignacionPuesto &&
              asignacionHorario.usuario.asignacionPuesto.length > 0
                ? asignacionHorario.usuario.asignacionPuesto[0].puesto.nombre
                : asignacionHorario.usuario.asignacionPuestoEventual &&
                  asignacionHorario.usuario.asignacionPuestoEventual.length > 0
                ? asignacionHorario.usuario.asignacionPuestoEventual[0]
                    .puestoEventual.nombre
                : '-'}
            </Typography>
            <Typography
              variant={'subtitle2'}
              color={'teal'}
              key={`${asignacionHorario.id}-${indice}-unidad_organizacional`}
            >
              {asignacionHorario.usuario.asignacionPuesto &&
              asignacionHorario.usuario.asignacionPuesto.length > 0
                ? asignacionHorario.usuario.asignacionPuesto[0].puesto
                    .unidadOrganizacional?.nombre
                : asignacionHorario.usuario.asignacionPuestoEventual &&
                  asignacionHorario.usuario.asignacionPuestoEventual.length > 0
                ? asignacionHorario.usuario.asignacionPuestoEventual[0]
                    .puestoEventual.unidadOrganizacional.nombre
                : '-'}
            </Typography>
          </Box>,
          <Typography
            variant={'subtitle2'}
            key={`${asignacionHorario.id}-${indice}-tipo_asignacion`}
          >
            {asignacionHorario.usuario.asignacionPuesto &&
            asignacionHorario.usuario.asignacionPuesto.length > 0
              ? asignacionHorario.usuario.asignacionPuesto[0].tipoAsignacion
              : asignacionHorario.usuario.asignacionPuestoEventual &&
                asignacionHorario.usuario.asignacionPuestoEventual.length > 0
              ? asignacionHorario.usuario.asignacionPuestoEventual[0]
                  .puestoEventual.tipoPuesto
              : '-'}
          </Typography>,
          <Typography
            key={`${asignacionHorario.id}-${indice}-nombre`}
            variant={'subtitle2'}
          >
            {asignacionHorario.horario.nombre.toUpperCase()}
          </Typography>,
          <>
            {asignacionHorario.horario.periodos.map((periodo, indice) => (
              <Typography
                key={`${asignacionHorario.id}-${indice}-periodo`}
                variant={'subtitle2'}
              >
                {`${periodo.horaEntrada} - ${periodo.horaSalida}`}
              </Typography>
            ))}
          </>,
          <Typography
            key={`${asignacionHorario.id}-${indice}-estado`}
            variant={'subtitle2'}
          >
            {asignacionHorario.usuario?.asignacionPuesto?.[0]?.estado ??
              asignacionHorario.usuario?.asignacionPuestoEventual?.[0]
                ?.puestoEventual?.estado ??
              'No disponible'}
          </Typography>,
          <Typography
            variant={'subtitle2'}
            key={`${asignacionHorario.id}-${indice}-acciones`}
          >
            <IconoTooltip
              id={'cambiarEstadoAsignacion'}
              titulo={
                asignacionHorario.estado == Estados.ACTIVO
                  ? 'Inactivar'
                  : 'Activar'
              }
              color={
                asignacionHorario.estado == Estados.ACTIVO ? 'success' : 'error'
              }
              accion={async () => {
                await editarEstadoAsignacionModal({
                  ...asignacionHorario,
                })
              }}
              desactivado={asignacionHorario.estado == 'PENDIENTE'}
              icono={
                asignacionHorario.estado == Estados.ACTIVO
                  ? 'toggle_on'
                  : 'toggle_off'
              }
              name={
                asignacionHorario.estado == Estados.ACTIVO
                  ? 'Inactivar'
                  : 'Activar'
              }
            />
            <IconoTooltip
              id={'editarAsignacion'}
              titulo={'Editar'}
              color={'primary'}
              accion={() => {
                imprimir(`Editaremos`, asignacionHorario)
                editarDesignacionModal({ ...asignacionHorario })
                //obtenerHorarioPeticion()
              }}
              icono={'edit'}
              name={'Editar'}
            />
            <IconoTooltip
              id={'verAsignacion'}
              titulo={'Ver'}
              color={'primary'}
              accion={() => {
                imprimir(`Ver :`, asignacionHorario)
                verDesignacionModal({ ...asignacionHorario })
                //obtenerHorarioPeticion()
              }}
              icono={'visibility'}
              name={'Ver'}
            />
          </Typography>,
        ]
        return contenido
      })
    : []

  const acciones: Array<React.ReactNode> = [
    <IconoTooltipBadge
      id={'cantidadUsuariosFaltantes'}
      colorbadge="warning"
      color="primary"
      cantidad={usuariosNoAsignados?.cantidadUsuariosFaltantes}
      titulo={'Usuarios sin horario asignado'}
      key={`cantidadUsuariosFaltantes`}
      accion={() => {
        setLista(!lista)
      }}
      icono={'group'}
      name={'Cantidad de Usuarios Faltantes'}
    />,
    <IconoTooltip
      id={'buscarAsignacion'}
      titulo={'Buscar'}
      key={`buscarAsignacion`}
      accion={() => {
        setMostrarFiltro(!mostrarFiltro)
      }}
      icono={'search'}
      name={'Actualizar lista de Asignaciones'}
    />,
    <IconoTooltip
      id={'actualizarAsignacion'}
      titulo={'Actualizar'}
      key={`accionActualizarAsignacionid`}
      accion={() => {
        refreshDesigancionData()
      }}
      icono={'refresh'}
      name={'Actualizar lista de Asignaciones'}
    />,
    <IconoBoton
      key={`accionAgregarAsignacion`}
      id={'agregarAsignacion'}
      texto={'Agregar'}
      descripcion={'Agregar asignación de horario'}
      accion={() => {
        agregarDesignacionModal()
      }}
      variante={xs ? 'icono' : 'boton'}
      icono={'add_circle_outline'}
    />,
  ]

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={designacionData?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  React.useEffect(() => {
    imprimir(`filtro cerrado`, mostrarFiltro)
    if (!mostrarFiltro) {
      setFiltrofuncionario('')
      setFiltroasignacion('')
      setFiltrounidadOrganizacional('')
      setFiltrohorario([])
      setFiltroEstado('')
    }
  }, [mostrarFiltro])

  React.useEffect(() => {
    obtenerAreas()
    obtenerHorarioPeticion()
    obtenerUsuariosNoAsignados()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const cerrarModalUsuarioSinAsignacion = () => {
    setLista(false)
  }

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoDesignacion}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          designacionEdicion?.estado == Estados.ACTIVO ? 'inactivar' : 'activar'
        } la asignación de horario?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => setMostrarAlertaEstadoDesignacion(false)}
          >
            Cancelar
          </Button>
          <Button variant="contained" onClick={aceptarAlertaEstadoAsignacion}>
            Sí,{' '}
            {designacionEdicion?.estado == Estados.ACTIVO
              ? 'inactivar'
              : 'activar'}
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalDesignacion}
        handleClose={cerrarModalAsignacion}
        title={'Agregar asignación de horario'}
      >
        <VistaModalDesignacion
          horariosData={horarioData}
          error={errorHorariosData}
          designacion={designacionEdicion}
          accionCorrecta={async () => {
            await cerrarModalAsignacion().finally()
            refreshDesigancionData()
            obtenerUsuariosNoAsignados()
          }}
          accionCancelar={cerrarModalAsignacion}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalEditarDesignacion}
        handleClose={cerrarModalEditarAsignacion}
        title={'Editar asignación de horario'}
      >
        <VistaModalDesignacionEditar
          error={errorHorariosData}
          horariosData={horarioData}
          designacion={designacionEdicion}
          accionCorrecta={() => {
            cerrarModalEditarAsignacion().finally()
            refreshDesigancionData()
          }}
          accionCancelar={cerrarModalEditarAsignacion}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={modalVerDesignacion}
        handleClose={cerrarModalVerAsignacion}
        title={'Detalle de asignación de horario'}
      >
        <VistaModalDesignacionVer
          error={errorHorariosData}
          horariosData={horarioData}
          designacion={designacionEdicion}
          accionCancelar={cerrarModalVerAsignacion}
        />
      </CustomDialog>
      <CustomDialog
        isOpen={lista}
        handleClose={cerrarModalUsuarioSinAsignacion}
        title={'Usuarios sin asignación de horario'}
      >
        <VistaModalUsuarioSinAsignacion
          usuarios={usuariosNoAsignados}
          accionCancelar={cerrarModalUsuarioSinAsignacion}
        />
      </CustomDialog>
      <CustomDataTable
        titulo="Asignación de Horarios"
        columnas={columnas}
        cambioOrdenCriterios={setColumnas}
        contenidoTabla={contenidoTabla}
        cargando={loadingDesignacionData}
        acciones={acciones}
        paginacion={paginacion}
        filtros={
          mostrarFiltro && (
            <FiltroDesignacion
              filtrofuncionario={filtrofuncionario}
              filtroasignacion={filtroasignacion}
              filtrounidadOrganizacional={filtrounidadOrganizacional}
              filtrohorario={filtrohorario}
              filtroEstado={filtroEstado}
              unidadOrganizacionales={areas}
              horarios={horarioData}
              accionCorrecta={(filtro) => {
                setFiltrofuncionario(filtro.funcionario)
                setFiltroasignacion(filtro.asignacion)
                setFiltrounidadOrganizacional(filtro.idunidadOrganizacional)
                setFiltrohorario(filtro.idhorario)
                setFiltroEstado(filtro.estado)
              }}
            />
          )
        }
      />
    </>
  )
}
