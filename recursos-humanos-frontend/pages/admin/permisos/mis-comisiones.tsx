import { NextPage } from 'next'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '../../../common/hooks'
import { useAuth } from '../../../context/auth'
import { CasbinTypes, ColumnaType } from '../../../common/types'
import { useRouter } from 'next/router'
import { Grid, Typography } from '@mui/material'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../common/components/ui'
import { Paginacion } from '../../../common/components/ui/Paginacion'
import { InterpreteMensajes, delay, siteName } from '../../../common/utils'
import { LayoutUser } from '../../../common/components/layouts'
import { imprimir } from '../../../common/utils/imprimir'
import { Constantes } from '../../../config'
import { LibreriaFechas } from '../../../common/lib/libreria-fechas'
import { MiComisionCRUDType } from '../../../modules/admin/permisos/types/comisionCRUDType'
import { VistaModalInformeComision } from '../../../modules/admin/permisos/ui/ModalInformeComision'
import CustomMensajeEstado from '../../../common/components/ui/CustomMensajeEstado'

const Comisiones: NextPage = () => {
  const [comisionesData, setComisionesData] = useState<MiComisionCRUDType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()
  const [errorComisionesData, setErrorComisionData] = useState<any>()

  const [modalComision, setModalComision] = useState(false)

  const [comisionEdicion, setComisionEdicion] = useState<
    MiComisionCRUDType | undefined
  >()

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroComisiones, setFiltroComisiones] = useState<string>('')
  const [mostrarFiltroComisiones] = useState(false)
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const router = useRouter()

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'lugar', nombre: 'Lugar' },
    { campo: 'hora_inicio', nombre: 'Fecha Inicio' },
    { campo: 'hora_fin', nombre: 'Fecha Fin' },
    { campo: 'estado_informe', nombre: 'Estado del Informe' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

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
          {comisionData.cite}
        </Typography>,
        <Typography
          key={`${comisionData.id}-${index}-lugar`}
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
          key={`${comisionData.id}-${index}-estado-finrome`}
          variant={'subtitle2'}
        >
          {comisionData.informeViaje?.estado ? (
            <CustomMensajeEstado
              titulo={comisionData.informeViaje?.estado}
              descripcion={comisionData.informeViaje?.estado}
              color={'info'}
            />
          ) : (
            '-'
          )}
        </Typography>,
        <Grid key={`${comisionData.id}-${index}-accion`}>
          {!comisionData.informeViaje && (
            <IconoTooltip
              id={'crearInforme'}
              name={'crearComision'}
              titulo={'Crear Informe'}
              accion={() => {
                imprimir(`Editaremos`, comisionData)
                editarAgregarComisionModal(comisionData)
              }}
              icono={'post_add_outlined'}
            />
          )}
          {comisionData.informeViaje && permisos.update && (
            <IconoTooltip
              id={'editarInforme'}
              name={'editarComision'}
              titulo={'Editar Informe'}
              accion={() => {
                imprimir(`Editaremos`, comisionData)
                editarAgregarComisionModal(comisionData)
              }}
              icono={'edit_note_outlined'}
            />
          )}
        </Grid>,
      ]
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
  ]

  const obtenerComisionesPeticion = async () => {
    try {
      setLoading(true)
      const url = `${Constantes.baseUrl}/comisiones-oficiales/mis-comisiones`
      const respuesta = await sesionPeticion({
        url,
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

  const editarAgregarComisionModal = (comision: MiComisionCRUDType) => {
    setComisionEdicion(comision)
    setModalComision(true)
  }

  const cerrarModalComision = async () => {
    setModalComision(false)
    await delay(500)
    setComisionEdicion(comisionEdicion)
  }

  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  useEffect(() => {
    if (estaAutenticado) obtenerComisionesPeticion().finally(() => {})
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
            ? 'Enviar Informe de Viaje'
            : 'Nueva Declaración de Comision'
        }
        maxWidth="md"
      >
        {comisionEdicion?.id && (
          <VistaModalInformeComision
            comision={comisionEdicion!}
            accionCancelar={cerrarModalComision}
            accionCorrecta={() => {
              cerrarModalComision()
              obtenerComisionesPeticion().finally(() => {})
            }}
          />
        )}
      </CustomDialog>
      <LayoutUser title={`Mis Comisiones Oficiales - ${siteName()}`}>
        <CustomDataTable
          titulo={'Mis Comisiones Oficiales'}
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
