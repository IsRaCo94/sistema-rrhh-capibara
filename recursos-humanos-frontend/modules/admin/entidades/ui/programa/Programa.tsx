import { ReactNode, useEffect, useState } from 'react'
import {
  Constantes,
  GrupoParametricasFichaPersonal,
} from '../../../../../config'
import { useAlerts, useSession } from '../../../../../common/hooks'
import { useAuth } from '../../../../../context/auth'
import { ParametroCRUDType } from '../../../parametros/types/parametrosCRUDTypes'
import { ColumnaType } from '../../../../../common/types'
import {
  Box,
  Button,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { imprimir } from '../../../../../common/utils/imprimir'
import { InterpreteMensajes } from '../../../../../common/utils'
import {
  CustomDataTable,
  CustomDialog,
  IconoTooltip,
} from '../../../../../common/components/ui'
import { IconoBoton } from '../../../../../common/components/ui/botones/IconoBoton'
import { FormPrograma } from './formPrograma'
import { Paginacion } from '@/common/components/ui/Paginacion'

interface ProgramaProps {
  codigoEntidad?: string
  cerrarCarDerecha: () => void
}
export const Programa = ({
  codigoEntidad,
  cerrarCarDerecha,
}: ProgramaProps) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { estaAutenticado } = useAuth()
  const [loading, setLoading] = useState<boolean>(false)

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [editPrograma, setEditPrograma] = useState<ParametroCRUDType | null>(
    null
  )
  const [programasData, setProgramasData] = useState<ParametroCRUDType[]>([])
  const [verFormPrograma, setVerFormPrograma] = useState<boolean>(false)
  const columnasPrograma: Array<ColumnaType> = [
    { campo: 'codigo', nombre: 'Codigo' },
    { campo: 'nombre', nombre: 'Nombre' },
    { campo: 'descripcion', nombre: 'Descripción' },
    { campo: 'acciones', nombre: 'Acciones' },
  ]

  const accionesPrograma: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarEntidad'}
      titulo={'Actualizar'}
      key={`accionActualizarEntidad`}
      accion={async () => {
        await obtenerProgramasParametricasPeticion()
      }}
      icono={'refresh'}
      name={'Actualizar lista de entidades'}
    />,
    <IconoBoton
      key={'crearPrograma'}
      id={'crearPrograma'}
      texto={'Registrar nuevo'}
      descripcion={'Nuevo Programa'}
      accion={() => {
        nuevoPrograma()
      }}
      variante={xs ? 'icono' : 'boton'}
      icono={'add'}
    />,
  ]
  const contenidoTableProgramas: Array<Array<ReactNode>> = programasData.map(
    (programaData, indexPrograma) => [
      <Typography
        key={`${programaData.id}-${indexPrograma}-codigoEntidad`}
        variant={'subtitle2'}
      >{`${programaData.codigo}`}</Typography>,

      <Typography
        key={`${programaData.id}-${indexPrograma}-nombre`}
        variant={'subtitle2'}
      >
        {`${programaData.nombre}`}
      </Typography>,

      <Typography
        key={`${programaData.id}-${indexPrograma}-direccion`}
        variant={'subtitle2'}
      >
        {`${programaData.descripcion}`}
      </Typography>,
      <Grid key={`${programaData.id}-${indexPrograma}-accion`}>
        <IconoTooltip
          id={'editarPrograma'}
          name={'editPrograma'}
          titulo={'Editar'}
          color={'success'}
          accion={() => {
            imprimir(`Editaremos`, programaData)
            editar(programaData)
          }}
          icono={'edit'}
        />
      </Grid>,
    ]
  )

  const nuevoPrograma = () => {
    setEditPrograma(null)
    setVerFormPrograma(true)
  }

  const editar = (programaData: ParametroCRUDType) => {
    setEditPrograma(programaData)
    setVerFormPrograma(true)
  }

  const obtenerProgramasParametricasPeticion = async () => {
    if (!codigoEntidad) return

    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.NRO_PROGRAMA}/listado`,
      })
      setProgramasData(respuesta.datos)
      setTotal(respuesta.datos.length)
    } catch (e) {
      imprimir(`Error al obtener nro programa`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }
  const accionGuardar = async () => {
    setEditPrograma(null)
    setVerFormPrograma(false)
    await obtenerProgramasParametricasPeticion()
  }
  const accionCancelar = () => {
    setEditPrograma(null)
    setVerFormPrograma(false)
  }
  useEffect(() => {
    if (codigoEntidad && estaAutenticado) {
      obtenerProgramasParametricasPeticion()
        .then(() => {})
        .finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <Grid container p={2}>
      {codigoEntidad && (
        <CustomDialog
          isOpen={verFormPrograma}
          handleClose={accionCancelar}
          title={`${editPrograma ? 'Editar' : 'Nuevo'} Programa`}
          maxWidth="sm"
        >
          <Grid container item xs={12} px={2} pb={1}>
            <FormPrograma
              programa={editPrograma ? editPrograma : undefined}
              accionGuardar={accionGuardar}
              accionCancelar={accionCancelar}
            />
          </Grid>
        </CustomDialog>
      )}

      <Grid item xs={12} p={1}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            marginBottom: { xs: 2 },
          }}
        >
          <CustomDataTable
            cargando={loading}
            acciones={accionesPrograma}
            columnas={columnasPrograma}
            contenidoTabla={contenidoTableProgramas}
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
        </Box>
        <Button
          variant={'text'}
          sx={{ boxShadow: 2 }}
          onClick={cerrarCarDerecha}
        >
          Cerrar
        </Button>
      </Grid>
    </Grid>
  )
}
