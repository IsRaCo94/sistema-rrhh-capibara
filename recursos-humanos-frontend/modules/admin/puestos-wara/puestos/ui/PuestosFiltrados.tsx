import { IconoTooltip } from '@/common/components/ui'
import {
  puestoConVariasAsignacionesType,
  puestoType,
} from '@/common/components/ui/baseTree/base-tree-types'
import { CustomDataTableResponsive } from '@/common/components/ui/CustomDataTableResponsive'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { useFetch } from '@/common/hooks'
import { CriterioOrdenType } from '@/common/types/ordenTypes'
import { titleUperCase } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { TiposAdicionalesAsignacionPuesto } from '@/config'
import { EstadosAsignacionPuesto } from '@/modules/admin/permisos/types/permisosCRUDTypes'
import { ModalAsignacionComision } from '@/modules/admin/unidades/ui/ModalAsignacionComision'
import { ModalAsignacionInterinato } from '@/modules/admin/unidades/ui/ModalAsignacionInterinato'
import { Box, Card, Divider, Grid, Typography } from '@mui/material'
import { ReactNode, useEffect, useState } from 'react'

export interface PuestosFiltradosProps {
  idGestion: string
  filtroFuncionario: string | undefined
  filtroUnidadOrganizacional: string | undefined
  filtroPuesto: string | undefined
  filtroCargo: Array<string>
  filtroNroItem: string | undefined
  filtroMostarAcefalos: boolean
  abrirRemoverAsignacion: (puesto: puestoType) => void
  abrirDetalles: (puesto: puestoType) => void
  abrirEdicion: (puesto: puestoType) => void
}

export const PuestosFiltrados = ({
  idGestion,
  filtroFuncionario,
  filtroUnidadOrganizacional,
  filtroPuesto,
  filtroCargo,
  filtroNroItem,
  filtroMostarAcefalos,
  abrirDetalles,
  abrirEdicion,
  abrirRemoverAsignacion,
}: PuestosFiltradosProps) => {
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [realizarPeticion, setRealizarPeticion] = useState<boolean>(false)

  const {
    data: puestos,
    isLoading,
    refreshData,
    error,
  } = useFetch<{
    filas: puestoConVariasAsignacionesType[]
    total: number
  }>({
    url: `/gestiones/${idGestion}/organigrama/puestos/filtro`,
    params: {
      pagina,
      limite,
      ...(filtroFuncionario && { idFuncionario: filtroFuncionario }),
      ...(filtroUnidadOrganizacional && {
        idUnidadOrganizacional: filtroUnidadOrganizacional,
      }),
      ...(filtroPuesto && { puesto: filtroPuesto }),
      ...(filtroCargo.length > 0 && { idsEscalasSalariales: filtroCargo }),
      ...(filtroNroItem && { nroItem: filtroNroItem }),
      ...(filtroMostarAcefalos && { mostrarAcefalos: filtroMostarAcefalos }),
    },
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      revalidateOnMount: true,
    },
    shouldFetch: realizarPeticion,
  })

  const [puestoAProcesar, SetPuestoAProcesar] = useState<
    puestoType | undefined
  >(undefined)
  const [verModalInterinato, SetVerModalInterinato] = useState<boolean>(false)
  const [verModalComisiones, SetVerModalComisiones] = useState<boolean>(false)

  const verModalInterinatoFuncion = (puesto: puestoType) => {
    SetPuestoAProcesar(puesto)
    SetVerModalInterinato(true)
  }

  const verModalComisionesFuncion = (puesto: puestoType) => {
    SetPuestoAProcesar(puesto)
    SetVerModalComisiones(true)
  }

  const cerrarModalAsignacionPuestoInterinato = () => {
    SetPuestoAProcesar(undefined)
    SetVerModalInterinato(false)
  }

  const cerrarModalAsignacionComision = () => {
    SetPuestoAProcesar(undefined)
    SetVerModalComisiones(false)
  }

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={puestos?.total || 0}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
    />
  )

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'puesto', nombre: 'Puesto', ordenar: false },
    {
      campo: 'unidadOrganizacional',
      nombre: 'Unidad Organizacional',
      ordenar: false,
    },
    { campo: 'cargo', nombre: 'Cargo', ordenar: false },
    { campo: 'haber_Mensual', nombre: 'Haber Mensual', ordenar: false },
    { campo: 'estado', nombre: 'Estado Puesto', ordenar: false },
    { campo: 'Asignaciones', nombre: 'ASIGNACIONES' },
    { campo: '', nombre: '', noMostrar: true },
  ])

  const contenidoTabla: Array<Array<ReactNode>> =
    puestos && puestos.filas.length > 0
      ? puestos.filas.map((puesto) => [
          <Typography key={`${puesto.id}-puesto`} variant={'subtitle2'}>
            {`${titleUperCase(puesto?.nombre)}`}
          </Typography>,
          <Typography
            key={`${puesto.id}-unidadOrganizacional`}
            variant={'subtitle2'}
          >
            {`${titleUperCase(puesto?.unidadOrganizacional?.nombre)}`}
          </Typography>,
          <Typography key={`${puesto.id}-cargo`} variant={'subtitle2'}>
            {`${titleUperCase(puesto?.escalaSalarial?.cargo)}`}
          </Typography>,
          <Typography key={`${puesto.id}-haber_mensual`} variant={'subtitle2'}>
            {`Bs ${puesto?.escalaSalarial?.haberMensual}`}
          </Typography>,
          <Typography key={`${puesto.id}-estado`} variant={'subtitle2'}>
            {`${titleUperCase(puesto?.estado)}`}
          </Typography>,
          <Grid item container xs={12} key={`asignaciones-Puesto-${puesto.id}`}>
            <Divider />
          </Grid>,
          <Grid item xs={12} key={`asignaciones-Puesto-${puesto.id}`}>
            {typeof puesto?.asignacion === 'string' ? (
              <Card
                elevation={1}
                sx={{
                  p: 1,
                  mb: 1,
                  borderTop: 'solid 4px green',
                  borderRadius: '2px',
                }}
              >
                <Typography>{puesto?.asignacion}</Typography>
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
                      titulo={'Interinato interinato'}
                      color={'primary'}
                      accion={() => {
                        verModalInterinatoFuncion({
                          ...puesto,
                          asignacion: puesto.asignacion as string,
                        })
                      }}
                      icono={'group_add'}
                      name={'Ver Interinato'}
                    />
                  </Box>
                </Grid>
              </Card>
            ) : (
              puesto.asignacion.map((asignacion, index) => (
                <Card
                  elevation={1}
                  key={`${index}-asigancion-${puesto.id}`}
                  sx={{
                    p: 1,
                    mb: 1,
                    borderRadius: '5px',
                    borderTop: 'solid 4px green',
                  }}
                >
                  <Typography
                    sx={{ my: 1 }}
                    variant="subtitle2"
                    fontWeight={600}
                  >
                    Datos del funcionario
                  </Typography>
                  <Grid
                    container
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    item
                    xs={12}
                  >
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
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
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Nª ítem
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
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
                      Asignacion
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
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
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
                    <Typography variant={'subtitle2'} color={'text.secondary'}>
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
                              icono={'group'}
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
                              name={'Ver comision'}
                            />
                          </>
                        )}
                      {asignacion.estado !==
                        EstadosAsignacionPuesto.AUSENTE && (
                        <IconoTooltip
                          id={`asignarCargos-${puesto.id}`}
                          name={'Remover Asignacion'}
                          titulo={'Remover asignación'}
                          color={'primary'}
                          accion={() => {
                            abrirRemoverAsignacion({
                              ...puesto,
                              asignacion: asignacion,
                            })
                          }}
                          icono={'person_remove'}
                        />
                      )}
                      <IconoTooltip
                        id={`verPuesto-${puesto.id}`}
                        titulo={'Ver detalle'}
                        color={'primary'}
                        accion={() => {
                          abrirDetalles({ ...puesto, asignacion: asignacion })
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
                            abrirEdicion({ ...puesto, asignacion: asignacion })
                          }}
                          icono={'edit'}
                          name={'Editar asignación'}
                        />
                      )}
                    </Box>
                  </Grid>
                </Card>
              ))
            )}
          </Grid>,
        ])
      : []

  useEffect(() => {
    if (
      filtroFuncionario ||
      filtroUnidadOrganizacional ||
      filtroPuesto ||
      filtroCargo.length > 0 ||
      filtroNroItem ||
      filtroMostarAcefalos
    ) {
      setRealizarPeticion(true)
    } else {
      setRealizarPeticion(false)
    }
  }, [
    filtroFuncionario,
    filtroUnidadOrganizacional,
    filtroPuesto,
    filtroCargo,
    filtroNroItem,
    filtroMostarAcefalos,
  ])
  return (
    <>
      {verModalInterinato && (
        <ModalAsignacionInterinato
          verModal={verModalInterinato}
          accionCorrecta={() => {
            refreshData()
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
            refreshData()
            cerrarModalAsignacionComision()
          }}
          accionCancelar={cerrarModalAsignacionComision}
          puesto={puestoAProcesar}
        />
      )}
      <CustomDataTableResponsive
        columnas={ordenCriterios}
        cambioOrdenCriterios={setOrdenCriterios}
        contenidoTabla={contenidoTabla}
        paginacion={paginacion}
        soloCards={true}
        cargando={isLoading}
        error={!!error}
      />
    </>
  )
}
