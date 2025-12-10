import { RegionalItem } from '@/common/components/ui/baseTree/MapInteraction'
import { nodoType } from '@/common/components/ui/baseTree/base-tree-types'
import { AlertDialog } from '@/common/components/ui/modales/AlertDialog'
import { CustomDialog } from '@/common/components/ui/modales/CustomDialog'
import { useAlerts } from '@/common/hooks'
import { InterpreteMensajes, delay, titleCase } from '@/common/utils'
import { Alert, Box, Button, Grid, Stack } from '@mui/material'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { CrearEditarUnidadOrganizacionalType } from '../../types/unidadOrganizacionalCRUDType'
import { VistaModalUnidadOrganizacional } from '../ModalUnidadOrganizacional'
import { TablaPuestos } from '@/modules/admin/puestos/ui'
import { useRouter } from 'next/router'
import { useUnidadesMutation } from '../../hooks'

const BaseTree = dynamic(
  () => import('@/common/components/ui/baseTree/Organigrama'),
  {
    ssr: false,
  }
)

export type OrganigramaProps = {
  dependencias: nodoType | undefined
  tipoEntidadRegional: boolean | undefined
  loading: boolean
  actualizarOrganigrama: () => void
  regionales?: Array<RegionalItem>
}

export const VistaOrganigrama = ({
  dependencias,
  tipoEntidadRegional,
  actualizarOrganigrama,
  loading,
  regionales,
}: OrganigramaProps) => {
  const [modalUnidaOrganizacional, setModalUnidadOrganizacional] =
    useState<boolean>(false)

  const [organismoPadre, setOrganismoPadre] = useState<nodoType | null>(null)
  const [unidadOrganizacionalEditar, setUnidadOrganizacionalEditar] =
    useState<CrearEditarUnidadOrganizacionalType | null>(null)

  const [
    unidadOrganizacionalListarCargos,
    setUnidadOrganizacionalListarCargos,
  ] = useState<CrearEditarUnidadOrganizacionalType | null>(null)

  const [mostrarAlertaEstado, setMostrarAlertaEstado] = useState<boolean>(false)

  const { Alerta } = useAlerts()
  const router = useRouter()
  const { id } = router.query

  const { cambiarEstadoUnidadOrganizacional } = useUnidadesMutation()

  const aceptarAlertaEstado = async () => {
    try {
      setMostrarAlertaEstado(false)
      if (unidadOrganizacionalEditar) {
        const respuesta = await cambiarEstadoUnidadOrganizacional(
          unidadOrganizacionalEditar,
          id as string
        )
        Alerta({
          mensaje: InterpreteMensajes(respuesta),
          variant: 'success',
        })
        actualizarOrganigrama()
      }
    } catch (error) {
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
    } finally {
      setUnidadOrganizacionalEditar(null)
    }
  }

  const cancelarAlertaEstado = async () => {
    setMostrarAlertaEstado(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setUnidadOrganizacionalEditar(null)
  }

  const editarEstadoUnidadOrganizacionalModal = (
    unidadOrganizacional: nodoType
  ) => {
    setUnidadOrganizacionalEditar({
      id: unidadOrganizacional.id,
      idRegional: {
        key: unidadOrganizacional?.idRegional,
        label: unidadOrganizacional?.nombreRegional,
        value: unidadOrganizacional?.idRegional,
      },
      nombre: unidadOrganizacional.nombre,
      sigla: unidadOrganizacional.sigla,
      estado: unidadOrganizacional.estado,
      idNivel: {
        key: unidadOrganizacional?.idNivel,
        label: unidadOrganizacional?.nombreNivel,
        value: unidadOrganizacional?.idNivel,
      },
    })
    setMostrarAlertaEstado(true)
  }

  const cargarUnidadesDesdeCargos = () => {
    actualizarOrganigrama()
  }

  const editarUnidadOrganizacionalModal = (unidadOrganizacional: nodoType) => {
    setUnidadOrganizacionalEditar({
      id: unidadOrganizacional.id,
      nombre: unidadOrganizacional.nombre,
      sigla: unidadOrganizacional.sigla,
      estado: unidadOrganizacional.estado,
      padre: unidadOrganizacional.padre,
      idOrganismoPadre: {
        key: unidadOrganizacional?.id,
        label: unidadOrganizacional?.nombre,
        value: unidadOrganizacional?.id,
      },
      idRegional: {
        key: unidadOrganizacional?.idRegional,
        label: unidadOrganizacional?.nombreRegional,
        value: unidadOrganizacional?.idRegional,
      },
      idNivel: {
        key: unidadOrganizacional?.idNivel,
        label: unidadOrganizacional?.nombreNivel,
        value: unidadOrganizacional?.idNivel,
      },
      esUnidadRecursosHumanos: unidadOrganizacional?.esUnidadRecursosHumanos,
    })
    setModalUnidadOrganizacional(true)
  }

  //ventana modal nueva unidadOrganizacional
  const agregarUnidadOrganizacionalModal = () => {
    setModalUnidadOrganizacional(true)
  }
  /// Método que cierra una ventana modal
  const cerrarModalUnidadOrganizacional = () => {
    setModalUnidadOrganizacional(false)
    setOrganismoPadre(null)
    setUnidadOrganizacionalEditar(null)
  }

  const listarPuestosUnidadOrganizacional = (
    unidadOrganizacional: nodoType
  ) => {
    if (unidadOrganizacional?.id === unidadOrganizacionalEditar?.id) {
      setUnidadOrganizacionalListarCargos(null)
    }
    setUnidadOrganizacionalListarCargos({
      id: unidadOrganizacional.id,
      idRegional: {
        key: unidadOrganizacional?.idRegional,
        label: unidadOrganizacional?.nombreRegional,
        value: unidadOrganizacional?.idRegional,
      },
      nombre: unidadOrganizacional.nombre,
      sigla: unidadOrganizacional.sigla,
      estado: unidadOrganizacional.estado,
      nombreRegional: tipoEntidadRegional
        ? unidadOrganizacional.nombreRegional
        : undefined,
      idNivel: {
        key: unidadOrganizacional.idNivel,
        label: unidadOrganizacional.nombreNivel,
        value: unidadOrganizacional.idNivel,
      },
      esUnidadRecursosHumanos: unidadOrganizacional?.esUnidadRecursosHumanos,
    })
  }

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstado}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          unidadOrganizacionalEditar?.estado == 'ACTIVO'
            ? 'inactivar'
            : 'activar'
        } a ${titleCase(
          unidadOrganizacionalEditar?.nombre ?? ''
        )} ? Todos los dependientes de esta Unidad Organizacional se inactivarán. `}
      >
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={2}
          width={'100%'}
          sx={{
            justifyContent: {
              lg: 'space-between',
              md: 'space-between',
              xs: 'space-evenly',
              sm: 'space-evenly',
            },
          }}
        >
          <Grid item>
            <Button
              onClick={cancelarAlertaEstado}
              sx={{ boxShadow: 2 }}
              variant="text"
            >
              Cancelar
            </Button>
          </Grid>
          <Grid
            item
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              direction: {
                xs: 'column',
                sm: 'row',
              },
              gap: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <Button
              onClick={aceptarAlertaEstado}
              variant="contained"
              sx={{ boxShadow: 2 }}
            >
              Aceptar
            </Button>
          </Grid>
        </Stack>
      </AlertDialog>
      <CustomDialog
        maxWidth={'md'}
        isOpen={modalUnidaOrganizacional}
        handleClose={cerrarModalUnidadOrganizacional}
        title={
          (unidadOrganizacionalEditar ? 'Editar' : 'Nueva') +
          ' unidad organizacional'
        }
      >
        <VistaModalUnidadOrganizacional
          unidadOrganizacional={unidadOrganizacionalEditar}
          tipoEntidadRegional={tipoEntidadRegional}
          organismoPadre={organismoPadre}
          accionCorrecta={() => {
            cerrarModalUnidadOrganizacional()
            setUnidadOrganizacionalEditar(null)
            actualizarOrganigrama()
          }}
          accionCancelar={cerrarModalUnidadOrganizacional}
        />
      </CustomDialog>
      <Box>
        {dependencias?.nombre && (
          <BaseTree
            loading={loading}
            data={dependencias}
            agregarDependencia={(organismoPadre: nodoType) => {
              setOrganismoPadre(organismoPadre)
              agregarUnidadOrganizacionalModal()
            }}
            editarDependencia={(unidadOrganizacional: nodoType) => {
              editarUnidadOrganizacionalModal(unidadOrganizacional)
            }}
            inactivarDependencia={(unidadOrganizacional: nodoType) => {
              editarEstadoUnidadOrganizacionalModal(unidadOrganizacional)
            }}
            onClickItem={(unidadOrganizacional: nodoType) => {
              setUnidadOrganizacionalListarCargos({
                id: unidadOrganizacional.id,
                idRegional: {
                  key: unidadOrganizacional?.idRegional,
                  label: unidadOrganizacional?.nombreRegional,
                  value: unidadOrganizacional?.idRegional,
                },
                nombre: unidadOrganizacional.nombre,
                sigla: unidadOrganizacional.sigla,
                estado: unidadOrganizacional.estado,
                idNivel: {
                  key: unidadOrganizacional?.idNivel,
                  label: unidadOrganizacional?.nombreNivel,
                  value: unidadOrganizacional?.idNivel,
                },
                esUnidadRecursosHumanos:
                  unidadOrganizacional?.esUnidadRecursosHumanos,
              })
              listarPuestosUnidadOrganizacional(unidadOrganizacional)
            }}
            actualizarVista={() => actualizarOrganigrama()}
            regionales={regionales}
            componenteSplitPane={
              unidadOrganizacionalListarCargos ? (
                <TablaPuestos
                  idGestion={id as string}
                  mostrarCardsEnTabla={true}
                  unidadOrganizacional={unidadOrganizacionalListarCargos}
                  accionCorrecta={cargarUnidadesDesdeCargos}
                />
              ) : (
                <Alert variant="outlined" severity="info">
                  Seleccione una Unidad Organizacional para ver los puestos
                  asociados
                </Alert>
              )
            }
          />
        )}
      </Box>
    </>
  )
}
