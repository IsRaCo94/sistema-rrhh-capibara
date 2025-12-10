import { CustomDataTable, IconoTooltip } from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { imprimir } from '@/common/utils/imprimir'
import { Typography } from '@mui/material'
import { useRouter } from 'next/router'
import { ReactNode, useEffect, useState } from 'react'
import { useEscalasSalariales } from '../hooks'
import { FiltroEscalasSalariales } from './FiltroEscalasSalariales'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { CasbinTypes } from '@/common/types'
import { useAuth } from '@/context/auth'

export interface EscalasSalarialesPageProps {
  idGestion: string | string[] | undefined
  mostrarCardsEnTabla?: boolean
}
export const TablaEscalasSalariales = ({
  idGestion,
}: EscalasSalarialesPageProps) => {
  const [filtroCargo, setFiltroCargo] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroHaberMensual, setFiltroHaberMensual] = useState<string>('')

  const [mostrarFiltroEscalasSalariales, setMostrarFiltroEscalasSalariales] =
    useState(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nivel_salarial', nombre: 'Nivel Salarial', ordenar: false },
    { campo: 'cargo', nombre: 'Cargo', ordenar: false },
    {
      campo: 'haber_mensual',
      nombre: 'Haber Mensual',
      ordenar: false,
    },
    { campo: 'frecuencia', nombre: 'Frecuencia', ordenar: false },
  ])

  const router = useRouter()

  const { escalasSalarialesData, isLoading, error, refresh } =
    useEscalasSalariales(
      idGestion,
      pagina,
      limite,
      filtroCargo,
      filtroEstado,
      filtroHaberMensual,
      ordenCriterios
    )

  const { estaAutenticado, permisoUsuario } = useAuth()

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  const contenidoTabla: Array<Array<ReactNode>> = escalasSalarialesData
    ? escalasSalarialesData.filas.map((escalaSalarial, index) => {
        const contenido = [
          <Typography
            key={`${escalaSalarial.id}-${index}-nivelSalarial`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.nivelSalarial}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-nombre`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.cargo}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-haberMensual`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.haberMensual}`}
          </Typography>,
          <Typography
            key={`${escalaSalarial.id}-${index}-frencuencia`}
            variant={'subtitle2'}
          >
            {`${escalaSalarial.frecuencia}`}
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
        seleccionado={mostrarFiltroEscalasSalariales}
        cambiar={setMostrarFiltroEscalasSalariales}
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
      total={escalasSalarialesData?.total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  return (
    <>
      <CustomDataTable
        titulo={`Escalas Salariales`}
        columnas={ordenCriterios}
        contenidoTabla={contenidoTabla}
        cambioOrdenCriterios={setOrdenCriterios}
        error={!!error}
        acciones={acciones}
        cargando={isLoading}
        paginacion={paginacion}
        filtros={
          mostrarFiltroEscalasSalariales && (
            <FiltroEscalasSalariales
              filtroCargo={filtroCargo}
              filtroEstado={filtroEstado}
              filtroHaberMensual={filtroHaberMensual}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroCargo(filtros.cargo)
                setFiltroEstado(filtros.estado)
                setFiltroHaberMensual(filtros.haberMensual)
              }}
            />
          )
        }
      />
    </>
  )
}
