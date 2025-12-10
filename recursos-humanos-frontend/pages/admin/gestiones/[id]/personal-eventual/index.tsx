import type { NextPage } from 'next'

import { useRouter } from 'next/router'
import { ReactNode, useEffect, useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Grid,
  ToggleButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { CasbinTypes, ColumnaType } from '@/common/types'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '@/common/components/ui'
import { useAuth } from '@/context/auth'
import { Constantes, GruposParametricas } from '@/config'
import { Paginacion } from '@/common/components/ui/Paginacion'
import {
  InterpreteMensajes,
  delay,
  siteName,
  titleUperCase,
} from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { LayoutUser } from '@/common/components/layouts'
import { PuestoEventualCRUDTYpe } from '@/modules/puestos-wara/personal-eventual/types'
import { ModalPuestoEventual } from '@/modules/puestos-wara/personal-eventual/ui/ModalPuestoEventual'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui/GestionBreadcrumbs'
import { ModalEventalDetalles } from '@/modules/puestos-wara/personal-eventual/ui/ModalEventualDetalles'
import { ModalAsignacionEventual } from '@/modules/puestos-wara/personal-eventual/ui/ModalAsignacionEventual'
import { FiltroPuestosEventuales } from '@/modules/puestos-wara/personal-eventual/ui/FiltroPuestosEventuales'
import { ParametroCRUDType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'
import { convertBase64ToBlob } from '@/common/utils/images'

const PersonalEventual: NextPage = () => {
  const router = useRouter()
  const { id } = router.query
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { estaAutenticado, permisoUsuario } = useAuth()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [errorPuestoData, setErrorPuestoData] = useState<Error | null>()

  const [mostrarAlertaEliminarPuesto, setMostrarAlertaEliminarPuesto] =
    useState(false)

  const [puestosEventualData, setPuestoEventualData] = useState<
    PuestoEventualCRUDTYpe[]
  >([])
  const [parametrosData, setParametrosData] = useState<ParametroCRUDType[]>([])

  const [filtroPuesto, setFiltroPuesto] = useState<string>('')
  const [filtroPersonal, setFiltroPersonal] = useState<string>('')
  const [filtroUnidadOrganizacional, setFiltroUnidadOrganizacional] =
    useState<string>('')
  const [filtroAsignacion, setFiltroAsignacion] = useState<string>('')
  const [filtroHaberMensual, setFiltroHaberMensual] = useState<
    number | undefined
  >(undefined)

  const [modalPuesto, setModalPuesto] = useState(false)

  const [puestoEdicion, setPuestoEdicion] = useState<
    PuestoEventualCRUDTYpe | undefined | null
  >()
  const [modalAsignacionDePuesto, setModalAsignacionDePuesto] =
    useState<boolean>(false)

  const cerrarModalEntidad = async () => {
    setModalPuesto(false)
    await delay(500)
  }

  const handleClose = async () => {
    setModalAsignacionDePuesto(false)
  }

  const [mostrarFiltroPuestos, setMostrarFiltroPuestos] = useState(false)

  const columnas: Array<ColumnaType> = [
    { campo: 'foto', nombre: '' },
    { campo: 'responsable', nombre: 'Nombres y Apellidos' },
    { campo: 'nombre_puesto', nombre: 'Puesto' },
    { campo: 'unidadOrganizacional', nombre: 'Unidad Organizacional' },
    { campo: 'puesto', nombre: 'Tipo' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = puestosEventualData.map(
    (puestoEventualItem, indexPuesto) => {
      return [
        <Grid
          container
          direction="row"
          alignItems={'center'}
          spacing={1}
          key={`${puestoEventualItem.id}-${indexPuesto}-avatar`}
        >
          <Grid item>
            <Avatar
              src={
                puestoEventualItem.foto
                  ? URL.createObjectURL(
                      convertBase64ToBlob(puestoEventualItem?.foto)
                    )
                  : ''
              }
            />
          </Grid>
        </Grid>,

        <Typography
          key={`${puestoEventualItem.id}-${indexPuesto}-responsable`}
          variant={'subtitle2'}
        >
          {' '}
          {typeof puestoEventualItem?.asignacionPuestoEventual === 'string'
            ? puestoEventualItem.asignacionPuestoEventual
            : titleUperCase(
                `${
                  puestoEventualItem?.asignacionPuestoEventual?.nombres
                    ? `${puestoEventualItem?.asignacionPuestoEventual?.nombres}
        ${puestoEventualItem?.asignacionPuestoEventual?.primerApellido}
        ${puestoEventualItem?.asignacionPuestoEventual?.segundoApellido}`
                    : '-'
                }`
              )}
        </Typography>,
        <Grid key={`${puestoEventualItem.id}-${indexPuesto}-puesto`}>
          <Typography
            key={`${puestoEventualItem.id}-${indexPuesto}-puesto`}
            variant={'subtitle2'}
          >
            {`${puestoEventualItem.nombre}`}
          </Typography>
          <Typography
            key={`${puestoEventualItem.id}-${indexPuesto}-haberMensual`}
            variant={'subtitle2'}
            color={'text.secondary'}
          >
            {`Haber mensual: Bs. ${puestoEventualItem.escalaSalarial.haberMensual}`}
          </Typography>
        </Grid>,

        <Typography
          key={`${puestoEventualItem.id}-${indexPuesto}-unidadOrganizacional`}
          variant={'subtitle2'}
        >
          {`${
            puestoEventualItem.unidadOrganizacional
              ? puestoEventualItem.unidadOrganizacional?.nombre
              : 'Sin dependencia'
          }`}
        </Typography>,
        <Typography
          key={`${puestoEventualItem.id}-${indexPuesto}-nombre`}
          variant={'subtitle2'}
        >
          {`${puestoEventualItem.tipoPuesto}`}
        </Typography>,
        <Grid key={`${puestoEventualItem.id}-${indexPuesto}-accion`}>
          {typeof puestoEventualItem.asignacionPuestoEventual === 'string'
            ? permisos.update && (
                <IconoTooltip
                  id={'asignarPuesto'}
                  name={'asignarPuesto'}
                  titulo={'Asignar'}
                  color={'primary'}
                  accion={() => {
                    imprimir(`Editaremos`, puestoEventualItem)
                    asignarPuesto(puestoEventualItem)
                  }}
                  icono={'person_add_alt_1'}
                />
              )
            : permisos.delete && (
                <IconoTooltip
                  id={'eliminarPuesto'}
                  titulo={'Remover asignación'}
                  color={'error'}
                  accion={() => {
                    imprimir(`Eliminaremos`, puestoEventualItem)
                    eliminarPuestoModal(puestoEventualItem)
                  }}
                  icono={'person_remove_alt_1'}
                  name={'Remover asignación de personal eventual'}
                />
              )}
        </Grid>,
      ]
    }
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
      selected={mostrarFiltroPuestos}
      onChange={() => {
        setMostrarFiltroPuestos(!mostrarFiltroPuestos)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,
    <IconoTooltip
      id={'actualizarPuesto'}
      titulo={'Actualizar'}
      key={`accionActualizarPuesto`}
      accion={async () => {
        await obtenerPuestoPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de organigramas'}
    />,
    permisos.create && (
      <IconoBoton
        id={'agregarPuesto'}
        texto={'Agregar'}
        descripcion={'Agregar Puesto'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        key={`accionAgregarPuesto`}
        accion={() => {
          agregarPuestoModal()
        }}
      />
    ),
  ]

  const agregarPuestoModal = () => {
    setPuestoEdicion(undefined)
    setModalPuesto(true)
  }

  const asignarPuesto = async (puesto: PuestoEventualCRUDTYpe) => {
    setPuestoEdicion(puesto)
    setModalAsignacionDePuesto(true)
  }

  const eliminarPuestoModal = (puesto: PuestoEventualCRUDTYpe) => {
    setPuestoEdicion(puesto)
    setMostrarAlertaEliminarPuesto(true)
  }

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const aceptarAlertaEliminarPuesto = async () => {
    setMostrarAlertaEliminarPuesto(false)
    if (puestoEdicion) {
      await eliminarPuestoPeticion(puestoEdicion)
    }
  }

  const cancelarAlertaEliminarPuesto = () => {
    setMostrarAlertaEliminarPuesto(false)
    setPuestoEdicion(undefined)
  }

  const obtenerPuestoPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/${id}/personal-eventual`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroPuesto.length == 0 ? {} : { filtroPuesto: filtroPuesto }),
          ...(filtroPersonal.length == 0 ? {} : { personal: filtroPersonal }),
          ...(filtroUnidadOrganizacional.length == 0
            ? {}
            : { unidadOrganizacional: filtroUnidadOrganizacional }),
          ...(filtroAsignacion.length == 0 ? {} : { tipo: filtroAsignacion }),
          ...(!filtroHaberMensual
            ? {}
            : { filtroHaberMensual: filtroHaberMensual }),
        },
      })
      setPuestoEventualData(respuesta.datos.filas)
      setErrorPuestoData(null)
      setTotal(respuesta.datos.total)
    } catch (e) {
      imprimir(`Error al obtener puestos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  const obtenerParametrosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado`,
      })
      respuesta.datos.splice(0, 1)
      setParametrosData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener parametros`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const eliminarPuestoPeticion = async (puesto: PuestoEventualCRUDTYpe) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignaciones-puestos-eventuales/${puesto?.asignacionPuestoEventual?.idAsignacionPuestoEventual}`,
        tipo: 'patch',
      })
      imprimir(`respuesta eliminar puesto: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerPuestoPeticion()
    } catch (e) {
      imprimir(`Error al eliminar asignacion`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerPuestoPeticion()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    limite,
    pagina,
    filtroPuesto,
    filtroPersonal,
    filtroUnidadOrganizacional,
    filtroAsignacion,
    filtroHaberMensual,
  ])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerParametrosPeticion().finally()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (!mostrarFiltroPuestos) {
      setFiltroPuesto('')
      setFiltroPersonal('')
      setFiltroUnidadOrganizacional('')
      setFiltroAsignacion('')
      setFiltroHaberMensual(undefined)
    }
  }, [mostrarFiltroPuestos])

  const [modalDetalles, setModalDetalles] = useState<boolean>(false)

  const cerrarModalDetalles = async () => {
    setModalDetalles(false)
    setPuestoEdicion(null)
    await delay(500)
  }

  return (
    <>
      <CustomDialog
        isOpen={modalDetalles}
        title={'Detalles del puesto eventual'}
        handleClose={cerrarModalDetalles}
      >
        <ModalEventalDetalles puesto={puestoEdicion} />
      </CustomDialog>
      <AlertDialog
        isOpen={mostrarAlertaEliminarPuesto}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de remover la asignación del personal eventual?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button onClick={cancelarAlertaEliminarPuesto} variant="outlined">
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            onClick={aceptarAlertaEliminarPuesto}
            color="error"
          >
            Sí, remover
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={modalPuesto}
        handleClose={cerrarModalEntidad}
        title={'Nuevo Puesto Eventual'}
      >
        <ModalPuestoEventual
          accionCorrecta={() => {
            cerrarModalEntidad().finally()
            obtenerPuestoPeticion().finally()
          }}
          accionCancelar={cerrarModalEntidad}
        />
      </CustomDialog>

      <CustomDialog
        isOpen={modalAsignacionDePuesto}
        handleClose={handleClose}
        title={'Asignar Puesto Eventual'}
      >
        <ModalAsignacionEventual
          puesto={puestoEdicion}
          accionCorrecta={() => {
            handleClose()
            obtenerPuestoPeticion()
          }}
          accionCancelar={handleClose}
        />
      </CustomDialog>

      <LayoutUser title={`Personal Eventual - ${siteName()}`}>
        <GestionBreadcrumbs seccion="Personal Eventual" />
        <Box height={'10px'} />
        <CustomDataTable
          titulo={'Personal Eventual'}
          error={!!errorPuestoData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroPuestos && (
              <FiltroPuestosEventuales
                accionCerrar={() => {}}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroPersonal(filtros.personal)
                  setFiltroUnidadOrganizacional(filtros.unidadOrganizacional)
                  setFiltroAsignacion(filtros.asignacion)
                }}
                filtroAsignacion={filtroAsignacion}
                filtroHaberMensual={filtroHaberMensual || 0}
                filtroPersonal={filtroPersonal}
                filtroUnidadOrganizacional={filtroUnidadOrganizacional}
                tiposAsignacion={parametrosData}
              />
            )
          }
          paginacion={
            <Paginacion
              pagina={pagina}
              limite={limite}
              total={total}
              cambioPagina={setPagina}
              cambioLimite={setLimite}
            />
          }
        />
      </LayoutUser>
    </>
  )
}
export default PersonalEventual
