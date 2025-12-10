import { Alert, Button, Card, Grid, Typography } from '@mui/material'
import {
  CrearEditarDatoLaboral,
  DocumentoType,
} from '@/modules/admin/usuarios/types/ficha-personal/fichaPersonalType'
import { useForm } from 'react-hook-form'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
} from '@/common/components/ui/form'
import {
  ArchivosAdjuntos,
  Constantes,
  Estados,
  GrupoParametricasFichaPersonal,
  TipoPersonal,
  TiposMovimientosITEM,
  TiposMovimientosCONSULTOR,
  TiposAsignacionPuesto,
} from '@/config'
import { useAlerts, useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import { delay, InterpreteMensajes } from '@/common/utils'
import {
  ParametroArchivoType,
  ParametroCRUDType,
} from '@/modules/admin/parametros/types/parametrosCRUDTypes'
import { useEffect, useState } from 'react'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import FormInputFileVerificacion, {
  PersonaFirmante,
} from '@/common/components/ui/form/FormInputFileVerificacion'
import {
  AsignacionPuestoType,
  UsuarioCRUDType,
} from '@/modules/admin/usuarios/types/usuariosCRUDTypes'
import { AsignacionDePuestoEventualCRUDType } from '@/modules/admin/asignacion-horarios/types/designacionHorariosCRUDTypes'
import { IconoTooltip } from '@/common/components/ui'
import FormSkeleton from './FormSkeleton'
interface FormDatosLaboralesType {
  FichaPersonal: UsuarioCRUDType
  datoLaboral?: CrearEditarDatoLaboral
  titulo: string
  accionCancelar: () => void
  accionGuardar: () => void
  nrosPrograma: ParametroCRUDType[]
  formEditar: boolean
}
interface ArchivoFirmadoType {
  nombreArchivo: string
  pesoArchivo: number
  firmas: PersonaFirmante[]
}
export const FormDatosLaborales = ({
  FichaPersonal,
  datoLaboral,
  titulo,
  accionCancelar,
  accionGuardar,
  nrosPrograma,
  formEditar,
}: FormDatosLaboralesType) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const adjuntosPrueba: Array<any> = []
  const [TipoFuncionario, setTipoFuncionario] = useState<ParametroCRUDType[]>([
    {
      id: '',
      codigo: '',
      nombre: '',
      grupo: '',
      descripcion: '',
      esModificable: false,
      estado: '',
    },
  ])
  const [registrarDatoLaboralPasado, setRegistrarDatoLaboralPasado] = useState(
    datoLaboral?.esPuestoAnterior
  )

  const [cargandoDatos, setCargandoDatos] = useState(true)
  const buscarPuestoActivo = (puestos?: AsignacionPuestoType[]) => {
    if (puestos && puestos.length > 0) {
      const puestoActivo = puestos.find(
        (puesto) =>
          puesto.estado === Estados.ACTIVO || puesto.estado === Estados.AUSENTE
      )
      return puestoActivo
    } else {
      return undefined
    }
  }
  const buscarPuestoEventualActivo = (
    puestosEventual?: AsignacionDePuestoEventualCRUDType[]
  ) => {
    if (puestosEventual && puestosEventual.length > 0) {
      const puestoActivo = puestosEventual.find(
        (puesto) =>
          puesto.estado === Estados.ACTIVO || puesto.estado === Estados.AUSENTE
      )
      return puestoActivo
    } else {
      return undefined
    }
  }

  const puesto = buscarPuestoActivo(FichaPersonal?.asignacionPuesto)
  const puestoEventual = buscarPuestoEventualActivo(
    FichaPersonal?.asignacionPuestoEventual
  )

  const [documentosfirmados, setDocumentosFirmados] = useState<
    ArchivoFirmadoType[]
  >([])
  const obtenerDocumentosPermisos = async () => {
    if (datoLaboral && datoLaboral.documentos) {
      const nuevosDocumentos: ArchivoFirmadoType[] = []
      const nuevosAdjuntos: any[] = []

      for (const documento of datoLaboral.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        if (adjunto) {
          nuevosDocumentos.push({
            nombreArchivo: adjunto.name,
            pesoArchivo: adjunto.size,
            firmas: documento.firmadores ?? [],
          })
          nuevosAdjuntos.push(adjunto)
        }
      }

      setDocumentosFirmados(nuevosDocumentos)
      setValue('adjuntos', nuevosAdjuntos)
    }
  }

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const { control, watch, handleSubmit, setValue } =
    useForm<CrearEditarDatoLaboral>({
      defaultValues: {
        id: datoLaboral?.id,
        fechaIngreso: datoLaboral?.fechaIngreso,
        fechaDocumento: datoLaboral?.fechaDocumento,
        nroDocumento: datoLaboral?.nroDocumento,
        tipoMovimiento: datoLaboral?.tipoMovimiento,
        unidadOrganizacional: datoLaboral?.unidadOrganizacional,
        tipoFuncionario:
          puesto && puesto.tipoAsignacion && !datoLaboral
            ? puesto.tipoAsignacion
            : puestoEventual &&
              puestoEventual.puestoEventual.tipoPuesto &&
              !datoLaboral
              ? puestoEventual.puestoEventual.tipoPuesto
              : datoLaboral?.tipoFuncionario,
        nroItem: formEditar ? datoLaboral?.nroItem : puesto?.nroItem,
        nroPrograma: datoLaboral?.nroPrograma
          ? datoLaboral?.nroPrograma
          : Number(nrosPrograma[0].nombre),
        cargo:
          puesto && puesto.puesto.nombre && !datoLaboral
            ? puesto.puesto.nombre
            : puestoEventual &&
              puestoEventual.puestoEventual.tipoPuesto &&
              !datoLaboral
              ? puestoEventual.puestoEventual.nombre
              : datoLaboral?.cargo,
        fechaDesvinculacion:
          datoLaboral && datoLaboral?.fechaDesvinculacion
            ? datoLaboral?.fechaDesvinculacion
            : undefined,
        adjuntos: adjuntosPrueba,
        adjuntoEliminado: undefined,
      },
    })

  const [tipoFuncinario, setTipoFuncinario] = useState(watch('tipoFuncionario'))

  const guardarActualizarDatosLaborales = async (
    data: CrearEditarDatoLaboral
  ) => {
    if (data.tipoFuncionario === TipoPersonal.ITEM && data.nroItem === 0) {
      Alerta({
        mensaje: 'El número de ítem no puede ser 0',
        variant: 'warning',
      })
      return
    }
    if (!data.fechaDesvinculacion) {
      data.fechaDesvinculacion = undefined
    }
    const form = new FormData()
    form.append('fechaIngreso', `${data.fechaIngreso}`)
    form.append('fechaDocumento', `${data.fechaDocumento}`)
    form.append('nroDocumento', `${data.nroDocumento}`)
    form.append('tipoMovimiento', `${data.tipoMovimiento}`)
    form.append('tipoFuncionario', `${data.tipoFuncionario}`)
    form.append(
      'unidadOrganizacional',
      registrarDatoLaboralPasado
        ? `${data.unidadOrganizacional}`
        : `${cargoUsuario().unidad}`
    )
    form.append(
      'nroItem',
      tipoFuncinario === TipoPersonal.ITEM ? `${data.nroItem}` : '0'
    )
    form.append(
      'nroPrograma',
      registrarDatoLaboralPasado ? `${0}` : `${data.nroPrograma}`
    )
    form.append('nroContrato', data.nroContrato ? data.nroContrato : '')
    form.append('cargo', `${data.cargo}`)
    form.append('esPuestoAnterior', `${registrarDatoLaboralPasado}`)
    if (data.fechaDesvinculacion) {
      form.append('fechaDesvinculacion', `${data.fechaDesvinculacion}`)
    }
    if (datoLaboral && data.adjuntoEliminado) {
      form.append('adjuntoEliminado', data.adjuntoEliminado.nombre)
    }
    if (data.adjuntos?.length) {
      for (let i = 0; i < data.adjuntos.length; i++) {
        form.append('adjuntos', data.adjuntos[i])
      }
    }
    if (!data.adjuntoEliminado && datoLaboral && !data.adjuntos) {
      data.documentos = undefined
    }

    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/dato-laboral${datoLaboral?.id
            ? `/${datoLaboral.id}`
            : `/ficha-personal/${FichaPersonal?.persona.fichaPersonal.id}`
          }`,
        tipo: datoLaboral?.id ? 'PATCH' : 'POST',
        body: form,
      })
      Alerta({
        mensaje: 'Registro guardado exitosamente',
        variant: 'success',
      })
      accionGuardar()
    } catch (error) {
      imprimir(
        'Error al guardar o actualizar datos de estudios académicos',
        error
      )
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    }
  }
  const obtenerTiposDeFuncionarioPeticion = async () => {
    try {
      setCargandoDatos(true)
      await delay(200)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GrupoParametricasFichaPersonal.TIPOFUNCIONARIO}/listado`,
      })

      const datosFuncionario = respuesta.datos.filter(
        (tipoFuncionario: ParametroCRUDType) =>
          tipoFuncionario.codigo !== 'TODOS' &&
          tipoFuncionario.nombre !== 'PASANTÍA'
      )
      setTipoFuncionario(datosFuncionario)
    } catch (e) {
      imprimir(`Error al obtener Tipos entidad`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setCargandoDatos(false)
    }
  }

  const [configuracionArchivo, setConfiguracionArchivo] =
    useState<ParametroArchivoType>()

  const cantidadAdjuntosPermitidos = () => {
    const limiteAdjuntos = configuracionArchivo?.NUM_ADJUNTOS_PERMITIDOS
    if (
      !limiteAdjuntos ||
      limiteAdjuntos >= ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS
    )
      return ArchivosAdjuntos.CANTIDAD_MAX_ADJUNTOS
    return limiteAdjuntos + 1
  }

  const obtenerCantidadTamanoArchivo = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/adjuntos`,
      })
      setConfiguracionArchivo(respuesta)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }
  const cancelar = () => {
    accionCancelar()
  }

  const verificacionPeticion = async (files: FileList) => {
    if (!files) {
      return {
        firma: false,
        firmadores: [],
      }
    }
    try {
      const formVericacion = new FormData()
      formVericacion.append('adjunto', files[0])
      const response = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/verificar-firma`,
        tipo: 'POST',
        body: formVericacion,
      })
      if (response.datos.firma) {
        Alerta({
          mensaje: 'El documento se adjunto exitosamente.',
          variant: 'success',
        })
      } else {
        Alerta({
          mensaje:
            'El documento adjunto no está firmado digitalmente por usted.',
          variant: 'error',
        })
      }
      return {
        firma: response.datos.firma,
        firmadores: response.datos.firmadores,
      }
    } catch (error: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      error.mensaje =
        traducirMensajes[error.mensaje as keyof typeof traducirMensajes] ||
        error.mensaje
      imprimir(`Error al verificar firma de documento`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      return {
        firma: false,
        firmadores: [],
      }
    }
  }

  const cargoUsuario = () => {
    const puestoAsignado =
      puesto && puesto.puesto.nombre && !datoLaboral
        ? puesto.puesto.nombre
        : puestoEventual &&
          puestoEventual.puestoEventual.tipoPuesto &&
          !datoLaboral
          ? puestoEventual.puestoEventual.nombre
          : datoLaboral?.cargo
    const unidadOrganizacional =
      puesto && puesto.puesto.unidadOrganizacional
        ? puesto.puesto.unidadOrganizacional.nombre
        : puestoEventual && puestoEventual.puestoEventual.tipoPuesto
          ? puestoEventual.puestoEventual.unidadOrganizacional.nombre
          : '-'
    return {
      puesto: puestoAsignado,
      unidad: unidadOrganizacional,
    }
  }

  const ObtenerTipoFuncionario = () => {
    const tipoFuncionario =
      puesto && puesto.tipoAsignacion && !datoLaboral
        ? puesto.tipoAsignacion
        : puestoEventual &&
          puestoEventual.puestoEventual.tipoPuesto &&
          !datoLaboral
          ? puestoEventual.puestoEventual.tipoPuesto
          : datoLaboral?.tipoFuncionario

    if (tipoFuncionario) {
      setTipoFuncinario(tipoFuncionario)
    }

    return (
      <>
        <Typography variant="subtitle2">Tipo de funcionario</Typography>
        <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
          <Typography variant="subtitle2">
            {FichaPersonal.asignacionPuesto.length === 0
              ? FichaPersonal.asignacionPuestoEventual.length !== 0
                ? tipoFuncinario
                : '-'
              : tipoFuncinario}
          </Typography>
        </Card>
      </>
    )
  }

  useEffect(() => {
    obtenerDocumentosPermisos()
    obtenerCantidadTamanoArchivo()
    obtenerTiposDeFuncionarioPeticion()
  }, [])

  const handleCambioDeTipoFuncionario = (selectedValue: any) => {
    const funcionario = selectedValue.target.value
    setTipoFuncinario(funcionario)
    if (funcionario === TiposAsignacionPuesto.CONSULTORIA) {
      setValue('nroItem', '-')
    } else {
      setValue('nroItem', '')
    }
  }

  const handleRegistrarDatoLaboral = () => {
    setRegistrarDatoLaboralPasado(!registrarDatoLaboralPasado)
  }

  const listaOpcionesPorTipoFuncionario = (funcionario: string) => {
    if (!funcionario) return []

    const opciones =
      funcionario === TipoPersonal.ITEM
        ? Object.entries(TiposMovimientosITEM).map(([key, value]) => ({
          key: key,
          value: key,
          label: value,
        }))
        : Object.entries(TiposMovimientosCONSULTOR).map(([key, value]) => ({
          key: key,
          value: key,
          label: value,
        }))

    return opciones
  }

  useEffect(() => {
    if (watch('tipoFuncionario') !== tipoFuncinario) {
      setTipoFuncinario(watch('tipoFuncionario'))
      setValue('tipoMovimiento', '')
    }
    listaOpcionesPorTipoFuncionario(watch('tipoFuncionario'))
  }, [watch('tipoFuncionario')])

  const obtenerTipoMovimientoITEM = (funcionario: string) => {
    return TiposMovimientosITEM[
      funcionario as keyof typeof TiposMovimientosITEM
    ]
  }
  const obtenerTipoMovimientoCONSULTOR = (funcionario: string) => {
    return TiposMovimientosCONSULTOR[
      funcionario as keyof typeof TiposMovimientosCONSULTOR
    ]
  }

  const esMovimientoQueRequiereFecha = () => {
    const tipo = watch('tipoMovimiento')

    const movimientosItem = [
      TiposMovimientosITEM.INCORPORACION,
      TiposMovimientosITEM.CAMBIO_ITEM,
      TiposMovimientosITEM.CAMBIO_NUMERO_ITEM,
      TiposMovimientosITEM.CAMBIO_ESTRUCTURA_CARGOS,
      TiposMovimientosITEM.CAMBIO_DENOMINACION_PUESTOS,
    ]

    const movimientosConsultor = [
      TiposMovimientosCONSULTOR.REGISTRO_CONTRATO,
      TiposMovimientosCONSULTOR.ADENDA,
    ]

    return (
      movimientosItem.includes(obtenerTipoMovimientoITEM(tipo)) ||
      movimientosConsultor.includes(obtenerTipoMovimientoCONSULTOR(tipo))
    )
  }
  return (
    <>
      {cargandoDatos ? (
        <FormSkeleton />
      ) : (
        <form onSubmit={handleSubmit(guardarActualizarDatosLaborales)}>
          <Grid
            item
            xs={12}
            sx={{ pb: 2 }}
            display={'flex'}
            justifyContent={'space-between'}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              {titulo}
            </Typography>
            {!formEditar && (
              <Grid display={'flex'} alignItems={'center'}>
                <IconoTooltip
                  id={
                    registrarDatoLaboralPasado
                      ? 'registrarDatoLaboralPasado'
                      : 'restaurarDatoLaboralActual'
                  }
                  titulo={
                    (registrarDatoLaboralPasado ? 'Inactivar ' : 'Activar') +
                    ' registro'
                  }
                  color={registrarDatoLaboralPasado ? 'success' : 'inherit'}
                  icono={
                    registrarDatoLaboralPasado ? 'toggle_off' : 'toggle_on'
                  }
                  accion={handleRegistrarDatoLaboral}
                  name={
                    registrarDatoLaboralPasado
                      ? 'Habilitar registro de puesto anterior'
                      : 'Inactivar '
                  }
                />
                <Typography variant="subtitle2">
                  Registrar puesto anterior
                </Typography>
              </Grid>
            )}
          </Grid>
          {FichaPersonal.asignacionPuesto.length === 0 ? (
            FichaPersonal.asignacionPuestoEventual.length === 0 ? (
              <Alert severity="error" sx={{ marginBottom: 2 }}>
                Actualmente, este usuario no tiene asignado un puesto en la
                entidad.
              </Alert>
            ) : (
              <></>
            )
          ) : (
            <></>
          )}
          <Grid
            container
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Grid item xs={12} sm={6} md={6}>
              {registrarDatoLaboralPasado ? (
                <FormInputDropdown
                  id="tipoFuncionario"
                  control={control}
                  label="Tipo de funcionario"
                  name="tipoFuncionario"
                  options={TipoFuncionario.map((tipo: ParametroCRUDType) => ({
                    key: tipo.codigo,
                    value: tipo.nombre,
                    label: tipo.nombre,
                  }))}
                  onChange={handleCambioDeTipoFuncionario}
                />
              ) : (
                <ObtenerTipoFuncionario />
              )}
            </Grid>
            {registrarDatoLaboralPasado ? (
              <Grid item xs={12} sm={6} md={6}>
                <FormInputText
                  id="cargo "
                  control={control}
                  label="Cargo "
                  name="cargo"
                  rules={{ required: 'Este campo es obligatorio' }}
                />
              </Grid>
            ) : (
              <Grid item xs={12} sm={6} md={6}>
                <Typography variant="subtitle2">Cargo</Typography>
                <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
                  <Typography variant="subtitle2">
                    {/* {cargoUsuario().puesto} */}
                    {puesto !== undefined ? cargoUsuario().puesto : '-'}{' '}
                  </Typography>
                </Card>
              </Grid>
            )}
            {registrarDatoLaboralPasado ? (
              <Grid item xs={12} sm={6} md={6}>
                <FormInputText
                  id="unidadOrganizacional"
                  control={control}
                  label="Unidad Organizacional"
                  name="unidadOrganizacional"
                  rules={{ required: 'Este campo es obligatorio' }}
                  disabled={formEditar}
                />
              </Grid>
            ) : (
              <Grid item xs={12} sm={6} md={6}>
                <Typography variant="subtitle2">
                  Unidad organizacional
                </Typography>
                <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
                  <Typography variant="subtitle2">
                    {cargoUsuario().unidad}
                  </Typography>
                </Card>
              </Grid>
            )}
            <Grid item xs={12} sm={6} md={6}>
              {tipoFuncinario === TiposAsignacionPuesto.CONSULTORIA ? (
                <>
                  <Typography variant="subtitle2">Nro. ítem</Typography>
                  <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
                    <Typography variant="subtitle2" color={'text-secondary'}>
                      {'-'}
                    </Typography>
                  </Card>
                </>
              ) : (
                <FormInputText
                  id="nroItem "
                  control={control}
                  label={'Nro. de ítem '}
                  name="nroItem"
                  rules={{
                    required: 'Este campo es obligatorio',
                    validate: (value) => {
                      const regex = /^(?:[0-9]+|-)$/
                      if (!regex.test(value) || value === 0) {
                        return 'Este campo debe contener solo números mayores a 0.'
                      }
                    },
                  }}
                  disabled={formEditar}
                />
              )}
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              {registrarDatoLaboralPasado ? (
                <>
                  <Typography variant="subtitle2">Nro. programa</Typography>
                  <Card variant="outlined" sx={{ p: 1, mt: 1 }}>
                    <Typography variant="subtitle2" color={'text-secondary'}>
                      {'-'}
                    </Typography>
                  </Card>
                </>
              ) : (
                <FormInputDropdown
                  id="nroPrograma"
                  control={control}
                  label="Nro. de programa"
                  name="nroPrograma"
                  options={nrosPrograma.map((nroprograma, index) => {
                    return {
                      key: `${nroprograma.id} ${index}`,
                      value: `${Number(nroprograma.nombre)}`,
                      label: `${nroprograma.nombre} - ${nroprograma.descripcion}`,
                    }
                  })}
                  rules={{
                    validate: (value) => {
                      const regex = /^[0-9]+$/
                      if (!regex.test(value) || value < 0) {
                        return 'El valor debe contener numeros positivos.'
                      }
                    },
                  }}
                  disabled={registrarDatoLaboralPasado}
                />
              )}
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <FormInputDropdown
                id="tipoMovimiento"
                control={control}
                label="Tipo movimiento"
                name="tipoMovimiento"
                options={listaOpcionesPorTipoFuncionario(tipoFuncinario)}
                rules={{ required: 'Este campo es obligatorio' }}
              // disabled={tipoMovimientoInicial !== null ? formEditar : false}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <FormInputDate
                id="fechaIngreso"
                control={control}
                label="Fecha inicio"
                name="fechaIngreso"
                rules={{
                  required:
                    obtenerTipoMovimientoITEM(watch('tipoMovimiento')) ===
                      TiposMovimientosITEM.DESVINCULACION ||
                      obtenerTipoMovimientoCONSULTOR(watch('tipoMovimiento')) ===
                      TiposMovimientosCONSULTOR.RESCISION_CONTRATO
                      ? ''
                      : `Este campo es obligatorio. ${watch('tipoMovimiento')}`,
                  validate: (val?: string) => {
                    if (val) {
                      if (!LibreriaFechas.validarFecha(val)) {
                        return 'fecha no valida'
                      }
                      if (
                        LibreriaFechas.fechaAntesIgualDe(
                          String(LibreriaFechas.obtenerFechaActual()),
                          val
                        )
                      )
                        return 'No puedes ingresar fechas futuras.'
                    }
                  },
                }}
                maxDate={LibreriaFechas.obtenerFechaActual()}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <FormInputDate
                id="fechaDesvinculacion"
                control={control}
                label="Fecha fin"
                name="fechaDesvinculacion"
                minDate={watch('fechaIngreso') as any}
                rules={{
                  required: esMovimientoQueRequiereFecha()
                    ? ''
                    : 'Este campo es obligatorio',
                  validate: (val?: string) => {
                    if (val) {
                      if (!LibreriaFechas.validarFecha(val)) {
                        return 'fecha no valida'
                      }
                      if (
                        LibreriaFechas.fechaAntesDe(
                          val,
                          String(watch('fechaIngreso'))
                        )
                      ) {
                        return 'No puedes poner fechas anteriores a fecha inicio'
                      }
                    }
                  },
                }}
                helper="Sólo se registra cuando finalice la dependencia laboral del funcionario."
              />
            </Grid>
            {/*  */}
            <Grid item xs={12} sm={6} md={6}>
              <FormInputDate
                id="fechaDocumento"
                control={control}
                label="Fecha de documento (Memorandúm)"
                name="fechaDocumento"
                rules={{
                  required: 'Este campo es obligatorio.',
                  validate: (val?: string) => {
                    if (val) {
                      if (!LibreriaFechas.validarFecha(val)) {
                        return 'fecha no valida'
                      }
                      if (
                        LibreriaFechas.fechaAntesIgualDe(
                          String(LibreriaFechas.obtenerFechaActual()),
                          val
                        )
                      )
                        return 'No puedes ingresar fechas futuras.'
                    }
                  },
                }}
                maxDate={LibreriaFechas.obtenerFechaActual()}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <FormInputText
                id="nroDocumento"
                control={control}
                label="Nro. de Documento o Cite (Memorandúm)"
                name="nroDocumento"
                rules={{ required: 'Este campo es obligatorio' }}
              />
            </Grid>
            {/*  */}
            <Grid item xs={12}>
              <FormInputFileVerificacion
                id="documento"
                control={control}
                label=""
                name="adjuntos"
                multiple={true}
                tiposPermitidos={['pdf']}
                funcVerificacion={verificacionPeticion}
                tamanoArchivo={configuracionArchivo?.MAX_MB_CADA_ADJUNTO}
                limite={cantidadAdjuntosPermitidos()}
                verificarFirma={configuracionArchivo?.VERIFICAR_FIRMA}
                archivosFirmados={documentosfirmados}
              />
            </Grid>
            <Grid
              item
              xs={12}
              container
              justifyContent="space-between"
              alignItems="center"
              sx={{ mt: 1 }}
            >
              <Button variant="text" sx={{ boxShadow: 2 }} onClick={cancelar}>
                Cancelar
              </Button>
              <Button
                variant="contained"
                sx={{ boxShadow: 2 }}
                type="submit"
                disabled={
                  FichaPersonal.asignacionPuesto.length === 0 &&
                  FichaPersonal.asignacionPuestoEventual.length === 0 &&
                  !registrarDatoLaboralPasado
                }
              >
                Guardar
              </Button>
            </Grid>
          </Grid>
        </form>
      )}
    </>
  )
}
