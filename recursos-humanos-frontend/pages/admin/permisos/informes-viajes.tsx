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
import {
  InterpreteMensajes,
  delay,
  nombreCompleto,
  siteName,
} from '../../../common/utils'
import { LayoutUser } from '../../../common/components/layouts'
import { imprimir } from '../../../common/utils/imprimir'
import { Constantes } from '../../../config'
import { InformeComisionCRUDType } from '../../../modules/admin/permisos/types/comisionCRUDType'
import { LibreriaCadena } from '../../../common/lib/libreria-cadena'
import { VistaModalInformeComisionAprobacion } from '../../../modules/admin/permisos/ui/ModalInformeComisionAprobacion'
import CustomMensajeEstado from '../../../common/components/ui/CustomMensajeEstado'

const Comisiones: NextPage = () => {
  const [comisionesData, setComisionesData] = useState<
    InformeComisionCRUDType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()
  const [errorComisionesData, setErrorComisionData] = useState<any>()

  const [modalComision, setModalComision] = useState(false)

  const [comisionEdicion, setComisionEdicion] = useState<
    InformeComisionCRUDType | undefined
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
    { campo: 'funcionario', nombre: 'Funcionario' },
    { campo: 'cite', nombre: 'Cite' },
    { campo: 'lugar', nombre: 'Lugar' },
    { campo: 'estado_informe', nombre: 'Estado del Informe' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = comisionesData.map(
    (informeData, index) => {
      const datosFila = [
        <Typography
          key={`${informeData.id}-${index}-nro`}
          variant={'subtitle2'}
        >
          {index + 1}
        </Typography>,
        <Typography
          key={`${informeData.id}-${index}-cite`}
          variant={'subtitle2'}
        >
          {LibreriaCadena.capitalizarTexto(
            nombreCompleto(informeData.comisionOficial.usuario.persona)
          )}
        </Typography>,
        <Typography
          key={`${informeData.id}-${index}-cite`}
          variant={'subtitle2'}
        >
          {informeData.comisionOficial.cite}
        </Typography>,
        <Typography
          key={`${informeData.id}-${index}-lugar`}
          variant={'subtitle2'}
        >
          {informeData.comisionOficial.lugar}
        </Typography>,
        <Typography
          key={`${informeData.id}-${index}-estado-informe`}
          variant={'subtitle2'}
        >
          <CustomMensajeEstado
            titulo={informeData.estado}
            descripcion={informeData.estado}
            color={'info'}
          />
        </Typography>,
        permisos.read && (
          <Grid key={`${informeData.id}-${index}-accion`}>
            <IconoTooltip
              id={'responderInforme'}
              name={'responderComision'}
              titulo={'Responder'}
              accion={() => {
                imprimir(`Responder`, informeData)
                ResponderInformeDeViajeDeComisionModal(informeData)
              }}
              icono={'gavel'}
            />
          </Grid>
        ),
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
      const url = `${Constantes.baseUrl}/informes-viajes/para-mi`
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

  const ResponderInformeDeViajeDeComisionModal = (
    comision: InformeComisionCRUDType
  ) => {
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
        title={'Responder a Informe de Viaje'}
        maxWidth="md"
      >
        {comisionEdicion?.id && (
          <VistaModalInformeComisionAprobacion
            informe={comisionEdicion!}
            accionCancelar={cerrarModalComision}
            accionCorrecta={() => {
              cerrarModalComision()
              obtenerComisionesPeticion().finally(() => {})
            }}
          />
        )}
      </CustomDialog>
      <LayoutUser title={`Informes de Viaje - ${siteName()}`}>
        <CustomDataTable
          titulo={'Informes de Viaje'}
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
