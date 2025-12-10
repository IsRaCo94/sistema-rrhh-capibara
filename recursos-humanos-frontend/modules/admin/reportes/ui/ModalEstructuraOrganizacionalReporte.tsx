import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes } from '../../../../common/utils'
import { Constantes, GruposParametricas } from '../../../../config'
import { Button, DialogContent, Grid, Stack } from '@mui/material'
import {
  ArchivoType,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'

import {
  CrearReporteEstructuraOrganizacionalType,
  gestionesVersionType,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { AlertDialog } from '../../../../common/components/ui'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import BotonDescargarReporte from './BotonDescargarReporte'
import { EscalaSalarialType } from '../../escalasSalariales/types/escalasSalarialesCRUDTypes'
import { UnidadOrganizacional } from '../../usuarios/types/usuariosCRUDTypes'
import { ParametroType } from '../../personal/types/personalType'
import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
export interface ModalReporteEstructuraOrganizacionalType {
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalEstructuraOrganizacionalReporte = ({
  accionCorrecta,
  accionCancelar,
}: ModalReporteEstructuraOrganizacionalType) => {
  const { Alerta } = useAlerts()

  const opcionTodosCargos: EscalaSalarialType = {
    cargo: 'TODOS',
    id: '-1',
    nivelSalarial: 0,
    frecuencia: 0,
    haberMensual: 0,
    idOrganigrama: 0,
  }
  const opcionTodosUnidadOrganizacional: UnidadOrganizacional = {
    id: '-1',
    nombre: 'TODOS',
    sigla: 'TD',
  }
  const opcionTodosAsignacion: ParametroType = {
    codigo: 'TODOS',
    nombre: 'TODOS',
    id: '-1',
    descripcion: 'filtro todos',
    grupo: 'todos',
  }
  const { sesionPeticion } = useSession()
  const { handleSubmit, control, watch, setValue, getValues } =
    useForm<CrearReporteEstructuraOrganizacionalType>({
      defaultValues: {
        gestionId: undefined,
        cargosIds: undefined,
        unidadesOrganizacionalesIds: undefined,
        tipoAsignacion: undefined,
      },
    })
  const [tipoDescarga, setTipoDescarga] = useState<string>()
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [cargosList, setCargosList] = useState<EscalaSalarialType[]>([])
  const [asignacionList, setAsignacionList] = useState<ParametroType[]>([])
  const [unidadesOrganizacionalesList, setUnidadesOrganizacionalesList] =
    useState<UnidadOrganizacional[]>([])
  const [gestionesVersionList, setGestionesVersionList] = useState<
    Array<gestionesVersionType>
  >([])
  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [verAlertConfirmarGuardar, setVerAlertConfirmarGuardar] =
    useState<boolean>(false)
  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `${pdfBase}`,
  }

  const guardarReporte = async (
    datos: CrearReporteEstructuraOrganizacionalType
  ) => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/consolidado-estructura-organizacional`,
        tipo: 'post',
        body: { ...datos, tipoArchivo: 'pdf' },
      })
      imprimir('Exito al guardar el archivo pdf')
      Alerta({
        mensaje: `${InterpreteMensajes(resultado)}`,
        variant: 'success',
      })
      accionCorrecta()
      setLoadingModal(false)
      setVerAlertConfirmarGuardar(false)
    } catch (error) {
      imprimir('Error al guardar el archivo pdf', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const obtenerGestionesConVersion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/listar/gestiones-version`,
      })
      setGestionesVersionList(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerCargosPeticion = async (idGestion: string) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/escalas-salariales/listar-por-gestion/${idGestion}`,
      })
      if (respuesta.datos?.length > 0) {
        setCargosList([opcionTodosCargos, ...respuesta.datos])
      }
      setLoading(false)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerParametricaAsignacionPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.FILTRO_ASIGNACION_REPORTE_ESTRUCTURA_ORGANIZACIONAL}/listado`,
      })
      if (respuesta.datos?.length > 0) {
        setAsignacionList([opcionTodosAsignacion, ...respuesta.datos])
      }
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerUnidadesOrganizacionalesPeticion = async (idGestion: string) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/unidades-organizacionales/listar-por-gestion/${idGestion}`,
      })
      if (respuesta.datos[0]?.length > 0) {
        setUnidadesOrganizacionalesList([
          opcionTodosUnidadOrganizacional,
          ...respuesta.datos[0],
        ])
      }
      setLoading(false)
    } catch (e) {
      imprimir(`Error al obtener los grupos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const previsualizarArchivoPeticion = async (
    datos: CrearReporteEstructuraOrganizacionalType
  ) => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/estructura-organizacional-pdf`,
        tipo: 'post',
        body: { ...datos, tipoArchivo: 'pdf' },
      })
      setPdfBase(resultado)
      setBotonGuardar(true)
      setBotonPrevisualizar(false)
      setLoadingModal(false)
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  useEffect(() => {
    obtenerGestionesConVersion().finally(() => {})
    obtenerParametricaAsignacionPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }, [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('tipoAsignacion'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('cargosIds'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('gestionId'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('unidadesOrganizacionalesIds'),
  ])

  useEffect(() => {
    const idGestion = watch('gestionId')
    if (idGestion) {
      obtenerCargosPeticion(idGestion).finally(() => {})
      obtenerUnidadesOrganizacionalesPeticion(idGestion).finally(() => {})
      setValue('unidadesOrganizacionalesIds', ['-1'])
      setValue('cargosIds', ['-1'])
      setValue('tipoAsignacion', '-1')
    }
  }, [watch('gestionId')])

  const exportarArchivo = async () => {
    try {
      setLoadingModal(true)

      const body: CrearReporteEstructuraOrganizacionalType = {
        cargosIds: getValues('cargosIds'),
        gestionId: getValues('gestionId'),
        tipoArchivo: tipoDescarga ? tipoDescarga : 'pdf',
        tipoAsignacion: getValues('tipoAsignacion'),
        unidadesOrganizacionalesIds: getValues('unidadesOrganizacionalesIds'),
      }
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/estructura-organizacional-pdf`,
        tipo: 'post',
        body: body,
      })
      descargarReporte(tipoDescarga, resultado)
    } catch (e) {
      imprimir('Error al descargar el archivo pdf', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
    } finally {
      setLoadingModal(false)
    }
  }
  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-estructura-Organizacional.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }
  useEffect(() => {
    if (tipoDescarga) {
      exportarArchivo().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])
  return (
    <>
      <AlertDialog
        isOpen={verAlertConfirmarGuardar}
        titulo={'Confirmar acción'}
        texto={`¿Está seguro de guardar el reporte emitido?`}
      >
        <Grid container justifyContent={'space-between'}>
          <Button
            variant={'outlined'}
            onClick={() => setVerAlertConfirmarGuardar(false)}
          >
            Cancelar
          </Button>
          <Button variant={'contained'} onClick={handleSubmit(guardarReporte)}>
            Confirmar
          </Button>
        </Grid>
      </AlertDialog>
      <form onSubmit={handleSubmit(previsualizarArchivoPeticion)}>
        <DialogContent>
          <Grid container direction={'row'} justifyContent="center" spacing={2}>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDropdown
                id={'gestionId'}
                control={control}
                name="gestionId"
                label="Gestion - Versión"
                disabled={loadingModal}
                // onChange={modificarFechas}
                options={gestionesVersionList.map((gestion, index) => {
                  return {
                    key: `gestion-version-${index}`,
                    value: `${gestion.id}`,
                    label: `${gestion.periodo} - Versión ${gestion.version}`,
                  }
                })}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputAutocompleteMultiCheck
                control={control}
                name="cargosIds"
                label="Cargo"
                // TODO: hacer que "TODOS" este seleccionado por defecto
                id="cargosIds"
                options={cargosList.map((cargo) => ({
                  label: cargo.cargo,
                  key: `cargo-${cargo.id}`,
                  value: `${cargo.id}`,
                }))}
                rules={{
                  required: 'Este campo es requerido',
                }}
                disabled={cargosList.length > 0 ? false : true}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputAutocompleteMultiCheck
                control={control}
                name="unidadesOrganizacionalesIds"
                label="Unidad Organizacional"
                // TODO: hacer que "TODOS" este seleccionado por defecto
                id="unidadesOrganizacionalesIds"
                options={unidadesOrganizacionalesList.map(
                  (unidadOrganizacional, index) => ({
                    label: `${unidadOrganizacional.sigla} - ${unidadOrganizacional.nombre}`,
                    key: `unidad-${unidadOrganizacional.id}-${index}`,
                    value: unidadOrganizacional.id,
                  })
                )}
                rules={{
                  required: 'Este campo es requerido',
                }}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={6}>
              <FormInputDropdown
                id={'tipoAsignacion'}
                control={control}
                name="tipoAsignacion"
                label="Tipo Asignación"
                disabled={
                  loadingModal
                    ? loadingModal
                    : cargosList.length > 0
                    ? false
                    : true
                }
                options={asignacionList.map((tipoAsignacion, index) => {
                  return {
                    key: `tipo-${index}`,
                    value: tipoAsignacion.id,
                    label: tipoAsignacion.nombre,
                  }
                })}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
            <Grid container item xs={12} sx={{ mt: 2 }}>
              {pdfBase && <PdfPreview archivo={archivo} />}
            </Grid>
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant="outlined"
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>
          <Stack direction={'row'} spacing={1}>
            {botonGuardar && (
              <>
                <BotonDescargarReporte
                  obtenerTipoArchivo={setTipoDescarga}
                  disabled={loadingModal}
                />
                <Button
                  variant={'contained'}
                  disabled={loadingModal}
                  onClick={() => {
                    setVerAlertConfirmarGuardar(true)
                  }}
                >
                  Guardar
                </Button>
              </>
            )}
            {botonPrevisualizar && (
              <Button
                variant="contained"
                disabled={loadingModal}
                type={'submit'}
              >
                Previsualizar
              </Button>
            )}
          </Stack>
        </CustomDialogActions>
      </form>
    </>
  )
}
