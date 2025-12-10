import { CustomDialog, IconoTooltip } from '@/common/components/ui'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { Box, Typography } from '@mui/material'
import { ReactNode, SetStateAction, useState } from 'react'
import Link from 'next/link'
import { ClonarGestionType, GestionCRUDResponseType } from '../types'
import { GestionNacionalModal } from '../../regionales/ui/GestionNacionalModal'
import { delay } from '@/common/utils'
import { CasbinTypes } from '@/common/types'
import { CustomDataTogle } from '@/common/components/ui/datatable/CustomDataTogle'
export interface CardGestionType {
  permisos: CasbinTypes
  gestion: GestionCRUDResponseType
  gestionClonar: (
    value: SetStateAction<ClonarGestionType | null | undefined>
  ) => void
  setGestionEstado: (
    value: SetStateAction<{ id: string; estado: string } | undefined>
  ) => void
  setMostrarAlertaEstadoGestion: () => void
  setAbrirModalClonar: () => void
}

export const ItemGestion = ({
  permisos,
  gestion,
  gestionClonar,
  setGestionEstado,
  setMostrarAlertaEstadoGestion,
  setAbrirModalClonar,
}: CardGestionType) => {
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'version', nombre: 'Versión' },
    { campo: 'tipo', nombre: 'Tipo de Entidad' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  // Para gestion de modal para cambo de color:
  const [modalRegional, setModalRegional] = useState(false)
  const [idGestion, setIdGestion] = useState<string | null | undefined>(null)

  const editarRegionalModal = () => {
    setModalRegional(true)
  }

  const cerrarModalRegional = async () => {
    setModalRegional(false)
    await delay(500)
  }

  const contenidoTabla: Array<Array<ReactNode>> = gestion.versiones.map(
    (version) => [
      <Typography
        key={`${version.id}-nombre`}
        variant={'subtitle2'}
        textAlign={'center'}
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
        textAlign={'center'}
      >
        {permisos.update && (
          <IconoTooltip
            id="inactivar"
            titulo={version.estado == 'ACTIVO' ? 'Gestión Activa' : 'Activar'}
            icono={version.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
            name={version.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
            color={version.estado == 'ACTIVO' ? 'success' : 'error'}
            accion={() => {
              setMostrarAlertaEstadoGestion()
              setGestionEstado({ id: version.id, estado: version.estado })
            }}
            desactivadoGestion={version.estado == 'ACTIVO'}
          />
        )}
      </Typography>,

      <Typography
        key={`${version.id}-acciones`}
        variant={'subtitle2'}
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
        <Link href={`/admin/gestiones/${version.id}/niveles`}>
          <IconoTooltip
            id="niveles"
            titulo="Ver Niveles"
            icono="account_tree"
            name="Niveles"
            accion={() => {}}
          />
        </Link>
        {version.tipo === 'REGIONAL' ? (
          <Link href={`/admin/gestiones/${version.id}/regionales`}>
            <IconoTooltip
              id="regionales"
              titulo="Ver Regionales"
              icono="location_city"
              name="Regionales"
              accion={() => {}}
            />
          </Link>
        ) : (
          <IconoTooltip
            id="nacional"
            titulo="Cambiar color"
            icono="palette"
            name="Cambio de Color"
            accion={() => {
              setIdGestion(version.id)
              editarRegionalModal()
            }}
          />
        )}

        {permisos.update && (
          <IconoTooltip
            id="copiar"
            titulo="Copiar"
            icono="file_copy"
            name="Copiar"
            accion={() => {
              gestionClonar({
                id: version.id,
                periodo: gestion.periodo,
                version: version.version,
              })
              setAbrirModalClonar()
            }}
          />
        )}
      </Typography>,
    ]
  )

  return (
    <>
      {idGestion && (
        <CustomDialog
          key={'regional-modal'}
          isOpen={modalRegional}
          handleClose={cerrarModalRegional}
          title="Cambiar Color de Organigrama"
        >
          <GestionNacionalModal
            idGestion={idGestion}
            accionCorrecta={() => {
              cerrarModalRegional()
            }}
            accionCancelar={cerrarModalRegional}
          />
        </CustomDialog>
      )}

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
          cambioOrdenCriterios={setOrdenCriterios}
          contenidoTabla={contenidoTabla}
        />
      </Box>
    </>
  )
}
