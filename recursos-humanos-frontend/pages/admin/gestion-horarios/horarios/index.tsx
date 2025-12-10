import type { NextPage } from 'next'
import {
  Box,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../../../context/auth'
import { LayoutUser } from '../../../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../../../common/types'
import {
  CustomDataTable,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../../../common/utils'
import { Constantes, Estados } from '../../../../config'
import { Paginacion } from '../../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { VistaModalHorario } from '../../../../modules/admin/horario/ui/ModalHorario'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  CrearHorariosCRUDType,
  HorariosCRUDType,
} from '../../../../modules/admin/horario/types/CrearEditarHorarioType'
import { FiltroHorarios } from '../../../../modules/admin/horario/ui/FiltroHorario'
import { VistaModalActivacionInactivacion } from '../../../../common/components/ui/ModalActivacionInactivacion'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { VistaDetalleModalHorario } from '../../../../modules/admin/horario/ui/ModalDetalleHorario'
import { IconoBoton } from '../../../../common/components/ui/botones/IconoBoton'

const Parametros: NextPage = () => {
  const [items, setHorarioData] = useState<HorariosCRUDType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { Alerta } = useAlerts()
  const [errorHorariosData, setErrorHorariosData] = useState<any>()
  const [modalHorario, setModalHorario] = useState(false)
  const [modalHorarioVer, setModalHorarioVer] = useState(false)
  const [modalHorarioEstado, setModalHorarioEstado] = useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()
  const [filtroHorario, setFiltroHorario] = useState<string>('')
  const [mostrarFiltroHorarios, setMostrarFiltroHorarios] = useState(false)
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [horarioEdicion, setHorarioEdicion] = useState<
    CrearHorariosCRUDType | undefined
  >()

  const editarEstadoHorarioModalEstado = async (
    horario: CrearHorariosCRUDType
  ) => {
    setHorarioEdicion(horario)
    setModalHorarioEstado(true)
  }

  const router = useRouter()
  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'horario', nombre: 'Horario' },
    { campo: 'respaldo', nombre: 'Respaldo' },
    { campo: 'fechaInicio', nombre: 'Fecha inicio' },
    { campo: 'fechaFin', nombre: 'Fecha fin' },
    { campo: 'periodos', nombre: 'Periodos' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<Array<ReactNode>> = items.map(
    (horarioData, indice) => [
      <Typography key={`${horarioData.id}-${indice}`} variant={'subtitle2'}>
        {indice + 1}
      </Typography>,
      <Box key={`${horarioData.id}-${indice}-nombre-descripcion`}>
        <Typography
          key={`${horarioData.id}-${indice}-nombre`}
          variant={'subtitle2'}
        >
          {horarioData.nombre}
        </Typography>
        <Typography
          key={`${horarioData.id}-${indice}-descripcion`}
          variant={'subtitle2'}
          color={'text.secondary'}
        >
          {horarioData.descripcion}
        </Typography>
      </Box>,
      <Typography
        key={`${horarioData.id}-${indice}-repaldo`}
        variant={'subtitle2'}
      >
        {horarioData.respaldo.length > 0 ? horarioData.respaldo : '-'}
      </Typography>,

      <Typography
        key={`${horarioData.id}-${indice}-fechaInicio`}
        variant={'subtitle2'}
      >
        {LibreriaFechas.formatearDDMMYYYY(horarioData.fechaInicio)}
      </Typography>,
      <Typography
        key={`${horarioData.id}-${indice}-fechaFin`}
        variant={'subtitle2'}
      >
        {horarioData.fechaFin
          ? LibreriaFechas.formatearDDMMYYYY(horarioData.fechaFin)
          : '-'}
      </Typography>,
      <Typography
        key={`${horarioData.id}-${indice}-cantidadPeriodos`}
        variant={'subtitle2'}
      >
        {horarioData.cantidadPeriodos}
      </Typography>,
      <Typography
        key={`${horarioData.id}-${indice}-estado`}
        variant={'subtitle2'}
      >
        {horarioData.estado}
      </Typography>,
      <Grid key={`${horarioData.id}-${indice}-accion`}>
        <Grid key={`${horarioData.id}-${indice}-acciones`}>
          {permisos.update && (
            <IconoTooltip
              id={'cambiarEstadoHorario'}
              titulo={
                horarioData.estado === Estados.ACTIVO ? 'Inactivar' : 'Activar'
              }
              color={
                horarioData.estado === Estados.ACTIVO ? 'success' : 'error'
              }
              accion={async () => {
                await editarEstadoHorarioModalEstado({
                  ...horarioData,
                })
              }}
              desactivado={horarioData.estado == 'PENDIENTE'}
              icono={
                horarioData.estado === Estados.ACTIVO
                  ? 'toggle_on'
                  : 'toggle_off'
              }
              name={
                horarioData.estado === Estados.ACTIVO
                  ? 'Inactivar Horario'
                  : 'Activar Horario'
              }
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={'editarHorario'}
              titulo={'Editar'}
              color={'primary'}
              accion={() => {
                imprimir(`Editaremos :`, horarioData)
                editarHorario({
                  ...horarioData,
                })
              }}
              icono={'edit'}
              name={'Editar Horario'}
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={'verHorario'}
              titulo={'Ver'}
              color={'primary'}
              accion={() => {
                imprimir(`Ver detalle :`, horarioData)
                verHorarioModal({
                  ...horarioData,
                })
              }}
              icono={'visibility'}
              name={'Ver Horario'}
            />
          )}
        </Grid>
      </Grid>,
    ]
  )
  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarUsuarioToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltroHorarios}
      onChange={() => {
        setMostrarFiltroHorarios(!mostrarFiltroHorarios)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarHorario'}
      titulo={'Actualizar'}
      key={`accionActualizarHorario`}
      accion={async () => {
        await obtenerHorarioPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de Horario'}
    />,
    permisos.create && (
      <IconoBoton
        id={'agregarHorario'}
        texto={'Agregar'}
        descripcion={'Agregar Horario'}
        key={`accionAgregarHorario`}
        accion={() => {
          router.push({
            pathname: '/admin/gestion-horarios/horarios/nuevo',
          })
        }}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const obtenerHorarioPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroHorario.length == 0 ? {} : { filtro: filtroHorario }),
        },
      })
      setHorarioData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorHorariosData(null)
    } catch (e) {
      imprimir(`Error al obtener parametros`, e)
      setErrorHorariosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const editarHorario = (horario: CrearHorariosCRUDType | undefined) => {
    if (!horario?.id) return
    router.push(`/admin/gestion-horarios/horarios/nuevo?id=${horario.id}`)
  }
  const verHorarioModal = (horario: CrearHorariosCRUDType | undefined) => {
    setHorarioEdicion(horario)
    setModalHorarioVer(true)
  }

  const cerrarModalHorario = async () => {
    setModalHorario(false)
    await delay(500)
    setHorarioEdicion(undefined)
  }

  const cerrarModalVerHorario = async () => {
    setModalHorarioVer(false)
    await delay(500)
    setHorarioEdicion(undefined)
  }

  const cerrarModalHorarioEstado = async () => {
    setModalHorarioEstado(false)
    await delay(500)
    setHorarioEdicion(undefined)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerHorarioPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroHorario])

  useEffect(() => {
    if (!mostrarFiltroHorarios) {
      setFiltroHorario('')
    }
  }, [mostrarFiltroHorarios])

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <CustomDialog
        isOpen={modalHorario}
        handleClose={cerrarModalHorario}
        maxWidth="md"
        title={horarioEdicion ? 'Editar Horario' : 'Nuevo Horario'}
      >
        <VistaModalHorario
          horario={horarioEdicion}
          accionCorrecta={() => {
            cerrarModalHorario().finally()
            obtenerHorarioPeticion().finally()
          }}
          accionCancelar={cerrarModalHorario}
        />
      </CustomDialog>

      <VistaModalActivacionInactivacion
        isOpen={modalHorarioEstado}
        address={'horarios'}
        estado={horarioEdicion?.estado}
        id={horarioEdicion?.id}
        accionCorrecta={() => {
          cerrarModalHorarioEstado().finally()
          obtenerHorarioPeticion().finally()
        }}
        accionCancelar={cerrarModalHorarioEstado}
      />
      <CustomDialog
        isOpen={modalHorarioVer}
        handleClose={cerrarModalVerHorario}
        title={'Detalle de horario'}
      >
        <VistaDetalleModalHorario
          horario={horarioEdicion}
          accionCancelar={cerrarModalVerHorario}
        />
      </CustomDialog>

      <LayoutUser title={`Horarios - ${siteName()}`}>
        <CustomDataTable
          titulo={'Horarios'}
          error={!!errorHorariosData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroHorarios && (
              <FiltroHorarios
                filtroHorario={filtroHorario}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroHorario(filtros.buscar)
                }}
                accionCerrar={() => {
                  imprimir(`👀 cerrar`)
                }}
              />
            )
          }
        />
      </LayoutUser>
    </>
  )
}
export default Parametros
