import { CustomDataTable, IconoTooltip } from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { BotonOrdenar } from '@/common/components/ui/botones/BotonOrdenar'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { imprimir } from '@/common/utils/imprimir'
import { Typography, useMediaQuery, useTheme } from '@mui/material'
import { useRouter } from 'next/router'
import { ReactNode, useEffect, useState } from 'react'
import { useNiveles } from '../hooks'
import { FiltroNiveles } from './FiltroNiveles'
import { CasbinTypes } from '@/common/types'
import { useAuth } from '@/context/auth'
import { Paginacion } from '@/common/components/ui/Paginacion'

export interface NivelesPageProps {
  idGestion: string | string[] | undefined
  mostrarCardsEnTabla?: boolean
}
export const TablaNiveles = ({ idGestion }: NivelesPageProps) => {
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const { estaAutenticado, permisoUsuario } = useAuth()

  const [mostrarFiltroNiveles, setMostrarFiltroNiveles] = useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    {
      campo: 'nombre',
      nombre: 'Nombre',
      ordenar: false,
    },
    { campo: 'grado', nombre: 'Grado', ordenar: false },
    { campo: 'estado', nombre: 'Estado', ordenar: false },
  ])

  const router = useRouter()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const { nivelesData, isLoading, error, refresh } = useNiveles(
    idGestion,
    pagina,
    limite,
    filtroNombre,
    filtroEstado
  )
  const definirPermisos = async () => {
    const result = await permisoUsuario(router.pathname)
    setPermisos(result)
  }

  useEffect(() => {
    definirPermisos().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const contenidoTabla: Array<Array<ReactNode>> = nivelesData
    ? nivelesData.filas.map((nivel, index) => {
        const contenido = [
          <Typography
            key={`${nivel.id}-${index}-nivelSalarial`}
            variant={'subtitle2'}
          >
            {`${nivel.nombre}`}
          </Typography>,
          <Typography key={`${nivel.id}-${index}-nombre`} variant={'subtitle2'}>
            {`${nivel.grado}`}
          </Typography>,

          <Typography key={`${nivel.id}-${index}-estado`} variant={'subtitle2'}>
            {nivel.estado}
          </Typography>,
        ]

        return contenido
      })
    : []

  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarUsuarioToggle'}
        key={'accionFiltrarUsuarioToggle'}
        seleccionado={mostrarFiltroNiveles}
        cambiar={setMostrarFiltroNiveles}
      />
    ),
    xs && (
      <BotonOrdenar
        id={'ordenarCargos'}
        key={`ordenarCargos`}
        label={'Ordenar cargos'}
        criterios={ordenCriterios}
        cambioCriterios={setOrdenCriterios}
      />
    ),
    permisos.read && (
      <IconoTooltip
        id={'actualizarCargo'}
        titulo={'Actualizar'}
        key={`actualizarCargo`}
        accion={async () => {
          await refresh()
        }}
        icono={'refresh'}
        name={'Actualizar lista de cargos'}
      />
    ),
  ]
  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={nivelesData?.total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <CustomDataTable
      titulo={`Niveles de la gestión`}
      columnas={ordenCriterios}
      contenidoTabla={contenidoTabla}
      cambioOrdenCriterios={setOrdenCriterios}
      error={!!error}
      acciones={acciones}
      cargando={isLoading}
      paginacion={paginacion}
      filtros={
        mostrarFiltroNiveles && (
          <FiltroNiveles
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            accionCerrar={() => {
              imprimir(`👀 cerrar`)
            }}
            accionCorrecta={(filtros) => {
              setPagina(1)
              setLimite(10)
              setFiltroNombre(filtros.nombre)
              setFiltroEstado(filtros.estado)
            }}
          />
        )
      }
    />
  )
}
