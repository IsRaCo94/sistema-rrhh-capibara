import { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../common/hooks'
import { useAuth } from '../../../context/auth'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import { useRouter } from 'next/router'
import {
  Button,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AlertDialog,
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../common/components/ui'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { InterpreteMensajes, delay, siteName } from '../../../common/utils'
import { LayoutUser } from '../../../common/components/layouts'
import { imprimir } from '../../../common/utils/imprimir'
import { Constantes } from '../../../config'
import { VistaModalRespaldosAsistencia } from '../../../modules/admin/respaldos-asistencia/ui'
import { RespaldosAsistenciaReadType } from '../../../modules/admin/respaldos-asistencia/types/respaldosAsistenciaCRUDTypes'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import FiltrosRespaldosAsistencia from '@/modules/admin/respaldos-asistencia/ui/FiltrosRespaldosAsistencia'
import { ModalDetalleRespaldoAsistencia } from '@/modules/admin/respaldos-asistencia/ui/ModalDetalleRespaldoAsistencia'

const RespaldosAsistencia: NextPage = () => {
  const [respaldosAsistenciasData, setRespaldosAsistenciasData] = useState<
    RespaldosAsistenciaReadType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorRespaldosAsistenciasData, setErrorRespaldosAsistenciasData] =
    useState<any>()

  const [modalRespaldosAsistencia, setModalRespaldosAsistencia] =
    useState(false)

  const [respaldosAsistenciaEdicion, setRespaldosAsistenciaEdicion] = useState<
    RespaldosAsistenciaReadType | undefined
  >()

  const MINIMO_A_MOSTRAR = 1

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [modoLectura, setModoLectura] = useState<boolean>(false)

  const [modalAlerta, setModalAlerta] = useState<boolean>(false)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [
    mostrarFiltroRespaldosAsistencias,
    setMostrarFiltroRespaldosAsistencias,
  ] = useState(false)

  const [filtroFuncionarios, setFiltroFuncionarios] = useState<string[]>([])
  const [filtroCite, setFiltroCite] = useState<string>()
  const [filtroFechaInicio, setFiltroFechaInicio] = useState<string | null>(
    null
  )
  const [filtroFechaFin, setFiltroFechaFin] = useState<string | null>(null)
  const [filtroFechaDocumento, setFiltroFechaDocumento] = useState<
    string | null
  >(null)

  // Permisos para acciones
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  // router para conocer la ruta actual
  const router = useRouter()

  const eliminarRespaldo = async () => {
    if (!respaldosAsistenciaEdicion) return
    const { id: idRespaldo } = respaldosAsistenciaEdicion
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${idRespaldo}`,
        tipo: 'delete',
      })
      Alerta({
        mensaje: respuesta.mensaje,
        variant: 'success',
      })
      obtenerRespaldosAsistenciasPeticion().finally(() => {})
      setModalAlerta(false)
    } catch (error) {
      imprimir(`Error al eliminar el respaldo de salida`, error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    }
  }

  const columnas: Array<ColumnaType> = [
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'funcionario', nombre: 'Funcionario(s)' },
    { campo: 'hora_inicio', nombre: 'Fecha y Hora Inicio' },
    { campo: 'hora_fin', nombre: 'Fecha y Hora Fin' },
    { campo: 'fechaDocumento', nombre: 'Fecha Documento' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = respaldosAsistenciasData.map(
    (respaldosAsistenciaData, indexRespaldosAsistencia) => {
      // split respaldosAsistenciaData.nombresFuncionarios in two parts; the first 3 and the rest
      let primerosRespaldos =
        respaldosAsistenciaData.nombresFuncionarios?.slice(0, MINIMO_A_MOSTRAR)
      let demasRespaldos =
        respaldosAsistenciaData.nombresFuncionarios?.slice(MINIMO_A_MOSTRAR)

      return [
        <Typography
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-cite`}
          variant={'subtitle2'}
        >
          {respaldosAsistenciaData.cite}
        </Typography>,
        <Typography
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-funcionario`}
          variant={'subtitle2'}
        >
          <ul style={{ paddingLeft: '1rem', marginBottom: '.25rem' }}>
            {primerosRespaldos.map((nombre, index) => (
              <li key={`${nombre}-${index}`}>
                {LibreriaCadena.capitalizarTexto(nombre)}
              </li>
            ))}
            {respaldosAsistenciaData.mostrarTodos &&
              demasRespaldos.map((nombre, index) => (
                <li key={`${nombre}-${index + MINIMO_A_MOSTRAR}`}>
                  {LibreriaCadena.capitalizarTexto(nombre)}
                </li>
              ))}
          </ul>
          {respaldosAsistenciaData.nombresFuncionarios.length >
            MINIMO_A_MOSTRAR && (
            <Typography
              variant={'subtitle2'}
              color={'primary'}
              sx={{
                cursor: 'pointer',
                ':hover': { textDecoration: 'underline' },
              }}
              onClick={() => {
                // actualiza el estado de mostrarTodos
                setRespaldosAsistenciasData(
                  respaldosAsistenciasData.map((respaldoAsistencia) => {
                    if (respaldoAsistencia.id === respaldosAsistenciaData.id) {
                      return {
                        ...respaldoAsistencia,
                        mostrarTodos: !respaldoAsistencia.mostrarTodos,
                      }
                    }
                    return respaldoAsistencia
                  })
                )
              }}
            >
              {!respaldosAsistenciaData.mostrarTodos
                ? `Ver ${
                    respaldosAsistenciaData.nombresFuncionarios.length -
                    MINIMO_A_MOSTRAR
                  } más`
                : ` Ocultar`}
            </Typography>
          )}
        </Typography>,
        <Typography
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-fecha-horaInicio`}
          variant={'subtitle2'}
        >
          {`${LibreriaFechas.formatearDDMMYYYY(
            respaldosAsistenciaData.fechaInicio
          )} - 
        ${respaldosAsistenciaData.horaInicio}`}
        </Typography>,
        <Typography
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-fecha-horaFin`}
          variant={'subtitle2'}
        >
          {`${LibreriaFechas.formatearDDMMYYYY(
            respaldosAsistenciaData.fechaFin
          )} - 
        ${respaldosAsistenciaData.horaFin}`}
        </Typography>,
        <Typography
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-fechaDocumento`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(
            respaldosAsistenciaData.fechaDocumento
          )}
        </Typography>,
        <Grid
          key={`${respaldosAsistenciaData.id}-${indexRespaldosAsistencia}-accion`}
        >
          {permisos.read && (
            <IconoTooltip
              id={'verRespaldosAsistencia'}
              titulo={'Ver Detalle'}
              key={`accionVerRespaldosAsistencia`}
              accion={() => {
                verRespaldosAsistenciaModal(respaldosAsistenciaData)
              }}
              icono={'visibility'}
              name={'ver respaldo'}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={'editarRespaldosAsistencias'}
              name={'Respaldos Asistencia'}
              titulo={'Editar'}
              color={'success'}
              accion={() => {
                imprimir(`Editaremos`, respaldosAsistenciaData)
                editarRespaldosAsistenciaModal(respaldosAsistenciaData)
              }}
              icono={'edit'}
            />
          )}
          {permisos.delete && (
            <IconoTooltip
              id={'eliminar'}
              name={'eliminar'}
              titulo={'Borrar'}
              color={'error'}
              accion={() => {
                imprimir(`Eliminamos respaldo de salida`)
                eliminarRespaldoAsistencialModal(respaldosAsistenciaData)
              }}
              icono={'delete'}
            />
          )}
        </Grid>,
      ]
    }
  )

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'mostrarFiltroRespaldosAsistencias'}
      titulo={'Filtrar'}
      key={`accionFiltrarRespaldosAsistencia`}
      accion={() => {
        abrirCerrarFiltros()
      }}
      icono={'search'}
      name={'Filtrar respaldos de asistencia'}
    />,
    <IconoTooltip
      id={'actualizarRespaldosAsistencia'}
      titulo={'Actualizar'}
      key={`accionActualizarRespaldosAsistencia`}
      accion={async () => {
        await obtenerRespaldosAsistenciasPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de respaldos de asistencia'}
    />,
    permisos.create && (
      <IconoBoton
        id={'agregarRespaldosAsistencia'}
        descripcion={'Agregar respaldo salida'}
        key={`accionAgregarRespaldosSalida`}
        accion={() => {
          agregarRespaldosAsistenciaModal()
        }}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        texto={'Agregar'}
      />
    ),
  ]

  const obtenerRespaldosAsistenciasPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/respaldo-salida`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroFuncionarios.length > 0 && {
            idsFuncionarios: filtroFuncionarios,
          }),
          ...(filtroCite && { cite: filtroCite }),
          ...(filtroFechaInicio && { fechaInicio: filtroFechaInicio }),
          ...(filtroFechaFin && { fechaFin: filtroFechaFin }),
          ...(filtroFechaDocumento && { fechaDocumento: filtroFechaDocumento }),
        },
      })

      setRespaldosAsistenciasData(
        respuesta.datos.filas.map(
          (respaldoAsistencia: RespaldosAsistenciaReadType) => {
            return {
              ...respaldoAsistencia,
              mostrarTodos: false,
            }
          }
        )
      )

      setTotal(respuesta.datos?.total)
      setErrorRespaldosAsistenciasData(null)
    } catch (e) {
      imprimir(`Error al obtener respaldosAsistencias`, e)
      setErrorRespaldosAsistenciasData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarRespaldosAsistenciaModal = () => {
    setRespaldosAsistenciaEdicion(undefined)
    setModalRespaldosAsistencia(true)
  }

  const editarRespaldosAsistenciaModal = (
    respaldosAsistencia: RespaldosAsistenciaReadType
  ) => {
    setRespaldosAsistenciaEdicion(respaldosAsistencia)
    setModalRespaldosAsistencia(true)
  }

  const verRespaldosAsistenciaModal = (
    respaldosAsistencia: RespaldosAsistenciaReadType
  ) => {
    setRespaldosAsistenciaEdicion(respaldosAsistencia)
    setModoLectura(true)
    setModalRespaldosAsistencia(true)
  }

  const eliminarRespaldoAsistencialModal = (
    respaldosAsistencia: RespaldosAsistenciaReadType
  ) => {
    setRespaldosAsistenciaEdicion(respaldosAsistencia)
    setModalAlerta(true)
  }

  const cerrarModalRespaldosAsistencia = async () => {
    setModalRespaldosAsistencia(false)
    await delay(500)
    setRespaldosAsistenciaEdicion(undefined)
    setModoLectura(false)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const abrirCerrarFiltros = () => {
    setMostrarFiltroRespaldosAsistencias(!mostrarFiltroRespaldosAsistencias)
    setPagina(1)
    setFiltroFuncionarios([])
    setFiltroCite('')
    setFiltroFechaInicio(null)
    setFiltroFechaFin(null)
    setFiltroFechaDocumento(null)
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerRespaldosAsistenciasPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    filtroFuncionarios,
    filtroCite,
    filtroFuncionarios,
    filtroFechaInicio,
    filtroFechaFin,
    filtroFechaDocumento,
  ])

  useEffect(() => {
    if (
      filtroFuncionarios.length > 0 ||
      filtroCite ||
      filtroFechaInicio ||
      filtroFechaFin ||
      filtroFechaDocumento
    ) {
      setPagina(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroFuncionarios,
    filtroCite,
    filtroFechaInicio,
    filtroFechaFin,
    filtroFechaDocumento,
  ])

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
        isOpen={modalRespaldosAsistencia}
        handleClose={cerrarModalRespaldosAsistencia}
        title={
          respaldosAsistenciaEdicion
            ? modoLectura
              ? 'Respaldo Asistencia'
              : 'Editar Respaldo Asistencia'
            : 'Nuevo Respaldo Asistencia'
        }
        maxWidth="md"
      >
        {modoLectura ? (
          <ModalDetalleRespaldoAsistencia
            respaldosAsistencia={respaldosAsistenciaEdicion}
            accionCancelar={cerrarModalRespaldosAsistencia}
          />
        ) : (
          <VistaModalRespaldosAsistencia
            respaldosAsistencia={respaldosAsistenciaEdicion}
            accionCancelar={cerrarModalRespaldosAsistencia}
            accionCorrecta={() => {
              cerrarModalRespaldosAsistencia()
              obtenerRespaldosAsistenciasPeticion().finally(() => {})
            }}
            modoLectura={modoLectura}
          />
        )}
      </CustomDialog>
      <AlertDialog
        isOpen={modalAlerta}
        titulo={'Borrar Respaldo de Salida'}
        texto={`Se realizará el borrado del Respaldo de Salida con cite ${respaldosAsistenciaEdicion?.cite}.`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button variant={'outlined'} onClick={() => setModalAlerta(false)}>
            No
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              eliminarRespaldo()
            }}
          >
            Sí, borrar
          </Button>
        </Grid>
      </AlertDialog>
      <LayoutUser title={`Respaldos de Salida - ${siteName()}`}>
        <CustomDataTable
          titulo={'Respaldos de Salidas'}
          error={!!errorRespaldosAsistenciasData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroRespaldosAsistencias && (
              <FiltrosRespaldosAsistencia
                setFuncionarios={setFiltroFuncionarios}
                setCite={setFiltroCite}
                setFechaInicio={setFiltroFechaInicio}
                setFechaFin={setFiltroFechaFin}
                setFechaDocumento={setFiltroFechaDocumento}
              />
            )
          }
        />
      </LayoutUser>
    </>
  )
}
export default RespaldosAsistencia
