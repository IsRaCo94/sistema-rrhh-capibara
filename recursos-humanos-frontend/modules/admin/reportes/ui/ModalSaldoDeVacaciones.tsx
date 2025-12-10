import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { Button, DialogContent, Grid, Stack } from '@mui/material'
import { ArchivoType } from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'

import { CrearReporteSaldoDeVacacionesType } from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import { AlertDialog } from '../../../../common/components/ui'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import BotonDescargarReporte from './BotonDescargarReporte'
import {
  GestionesType,
  UnidadOrganizacional,
} from '../../usuarios/types/usuariosCRUDTypes'
import { FormInputAutocompleteMultiCheck } from '@/common/components/ui/form/FormInputAutocompleteMultiCheck'
export interface ModalReporteSaldoDeVacacionesType {
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalSaldoDeVacaciones = ({
  accionCorrecta,
  accionCancelar,
}: ModalReporteSaldoDeVacacionesType) => {
  const { Alerta } = useAlerts()

  const opcionTodosUnidadOrganizacional: UnidadOrganizacional = {
    id: '-1',
    nombre: 'TODOS',
    sigla: 'TD',
  }

  const opcionTodasGestiones: GestionesType = {
    id: '-1',
    gestion: '-1',
    sigla: 'TODOS',
  }

  const { sesionPeticion } = useSession()
  const { handleSubmit, control, watch, setValue, getValues } =
    useForm<CrearReporteSaldoDeVacacionesType>({
      defaultValues: {
        gestionesIds: undefined,
        unidadesOrganizacionalesIds: undefined,
      },
    })
  const [tipoDescarga, setTipoDescarga] = useState<string>()
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [loading, setLoading] = useState<boolean>(false)

  const [gestionesList, setGestionesList] = useState<GestionesType[]>([])

  const [unidadesOrganizacionalesList, setUnidadesOrganizacionalesList] =
    useState<UnidadOrganizacional[]>([])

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

  const guardarReporte = async (datos: CrearReporteSaldoDeVacacionesType) => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/consolidado-saldo-vacaciones`,
        tipo: 'post',
        body: { ...datos, tipoArchivo: 'pdf' },
      })
      imprimir('El reporte se ha guardado exitosamente.')
      Alerta({
        mensaje: `${InterpreteMensajes(resultado)}`,
        variant: 'success',
      })
      accionCorrecta()
      setLoadingModal(false)
      setVerAlertConfirmarGuardar(false)
    } catch (error) {
      imprimir('Ocurrió un error guardando el reporte', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const obtenerUnidadesOrganizacionalesPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${
          Constantes.baseUrl
        }/unidades-organizacionales/listar-por-gestion/${1}`,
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
    datos: CrearReporteSaldoDeVacacionesType
  ) => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/vacaciones-pdf`,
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

  const asignarGestiones = async () => {
    const currentYear = new Date().getFullYear()
    const gestiones: GestionesType[] = Array.from({ length: 3 }, (_, i) => ({
      id: String(i + 1),
      gestion: String(currentYear - i - 1),
      sigla: String(currentYear - i - 1),
    }))
    setGestionesList([opcionTodasGestiones, ...gestiones])
  }

  useEffect(() => {
    obtenerUnidadesOrganizacionalesPeticion().finally(() => {})

    asignarGestiones()

    setValue('unidadesOrganizacionalesIds', ['-1'])

    setValue('gestionesIds', ['-1'])
  }, [])

  useEffect(() => {
    setBotonPrevisualizar(true)
    setBotonGuardar(false)
  }, [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('gestionesIds'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    watch('unidadesOrganizacionalesIds'),
  ])

  const exportarArchivo = async () => {
    try {
      setLoadingModal(true)

      const body: CrearReporteSaldoDeVacacionesType = {
        gestionesIds: getValues('gestionesIds'),
        tipoArchivo: tipoDescarga ? tipoDescarga : 'pdf',
        unidadesOrganizacionalesIds: getValues('unidadesOrganizacionalesIds'),
      }
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/vacaciones-pdf`,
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
    const fileName = `reporte-saldo-vacaciones.${tipoArchivo}`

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
            <Grid item xs={12} sm={12} md={12}>
              <FormInputAutocompleteMultiCheck
                control={control}
                name="gestionesIds"
                label="Gestión de Saldo"
                id="gestionesIds"
                options={gestionesList.map((gestion: GestionesType) => ({
                  label: `${Number(gestion.gestion) > 0 ? 'Gestión' : ''} ${
                    gestion.sigla
                  }`,
                  key: `gestion-${gestion.id}-${gestion.gestion}`,
                  value: gestion.gestion,
                }))}
                rules={{
                  required: 'Este campo es requerido',
                }}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputAutocompleteMultiCheck
                control={control}
                name="unidadesOrganizacionalesIds"
                label="Unidad Organizacional"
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

            <Grid container item xs={12} sx={{ mt: 2 }}>
              {pdfBase && <PdfPreview archivo={archivo} />}
            </Grid>
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant="text"
            sx={{ boxShadow: 2 }}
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
                  sx={{ boxShadow: 2 }}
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
                sx={{ boxShadow: 2 }}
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
