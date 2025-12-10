import { IconoTooltip } from '@/common/components/ui'
import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { imprimir } from '@/common/utils/imprimir'
import { Box, Card, Grid, Typography } from '@mui/material'
import React, { ReactNode, useEffect, useState } from 'react'
import { usePuestos } from '../hooks'
import { FiltroPuestos } from './FiltroPuestos'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { CasbinTypes } from '@/common/types'
import { useAuth } from '@/context/auth'
import { useRouter } from 'next/router'
import { titleUperCase } from '@/common/utils'
import { CustomDataTableResponsive } from '@/common/components/ui/CustomDataTableResponsive'
import {
  PuestoSeleccionadoType,
  nodoType,
  puestoConVariasAsignacionesType,
  puestoType,
} from '@/common/components/ui/baseTree/base-tree-types'
import { ModalAsignacionInterinato } from '@/modules/admin/unidades/ui/ModalAsignacionInterinato'
import {
  GradoUnidadesOrganizacionales,
  TiposAdicionalesAsignacionPuesto,
} from '@/config'
import { EstadosAsignacionPuesto } from '@/modules/admin/permisos/types/permisosCRUDTypes'
import { ModalAsignacionComision } from '@/modules/admin/unidades/ui/ModalAsignacionComision'
import { ModalHistorialPuesto } from '@/modules/admin/unidades/ui/ModalHistorialPuesto'
import { TabNavegacion } from '@/common/components/ui/TabNavegacion/TabNavegacion'
import { Flujos } from './flujos'

export interface TablaPuestosProps {
  unidadesOrganizacionales: nodoType | null
  idGestion: string
  mostrarCardsEnTabla?: boolean
  unidadOrganizacional?: nodoType | null
  puestoSeleccionado?: PuestoSeleccionadoType | null
  abrirRemoverAsignacion: (puesto: puestoType) => void
  abrirDetalles: (puesto: puestoType) => void
  abrirEdicion: (puesto: puestoType) => void
}

export const TablaPuestos = ({
  unidadesOrganizacionales,
  idGestion,
  mostrarCardsEnTabla = false,
  unidadOrganizacional,
  puestoSeleccionado,
  abrirRemoverAsignacion,
  abrirDetalles,
  abrirEdicion,
}: TablaPuestosProps) => {
  const [verModalHistorico, SetVerModalHistorico] = useState<boolean>(false)
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroFuncionario, setFiltroFuncionario] = useState<string>('')

  const [mostrarFiltroPuestos, setMostrarFiltroPuestos] = useState(false)
  const [puestoAProcesar, SetPuestoAProcesar] = useState<
    puestoType | undefined
  >(undefined)
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)

  const { estaAutenticado, permisoUsuario } = useAuth()
  const router = useRouter()
  const [tabIndex, setTabIndex] = React.useState(0)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })
  const definirPermisos = async () => {
    setPermisos(await permisoUsuario(router.pathname))
  }

  useEffect(() => {
    imprimir('🔒', permisos)
  }, [permisos])

  useEffect(() => {
    definirPermisos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado])

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'puesto', nombre: 'Puesto', ordenar: false },
    { campo: 'cargo', nombre: 'Cargo', ordenar: false },
    { campo: 'haber_Mensual', nombre: 'Haber mensual', ordenar: false },
    { campo: 'estado', nombre: 'Estado', ordenar: false },
    { campo: 'historial', nombre: 'Historial', ordenar: false },
    { campo: '', nombre: '', noMostrar: true },
  ])
  const datosConsulta = usePuestos(
    idGestion,
    unidadOrganizacional?.id,
    filtroNombre,
    filtroEstado,
    filtroFuncionario,
    ordenCriterios,
    pagina,
    limite,
    puestoSeleccionado ? puestoSeleccionado : undefined
  )
  const { puestosData, isLoading, refresh, error } = datosConsulta
  const verificarEstadosAsignacionesPuesto = (asignaciones: any) => {
    for (const asignacion of asignaciones) {
      if (asignacion.estado === EstadosAsignacionPuesto.ACTIVO) {
        return true
      }
    }
    return false
  }
  const contenidoTabla: Array<Array<ReactNode>> = puestosData
    ? puestosData.filas.map((puesto) => [
        <Typography key={`${puesto.id}-puesto`} variant={'subtitle2'}>
          {`${titleUperCase(puesto?.nombre)}`}
        </Typography>,
        <Typography key={`${puesto.id}-cargo`} variant={'subtitle2'}>
          {`${titleUperCase(puesto?.escalaSalarial?.cargo)}`}
        </Typography>,
        <Typography key={`${puesto.id}-haber_mensual`} variant={'subtitle2'}>
          {`Bs. ${puesto?.escalaSalarial?.haberMensual}`}
        </Typography>,
        <Typography key={`${puesto.id}-estado`} variant={'subtitle2'}>
          {`${titleUperCase(puesto?.estado)}`}
        </Typography>,
        <Grid key={`${puesto.id}-historial`}>
          <IconoTooltip
            id={`ver-historial-${puesto.id}`}
            titulo={'Ver historial'}
            color={'primary'}
            accion={() => {
              VerHistorial(puesto)
            }}
            icono={'history'}
            name={'Ver historial'}
          />
        </Grid>,
        <Grid item xs={12} key={`asignaciones-puestos-${puesto.id}`}>
          {typeof puesto?.asignacion === 'string' ? (
            <Card>
              <Typography variant="subtitle2">{puesto?.asignacion}</Typography>
              <Grid
                container
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                item
                xs={12}
              >
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  Acciones
                </Typography>
                <Box sx={{ display: 'flex' }}>
                  <IconoTooltip
                    id={`asignarCargos-${puesto.id}`}
                    name={'Asignacion'}
                    titulo={'Asignar puesto'}
                    color={'primary'}
                    accion={() => {
                      imprimir(`Asignaremos`, puesto)
                      abrirEdicion({
                        ...puesto,
                        asignacion: puesto.asignacion as string,
                      })
                    }}
                    icono={'person_add_alt_1'}
                  />
                  <IconoTooltip
                    id={`verInterinato-${puesto.id}`}
                    titulo={'Asignar interinato'}
                    color={'primary'}
                    accion={() => {
                      verModalInterinatoFuncion({
                        ...puesto,
                        asignacion: puesto.asignacion as string,
                      })
                    }}
                    icono={'group_add'}
                    name={'Ver interinato'}
                  />
                </Box>
              </Grid>
            </Card>
          ) : (
            <>
              {puesto.estadoGestion === 'ACTIVO' ? (
                verificarEstadosAsignacionesPuesto(puesto.asignacion) ? (
                  puesto.asignacion.map((asignacion, index) => (
                    <>
                      {asignacion.estado !==
                      EstadosAsignacionPuesto.INACTIVO ? (
                        <Card key={`${index}-asigancion-${puesto.id}`}>
                          <Typography
                            sx={{ my: 1 }}
                            variant="subtitle2"
                            fontWeight={600}
                          >
                            Asignación
                          </Typography>
                          <Grid
                            container
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            item
                            xs={12}
                          >
                            <Typography
                              variant={'subtitle2'}
                              color={'text.secondary'}
                            >
                              Funcionario
                            </Typography>
                            <Typography variant={'subtitle2'}>
                              {titleUperCase(
                                `${
                                  asignacion.funcionario?.nombres
                                    ? `${asignacion.funcionario?.nombres} 
                      ${asignacion.funcionario?.primerApellido} 
                      ${asignacion.funcionario?.segundoApellido}`
                                    : '-'
                                }`
                              )}
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            item
                            xs={12}
                          >
                            <Typography
                              variant={'subtitle2'}
                              color={'text.secondary'}
                            >
                              Nro. de ítem
                            </Typography>
                            <Typography variant={'subtitle2'}>
                              {titleUperCase(`${asignacion.nroItem}`)}
                            </Typography>
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            item
                            xs={12}
                          >
                            <Typography
                              variant={'subtitle2'}
                              color={'text.secondary'}
                            >
                              Asignación
                            </Typography>
                            {asignacion.asignacion ? (
                              <Typography variant={'subtitle2'}>
                                {titleUperCase(`${asignacion.asignacion}`)}
                              </Typography>
                            ) : (
                              <Typography variant={'subtitle2'}>
                                {titleUperCase(`${asignacion.tipoAsignacion}`)}
                              </Typography>
                            )}
                          </Grid>
                          <Grid
                            container
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            item
                            xs={12}
                          >
                            <Typography
                              variant={'subtitle2'}
                              color={'text.secondary'}
                            >
                              Estado
                            </Typography>
                            <Typography variant={'subtitle2'}>
                              {titleUperCase(`${asignacion.estado}`)}
                            </Typography>
                          </Grid>
                          {asignacion.unidadOrganizacionalComision && (
                            <Grid
                              container
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              item
                              xs={12}
                            >
                              <Typography
                                variant={'subtitle2'}
                                color={'text.secondary'}
                              >
                                Comisión
                              </Typography>
                              <Typography variant={'subtitle2'}>
                                {titleUperCase(
                                  `${asignacion.unidadOrganizacionalComision.sigla} - ${asignacion.unidadOrganizacionalComision.nombre}`
                                )}
                              </Typography>
                            </Grid>
                          )}
                          <Grid
                            container
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            item
                            xs={12}
                          >
                            <Typography
                              variant={'subtitle2'}
                              color={'text.secondary'}
                            >
                              Acciones
                            </Typography>
                            <Box sx={{ display: 'flex' }}>
                              {asignacion.asignacion ==
                                TiposAdicionalesAsignacionPuesto.TITULAR &&
                                asignacion.estado ===
                                  EstadosAsignacionPuesto.ACTIVO && (
                                  <>
                                    <IconoTooltip
                                      id={`verInterinato-${puesto.id}`}
                                      titulo={'Asignar interinato'}
                                      color={'primary'}
                                      accion={() => {
                                        verModalInterinatoFuncion({
                                          ...puesto,
                                          asignacion: asignacion,
                                        })
                                      }}
                                      icono={'group_add'}
                                      name={'Ver Interinato'}
                                    />
                                    <IconoTooltip
                                      id={`verComision-${puesto.id}`}
                                      titulo={'Asignar comisión'}
                                      color={'primary'}
                                      accion={() => {
                                        verModalComisionesFuncion({
                                          ...puesto,
                                          asignacion: asignacion,
                                        })
                                      }}
                                      icono={'move_up'}
                                      name={'Ver comisión'}
                                    />
                                  </>
                                )}
                              <IconoTooltip
                                id={`verPuesto-${puesto.id}`}
                                titulo={'Ver asignación'}
                                color={'primary'}
                                accion={() => {
                                  abrirDetalles({
                                    ...puesto,
                                    asignacion: asignacion,
                                  })
                                }}
                                icono={'visibility'}
                                name={'Ver detalle'}
                              />
                              {asignacion.estado !==
                                EstadosAsignacionPuesto.AUSENTE && (
                                <IconoTooltip
                                  id={`editarAsignacion-${puesto.id}`}
                                  titulo={'Editar asignación'}
                                  color={'primary'}
                                  accion={() => {
                                    abrirEdicion({
                                      ...puesto,
                                      asignacion: asignacion,
                                    })
                                  }}
                                  icono={'edit'}
                                  name={'Editar asignación'}
                                />
                              )}
                              {asignacion.estado !==
                                EstadosAsignacionPuesto.AUSENTE && (
                                <IconoTooltip
                                  id={`asignarCargos-${puesto.id}`}
                                  name={'Remover Asignacion'}
                                  titulo={'Remover asignación'}
                                  color={'error'}
                                  accion={() => {
                                    abrirRemoverAsignacion({
                                      ...puesto,
                                      asignacion: asignacion,
                                    })
                                  }}
                                  icono={'delete'}
                                />
                              )}
                            </Box>
                          </Grid>
                        </Card>
                      ) : (
                        <></>
                      )}
                    </>
                  ))
                ) : (
                  <Card>
                    <Typography variant="subtitle2">ACÉFALO</Typography>
                    <Grid
                      container
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      item
                      xs={12}
                    >
                      <Typography
                        variant={'subtitle2'}
                        color={'text.secondary'}
                      >
                        Acciones
                      </Typography>
                      <Box sx={{ display: 'flex' }}>
                        <IconoTooltip
                          id={`asignarCargos-${puesto.id}`}
                          name={'Asignacion'}
                          titulo={'Asignar puesto'}
                          color={'primary'}
                          accion={() => {
                            imprimir(`Asignaremos`, puesto)
                            abrirEdicion({
                              ...puesto,
                              asignacion: 'ACEFALO' as string,
                            })
                          }}
                          icono={'person_add_alt_1'}
                        />
                        <IconoTooltip
                          id={`verInterinato-${puesto.id}`}
                          titulo={'Asignar interinato'}
                          color={'primary'}
                          accion={() => {
                            verModalInterinatoFuncion({
                              ...puesto,
                              asignacion: 'ACEFALO' as string,
                            })
                          }}
                          icono={'group_add'}
                          name={'Ver Interinato'}
                        />
                      </Box>
                    </Grid>
                  </Card>
                )
              ) : (
                ''
              )}
            </>
          )}
        </Grid>,
      ])
    : []

  const acciones: Array<ReactNode> = [
    permisos.read && (
      <BotonBuscar
        id={'accionFiltrarUsuarioToggle'}
        key={'accionFiltrarUsuarioToggle'}
        seleccionado={mostrarFiltroPuestos}
        cambiar={setMostrarFiltroPuestos}
      />
    ),
  ]

  const [verModalInterinato, SetVerModalInterinato] = useState<boolean>(false)
  const verModalInterinatoFuncion = (puesto: puestoType) => {
    SetPuestoAProcesar(puesto)
    SetVerModalInterinato(true)
  }
  const cerrarModalAsignacionPuestoInterinato = () => {
    SetPuestoAProcesar(undefined)
    SetVerModalInterinato(false)
  }
  const [verModalComisiones, SetVerModalComisiones] = useState<boolean>(false)
  const verModalComisionesFuncion = (puesto: puestoType) => {
    SetPuestoAProcesar(puesto)
    SetVerModalComisiones(true)
  }
  const cerrarModalAsignacionComision = () => {
    SetPuestoAProcesar(undefined)
    SetVerModalComisiones(false)
  }
  const [puesto, setPuesto] = useState<puestoConVariasAsignacionesType | null>(
    null
  )
  const VerHistorial = (puesto: puestoConVariasAsignacionesType) => {
    setPuesto(puesto)
    SetVerModalHistorico(true)
  }
  const cerrarModalHistorico = () => {
    setPuesto(null)
    SetVerModalHistorico(false)
  }
  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={puestosData?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  useEffect(() => {
    if (!mostrarFiltroPuestos) {
      setFiltroEstado('')
      setFiltroFuncionario('')
      setFiltroNombre('')
    }
  }, [mostrarFiltroPuestos])

  useEffect(() => {
    if (unidadOrganizacional || unidadOrganizacional) {
      setPagina(1)
      setLimite(10)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unidadOrganizacional, unidadOrganizacional])

  return (
    <>
      <TabNavegacion
        ocultarIconos
        onChange={(newValue) => {
          setTabIndex(newValue)
          return Promise.resolve(true)
        }}
        items={[
          { label: 'Puestos' },
          ...(unidadOrganizacional?.gradoNivel?.toString() ===
          GradoUnidadesOrganizacionales.SUSTANTIVO
            ? [{ label: 'Configuración de Flujos Especiales' }]
            : []),
        ]}
      />
      {verModalInterinato && (
        <ModalAsignacionInterinato
          verModal={verModalInterinato}
          accionCorrecta={() => {
            refresh().finally(() => {})
            cerrarModalAsignacionPuestoInterinato()
          }}
          accionCancelar={cerrarModalAsignacionPuestoInterinato}
          puesto={puestoAProcesar}
        />
      )}
      {verModalComisiones && (
        <ModalAsignacionComision
          idGestion={idGestion}
          verModal={verModalComisiones}
          accionCorrecta={() => {
            refresh().finally(() => {})
            cerrarModalAsignacionComision()
          }}
          accionCancelar={cerrarModalAsignacionComision}
          puesto={puestoAProcesar}
        />
      )}

      {verModalHistorico && (
        <ModalHistorialPuesto
          verModal={verModalHistorico}
          accionCancelar={cerrarModalHistorico}
          puesto={puesto}
        />
      )}

      <Box>
        {tabIndex === 0 && (
          <>
            <CustomDataTableResponsive
              titulo={
                unidadOrganizacional
                  ? `${unidadOrganizacional.sigla} - ${unidadOrganizacional.nombre}`
                  : 'Puestos'
              }
              acciones={unidadOrganizacional ? acciones : undefined}
              columnas={ordenCriterios}
              cargando={isLoading}
              cambioOrdenCriterios={setOrdenCriterios}
              contenidoTabla={contenidoTabla}
              error={!!error}
              paginacion={paginacion}
              soloCards={mostrarCardsEnTabla}
              filtros={
                mostrarFiltroPuestos && (
                  <FiltroPuestos
                    accionCorrecta={(filtros) => {
                      setPagina(1)
                      setLimite(10)
                      setFiltroNombre(filtros.nombre)
                      setFiltroEstado(filtros.estado)
                      setFiltroFuncionario(filtros.funcionario)
                    }}
                    filtroNombre={filtroNombre}
                    filtroEstado={filtroEstado}
                    filtroFuncionario={filtroFuncionario}
                    accionCerrar={() => {
                      imprimir(`👀 cerrar`)
                    }}
                  />
                )
              }
            />
          </>
        )}
        {tabIndex === 1 &&
          unidadOrganizacional?.gradoNivel?.toString() ===
            GradoUnidadesOrganizacionales.SUSTANTIVO && (
            <Flujos
              unidadesOrganizacionales={unidadesOrganizacionales}
              unidadOrganizacional={unidadOrganizacional}
              gestion={idGestion}
            />
          )}
      </Box>
    </>
  )
}
