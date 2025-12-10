import Typography from '@mui/material/Typography'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/common/hooks'
import { useAuth } from '@/context/auth'
import { Box } from '@mui/material'
import { InterpreteMensajes, siteName } from '@/common/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/common/utils/imprimir'
import { FiltroRegionales } from '@/modules/admin/regionales/ui/FiltroRegionales'
import { NextPage } from 'next'
import { CustomDataTable, IconoTooltip } from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { RegionalCRUDType } from '@/modules/admin/regionales/regionalesCRUDTypes'
import { LayoutUser } from '@/common/components/layouts'
import { useRouter } from 'next/router'
import { ordenFiltrado } from '@/common/utils/order'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { GestionBreadcrumbs } from '@/modules/admin/gestiones/ui/GestionBreadcrumbs'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { CasbinTypes } from '@/common/types'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

const Regionales: NextPage = () => {
  const [regionalesData, setRegionalesData] = useState<RegionalCRUDType[]>([])

  const [loading, setLoading] = useState<boolean>(true)

  const { Alerta } = useAlerts()

  const [errorRegionalesData, setErrorRegionalesData] = useState<any>()

  const router = useRouter()
  const { id } = router.query
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { estaAutenticado, permisoUsuario } = useAuth()

  const [filtroRegional, setFiltroRegional] = useState<string>('')
  const [filtroSigla, setFiltroSigla] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroRegionales, setMostrarFiltroRegionales] = useState(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'no', nombre: 'Nro.', ordenar: false },
    { campo: 'nombre', nombre: 'Nombre', ordenar: false },
    { campo: 'sigla', nombre: 'Sigla', ordenar: false },
    { campo: 'estado', nombre: 'Estado', ordenar: false },
  ])

  const contenidoTabla: Array<Array<ReactNode>> = regionalesData.map(
    (regionalData, indexRegional) => [
      <Typography
        key={`${regionalData.id}-${indexRegional}-no`}
        variant={'subtitle2'}
      >
        {`${indexRegional + 1}`}
      </Typography>,
      <Typography
        key={`${regionalData.id}-${indexRegional}-nombre`}
        variant={'subtitle2'}
      >
        {`${LibreriaCadena.reemplazarGuionBajoPorEspacio(regionalData.nombre)}`}
      </Typography>,
      <Typography key={`${regionalData.id}-sigla`} variant={'subtitle2'}>
        {regionalData.sigla}
      </Typography>,
      <Typography key={`${regionalData.id}-estado`} variant={'subtitle2'}>
        {regionalData.estado}
      </Typography>,
    ]
  )
  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarRegionales'}
        key={'accionFiltrarRegionales'}
        seleccionado={mostrarFiltroRegionales}
        cambiar={setMostrarFiltroRegionales}
      />
    ),
    permisos.read && (
      <IconoTooltip
        id={'actualizarRegionales'}
        titulo={'Actualizar'}
        key={`actualizarRegionales`}
        accion={async () => {
          await obtenerRegionalesPeticion()
        }}
        icono={'refresh'}
        name={'Actualizar lista de regionales'}
      />
    ),
  ]

  const obtenerRegionalesPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/${id}/regionales`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroRegional.length == 0 ? {} : { filtro: filtroRegional }),
          ...(filtroSigla.length == 0 ? {} : { sigla: filtroSigla }),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),

          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
        },
      })
      setRegionalesData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorRegionalesData(null)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
      setErrorRegionalesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (estaAutenticado) obtenerRegionalesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroRegional,
    filtroSigla,
    filtroEstado,
  ])

  useEffect(() => {
    if (!mostrarFiltroRegionales) {
      setFiltroRegional('')
      setFiltroSigla('')
      setFiltroEstado('')
    }
  }, [mostrarFiltroRegionales])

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
      <LayoutUser title={`Regionales - ${siteName()}`}>
        <GestionBreadcrumbs seccion="Regionales" />
        <Box marginTop={5} />
        <CustomDataTable
          titulo={'Regionales'}
          error={!!errorRegionalesData}
          cargando={loading}
          acciones={acciones}
          columnas={ordenCriterios}
          cambioOrdenCriterios={setOrdenCriterios}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroRegionales && (
              <FiltroRegionales
                filtroRegional={filtroRegional}
                filtroSigla={filtroSigla}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroRegional(filtros.nombre)
                  setFiltroSigla(filtros.sigla)
                  setFiltroEstado(filtros.estado)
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
export default Regionales
