import { Avatar, Box, Button, Grid, Typography } from '@mui/material'
import React, { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { optionType } from '@/common/components/ui/form'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { TablaUnidadesOrganizacionales } from './tabs/TablaUnidadOrganizacional'
import { VistaOrganigrama } from './tabs/VistaOrganigrama'
import { useObtenerOrganigrama, useObtenerUnidades } from '../hooks'
import { useObtenerRegionalesFiltrado } from '../../regionales/hooks'
import { TabNavegacion } from '@/common/components/ui/TabNavegacion/TabNavegacion'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { CasbinTypes } from '@/common/types'
import { useAuth } from '@/context/auth'
import {
  AlertDialog,
  CustomDialog,
  Icono,
  IconoTooltip,
} from '@/common/components/ui'
import { InterpreteMensajes, delay, titleUperCase } from '@/common/utils'
import { convertBase64ToBlob } from '@/common/utils/images'
import { puestoType } from '@/common/components/ui/baseTree/base-tree-types'
import { IconoTooltipButton } from '@/common/components/ui/botones/IconoBotonTooltip'
import { useAlerts, useSession } from '@/common/hooks'
import {
  Constantes,
  TiposAdicionalesAsignacionPuesto,
  TiposAsignacionPuesto,
} from '@/config'
import { VistaModalAsignacion } from '../../puestos-wara/asignaciones/ModalAsignacion'
import { CardAsignacion } from '../../puestos-wara/asignaciones/ModalDetalles'
import { CustomDataTogle } from '@/common/components/ui/CustomDataTogle'
import { EstadosAsignacionPuesto } from '../../permisos/types/permisosCRUDTypes'
import { ModalAsignacionInterinato } from './ModalAsignacionInterinato'
import { ModalAsignacionComision } from './ModalAsignacionComision'

export const TabUnidadesOrganizacionales = () => {
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroRegional, setFiltroRegional] = useState<optionType | undefined>({
    key: '',
    label: '',
    value: '',
  })

  const [tabIndex, setTabIndex] = React.useState(0)

  const router = useRouter()
  const { id } = router.query

  const {
    organigramaData,
    isLoadingOrganigrama,
    tipoEntidadRegional,
    isSuccess,
    refreshOrganigrama,
  } = useObtenerOrganigrama(id, tabIndex)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: '', nombre: '', ordenar: false, hide: true },
    { campo: 'sigla', nombre: 'Sigla', ordenar: false },
    { campo: 'nombre', nombre: 'Nombre', ordenar: false },
    { campo: 'puestosAsignados', nombre: 'Puestos asignados', ordenar: false },
    { campo: 'puestosAcefalos', nombre: 'Puestos acéfalos', ordenar: false },
    { campo: 'ubicacion', nombre: 'Ubicación' },
  ])

  const {
    unidadesOrganizacionalesData,
    isLoadingUnidades,
    tipoEntidadRegional: tipoEntidadRegionalUnidades,
    error,
    refreshUnidades,
  } = useObtenerUnidades(
    id,
    tabIndex,
    pagina,
    limite,
    filtroNombre,
    filtroEstado,
    filtroRegional,
    ordenCriterios
  )

  const { regionalesData } = useObtenerRegionalesFiltrado(
    id,
    tipoEntidadRegional
  )

  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const handleChangeOpen = (index: number | null) => {
    setOpenIndex((prevIndex) => (prevIndex === index ? null : index))
  }

  const [puesto, setPuesto] = useState<puestoType | undefined | null>(null)
  const [modalPuestos, setModalPuestos] = useState<boolean>(false)

  const [modalDetalles, setModalDetalles] = useState<boolean>(false)

  const editarPuestoModal = (cargo: puestoType) => {
    setPuesto(cargo)
    if (typeof cargo.asignacion !== 'string') {
      if (
        cargo.asignacion.asignacion ===
        TiposAdicionalesAsignacionPuesto.INTERINATO
      ) {
        SetVerModalInterinato(true)
      }
      if (
        cargo.asignacion.asignacion ===
        TiposAdicionalesAsignacionPuesto.COMISION
      ) {
        SetVerModalComisiones(true)
      }
      if (
        cargo.asignacion.asignacion ===
          TiposAdicionalesAsignacionPuesto.TITULAR ||
        cargo.asignacion.asignacion === TiposAsignacionPuesto.ITEM
      ) {
        setModalPuestos(true)
      }
    } else {
      setModalPuestos(true)
    }
  }

  const cerrarModalPuesto = async () => {
    setModalPuestos(false)
    setPuesto(null)
    await delay(500)
  }

  const abrirModalDetalles = (cargo: puestoType) => {
    setPuesto(cargo)
    setModalDetalles(true)
  }

  const cerrarModalDetalles = async () => {
    setModalDetalles(false)
    setPuesto(null)
    await delay(500)
  }

  const [modalRemoverAsignacion, setModalRemoverAsignacion] =
    useState<boolean>(false)
  const { Alerta } = useAlerts()
  const cerrarModalRemoverAsignacion = async () => {
    setPuesto(null)
    setModalRemoverAsignacion(false)
    await delay(500)
  }
  const { sesionPeticion } = useSession()

  const removerAsignacion = async () => {
    if (
      !puesto ||
      typeof puesto?.asignacion === 'string' ||
      !puesto?.asignacion
    )
      return
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/asignaciones-puestos/${puesto?.asignacion.id}`,
        tipo: 'delete',
      })
      Alerta({
        mensaje: `${InterpreteMensajes(respuesta)}`,
        variant: 'success',
      })
      if (tabIndex === 0) {
        refreshOrganigrama().finally()
      }
      if (tabIndex === 1) {
        refreshUnidades().finally()
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }
  const abrirModalRemoverAsignacion = (cargo: puestoType) => {
    setModalRemoverAsignacion(true)
    setPuesto(cargo)
  }

  //eslint-disable-next-line
  const [ordenCriteriosPuestos, setOrdenCriteriosPuestos] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'Cargo', nombre: 'Cargo', alineacion: 'left' },
    { campo: 'Haber Mensual', nombre: 'Haber Mensual', alineacion: 'left' },
    { campo: 'Asignaciones', nombre: 'Asignaciones', alineacion: 'left' },
  ])

  const contenidoTabla: Array<{
    contenido: Array<ReactNode>
    unidadId: string
    hijos: ReactNode
  }> = unidadesOrganizacionalesData.filas.map((unidad, indexUnidad) => {
    const regional = (
      <Typography
        key={`${unidad.id}-${indexUnidad}-idRegional`}
        variant={'subtitle2'}
      >
        {`${unidad.nombreRegional}`}
      </Typography>
    )
    const contenido = [
      <Icono key={`${unidad.id}-${indexUnidad}-idButton`} fontSize="large">
        {openIndex === indexUnidad ? 'arrow_drop_down' : 'arrow_right'}
      </Icono>,
      <Typography key={`${unidad.id}-sigla`} variant="subtitle2">
        {unidad.sigla}
      </Typography>,
      <Typography
        key={`${unidad.id}-${indexUnidad}-nombre`}
        variant="subtitle2"
      >
        {`${unidad.nombre}`}
      </Typography>,
      <Typography
        key={`${unidad.id}-${indexUnidad}-puestos`}
        variant="subtitle2"
        component="div"
      >
        {unidad.puestos
          ? unidad.puestos.filter(
              (acefalos) => typeof acefalos.asignacion !== 'string'
            ).length
          : 0}
      </Typography>,
      <Typography
        key={`${unidad.id}-${indexUnidad}-puestos`}
        variant="subtitle2"
        component="div"
      >
        {unidad.puestos
          ? unidad.puestos.filter(
              (acefalos) => typeof acefalos.asignacion === 'string'
            ).length
          : 0}
      </Typography>,
      <Typography
        key={`${unidad.id}-${indexUnidad}-ubicacion`}
        variant="subtitle2"
      >
        {unidad.ubicacion}
      </Typography>,
    ]

    const contenidoPuestos: Array<Array<ReactNode>> =
      unidad?.puestos?.map((itemPuesto) => [
        <Typography
          key={`${unidad.id}-${indexUnidad}-celda-cargo`}
          variant="subtitle2"
        >
          {itemPuesto?.nombre}
        </Typography>,
        <Typography
          key={`${unidad.id}-${indexUnidad}-celda-haber-mensual`}
          variant="subtitle2"
        >
          Bs. {itemPuesto?.escalaSalarial?.haberMensual ?? 0}
        </Typography>,
        <Grid key={`${itemPuesto.escalaSalarial?.cargo || 'puesto'}-asignacion`}>
          {typeof itemPuesto.asignacion === 'string' ? (
            <Grid>
              <Grid
                key={`asignacionItem${itemPuesto.id}-acefalo}`}
                item
                xs={12}
                container
                direction={'row'}
              >
                <Grid item xs={12} md={8} container>
                  <Typography variant="subtitle2">
                    {titleUperCase(`${itemPuesto.asignacion}`)}
                  </Typography>
                </Grid>
                <Grid
                  item
                  xs={12}
                  md={4}
                  container
                  direction="row"
                  justifyContent="flex-end"
                  alignItems="center"
                >
                  <IconoTooltip
                    id={`asignarCargos-${itemPuesto.id}`}
                    name={'Asignacion'}
                    titulo={'Asignar'}
                    color={'primary'}
                    accion={() => {
                      editarPuestoModal({
                        ...itemPuesto,
                        asignacion: itemPuesto.asignacion as string,
                      })
                    }}
                    icono={'person_add_alt_1'}
                  />
                </Grid>
              </Grid>
            </Grid>
          ) : (
            <Grid container direction={'column'}>
              {itemPuesto.asignacion.map((asignacionItem, index) => (
                <Grid
                  key={`asignacionItem${asignacionItem.id}-${index}`}
                  item
                  xs={12}
                  container
                  direction={'row'}
                >
                  <Grid
                    item
                    xs={12}
                    md={2}
                    container
                    justifyContent="center"
                    direction={'column'}
                  >
                    <Box display={'flex'} alignItems={'center'}>
                      <Avatar
                        sx={{ width: '60px', height: '60px' }}
                        alt={`${asignacionItem.funcionario?.nombres}`}
                        src={URL.createObjectURL(
                          convertBase64ToBlob(asignacionItem.funcionario?.foto)
                        )}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={8} container direction={'column'}>
                    <Box display={'flex'} alignItems={'center'}>
                      <Typography
                        variant="subtitle2"
                        color={'secondary'}
                        sx={{ mr: 1 }}
                      >
                        Funcionario:
                      </Typography>
                      <Box display={'flex'} alignItems={'center'}>
                        <Typography variant="subtitle2">
                          {titleUperCase(
                            `${
                              asignacionItem.funcionario?.nombres
                                ? `${asignacionItem.funcionario?.nombres} 
                      ${asignacionItem.funcionario?.primerApellido} 
                      ${asignacionItem.funcionario?.segundoApellido}`
                                : '-'
                            }`
                          )}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display={'flex'}>
                      <Typography
                        variant="subtitle2"
                        color={'secondary'}
                        sx={{ mr: 1 }}
                      >
                        Nro de ítem:
                      </Typography>
                      <Typography variant="subtitle2">
                        {asignacionItem.nroItem}
                      </Typography>
                    </Box>
                    <Box display={'flex'}>
                      <Typography
                        variant="subtitle2"
                        color={'secondary'}
                        sx={{ mr: 1 }}
                      >
                        Tipo de asignación:
                      </Typography>
                      <Typography variant="subtitle2">
                        {asignacionItem.tipoAsignacion || '-'}
                      </Typography>
                    </Box>
                    <Box display={'flex'}>
                      <Typography
                        variant="subtitle2"
                        color={'secondary'}
                        sx={{ mr: 1 }}
                      >
                        Estado:
                      </Typography>
                      <Typography variant="subtitle2">
                        {asignacionItem.estado}
                      </Typography>
                    </Box>
                    {asignacionItem.unidadOrganizacionalComision && (
                      <Box display={'flex'}>
                        <Typography
                          variant="subtitle2"
                          color={'secondary'}
                          sx={{ mr: 1 }}
                        >
                          Comisión:
                        </Typography>
                        <Typography variant="subtitle2">
                          {`${asignacionItem.unidadOrganizacionalComision.nombre} -
                            ${asignacionItem.unidadOrganizacionalComision.sigla}`}
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    md={2}
                    container
                    justifyContent="flex-end"
                    alignItems="center"
                  >
                    <IconoTooltipButton
                      id={`${unidad.id}-${indexUnidad}-btn-show`}
                      icono="visibility"
                      titulo="Ver detalle"
                      desactivado={false}
                      accion={() => {
                        abrirModalDetalles({
                          ...itemPuesto,
                          asignacion: asignacionItem,
                        })
                      }}
                    />
                    {asignacionItem.estado !==
                      EstadosAsignacionPuesto.AUSENTE && (
                      <IconoTooltip
                        name={`${unidad.id}-${indexUnidad}-btn-delete`}
                        id={`${unidad.id}-${indexUnidad}-btn-delete`}
                        icono="delete"
                        titulo="Remover asignación"
                        desactivado={false}
                        accion={() => {
                          abrirModalRemoverAsignacion({
                            ...itemPuesto,
                            asignacion: asignacionItem,
                          })
                        }}
                        color="error"
                      />
                    )}
                    {asignacionItem.asignacion ==
                      TiposAdicionalesAsignacionPuesto.TITULAR &&
                      asignacionItem.estado ===
                        EstadosAsignacionPuesto.ACTIVO && (
                        <>
                          <IconoTooltip
                            id={`verInterinato-${itemPuesto.id}`}
                            titulo={'Interinato'}
                            color={'primary'}
                            accion={() => {
                              verModalInterinatoFuncion({
                                ...itemPuesto,
                                asignacion: asignacionItem,
                              })
                            }}
                            icono={'group'}
                            name={'Ver Interinato'}
                          />
                          <IconoTooltip
                            id={`verComision-${itemPuesto.id}`}
                            titulo={'Comision'}
                            color={'primary'}
                            accion={() => {
                              verModalComisionesFuncion({
                                ...itemPuesto,
                                asignacion: asignacionItem,
                              })
                            }}
                            icono={'account_box'}
                            name={'Ver comision'}
                          />
                        </>
                      )}
                  </Grid>
                </Grid>
              ))}
            </Grid>
          )}
        </Grid>,
      ]) || []

    const hijos = (
      <CustomDataTogle
        columnas={ordenCriteriosPuestos}
        contenidoTabla={contenidoPuestos}
      />
    )

    if (tipoEntidadRegionalUnidades) {
      contenido.splice(2, 0, regional)
    }

    return {
      contenido,
      unidadId: unidad.id,
      hijos,
    }
  })

  useEffect(() => {
    if (tipoEntidadRegional && isSuccess) {
      ordenCriterios.splice(2, 0, {
        campo: 'idRegional',
        nombre: 'Regional',
        ordenar: true,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess])

  useEffect(() => {
    if (!mostrarFiltro) {
      setFiltroNombre('')
      setFiltroEstado('')
      setFiltroRegional({
        key: '',
        label: '',
        value: '',
      })
    }
  }, [mostrarFiltro])

  useEffect(() => {
    handleChangeOpen(null)
  }, [pagina])

  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarParametrosToggle'}
        key={'accionFiltrarParametrosToggle'}
        seleccionado={mostrarFiltro}
        cambiar={setMostrarFiltro}
      />
    ),
    <IconoTooltip
      id={'actualizarParametro'}
      titulo={'Actualizar'}
      key={`accionActualizarParametro`}
      accion={async () => {
        if (tabIndex === 0) await refreshOrganigrama()
        if (tabIndex === 1) await refreshUnidades()
      }}
      icono={'refresh'}
      name={'Actualizar lista de parámetros'}
    />,
  ]
  const { estaAutenticado, permisoUsuario } = useAuth()
  async function definirPermisos() {
    setPermisos(await permisoUsuario(router.pathname))
  }
  const [verModalInterinato, SetVerModalInterinato] = useState<boolean>(false)
  const verModalInterinatoFuncion = (puesto: puestoType) => {
    setPuesto(puesto)
    SetVerModalInterinato(true)
  }
  const cerrarModalAsignacionPuestoInterinato = () => {
    setPuesto(undefined)
    SetVerModalInterinato(false)
  }
  const [verModalComisiones, SetVerModalComisiones] = useState<boolean>(false)
  const verModalComisionesFuncion = (puesto: puestoType) => {
    setPuesto(puesto)
    SetVerModalComisiones(true)
  }
  const cerrarModalAsignacionComision = () => {
    setPuesto(undefined)
    SetVerModalComisiones(false)
  }

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])
  return (
    <>
      {verModalInterinato && (
        <ModalAsignacionInterinato
          verModal={verModalInterinato}
          accionCorrecta={() => {
            refreshUnidades()
            cerrarModalAsignacionPuestoInterinato()
          }}
          accionCancelar={cerrarModalAsignacionPuestoInterinato}
          puesto={puesto}
        />
      )}
      {verModalComisiones && id && typeof id === 'string' && (
        <ModalAsignacionComision
          idGestion={id}
          verModal={verModalComisiones}
          accionCorrecta={() => {
            refreshUnidades()
            cerrarModalAsignacionComision()
          }}
          accionCancelar={cerrarModalAsignacionComision}
          puesto={puesto}
        />
      )}
      <AlertDialog
        isOpen={modalRemoverAsignacion}
        titulo={'Confirmar acción'}
        texto={'¿Está seguro de remover la asignación de este puesto?'}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
            onClick={cerrarModalRemoverAsignacion}
          >
            No
          </Button>
          <Button
            variant="contained"
            sx={{ boxShadow: 2 }}
            onClick={() => {
              removerAsignacion()
              cerrarModalRemoverAsignacion()
            }}
            color="error"
          >
            Sí, remover
          </Button>
        </Grid>
      </AlertDialog>

      <CustomDialog
        isOpen={modalPuestos}
        title={
          typeof puesto?.asignacion !== 'string'
            ? puesto?.asignacion?.id
              ? 'Editar asignación Puesto'
              : 'Asignar Puesto'
            : 'Asignar Puesto'
        }
        handleClose={cerrarModalPuesto}
      >
        <VistaModalAsignacion
          accionCorrecta={() => {
            cerrarModalPuesto().finally()
            if (tabIndex === 0) refreshOrganigrama().finally()
            if (tabIndex === 1) refreshUnidades().finally()
          }}
          accionCancelar={cerrarModalPuesto}
          puesto={puesto}
        />
      </CustomDialog>

      <CustomDialog
        isOpen={modalDetalles}
        title={'Detalle de la asignación'}
        handleClose={cerrarModalDetalles}
      >
        <CardAsignacion puesto={puesto} accionCancelar={cerrarModalDetalles} />
      </CustomDialog>

      <TabNavegacion
        ocultarIconos
        onChange={(newValue) => {
          setTabIndex(newValue)
          return Promise.resolve(true)
        }}
        items={[{ label: 'Vista Organigrama' }, { label: 'Vista Tabla' }]}
      />
      <Box>
        {tabIndex === 0 && (
          <VistaOrganigrama
            dependencias={organigramaData}
            tipoEntidadRegional={tipoEntidadRegional}
            loading={isLoadingOrganigrama}
            actualizarOrganigrama={() => {
              refreshOrganigrama().finally()
            }}
            regionales={regionalesData}
            abrirDetalles={abrirModalDetalles}
            abrirRemoverAsignacion={abrirModalRemoverAsignacion}
            abrirEdicion={editarPuestoModal}
          />
        )}

        {tabIndex === 1 && (
          <TablaUnidadesOrganizacionales
            loading={isLoadingUnidades}
            tipoEntidadRegional={tipoEntidadRegionalUnidades}
            errorData={error}
            ordenCriterios={ordenCriterios}
            setOrdenCriterios={setOrdenCriterios}
            contenidoTabla={contenidoTabla}
            acciones={acciones}
            mostrarFiltro={mostrarFiltro}
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            filtroRegional={filtroRegional}
            setFiltroNombre={setFiltroNombre}
            setFiltroEstado={setFiltroEstado}
            setFiltroRegional={setFiltroRegional}
            pagina={pagina}
            limite={limite}
            total={unidadesOrganizacionalesData.total}
            setPagina={setPagina}
            setLimite={setLimite}
            openIndex={openIndex}
            handleChangeOpen={handleChangeOpen}
          />
        )}
      </Box>
    </>
  )
}
