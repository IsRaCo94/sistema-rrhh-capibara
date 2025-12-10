import type { NextPage } from 'next'
import { Grid, ToggleButton, Typography, useTheme } from '@mui/material'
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
import { Constantes, EstadoPermisos } from '../../../config'

import { Paginacion } from '../../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../../common/hooks'
import { imprimir } from '../../../common/utils/imprimir'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { PermisoCRUDType } from '../../../modules/admin/permisos/types/permisosCRUDTypes'
import { ModalOmisionRevision } from '../../../modules/admin/permisos/ui/ModalOmisionRevision'
import { FiltroOmision } from '../../../modules/admin/permisos/omisiones/ui/FiltroOmision'
import dayjs from 'dayjs'
import ModalFlujoSeguimiento from '@/modules/admin/permisos/ui/FlujoSeguimiento'
import { DataContext } from '@/context/ui/NotificacionProvider'
import {
  ContenidoTablaConColorFila,
  CustomDataTableConColorPorFila,
} from '@/common/components/ui/CustomDataTableConColorPorFila'
import { ObtenerColorFila } from '@/modules/admin/permisos/ui/ColorFila'

const VerificacionOmisiones: NextPage = () => {
  const [loading, setLoading] = useState<boolean>(true)
  const [checkVerTodo, setCheckVerTodo] = useState<boolean>(false)
  const { Alerta } = useAlerts()

  const [modalOmision, setModalOmision] = useState(false)

  const [omisionEdicion, setOmisionEdicion] = useState<
    PermisoCRUDType | undefined
  >()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario, rolUsuario } = useAuth()
  const theme = useTheme()
  const mode = theme.palette.mode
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

  const [permisosData, setPermisosData] = useState<PermisoCRUDType[]>([])

  const [errorPermisoData, setErrorPermisoData] = useState<any>()
  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'funcionario', nombre: 'Solicitante' },
    { campo: 'unidadOrganizacional', nombre: 'Unidad organizacional' },
    { campo: 'fechaSolicitud', nombre: 'Fecha solicitud' },
    { campo: 'tipoOmision', nombre: 'Fecha omisión' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<ContenidoTablaConColorFila> = permisosData.map(
    (permisoData, indice) => {
      return {
        contenido: [
          <Typography
            key={`${permisoData.id}-${indice}-nombre`}
            variant={'subtitle2'}
          >{`${indice + 1}`}</Typography>,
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
            key={`${permisoData.id}-${indice}-fechaSolicitud`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaCreacion)}`}
          </Typography>,
          <Typography
            key={`${permisoData.id}-${indice}-fechaOmision`}
            variant={'subtitle2'}
          >
            {`${LibreriaFechas.formatearDDMMYYYY(permisoData.fechaInicio)}`}
          </Typography>,

          <Typography
            key={`${permisoData.id}-${indice}-estado`}
            variant={'subtitle2'}
          >
            {`${permisoData.estado}`}
          </Typography>,
          <Grid key={`${permisoData.id}-${indice}-acciones`}>
            {permisos.update &&
              permisoData.estado != EstadoPermisos.ENVIADO && (
                <IconoTooltip
                  id={'verRevision'}
                  name={'verRevision'}
                  titulo={'Ver Revisión'}
                  color={'primary'}
                  accion={() => {
                    imprimir('veremos la Revision', permisoData)
                    VerOmisionModal(permisoData)
                  }}
                  icono={'visibility'}
                />
              )}
            {permisos.update &&
              permisoData.estado === EstadoPermisos.ENVIADO && (
                <IconoTooltip
                  id={'editarSolicitudOmision'}
                  name={'Revisar solicitud omisión'}
                  titulo={'Ver detalle'}
                  color={'primary'}
                  accion={() => {
                    imprimir(`Revisamos`, permisoData)
                    editarOmisionModal(permisoData)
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

  const [readOnly, setReadOnly] = useState<boolean>(false)
  const VerOmisionModal = (omision: PermisoCRUDType) => {
    setReadOnly(true)
    setOmisionEdicion(omision)
    setModalOmision(true)
  }
  const editarOmisionModal = (omision: PermisoCRUDType) => {
    setOmisionEdicion(omision)
    setModalOmision(true)
  }

  const cerrarModalOmision = async () => {
    setModalOmision(false)
    await delay(500)
    setReadOnly(false)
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
    filtroFechaSolicitud,
    filtroFechaOmision,
    filtroSolicitante,
    filtroUnidadOrganizacional,
    checkVerTodo,
  ])

  useEffect(() => {
    if (!mostrarFiltroOmision) {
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
      <ModalOmisionRevision
        isOpen={modalOmision}
        title={'Aprobar Solicitud de Regularización de Marcado'}
        readonly={readOnly}
        rolUsuario={rolUsuario}
        permiso={omisionEdicion}
        accionCorrecta={async () => {
          await cerrarModalOmision()
          await obtenerPermisoPeticion()
          actualizarProcesosOmisiones()
        }}
        accionCancelar={cerrarModalOmision}
      />
      <LayoutUser
        title={`Solicitudes de Regularización de Marcado - ${siteName()}`}
      >
        <CustomDataTableConColorPorFila
          titulo={'Solicitudes de Regularización de Marcado'}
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
                bandeja="VERIFICACION"
                filtroFechaSolicitud={filtroFechaSolicitud}
                filtroFechaOmision={filtroFechaOmision}
                filtroSolicitante={filtroSolicitante}
                filtroUnidadOrganizacional={filtroUnidadOrganizacional}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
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

export default VerificacionOmisiones
