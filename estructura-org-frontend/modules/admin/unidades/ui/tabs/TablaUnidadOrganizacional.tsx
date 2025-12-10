import React, { ReactNode } from 'react'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { optionType } from '@/common/components/ui/form'
import { CustomDataTable } from '@/common/components/ui'
import { Paginacion } from '@/common/components/ui/datatable/Paginacion'
import { FiltroUnidadOrganizacional } from '../FiltroDirectorio'

export type TablaUnidadesOrganizacionalesType = {
  errorData: any
  loading: boolean
  tipoEntidadRegional: boolean | undefined
  ordenCriterios: Array<CriterioOrdenType>
  setOrdenCriterios: (value: React.SetStateAction<CriterioOrdenType[]>) => void
  contenidoTabla: Array<Array<ReactNode>>
  acciones?: Array<ReactNode>
  mostrarFiltro: boolean
  filtroNombre: string
  filtroEstado: string
  filtroRegional: optionType | undefined
  setFiltroRegional: (
    value: React.SetStateAction<optionType | undefined>
  ) => void
  setFiltroNombre: (value: React.SetStateAction<string>) => void
  setFiltroEstado: (value: React.SetStateAction<string>) => void
  pagina: number
  limite: number
  total: number
  setPagina: (value: React.SetStateAction<number>) => void
  setLimite: (value: React.SetStateAction<number>) => void
}

export const TablaUnidadesOrganizacionales = ({
  errorData,
  loading,
  tipoEntidadRegional,
  ordenCriterios,
  setOrdenCriterios,
  contenidoTabla,
  mostrarFiltro,
  filtroNombre,
  filtroEstado,
  filtroRegional,
  setFiltroNombre,
  setFiltroEstado,
  setFiltroRegional,
  pagina,
  limite,
  total,
  setPagina,
  setLimite,
  acciones,
}: TablaUnidadesOrganizacionalesType) => {
  return (
    <CustomDataTable
      titulo="Unidades Organizacionales"
      acciones={acciones}
      error={!!errorData}
      cargando={loading}
      columnas={ordenCriterios}
      cambioOrdenCriterios={setOrdenCriterios}
      contenidoTabla={contenidoTabla}
      filtros={
        mostrarFiltro && (
          <FiltroUnidadOrganizacional
            tipoEntidadRegional={tipoEntidadRegional}
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            filtroRegional={filtroRegional}
            accionCorrecta={(filtros) => {
              setPagina(1)
              setLimite(10)
              setFiltroNombre(filtros.nombre)
              setFiltroEstado(filtros.estado)
              setFiltroRegional(filtros.regional)
            }}
            accionCerrar={() => {}}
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
  )
}
