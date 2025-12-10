import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InterpreteMensajes } from '../../../../common/utils'
import {
  Constantes,
  GruposParametricas,
  TODOS,
  TODOS_OPTION_TYPE,
} from '../../../../config'
import { Box, Button, DialogContent, Grid, Stack } from '@mui/material'
import {
  ArchivoType,
  FormInputDropdown,
} from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useFetch, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import {
  FiltrosReportePersonal,
  RegistroReportePersonal,
} from '../types/reportesCRUDTypes'
import PdfPreview from '../../../../common/components/ui/preview/PdfPreview'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocompleteMultiCheck } from '../../../../common/components/ui/form/FormInputAutocompleteMultiCheck'
import { OpcionesType } from '../../permisos/types/tipoPermisoCRUDType'
import BotonDescargarReporte from './BotonDescargarReporte'

export interface ModalReporteType {
  reporte: RegistroReportePersonal
  idFechaCorte?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalReportePersonal = ({
  reporte,
  accionCorrecta,
  accionCancelar,
}: ModalReporteType) => {
  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const {
    data: opcionesTipoFuncionario = [],
    error: errorOpcionesTipoFuncionario,
    isLoading: loadingOpcionesTipoFuncionario,
  } = useFetch<OpcionesType[]>({
    url: `/parametros/${GruposParametricas.TIPO_EMPLEADO}/listado/tipo-empleado`,
  })

  const { handleSubmit, control, getValues, setValue, watch } =
    useForm<FiltrosReportePersonal>({
      defaultValues: {
        genero: TODOS,
        tipoFuncionario: undefined,
        idsUnidadOrganizacional: [TODOS_OPTION_TYPE.value],
      },
    })

  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [pdfBase, setPdfBase] = useState(null)
  const [botonPrevisualizar, setBotonPrevisualizar] = useState<boolean>(false)
  const [botonGuardar, setBotonGuardar] = useState<boolean>(false)

  const [tipoDescarga, setTipoDescarga] = useState<string>()

  const archivo: ArchivoType = {
    nombre: 'reporte-generado',
    tipo: 'BASE64',
    espacio: 10,
    imgUrlLocal: `${pdfBase}`,
  }

  const {
    data: opcionesUnidadOrganizacional,
    error: errorOpcionesUnidadOrganizacional,
    isLoading: loadingOpcionesUnidadOrganizacional,
  } = useFetch<{
    total: number
    filas: {
      id: string
      nombre: string
    }[]
  }>({
    url: `/gestiones/unidades-organizacionales`,
    options: {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateOnMount: true,
    },
  })

  const guardarReporte = async () => {
    try {
      setLoadingModal(true)
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/personal`,
        tipo: 'post',
        params: {
          genero: filtroGenero,
          tipoFuncionario: filtroTipoFuncionario,
          idsUnidadesOrganizacionales: getValues('idsUnidadOrganizacional'),
          tipoArchivo: 'pdf',
        },
      })
      imprimir('Exito al guardar el archivo pdf')
      Alerta({
        mensaje: `${InterpreteMensajes(resultado)}`,
        variant: 'success',
      })
      accionCorrecta()
      setLoadingModal(false)
    } catch (error) {
      imprimir('Error al guardar el archivo pdf', error)
      Alerta({
        mensaje: `${InterpreteMensajes(error)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const obtenerResultadoReporte = async () => {
    if (tipoDescarga === 'pdf') {
      return `${pdfBase}`
    } else {
      return await await sesionPeticion({
        url: `${Constantes.baseUrl}/reporte/personal-pdf`,
        params: {
          genero: filtroGenero,
          tipoFuncionario: filtroTipoFuncionario,
          idsUnidadesOrganizacionales: getValues('idsUnidadOrganizacional'),
          ...{ tipoArchivo: tipoDescarga ?? 'pdf' },
        },
      })
    }
  }

  const previsualizarReporte = async () => {
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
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

  const generarReporte = async () => {
    try {
      setLoadingModal(true)
      let resultado = await obtenerResultadoReporte()
      setBotonPrevisualizar(false)
      descargarReporte(tipoDescarga, resultado)
      setLoadingModal(false)
    } catch (e) {
      imprimir('Error al descargar el reporte', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
        variant: 'error',
      })
      setLoadingModal(false)
    }
  }

  const descargarReporte = (
    tipoArchivo: string | undefined,
    contenido: any
  ) => {
    const linkSource = contenido
    const downloadLink = document.createElement('a')
    const fileName = `reporte-personal.${tipoArchivo}`

    downloadLink.href = linkSource
    downloadLink.download = fileName
    downloadLink.click()
    URL.revokeObjectURL(downloadLink.href)
    downloadLink.remove()
  }

  useEffect(() => {
    if (tipoDescarga) {
      generarReporte().finally(() => {
        setTipoDescarga(undefined)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoDescarga])

  const filtroGenero = watch('genero')
  const filtroTipoFuncionario = watch('tipoFuncionario')
  const filtroUnidaddesOrganizacionales = watch('idsUnidadOrganizacional')
  useEffect(() => {
    if (
      filtroGenero &&
      filtroTipoFuncionario &&
      filtroUnidaddesOrganizacionales
    ) {
      setBotonPrevisualizar(() => true)
      setBotonGuardar(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroGenero, filtroTipoFuncionario, filtroUnidaddesOrganizacionales])

  if (errorOpcionesTipoFuncionario || errorOpcionesUnidadOrganizacional) {
    Alerta({
      mensaje: `${InterpreteMensajes(
        errorOpcionesTipoFuncionario || errorOpcionesUnidadOrganizacional
      )}`,
      variant: 'error',
    })
  }

  useEffect(() => {
    if (!getValues('tipoFuncionario')) {
      const opcion = opcionesTipoFuncionario.find(
        (opcion) => opcion.codigo === TODOS
      )
      if (opcion) {
        setValue('tipoFuncionario', opcion.id)
      }
    }
  })
  return (
    <>
      <form onSubmit={handleSubmit(previsualizarReporte)}>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="space-evenly">
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} md={6}>
                <FormInputDropdown
                  id={'genero'}
                  name="genero"
                  control={control}
                  label="Género"
                  disabled={loadingModal}
                  options={[
                    { key: 'TODOS', value: 'TODOS', label: 'TODOS' },
                    { key: 'M', value: 'M', label: 'MASCULINO' },
                    { key: 'F', value: 'F', label: 'FEMENINO' },
                  ]}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <FormInputDropdown
                  control={control}
                  name="tipoFuncionario"
                  label="Tipo funcionario"
                  id="tipoFuncionario"
                  disabled={loadingOpcionesTipoFuncionario}
                  options={opcionesTipoFuncionario?.map((opcion) => ({
                    key: opcion.id,
                    value: opcion.id,
                    label: opcion.nombre,
                  }))}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
            </Grid>
            <Box height={'10px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocompleteMultiCheck
                  label="Unidad organizacional"
                  name="idsUnidadOrganizacional"
                  id="idsUnidadOrganizacional"
                  control={control}
                  loading={loadingOpcionesUnidadOrganizacional}
                  options={[
                    TODOS_OPTION_TYPE,
                    ...(opcionesUnidadOrganizacional?.filas ?? []).map(
                      (unidad) => ({
                        key: unidad.id,
                        value: unidad.id,
                        label: unidad.nombre,
                      })
                    ),
                  ]}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Grid>
            </Grid>
            <Box height={'10px'} />
            <Grid container spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12}>
                {pdfBase && <PdfPreview archivo={archivo} />}
              </Grid>
            </Grid>
            <Box height={'5px'} />
          </Grid>
        </DialogContent>
        <ProgresoLineal mostrar={loadingModal} />
        <CustomDialogActions>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={accionCancelar}
          >
            Cancelar
          </Button>
          {!reporte && (
            <>
              {!botonGuardar && (
                <Button
                  variant="contained"
                  type={'submit'}
                  disabled={loadingModal || !botonPrevisualizar}
                >
                  Previsualizar
                </Button>
              )}
              {botonGuardar && (
                <Stack direction="row" spacing={1}>
                  <BotonDescargarReporte
                    obtenerTipoArchivo={setTipoDescarga}
                    disabled={loadingModal}
                  />
                  <Button
                    variant={'contained'}
                    disabled={loadingModal}
                    onClick={guardarReporte}
                  >
                    Guardar
                  </Button>
                </Stack>
              )}
            </>
          )}
        </CustomDialogActions>
      </form>
    </>
  )
}
