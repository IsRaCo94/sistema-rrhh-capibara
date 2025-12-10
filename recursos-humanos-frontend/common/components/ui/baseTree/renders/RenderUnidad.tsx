import {
  AppBar,
  Box,
  Chip,
  Grid,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material'
import { Icono } from '../../Icono'
import { nodoType } from '../base-tree-types'

interface RenderUnidadProps {
  colorFondoSigla: string
  colorTextoSigla: string
  colorTextoDescripcion: string
  colorBordeSigla: string
  item: nodoType
  index: number
  contraer: boolean[]
  setContraer: any
  idOrganismoSeleccionado: string | undefined
  setOrganismoSeleccionado: any
  desplegarMenuOpciones: any
  puedeContraer: (dependencia: nodoType) => boolean
  itemRef: React.RefObject<HTMLDivElement>
}

const RenderUnidad = ({
  item,
  index,
  contraer,
  setContraer,
  colorFondoSigla,
  colorTextoSigla,
  colorTextoDescripcion,
  colorBordeSigla,
  idOrganismoSeleccionado,
  setOrganismoSeleccionado,
  desplegarMenuOpciones,
  itemRef,
  puedeContraer,
}: RenderUnidadProps) => {
  return (
    <Stack
      direction={'column'}
      sx={{
        minWidth: '120px',
        display: 'inline-flex',
        borderRadius: '10px',
        marginX: 1,
        transition: 'all 2s ease',
      }}
      ref={itemRef}
    >
      <Box
        style={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Box
          style={{
            width: 'auto',
            borderRadius: '10px 10px 10px 10px',
          }}
          onContextMenu={(e) => {
            e.preventDefault()
            setOrganismoSeleccionado(item)
            desplegarMenuOpciones(e)
          }}
          sx={{
            boxShadow:
              idOrganismoSeleccionado === item.id
                ? `3px 3px 3px 3px ${colorFondoSigla}55`
                : '',
            elevation: idOrganismoSeleccionado === item.id ? 8 : '',
            ':hover': {
              boxShadow: `3px 3px 3px 3px ${colorFondoSigla}55`,
              transition: 'box-shadow 0.3s ease',
              elevation: 8,
            },
          }}
        >
          <AppBar
            position="static"
            style={{
              borderRadius: '7px 7px 0 0',
              backgroundColor: colorFondoSigla,
              borderLeft: `solid ${colorBordeSigla} 1px`,
              borderTop: `solid ${colorBordeSigla} 1px`,
              borderRight: `solid ${colorBordeSigla} 1px`,
            }}
          >
            <Toolbar
              style={{
                minHeight: '40px',
                paddingRight: 0,
                display: 'flex',
                justifyContent: 'space-between',
              }}
              onClick={() => {
                itemRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  inline: 'center',
                  block: 'center',
                })
              }}
            >
              {item.esUnidadRecursosHumanos && item.estado === 'ACTIVO' && (
                <Grid justifyContent="flex-start">
                  <Icono
                    style={{
                      color: colorTextoSigla,
                      marginRight: '10px',
                    }}
                  >
                    track_changes
                  </Icono>
                </Grid>
              )}
              <Grid container justifyContent="center" alignItems="center">
                <Typography
                  variant="subtitle2"
                  align="center"
                  sx={{ flexGrow: 1, fontWeight: 'bold' }}
                  color={colorTextoSigla}
                >
                  {item.sigla}
                </Typography>
              </Grid>

              {(item.permisoAgregar ||
                item.permisoEditar ||
                item.permisoActualizarEstado) && (
                <Tooltip title="Opciones">
                  <IconButton
                    onClick={(e) => {
                      desplegarMenuOpciones(e)
                      setOrganismoSeleccionado(item)
                    }}
                  >
                    <Icono style={{ color: colorTextoSigla }}>more_vert</Icono>
                  </IconButton>
                </Tooltip>
              )}
            </Toolbar>
          </AppBar>

          <Grid
            container
            justifyContent="center"
            alignItems="center"
            onClick={() => {
              setContraer((items: any) => {
                const auxContraer = [...items]
                auxContraer[index] = !auxContraer[index]
                return auxContraer
              })
            }}
          >
            <Box
              style={{
                width: '100%',
                border: `solid ${colorBordeSigla} 1px`,
                borderRadius: '0 0 7px 7px',
                padding: '2px 8px 15px 8px',
                cursor: puedeContraer(item) ? 'pointer' : '',
                position: 'relative',
              }}
            >
              <Typography
                variant="subtitle2"
                align="center"
                sx={{
                  marginTop: '5px',
                  color: colorTextoDescripcion,
                }}
              >
                {item?.nombre ? item.nombre : 'Sin nombre'}
              </Typography>
              {puedeContraer(item) && contraer[index] && (
                <Icono
                  style={{
                    position: 'absolute',
                    bottom: '-10px',
                    left: '50%',
                    padding: '0',
                    margin: '0',
                    transform: 'translateX(-50%)',
                    backgroundColor: colorFondoSigla,
                    zIndex: 1,
                    color: colorTextoSigla,
                    borderRadius: '50%',
                  }}
                >
                  {contraer[index]
                    ? 'keyboard_arrow_up'
                    : 'keyboard_arrow_down'}
                </Icono>
              )}
              {item.estado === 'INACTIVO' && (
                <Chip
                  sx={{
                    marginTop: '10px',
                    padding: '8px',
                  }}
                  label="Inactivo"
                />
              )}
            </Box>
          </Grid>
        </Box>
      </Box>
    </Stack>
  )
}

export default RenderUnidad
