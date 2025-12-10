import { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../common/hooks'
import { useAuth } from '../../../context/auth'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import { useRouter } from 'next/router'
import { Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../common/components/ui'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import {
  InterpreteMensajes,
  delay,
  nombreCompleto,
  siteName,
} from '../../../common/utils'
import { LayoutUser } from '../../../common/components/layouts'
import { imprimir } from '../../../common/utils/imprimir'
import { Constantes, Roles } from '../../../config'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { CrearEditarComisionCRUDType } from '../../../modules/admin/permisos/types/comisionCRUDType'
import { IconoBoton } from '../../../common/components/ui/botones/IconoBoton'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import CustomMensajeEstado from '../../../common/components/ui/CustomMensajeEstado'
import { VistaModalComision } from '../../../modules/admin/permisos/ui/ModalComision'

const Comisiones: NextPage = () => {
  const [comisionesData, setComisionesData] = useState<
    CrearEditarComisionCRUDType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()
  const [errorComisionesData, setErrorComisionData] = useState<any>()

  const [modalComision, setModalComision] = useState(false)

  const [comisionEdicion, setComisionEdicion] = useState<
    CrearEditarComisionCRUDType | undefined
  >()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario, rolUsuario } = useAuth()

  const [filtroComisiones, setFiltroComisiones] = useState<string>('')
  const [mostrarFiltroComisiones] = useState(false)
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
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'funcionario', nombre: 'Funcionario' },
    { campo: 'lugar', nombre: 'Lugar' },
    { campo: 'hora_inicio', nombre: 'Fecha Inicio' },
    { campo: 'hora_fin', nombre: 'Fecha Fin' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  if (rolUsuario?.idRol === Roles.USUARIO) columnas.splice(1, 1)

  const contenidoTabla: Array<Array<ReactNode>> = comisionesData.map(
    (comisionData, index) => {
      const datosFila = [
        <Typography
          key={`${comisionData.id}-${index}-nro`}
          variant={'subtitle2'}
        >
          {index + 1}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-cite`}
          variant={'subtitle2'}
        >
          {comisionData.cite ?? '-'}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-funcionario`}
          variant={'subtitle2'}
        >
          {LibreriaCadena.capitalizarTexto(
            nombreCompleto(comisionData.usuario.persona)
          )}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-lugar`}
          sx={{
            maxWidth: '8rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          variant={'subtitle2'}
        >
          {comisionData.lugar}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-fechaInicio`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(comisionData.fechaInicio)}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-fechaFin`}
          variant={'subtitle2'}
        >
          {LibreriaFechas.formatearDDMMYYYY(comisionData.fechaFin)}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-estado`}
          variant={'subtitle2'}
        >
          <CustomMensajeEstado
            titulo={comisionData.estado}
            descripcion={comisionData.estado}
            color={'info'}
          />
        </Typography>,
        <Grid key={`${comisionData.id}-${index}-accion`}>
          {permisos.update && (
            <IconoTooltip
              id={'editarComision'}
              name={'editarComision'}
              titulo={'Editar'}
              color={'success'}
              accion={() => {
                imprimir(`Editaremos`, comisionData)
                editarComisionModal(comisionData)
              }}
              icono={'edit'}
            />
          )}
        </Grid>,
      ]
      if (rolUsuario?.idRol === Roles.USUARIO) datosFila.splice(1, 1)
      return datosFila
    }
  )

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarRespaldosAsistencia'}
      titulo={'Actualizar'}
      key={`accionActualizarRespaldosAsistencia`}
      accion={async () => {
        await obtenerComisionesPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de respaldos de asistencia'}
    />,
    permisos.create && (
      <IconoBoton
        key={`accionCrearComisionBoton`}
        id={'accionCrearComisionBoton'}
        descripcion={'Nueva Comisión'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          agregarComisionModal()
        }}
        texto="Nuevo"
      />
    ),
  ]

  const obtenerComisionesPeticion = async () => {
    try {
      setLoading(true)
      const url = `${Constantes.baseUrl}/comisiones-oficiales${
        rolUsuario?.idRol === Roles.USUARIO ? '/mis-comisiones' : ''
      }`
      const respuesta = await sesionPeticion({
        url: url,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroComisiones.length == 0 ? {} : { filtro: filtroComisiones }),
        },
      })
      setComisionesData(respuesta?.datos?.filas || [])

      setTotal(respuesta.datos?.total)
      setErrorComisionData(null)
    } catch (e) {
      imprimir(`Error al obtener respaldosAsistencias`, e)
      setErrorComisionData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarComisionModal = () => {
    setComisionEdicion(undefined)
    setModalComision(true)
  }

  const editarComisionModal = (comision: CrearEditarComisionCRUDType) => {
    setComisionEdicion(comision)
    setModalComision(true)
  }

  const cerrarModalComision = async () => {
    setModalComision(false)
    await delay(500)
    setComisionEdicion(undefined)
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
      obtenerComisionesPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtroComisiones])

  useEffect(() => {
    if (!mostrarFiltroComisiones) {
      setFiltroComisiones('')
    }
  }, [mostrarFiltroComisiones])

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
        isOpen={modalComision}
        handleClose={cerrarModalComision}
        title={
          comisionEdicion
            ? 'Editar Declaración de Comision'
            : 'Nueva Declaración de Comision'
        }
        maxWidth="md"
      >
        <VistaModalComision
          comision={comisionEdicion}
          accionCancelar={cerrarModalComision}
          accionCorrecta={() => {
            cerrarModalComision()
            obtenerComisionesPeticion().finally(() => {})
          }}
        />
      </CustomDialog>
      <LayoutUser title={`Comisiones Oficiales - ${siteName()}`}>
        <CustomDataTable
          titulo={'Comisiones Oficiales'}
          error={!!errorComisionesData}
          cargando={loading}
          acciones={acciones}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
        />
      </LayoutUser>
    </>
  )
}
export default Comisiones
