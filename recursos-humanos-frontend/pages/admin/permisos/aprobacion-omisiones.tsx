import type { NextPage } from 'next'
import {
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../../context/auth'
import { LayoutUser } from '../../../common/components/layouts'
import { ReactNode, useContext, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import {
  CustomDialog,
  Icono,
  IconoTooltip,
} from '../../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../../common/utils'
import { Constantes } from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { PermisoCRUDType } from '../../../modules/admin/permisos/types/permisosCRUDTypes'
import { ModalAprobarPermiso } from '../../../modules/admin/permisos/ui/ModalAprobar'
import { FiltroOmision } from '../../../modules/admin/permisos/omisiones/ui/FiltroOmision'
import dayjs from 'dayjs'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import { CeldaCite } from '@/modules/admin/mis-asistencias/ui/CeldasTablasMiAsistencia'
import ModalDocumentoCite from '@/modules/admin/mis-asistencias/ui/ModalDocumentoCite'
import ModalFlujoSeguimiento from '@/modules/admin/permisos/ui/FlujoSeguimiento'
import { DataContext } from '@/context/ui/NotificacionProvider'
import {
  ContenidoTablaConColorFila,
  CustomDataTableConColorPorFila,
} from '@/common/components/ui/CustomDataTableConColorPorFila'
import { ObtenerColorFila } from '@/modules/admin/permisos/ui/ColorFila'

const AprobacionOmisiones: NextPage = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const mode = theme.palette.mode
  const [loading, setLoading] = useState<boolean>(true)
  const [checkVerTodo, setCheckVerTodo] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const [modalVerOmision, setModalVerOmision] = useState(false)

  const [omisionEdicion, setOmisionEdicion] = useState<
    PermisoCRUDType | undefined
  >()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroCite, setFiltroCite] = useState<string>('')
  const [filtroFechaSolicitud, setFiltroFechaSolicitud] = useState<string>('')
  const [filtroFechaOmision, setFiltroFechaOmision] = useState<string>('')
  const [filtroSolicitante, setFiltroSolicitante] = useState<string>('')
  const [filtroUnidadOrganizacional, setFiltroUnidadOrganizacional] =
    useState<string>('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroOmision, setMostrarFiltroOmision] = useState(false)
  const [verModalFlujo, setVerModalFlujo] = useState<boolean>(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const [cite, setCite] = useState<string>('')
  const [modalDocumentoCite, setModalDocumentoCite] = useState<boolean>(false)
  const cerrarModalDocumentoCite = async () => {
    setModalDocumentoCite(false)
    setCite('')
    await delay(500)
  }
  const [permisosData, setPermisosData] = useState<PermisoCRUDType[]>([])

  const [errorPermisoData, setErrorPermisoData] = useState<any>()
  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'solicitante', nombre: 'Solicitante' },
    {
      campo: 'unidadOrganizacional',
      nombre: xs ? 'Unidad' : 'Unidad organizacional',
    },
    { campo: 'tipoOmision', nombre: 'Fecha omisión' },
    { campo: 'fechaSolicitud', nombre: 'Fecha solicitud' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'fechaAprobacion', nombre: 'Fecha aprobación' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<ContenidoTablaConColorFila> = permisosData.map(
    (permisoData, indice) => {
      return {
        contenido: [
          <Typography
            key={`${permisoData.id}-${indice}-numero`}
            variant={'subtitle2'}
          >
            {indice + 1}
          </Typography>,
          <>
            <Typography
              key={`${permisoData.id}-${indice}-funcionario`}
              variant={'subtitle2'}
            >
              {`${
                permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona
                  ?.nombres ?? '-'
              } ${
                permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona
                  ?.primerApellido ?? '-'
              } ${
                permisoData?.usuarioSolicitudSalida[0]?.usuario?.persona
                  ?.segundoApellido ?? '-'
              }`.toUpperCase()}
            </Typography>
            <Typography variant={'subtitle2'} color={'textSecondary'}>
              {`${
                permisoData?.usuarioSolicitudSalida[0]?.usuario
                  ?.asignacionPuesto &&
                permisoData?.usuarioSolicitudSalida[0]?.usuario
                  ?.asignacionPuesto.length > 0
                  ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                      ?.asignacionPuesto[0]?.puesto?.nombre
                  : permisoData?.usuarioSolicitudSalida[0]?.usuario
                      ?.asignacionPuestoEventual &&
                    permisoData?.usuarioSolicitudSalida[0]?.usuario
                      ?.asignacionPuestoEventual.length > 0
                  ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                      ?.asignacionPuestoEventual[0]?.puestoEventual?.nombre
                  : '-'
              }`}
            </Typography>
          </>,
          <Typography
            key={`${permisoData.id}-${indice}-unidadOrganizacional`}
            variant={'subtitle2'}
          >
            {`${
              permisoData?.usuarioSolicitudSalida[0]?.usuario
                ?.asignacionPuesto &&
              permisoData?.usuarioSolicitudSalida[0]?.usuario?.asignacionPuesto
                .length > 0
                ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                    ?.asignacionPuesto[0]?.puesto.unidadOrganizacional.nombre
                : permisoData?.usuarioSolicitudSalida[0]?.usuario
                    ?.asignacionPuestoEventual &&
                  permisoData?.usuarioSolicitudSalida[0]?.usuario
                    ?.asignacionPuestoEventual.length > 0
                ? permisoData?.usuarioSolicitudSalida[0]?.usuario
                    ?.asignacionPuestoEventual[0]?.puestoEventual
                    .unidadOrganizacional.nombre
                : '-'
            }`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-fecha-omision`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaInicio)}`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-fecha-solicitud`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaCreacion)}`}
          </Typography>,
          <CeldaCite
            key={`${permisoData.id}-${indice}-cite`}
            texto={[permisoData.cite]}
            direccionTexto={'left'}
            accionCambiarCite={setCite}
            accionAbrirModalDocumentoCite={() => {
              setModalDocumentoCite(true)
            }}
            estado={permisoData.estado}
          />,
          <Typography
            key={`${permisoData.id}-${indice}-fecha-aprobacion`}
            variant={'subtitle2'}
          >
            {`${
              permisoData.fechaAprobacion
                ? LibreriaFechas.formatearDDMMYYYY(permisoData.fechaAprobacion)
                : '-'
            }`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-estado`}
            variant={'subtitle2'}
          >
            {LibreriaCadena.reemplazarGuionBajoPorEspacio(permisoData.estado)}
          </Typography>,
          <Grid key={`${permisoData.id}-${indice}-acciones`}>
            {permisos.read && (
              <IconoTooltip
                id={'verSolicitudOmision'}
                name={'Ver solicitud omisión'}
                titulo={'Ver'}
                color={'primary'}
                accion={() => {
                  imprimir(`Ver`, permisoData)
                  verOmisionModal(permisoData)
                }}
                icono={'visibility'}
              />
            )}
            {permisos.read && (
              <IconoTooltip
                id={'verFLujoDeAProbacion'}
                name={'Ver flujo de aprobacion'}
                titulo={'Ver flujo'}
                color={'primary'}
                accion={() => {
                  imprimir(`Ver flujo`, permisoData)
                  verFlujoSeguimiento(permisoData)
                }}
                icono={'timeline'}
              />
            )}
          </Grid>,
        ],
        color: ObtenerColorFila(permisoData.estado, mode),
      }
    }
  )
  const { actualizarProcesosOmisiones } = useContext(DataContext)
  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarSolicitudOmisionToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={false}
      onChange={() => {
        setMostrarFiltroOmision(!mostrarFiltroOmision)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarSolicitudes'}
      titulo={'Actualizar'}
      key={`accionActualizarSolicitudes`}
      accion={async () => {
        obtenerPermisoPeticion()
        actualizarProcesosOmisiones()
      }}
      icono={'refresh'}
      name={'Actualizar lista de solicitudes de omisión'}
    />,
  ]

  const obtenerPermisoPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/omision-revisor`,
        params: {
          pagina: pagina,
          limite: limite,
          checkVerTodo: checkVerTodo,
          ...(filtroCite.length == 0 ? {} : { cite: filtroCite }),
          ...(dayjs(filtroFechaSolicitud).isValid()
            ? {
                fechaSolicitud: dayjs(filtroFechaSolicitud)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(dayjs(filtroFechaOmision).isValid()
            ? {
                fechaOmision: dayjs(filtroFechaOmision)
                  .endOf('day')
                  .format('YYYY-MM-DD'),
              }
            : {}),
          ...(filtroSolicitante.length == 0
            ? {}
            : { solicitante: filtroSolicitante }),
          ...(filtroUnidadOrganizacional.length == 0
            ? {}
            : { unidadOrganizacional: filtroUnidadOrganizacional }),
        },
      })
      setPermisosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorPermisoData(null)
    } catch (e) {
      imprimir(`Error al obtener Permisos`, e)
      setErrorPermisoData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const verOmisionModal = (omision: PermisoCRUDType) => {
    setOmisionEdicion(omision)
    setModalVerOmision(true)
  }

  const cerrarModalVerOmision = async () => {
    setModalVerOmision(false)
    await delay(500)
    setOmisionEdicion(undefined)
  }

  const verFlujoSeguimiento = (solicitud: PermisoCRUDType) => {
    setOmisionEdicion(solicitud)
    setVerModalFlujo(true)
  }

  const cerrarModalFlujoSeguimiento = () => {
    setOmisionEdicion(undefined)
    setVerModalFlujo(false)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerPermisoPeticion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    filtroCite,
    filtroFechaSolicitud,
    filtroFechaOmision,
    filtroSolicitante,
    filtroUnidadOrganizacional,
    checkVerTodo,
  ])

  useEffect(() => {
    if (!mostrarFiltroOmision) {
      setFiltroCite('')
      setFiltroFechaSolicitud('')
      setFiltroFechaOmision('')
      setFiltroSolicitante('')
      setFiltroUnidadOrganizacional('')
    }
  }, [mostrarFiltroOmision])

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
        isOpen={verModalFlujo}
        handleClose={cerrarModalFlujoSeguimiento}
        maxWidth="md"
        title={'Seguimiento de la regularización de marcado'}
        scroll="paper"
      >
        {omisionEdicion && (
          <ModalFlujoSeguimiento
            idSolicitud={omisionEdicion.id}
            accionCorrecta={async () => {
              cerrarModalFlujoSeguimiento()
            }}
            accionCancelar={cerrarModalFlujoSeguimiento}
          />
        )}
      </CustomDialog>
      {omisionEdicion && (
        <ModalAprobarPermiso
          isOpen={modalVerOmision}
          title={'Aprobar Solicitud de Regularización de Marcado'}
          permiso={omisionEdicion}
          maxWidth="md"
          accionCorrecta={() => {
            cerrarModalVerOmision()
            actualizarProcesosOmisiones()
            obtenerPermisoPeticion().finally()
          }}
          accionCancelar={cerrarModalVerOmision}
        />
      )}
      <CustomDialog
        isOpen={modalDocumentoCite}
        handleClose={cerrarModalDocumentoCite}
        title={'Respaldo Solicitud de Salida'}
        maxWidth="lg"
      >
        <ModalDocumentoCite cite={cite} />
      </CustomDialog>
      <LayoutUser
        title={`Solicitudes de Regularización de Marcado para Aprobación - ${siteName()}`}
      >
        <CustomDataTableConColorPorFila
          titulo={'Solicitudes de Regularización de Marcado para Aprobación'}
          error={!!errorPermisoData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          setCheckVerTodo={{
            vertodoFuncion: (check) => {
              setCheckVerTodo(check)
              setPagina(1)
              setLimite(10)
            },
            labelCheck: 'Ver solicitudes procesadas',
          }}
          filtros={
            mostrarFiltroOmision && (
              <FiltroOmision
                bandeja="APRBACION"
                filtroCite={filtroCite}
                filtroFechaSolicitud={filtroFechaSolicitud}
                filtroFechaOmision={filtroFechaOmision}
                filtroSolicitante={filtroSolicitante}
                filtroUnidadOrganizacional={filtroUnidadOrganizacional}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroCite(filtros.cite)
                  setFiltroFechaSolicitud(filtros.fechaSolicitud)
                  setFiltroFechaOmision(filtros.fechaOmision)
                  setFiltroSolicitante(filtros.solicitante)
                  setFiltroUnidadOrganizacional(filtros.unidadOrganizacional)
                }}
                accionCerrar={() => {}}
              />
            )
          }
        />
      </LayoutUser>
    </>
  )
}

export default AprobacionOmisiones
