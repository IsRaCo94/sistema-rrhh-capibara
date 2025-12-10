import { IconoTooltip } from '@/common/components/ui'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { Box, Typography } from '@mui/material'
import { ReactNode, useState } from 'react'
import Link from 'next/link'
import { GestionCRUDResponseType } from '../types'
import { CasbinTypes } from '@/common/types'
import { CustomDataTogle } from '@/common/components/ui/CustomDataTogle'
export interface CardGestionType {
  permisos: CasbinTypes
  gestion: GestionCRUDResponseType
}

export const ItemGestion = ({ gestion }: CardGestionType) => {
  //eslint-disable-next-line
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'version', nombre: 'Versión' },
    { campo: 'tipo', nombre: 'Tipo de Entidad' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const contenidoTabla: Array<Array<ReactNode>> = gestion.versiones.map(
    (version) => [
      <Typography
        key={`${version.id}-nombre`}
        variant={'subtitle2'}
        sx={{ textAlign: 'center' }}
      >
        {`${version.version}`}
      </Typography>,
      <Typography
        key={`${version.id}-tipo`}
        variant={'subtitle2'}
        textAlign={'center'}
      >
        {version.tipo}
      </Typography>,
      <Typography
        key={`${version.id}-estado`}
        variant={'subtitle2'}
        component={'div'}
        textAlign={'center'}
      >
        {version.estado}
      </Typography>,
      <Typography
        key={`${version.id}-acciones`}
        variant={'subtitle2'}
        component={'div'}
        textAlign={'end'}
      >
        <Link href={`/admin/gestiones/${version.id}/organigramas`}>
          <IconoTooltip
            id="organigrama"
            titulo="Ver Organigrama"
            icono="lan"
            name="Organigrama"
            accion={() => {}}
          />
        </Link>
        <Link href={`/admin/gestiones/${version.id}/escalas-salariales`}>
          <IconoTooltip
            id="escalas_salariales"
            titulo="Ver Escalas Salariales"
            icono="attach_money"
            name="Escalas salariales"
            accion={() => {}}
          />
        </Link>

        <Link href={`/admin/gestiones/${version.id}/regionales`}>
          <IconoTooltip
            id="regionales"
            titulo="Ver Regionales"
            icono="location_city"
            name="Regionales"
            accion={() => {}}
          />
        </Link>
        <Link href={`/admin/gestiones/${version.id}/personal-eventual`}>
          <IconoTooltip
            id="personal-eventual"
            titulo="Ver Personal Eventual"
            icono="persons"
            name="Personal Eventual"
            accion={() => {}}
          />
        </Link>
        <Link href={`/admin/gestiones/${version.id}/niveles`}>
          <IconoTooltip
            id="niveles"
            titulo="Niveles"
            icono="123"
            name="Niveles"
            accion={() => {}}
          />
        </Link>
      </Typography>,
    ]
  )

  return (
    <>
      <Box
        sx={{
          flex: '1 1 auto',
          overflow: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: (theme) =>
            `${theme.palette.primary.main} ${theme.palette.background.paper}`,
        }}
      >
        <CustomDataTogle
          columnas={ordenCriterios}
          contenidoTabla={contenidoTabla}
        />
      </Box>
    </>
  )
}
