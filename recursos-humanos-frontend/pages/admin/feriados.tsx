import type { NextPage } from 'next'
import {
  Box,
  Button,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { CasbinTypes, ColumnaType } from '../../common/types'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../common/components/ui'
import { delay, InterpreteMensajes, siteName } from '../../common/utils'
import { Constantes } from '../../config'

import { Paginacion } from '../../common/components/ui/Paginacion'
import { useRouter } from 'next/router'
import { useAlerts, useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'
import {
  DepartamentoType,
  FeriadosCRUDType,
} from '../../modules/admin/feriados/types/feriadosCRUDTypes'
import { VistaModalFeriado } from '../../modules/admin/feriados/ui'
import { LibreriaFechas } from '../../common/lib/libreria-fechas'
import { IconoBoton } from '../../common/components/ui/botones/IconoBoton'
import SaveIcon from '@mui/icons-material/Save'
import { LoadingButton } from '@mui/lab'
import { FiltroBusquedaFeriado } from '../../modules/admin/feriados/ui/FiltroFeriados'

const Feriados: NextPage = () => {
  const [feriadosData, setFeriadosData] = useState<FeriadosCRUDType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [sincronizar, setSincronizar] = useState<boolean>(false)
  const [departamento, setDepartamento] = useState<DepartamentoType[]>([])

  const { Alerta } = useAlerts()
  const [errorFeriadosData, setErrorFeriadosData] = useState<any>()

  const [modalFeriado, setModalFeriado] = useState(false)

  const [feriadoEdicion, setFeriadoEdicion] = useState<
    FeriadosCRUDType | undefined
  >()

  const [mostrarAlertaEliminarFeriado, setMostrarAlertaEliminarFeriado] =
    useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroFechaFeriado, setFiltroFechaFeriado] = useState<string>('')
  const [filtroTipo, setFiltroTipo] = useState<string>('')
  const [filtroAlcance, setFiltroAlcance] = useState<string>('')

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mostrarFiltroFeriados, setMostrarFiltroFeriados] = useState(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'fechaFeriado', nombre: 'Fecha Feriado' },
    { campo: 'fechaAbild', nombre: 'Fecha Hábil' },
    { campo: 'tipo', nombre: 'Tipo' },
    { campo: 'departamento', nombre: 'Alcance' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]
  const contenidoTabla: Array<Array<ReactNode>> = feriadosData.map(
    (feriadoData, indexFeriado) => [
      <Typography
        key={`${feriadoData.id}-${indexFeriado}-nombre`}
        variant={'subtitle2'}
      >{`${feriadoData.nombre}`}</Typography>,
      <Typography
        key={`${feriadoData.id}-${indexFeriado}-fecha`}
        variant={'subtitle2'}
      >
        {`${feriadoData.diaFeriado ? feriadoData.diaFeriado : '-'}`} de{' '}
        {`${LibreriaFechas.obtenerNombreMesPorNumero(
          Number(feriadoData.mes)
        )} del ${feriadoData.anio}`}
      </Typography>,
      <Typography
        key={`${feriadoData.id}-${indexFeriado}-fecha`}
        variant={'subtitle2'}
      >
        {`${feriadoData.dia}`} de{' '}
        {`${LibreriaFechas.obtenerNombreMesPorNumero(
          Number(feriadoData.mes)
        )} del ${feriadoData.anio}`}
      </Typography>,
      <Typography
        key={`${feriadoData.id}-${indexFeriado}-tipo`}
        variant={'subtitle2'}
      >
        {`${feriadoData.esFeriadoNacional ? 'NACIONAL' : 'DEPARTAMENTAL'}`}
      </Typography>,
      <Typography
        key={`${feriadoData.id}-${indexFeriado}-tipo`}
        variant={'subtitle2'}
      >
        {`${
          feriadoData.esFeriadoNacional
            ? '-'
            : feriadoData.departamento?.nombre.toUpperCase()
        }`}
      </Typography>,
      <Grid key={`${feriadoData.id}-${indexFeriado}-accion`}>
        {permisos.update && !feriadoData.esFeriadoNacional && (
          <IconoTooltip
            id={'editarFeriado'}
            name={'Feriado'}
            titulo={'Editar'}
            color={'primary'}
            accion={() => {
              imprimir(`Editaremos`, feriadoData)
              editarFeriadoModal(feriadoData)
            }}
            icono={'edit'}
          />
        )}
        {permisos.delete && !feriadoData.esFeriadoNacional && (
          <IconoTooltip
            id={'eliminarFeriado'}
            titulo={'Borrar'}
            color={'error'}
            accion={() => {
              imprimir(`Eliminaremo`, feriadoData)
              eliminarFeriadoModal(feriadoData)
            }}
            icono={'delete'}
            name={'Eliminar feriado'}
          />
        )}
      </Grid>,
    ]
  )

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'buscarFeriado'}
      titulo={'Buscar'}
      key={`BuscarFeriado`}
      accion={() => {
        setMostrarFiltroFeriados(!mostrarFiltroFeriados)
      }}
      icono={'search'}
      name={'BuscarFeriados'}
      desactivado={sincronizar}
    />,
    <IconoTooltip
      id={'actualizarFeriado'}
      titulo={'Actualizar'}
      key={`accionActualizarFeriado`}
      accion={async () => {
        await obtenerFeriadosPeticion()
      }}
      icono={'refresh'}
      name={'ActualizarFeriados'}
      desactivado={sincronizar}
    />,
    permisos.create && (
      <>
        {' '}
        {sincronizar ? (
          <Box>
            <LoadingButton
              loading
              loadingPosition={xs ? undefined : 'start'}
              startIcon={<SaveIcon />}
              variant="outlined"
              sx={{ textTransform: 'none' }}
            >
              {!xs && 'Sincronizando...'}
            </LoadingButton>
            <IconoBoton
              id="cancelarSincronizacion"
              descripcion="Cancelar Sincronización"
              texto=""
              icono="close"
              variante="icono"
              accion={() => {
                fincronizacionFinalizada()
              }}
            />
          </Box>
        ) : (
          <IconoTooltip
            id={'sincronizarFeriados'}
            name={'sincronizarFeriados'}
            titulo={'Sincronizar Feriados'}
            key={`accionSincronizarFeriados`}
            accion={() => {
              sincronizarFeriados()
            }}
            icono={'cloud_sync'}
          />
        )}
      </>
    ),
    permisos.create && (
      <IconoBoton
        id={'agregarFeriado'}
        texto={'Agregar'}
        descripcion={'Agregar Feriado'}
        key={`accionAgregarFeriado`}
        accion={() => {
          agregarFeriadoModal()
        }}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
      />
    ),
  ]

  const sincronizarFeriados = async () => {
    setSincronizar(true)
    setLoading(true)
    await sincronizarFeriadosServicioExternoPeticion()
  }
  const fincronizacionFinalizada = async () => {
    setSincronizar(false)
    setLoading(false)
    await obtenerFeriadosPeticion()
  }
  const sincronizarFeriadosServicioExternoPeticion = async () => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados/servicio-externo/sincronizar`,
      })
    } catch (e) {
      imprimir(`Error al obtener feriadoss`, e)
      setErrorFeriadosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      await fincronizacionFinalizada()
    }
  }
  const obtenerFeriadosPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroNombre.length == 0 ? {} : { filtroNombre: filtroNombre }),
          ...(filtroFechaFeriado.length == 0
            ? {}
            : { filtroFechaFeriado: filtroFechaFeriado }),
          ...(filtroTipo.length == 0
            ? {}
            : filtroTipo === 'true' || filtroTipo === 'false'
            ? { filtroTipo: filtroTipo === 'true' ? true : false }
            : {}),
          ...(filtroAlcance.length == 0
            ? {}
            : { idDepartamento: filtroAlcance }),
        },
      })
      setFeriadosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorFeriadosData(null)
    } catch (e) {
      imprimir(`Error al obtener feriadoss`, e)
      setErrorFeriadosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const eliminarFeriadoPeticion = async (feriado: FeriadosCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados/${feriado.id}`,
        tipo: 'delete',
      })
      imprimir(`respuesta eliminar feriado: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerFeriadosPeticion()
    } catch (e) {
      imprimir(`Error al eliminar feriado`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerDepartamentosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/departamentos`,
      })
      setDepartamento(respuesta.datos?.filas)
    } catch (e) {
      imprimir(`Error al obtener`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const agregarFeriadoModal = () => {
    setFeriadoEdicion(undefined)
    setModalFeriado(true)
  }
  const editarFeriadoModal = (feriado: FeriadosCRUDType) => {
    setFeriadoEdicion(feriado)
    setModalFeriado(true)
  }

  const cerrarModalFeriado = async () => {
    setModalFeriado(false)
    await delay(500)
    setFeriadoEdicion(undefined)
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
      obtenerFeriadosPeticion()
      obtenerDepartamentosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite])

  useEffect(() => {
    if (estaAutenticado) {
      obtenerFeriadosPeticion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroNombre, filtroFechaFeriado, filtroTipo, filtroAlcance])

  useEffect(() => {
    if (!mostrarFiltroFeriados) {
      setFiltroNombre('')
      setFiltroFechaFeriado('')
      setFiltroTipo('')
      setFiltroAlcance('')
    }
  }, [mostrarFiltroFeriados])

  const eliminarFeriadoModal = (feriado: FeriadosCRUDType) => {
    setFeriadoEdicion(feriado)
    setMostrarAlertaEliminarFeriado(true)
  }

  const aceptarAlertaEliminarFeriado = async () => {
    setMostrarAlertaEliminarFeriado(false)
    if (feriadoEdicion) {
      await eliminarFeriadoPeticion(feriadoEdicion)
    }
  }

  const cancelarAlertaEliminarFeriado = () => {
    setMostrarAlertaEliminarFeriado(false)
    setFeriadoEdicion(undefined)
  }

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
      <AlertDialog
        isOpen={mostrarAlertaEliminarFeriado}
        titulo={'Alerta'}
        texto={`¿Está seguro de borrar el feriado ${feriadoEdicion?.nombre}?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={cancelarAlertaEliminarFeriado}>
            No
          </Button>
          <Button variant={'contained'} onClick={aceptarAlertaEliminarFeriado}>
            Sí, borrar
          </Button>
        </Grid>
      </AlertDialog>
      <CustomDialog
        isOpen={modalFeriado}
        handleClose={cerrarModalFeriado}
        title={
          feriadoEdicion
            ? 'Editar feriado Departamental'
            : 'Nuevo feriado Departamental'
        }
      >
        <VistaModalFeriado
          feriado={feriadoEdicion!}
          departamentos={departamento}
          accionCorrecta={() => {
            cerrarModalFeriado().finally()
            obtenerFeriadosPeticion().finally()
            obtenerDepartamentosPeticion().finally()
          }}
          accionCancelar={cerrarModalFeriado}
        />
      </CustomDialog>
      <LayoutUser title={`Feriados - ${siteName()}`}>
        <CustomDataTable
          titulo={'Feriados'}
          error={!!errorFeriadosData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroFeriados && (
              <FiltroBusquedaFeriado
                filtroNombre={filtroNombre}
                filtroFechaFeriado={filtroFechaFeriado}
                filtroTipo={filtroTipo}
                filtroIdDepartamento={filtroAlcance}
                departamentos={departamento}
                accionCerrar={() => {}}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroNombre(filtros.nombre)
                  setFiltroFechaFeriado(filtros.fechaFeriado)
                  setFiltroTipo(filtros.tipo)
                  setFiltroAlcance(filtros.idDepartamento)
                }}
              />
            )
          }
        ></CustomDataTable>
      </LayoutUser>
    </>
  )
}

export default Feriados
