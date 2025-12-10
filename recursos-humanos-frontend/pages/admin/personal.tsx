import type { NextPage } from 'next'
import { ToggleButton, Typography } from '@mui/material'
import { useAuth } from '../../context/auth'
import { LayoutUser } from '../../common/components/layouts'
import { ReactNode, useEffect, useState } from 'react'
import { ColumnaType } from '../../common/types'
import {
  CustomDataTable,
  Icono,
  IconoTooltip,
} from '../../common/components/ui'
import { siteName } from '../../common/utils'
import { Constantes } from '../../config'

import { Paginacion } from '../../common/components/ui/Paginacion'
import { useSession } from '../../common/hooks'
import { imprimir } from '../../common/utils/imprimir'

import { UnidadOrganizacionalType } from '../../modules/admin/personal/types/personalType'
import { FiltroPersonal } from '../../modules/admin/personal/ui/FiltroPersonal'

const Responsable: NextPage = () => {
  const [personal, setPersonal] = useState<UnidadOrganizacionalType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const { sesionPeticion } = useSession()
  const { estaAutenticado } = useAuth()

  const [mostrarFiltrosPersonal, setMostrarFiltrosPersonal] = useState(false)
  const [filtrosPersonal, setFiltrosPersonal] = useState<string>('')

  const columnas: Array<ColumnaType> = [
    { campo: 'nroDocumento', nombre: 'Nro Documento' },
    { campo: 'nombreCompleto', nombre: 'Nombre Completo' },
    { campo: 'tipoAsignacion', nombre: 'Tipo Asignacion' },
    { campo: 'puesto', nombre: 'Puesto' },
    { campo: 'unidad', nombre: 'Unidad' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = personal.flatMap(
    (personalData, indexPersonal) => {
      return personalData?.puestos.map((puesto, indexPuestos) => [
        <Typography
          variant={'subtitle2'}
          key={`${puesto.id} - ${indexPuestos}-nroDocumento`}
        >
          {`${
            puesto.asignacionesPuestos[0]?.usuario.persona.nroDocumento
              ? puesto.asignacionesPuestos[0]?.usuario.persona.nroDocumento
              : ' Sin Asignacion '
          }`}
        </Typography>,
        <Typography
          variant={'subtitle2'}
          key={`${puesto.id} - ${indexPuestos}-nombreCompleto`}
        >
          {`${
            puesto.asignacionesPuestos[0]?.usuario.persona.nombres
              ? puesto.asignacionesPuestos[0]?.usuario.persona.nombres
              : '  '
          } ${
            puesto.asignacionesPuestos[0]?.usuario.persona.primerApellido
              ? puesto.asignacionesPuestos[0]?.usuario.persona.primerApellido
              : ' Sin Asignacion '
          } ${
            puesto.asignacionesPuestos[0]?.usuario.persona.segundoApellido
              ? puesto.asignacionesPuestos[0]?.usuario.persona.segundoApellido
              : '  '
          }`}
        </Typography>,
        <Typography
          variant={'subtitle2'}
          key={`${puesto.id} - ${indexPuestos}-tipoAsignacion`}
        >
          {`${puesto.tipoAsignacion.nombre}`}
        </Typography>,
        <Typography
          variant={'subtitle2'}
          key={`${puesto.id} - ${indexPuestos}-puesto`}
        >
          {`${puesto.nombre}`}
        </Typography>,
        <Typography
          key={`${personalData.id} - ${indexPersonal}`}
          variant={'subtitle2'}
        >
          {`${personalData.nombre}`}
        </Typography>,
      ])
    }
  )

  const acciones: Array<ReactNode> = [
    <ToggleButton
      key={'accionFiltrarPersonalToggle'}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={mostrarFiltrosPersonal}
      onChange={() => {
        setMostrarFiltrosPersonal(!mostrarFiltrosPersonal)
      }}
    >
      <Icono>search</Icono>
    </ToggleButton>,

    <IconoTooltip
      id={'actualizarPersonal'}
      titulo={'Actualizar'}
      key={`actualizarPersonal`}
      accion={async () => {
        await obtenerPersonalPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista Personal'}
    />,
  ]

  const obtenerPersonalPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/unidades-organizacionales/personal`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtrosPersonal.length == 0 ? {} : { filtro: filtrosPersonal }),
        },
      })
      setPersonal(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
    } catch (e) {
      imprimir(`Error al obtener personal`, e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (estaAutenticado) obtenerPersonalPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, pagina, limite, filtrosPersonal])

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
      <LayoutUser title={`Personal - ${siteName()}`}>
        <CustomDataTable
          titulo={'Personal Unidad'}
          cargando={loading}
          columnas={columnas}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          acciones={acciones}
          filtros={
            mostrarFiltrosPersonal && (
              <FiltroPersonal
                filtroPersonal={filtrosPersonal}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltrosPersonal(filtros.nombre)
                }}
                accionCerrar={() => {}}
              />
            )
          }
        ></CustomDataTable>
      </LayoutUser>
    </>
  )
}

export default Responsable
