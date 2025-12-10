import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/common/hooks'
import { useAuth } from '@/context/auth'
import { Constantes } from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { delay, InterpreteMensajes } from '@/common/utils'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { TokenType } from './types/tokenType'
import { CustomDataTable, IconoTooltip } from '@/common/components/ui'
import RefreshIcon from '@mui/icons-material/Refresh'
import ModalToken from './ModalToken'
import { Paginacion } from '@/common/components/ui/Paginacion'

const TokensGenerados = () => {
  const [listadoTokens, setListadoTokens] = useState<TokenType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { Alerta } = useAlerts()
  const [errorTokensData, setErrorTokensData] = useState<any>()
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const { sesionPeticion } = useSession()
  const { estaAutenticado } = useAuth()

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.down('sm'))

  const [cargando, setCargando] = useState(false)
  const [loadingToken, setLoadingToken] = useState(false)
  const [loadingEstado, setLoadingEstado] = useState(false)
  const [hashSeleccionado, setHashSeleccionado] = useState<string | null>(null)
  const [modalToken, setModalToken] = useState(false)
  const [tokenObtenido, setTokenObtenido] = useState<string | null>(null)

  const cambiarEstadoTokenPeticion = async (
    hashToken: string,
    estado: string
  ) => {
    try {
      setLoadingEstado(true)
      setHashSeleccionado(hashToken)
      await delay(1500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/activar-inactivar/tokens/${hashToken}`,
        tipo: 'patch',
        body: { activar: estado === 'ACTIVO' ? false : true },
      })
      imprimir(`respuesta estado parametro: ${respuesta}`)
      await obtenerTokensPeticion()
    } catch (e) {
      imprimir(`Error estado token`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingEstado(false)
    }
  }

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'no', nombre: 'Nro.' },
    { campo: 'hashToken', nombre: 'Hash token' },
    { campo: 'fechaCreacion', nombre: 'Fecha creación' },
    { campo: 'validez', nombre: 'Válido hasta' },
    { campo: 'estado', nombre: 'Estado' },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const formatearFecha = (fechaISO: string): string => {
    const fecha = new Date(fechaISO)
    const dia = fecha.getDate().toString().padStart(2, '0')
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
    const anio = fecha.getFullYear()
    const horas = fecha.getHours().toString().padStart(2, '0')
    const minutos = fecha.getMinutes().toString().padStart(2, '0')
    return `${dia}/${mes}/${anio} ${horas}:${minutos}`
  }

  const obtenerColorPorExpiracion = (
    fechaValidezStr: string
  ): 'success' | 'warning' | 'error' => {
    if (!fechaValidezStr) return 'error'

    const fechaValidez = new Date(fechaValidezStr)
    if (isNaN(fechaValidez.getTime())) return 'error'

    const ahora = new Date()
    const diferenciaMs = fechaValidez.getTime() - ahora.getTime()
    const dias = diferenciaMs / (1000 * 60 * 60 * 24)

    if (dias > 21) return 'success'
    if (dias > 7) return 'warning'
    return 'error'
  }

  const obtenerMensajePorColor = (fechaValidez: string): string => {
    const color = obtenerColorPorExpiracion(fechaValidez)
    switch (color) {
      case 'success':
        return 'Token con validez amplia'
      case 'warning':
        return 'Token cercano a expirar'
      case 'error':
        return 'Token a punto de expirar'
      default:
        return ''
    }
  }

  const copiarToken = async (hashToken: string) => {
    if (!hashToken) return
    setLoadingToken(true)
    setHashSeleccionado(hashToken)
    await delay(1500)
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/obtener/token/${hashToken}`,
        tipo: 'get',
      })
      const token = respuesta.datos
      setTokenObtenido(token)
      setLoadingToken(false)
      setHashSeleccionado(null)
    } catch (e) {
      imprimir(`Error estado token`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const contenidoTabla: Array<Array<ReactNode>> = listadoTokens.map(
    (registro, indexToken) => [
      <Typography key={`${registro.id}-${indexToken}-no`} variant={'subtitle2'}>
        {indexToken + 1}
      </Typography>,
      <Box display={'flex'} key={`${registro.id}-${indexToken}-hash`}>
        <Typography
          variant={'subtitle2'}
          maxWidth={320}
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >{`${registro.hashToken}`}</Typography>
      </Box>,
      <Typography
        key={`${registro.id}-${indexToken}-fechaCreacion`}
        variant={'subtitle2'}
      >
        {`${formatearFecha(registro.fechaCreacion)}`}
      </Typography>,
      <Tooltip
        key={`${registro.id}-${indexToken}-tooltip-fechaCreacion`}
        title={obtenerMensajePorColor(registro.fechaValidez)}
        placement="bottom"
      >
        <Chip
          key={`${registro.id}-${indexToken}-validez`}
          label={formatearFecha(registro.fechaValidez)}
          color={obtenerColorPorExpiracion(registro.fechaValidez)}
          size="small"
        />
      </Tooltip>,
      <Typography
        key={`${registro.id}-${indexToken}-estado`}
        variant={'subtitle2'}
      >{`${registro.estado}`}</Typography>,
      <Grid key={`${registro.id}-${indexToken}-acciones`}>
        <IconoTooltip
          id={`cambiarEstadoToken-${registro.id}`}
          titulo={registro.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
          color={registro.estado == 'ACTIVO' ? 'success' : 'error'}
          accion={async () => {
            await cambiarEstadoTokenPeticion(
              registro.hashToken,
              registro.estado
            )
          }}
          icono={registro.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
          name={
            registro.estado == 'ACTIVO'
              ? 'Inactivar Parámetro'
              : 'Activar Parámetro'
          }
          loading={loadingEstado && hashSeleccionado === registro.hashToken}
        />
        <IconoTooltip
          id="copiar"
          fontSize="small"
          name="copiar"
          titulo="Ver token"
          icono="visibility"
          loading={loadingToken && hashSeleccionado == registro.hashToken}
          accion={async () => {
            await copiarToken(registro.hashToken)
            setModalToken(true)
          }}
        />
      </Grid>,
    ]
  )

  const manejarActualizar = async () => {
    setCargando(true)
    try {
      await delay(800)
      await obtenerTokensPeticion()
    } finally {
      setCargando(false)
    }
  }

  const acciones: Array<ReactNode> = [
    sm ? (
      <Tooltip
        title="Actualizar"
        key="accionActualizarTokensList"
        sx={{ mt: 2 }}
      >
        <span>
          <IconButton
            onClick={manejarActualizar}
            disabled={cargando}
            size="small"
          >
            {cargando ? <CircularProgress size={20} /> : <RefreshIcon />}
          </IconButton>
        </span>
      </Tooltip>
    ) : (
      <Button
        sx={{ mt: 2, mr: 3, boxShadow: 2 }}
        key="accionActualizarTokensList"
        onClick={manejarActualizar}
        startIcon={<RefreshIcon />}
        variant="text"
        size="small"
        disabled={cargando}
      >
        {cargando ? 'Actualizando...' : 'Actualizar'}
      </Button>
    ),
  ]
  const obtenerTokensPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/tokens`,
        params: {
          pagina: pagina,
          limite: limite,
        },
      })
      setListadoTokens(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorTokensData(null)
    } catch (e) {
      imprimir(`Error al obtener tokens generados`, e)
      setErrorTokensData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (estaAutenticado) obtenerTokensPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    estaAutenticado,
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ])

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
    <Box sx={{ width: '100%', mt: -0.5 }}>
      <CustomDataTable
        error={!!errorTokensData}
        cargando={loading}
        acciones={acciones}
        columnas={ordenCriterios}
        cambioOrdenCriterios={setOrdenCriterios}
        paginacion={paginacion}
        contenidoTabla={contenidoTabla}
      />
      {tokenObtenido && (
        <ModalToken
          open={modalToken}
          token={tokenObtenido}
          cerrarModal={() => setModalToken(!modalToken)}
        ></ModalToken>
      )}
    </Box>
  )
}
export default TokensGenerados
