import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ReactNode, useCallback, useEffect, useState } from 'react'
import { AlertDialog, IconoTooltip } from '@/common/components/ui'
import { Paginacion } from '@/common/components/ui/Paginacion'
import { IconoBoton } from '@/common/components/ui/botones/IconoBoton'
import { ColumnaType } from '@/common/types'
import { useAlerts, useSession } from '@/common/hooks'
import {
  Constantes,
  EstadoPermisos,
  Estados,
  GrupoParametricasFichaPersonal,
  NombreRoles,
  Roles,
  RolesRol,
  TipoPersonal,
  TiposMovimientosCONSULTOR,
  TiposMovimientosITEM,
} from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { delay, InterpreteMensajes } from '@/common/utils'
import { DatoLaboralType } from '@/modules/admin/usuarios/types/ficha-personal/fichaPersonalType'
import { FormDatosLaborales } from './formDatosLaborales'
import { VerDatosLaborales } from './verDatosLaborales'
import { useAuth } from '@/context/auth'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import { MensajeSinAcceso } from '../MensajeSinAcceso'
import { ParametroCRUDType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'
import { UsuarioCRUDType } from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { ObtenerColorFila } from '@/modules/admin/permisos/ui/ColorFila'
import {
  ContenidoTablaConColorFila,
  CustomDataTableConColorPorFila,
} from '@/common/components/ui/CustomDataTableConColorPorFila'

interface DatosLaboralesType {
  FichaPersonal?: UsuarioCRUDType
}

export const DatosLaborales = ({ FichaPersonal }: DatosLaboralesType) => {
  const { estaAutenticado, rolUsuario } = useAuth()
  const { sesionPeticion } = useSession()
  const theme = useTheme()
  const mode = theme.palette.mode
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [formEditar, setFormEditar] = useState<boolean>(false)
  const [errorData, setErrorData] = useState<any>()
  const [loading, setLoading] = useState<boolean>(false)
  const [verForm, setVerForm] = useState<boolean>(false)
  const [verDatos, setVerDatos] = useState<boolean>(false)
  const [datoLaboral, setDatoLaboral] = useState<DatoLaboralType | null>(null)
  const [nrosPrograma, setNrosPrograma] = useState<ParametroCRUDType[]>([])
  const { Alerta } = useAlerts()
  const [datosLaboralesData, setDatosLaboralesData] = useState<
    DatoLaboralType[]
  >([])

  const [mostrarAlertaEstadoDatoLaboral, setMostrarAlertaEstadoDatoLaboral] =
    useState(false)

  const cambiarEstadoDatoLaboralModal = async (
    datoLaboral: DatoLaboralType
  ) => {
    setDatoLaboral(datoLaboral)
    setMostrarAlertaEstadoDatoLaboral(true)
  }

  const cancelarAlertaEstadoDatoLaboral = async () => {
    setMostrarAlertaEstadoDatoLaboral(false)
    await delay(500)
    setDatoLaboral(null)
  }

  const aceptarAlertaEstadoDatoLaboral = async () => {
    setMostrarAlertaEstadoDatoLaboral(false)
    if (datoLaboral) {
      await cambiarEstadoDatoLaboralPeticion(datoLaboral)
    }
    setDatoLaboral(null)
  }

  const cambiarEstadoDatoLaboralPeticion = async (
    datoLaboral: DatoLaboralType
  ) => {
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/dato-laboral/activarDesactivar/${datoLaboral.id}`,
        tipo: 'PATCH',
      })
      Alerta({
        mensaje: `Se cambio el estado del registro correctamente`,
        variant: 'success',
      })
    } catch (error) {
      imprimir(`Error al cambiar el estado del registro`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      await obtenerDatosLaboralesUser()
    }
  }

  const idFichaPersonal = FichaPersonal?.persona.fichaPersonal.id
  const obtenerDatosLaboralesUser = useCallback(async () => {
    try {
      setLoading(true)
      setErrorData(null)
      await delay(500)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/dato-laboral/ficha-personal/${idFichaPersonal}`,
        params: { pagina, limite },
      })

      if (!respuesta.datos) {
        throw new Error('Estructura de respuesta inválida')
      }

      setDatosLaboralesData(respuesta.datos.filas || [])
      setTotal(respuesta.datos.total || 0)
    } catch (error) {
      setErrorData(error)
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [FichaPersonal, pagina, limite])

  const obtenerNrosPrograma = useCallback(async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.NRO_PROGRAMA}/listado`,
      })
      setNrosPrograma(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener nroPrograma`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }, [])

  useEffect(() => {
    if (pagina !== 1) {
      obtenerDatosLaboralesUser()
    }
  }, [pagina])

  useEffect(() => {
    obtenerDatosLaboralesUser()
    obtenerNrosPrograma()
  }, [obtenerDatosLaboralesUser, obtenerNrosPrograma])

  const acciones: Array<ReactNode> = [
    <IconoTooltip
      id={'actualizarDatosLaborales'}
      titulo={'Actualizar'}
      key={`actualizarDatosLaborales`}
      accion={async () => {
        await obtenerDatosLaboralesUser()
      }}
      icono={'refresh'}
      name={'Actualizar lista de usuario'}
    />,

    estaAutenticado && rolUsuario?.idRol === Roles.RRHH && (
      <IconoBoton
        key={`agregarDatosLaborales`}
        id={'agregarDatosLaborales'}
        texto={'Agregar'}
        descripcion={'Agregar Dato Laboral'}
        variante={xs ? 'icono' : 'boton'}
        icono={'add_circle_outline'}
        accion={() => {
          nuevoDatoLaboral()
        }}
      />
    ),
  ]

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro.' },
    { campo: 'tipo funcionario', nombre: 'Tipo funcionario' },
    { campo: 'cargo', nombre: 'Cargo' },
    { campo: 'unidad_organizacional', nombre: 'Unidad organizacional' },
    { campo: 'nro_documento_contrato', nombre: 'Nro. de documento / Contrato' },
    { campo: 'nro_item', nombre: 'Nro. de ítem' },
    { campo: 'nro_programa', nombre: 'Nro. de programa' },
    { campo: 'fecha_inicio', nombre: 'Fecha inicio' },
    { campo: 'fecha_fin', nombre: 'Fecha fin' },
    { campo: 'tipo_movimiento', nombre: 'Tipo movimiento' },
  ]

  rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS &&
    columnas.push({ campo: 'estado', nombre: 'Estado' })

  columnas.push({ campo: 'acciones', nombre: 'Acciones' })

  const contenidoTablaConColor: Array<ContenidoTablaConColorFila> =
    datosLaboralesData.map((datoLaboralData, indexDatoLaboral) => {
      let estado: string = ''
      if (
        datoLaboralData.tipoMovimiento === TiposMovimientosITEM.INCORPORACION ||
        datoLaboralData.tipoMovimiento === TiposMovimientosITEM.DESVINCULACION
      ) {
        if (
          datoLaboralData.tipoMovimiento === TiposMovimientosITEM.INCORPORACION
        ) {
          estado = EstadoPermisos.CUMPLE
        } else {
          estado = EstadoPermisos.ANULADO
        }
      }
      const fila = [
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-index`}
          variant={'subtitle2'}
        >
          {indexDatoLaboral + 1}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-tipo-Funcionario`}
          variant={'subtitle2'}
        >
          {`${datoLaboralData.tipoFuncionario}`}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-cargo`}
          variant={'subtitle2'}
        >
          {datoLaboralData.cargo ? datoLaboralData.cargo : '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-unidad-organizacional`}
          variant={'subtitle2'}
        >
          {datoLaboralData.unidadOrganizacional}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-nro-contrato`}
          variant={'subtitle2'}
        >
          {datoLaboralData.nroDocumento ? datoLaboralData.nroDocumento : '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-Nro-item`}
          variant={'subtitle2'}
        >
          {datoLaboralData.nroItem ? datoLaboralData.nroItem : '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-Nro-programa`}
          variant={'subtitle2'}
        >
          {datoLaboralData.nroPrograma ?? '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-fecha-Ingreso`}
          variant={'subtitle2'}
        >
          {datoLaboralData.fechaIngreso
            ? LibreriaFechas.formatearDDMMYYYY(datoLaboralData.fechaIngreso)
            : '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-fecha-desvinculacion`}
          variant={'subtitle2'}
        >
          {datoLaboralData.fechaDesvinculacion
            ? LibreriaFechas.formatearDDMMYYYY(
                datoLaboralData.fechaDesvinculacion
              )
            : '-'}
        </Typography>,
        <Typography
          key={`${datoLaboralData.id}-${indexDatoLaboral}-tipo-movimiento`}
          variant={'subtitle2'}
        >
          {datoLaboralData.tipoFuncionario === TipoPersonal.ITEM
            ? TiposMovimientosITEM[
                datoLaboralData.tipoMovimiento as keyof typeof TiposMovimientosITEM
              ]
            : TiposMovimientosCONSULTOR[
                datoLaboralData.tipoMovimiento as keyof typeof TiposMovimientosCONSULTOR
              ]}
        </Typography>,
      ]

      if (rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS) {
        fila.push(
          <Typography
            key={`${datoLaboralData.id}-${indexDatoLaboral}-estado`}
            variant={'subtitle2'}
          >
            {datoLaboralData.estado}
          </Typography>
        )
      }

      fila.push(
        <Grid
          key={`${datoLaboralData.id}-${indexDatoLaboral}-acciones`}
          display={'flex'}
        >
          <IconoTooltip
            id={'VerDatoLaboral'}
            titulo={'Ver'}
            color={'primary'}
            accion={() => {
              verDatosFunction(datoLaboralData)
            }}
            icono={'visibility'}
            name={'Ver dato laboral'}
          />
          {rolUsuario?.rol === RolesRol.RECURSOS_HUMANOS ? (
            <IconoTooltip
              id={'editarDatoLaboral'}
              titulo={'editar'}
              color={'success'}
              accion={() => {
                editarDatoLaboral(datoLaboralData)
              }}
              icono={'edit'}
              name={'editar dato laboral'}
            />
          ) : (
            <></>
          )}
          {rolUsuario?.rol === NombreRoles.RECURSOS_HUMANOS && (
            <>
              <IconoTooltip
                id={'estado'}
                titulo={
                  datoLaboralData.estado == Estados.ACTIVO
                    ? 'Inactivar'
                    : 'Activar'
                }
                color={
                  datoLaboralData.estado == Estados.ACTIVO ? 'success' : 'error'
                }
                accion={async () => {
                  await cambiarEstadoDatoLaboralModal(datoLaboralData)
                }}
                icono={
                  datoLaboralData.estado == 'ACTIVO'
                    ? 'toggle_on'
                    : 'toggle_off'
                }
                name={
                  datoLaboralData.estado == 'ACTIVO'
                    ? 'Inactivar Usuario'
                    : 'Activar Usuario'
                }
                desactivado={
                  datoLaboralData.tipoMovimiento ===
                  TiposMovimientosITEM.INCORPORACION
                }
              />
            </>
          )}
        </Grid>
      )

      return {
        contenido: fila,
        color: ObtenerColorFila(estado, mode),
      }
    })

  const nuevoDatoLaboral = () => {
    setVerForm(true)
    setVerDatos(false)
    setDatoLaboral(null)
    setFormEditar(false)
  }
  const cancelarForm = () => {
    setVerForm(false)
    setVerDatos(false)
    setDatoLaboral(null)
  }
  const verDatosFunction = (dato: DatoLaboralType) => {
    setDatoLaboral(dato)
    setVerDatos(true)
  }
  const editarDatoLaboral = (dato: DatoLaboralType) => {
    setDatoLaboral(dato)
    setVerDatos(false)
    setVerForm(true)
    setFormEditar(true)
  }

  const accionCorrecta = async () => {
    cancelarForm()
    await obtenerDatosLaboralesUser()
  }

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEstadoDatoLaboral}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de ${
          datoLaboral?.estado == 'ACTIVO' ? 'inactivar' : 'activar'
        } el registro de dato laboral seleccionado?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'text'}
            sx={{ boxShadow: 2 }}
            onClick={cancelarAlertaEstadoDatoLaboral}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            sx={{ boxShadow: 2 }}
            onClick={aceptarAlertaEstadoDatoLaboral}
          >
            Aceptar
          </Button>
        </Grid>
      </AlertDialog>
      <Grid container item xs={12} direction="row">
        {verForm || verDatos ? (
          <Grid
            container
            item
            xs={12}
            justifyContent="center"
            alignItems="center"
          >
            {FichaPersonal && (
              <Grid
                container
                item
                xs={12}
                justifyContent="center"
                alignItems="center"
              >
                <Card sx={{ borderRadius: '5px' }}>
                  <CardContent sx={{ m: xs ? undefined : 3 }}>
                    {verDatos ? (
                      <VerDatosLaborales
                        datoLaboral={datoLaboral ? datoLaboral : undefined}
                        accionCancelar={cancelarForm}
                        titulo={`Dato Laboral`}
                      />
                    ) : (
                      <>
                        {nrosPrograma.length > 0 ? (
                          <FormDatosLaborales
                            datoLaboral={datoLaboral ? datoLaboral : undefined}
                            FichaPersonal={FichaPersonal}
                            accionCancelar={cancelarForm}
                            accionGuardar={accionCorrecta}
                            titulo={`${
                              datoLaboral ? 'Edición' : 'Registro'
                            } de datos laborales`}
                            nrosPrograma={nrosPrograma}
                            formEditar={formEditar}
                          />
                        ) : (
                          <MensajeSinAcceso mensaje="Actualmente no hay números de programa disponibles. Por favor, regístrelos en el módulo de entidades." />
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        ) : (
          <Grid item container direction="row">
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
              }}
            >
              <CustomDataTableConColorPorFila
                error={!!errorData}
                cargando={loading}
                acciones={acciones}
                columnas={columnas}
                paginacion={
                  <Paginacion
                    pagina={pagina}
                    limite={limite}
                    total={total}
                    cambioPagina={setPagina}
                    cambioLimite={setLimite}
                  />
                }
                contenidoTabla={contenidoTablaConColor}
              />
            </Box>
          </Grid>
        )}
      </Grid>
    </>
  )
}
